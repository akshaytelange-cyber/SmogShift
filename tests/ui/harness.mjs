// Rendered UI test harness: the real built UI and Worker handlers served by the loopback
// browser fixture (synthetic upstream data, disposable local D1, no external calls),
// driven in headless local Chrome through the Chrome DevTools Protocol. No quota is used.
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { launchChrome, CHROME } from '../../demo/lib/cdp.mjs';
import { startFixture, FIXTURE_ORIGIN } from '../../scripts/fixture-control.mjs';

export const ORIGIN = FIXTURE_ORIGIN;
const AXE = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

export function requirements() {
  if (!existsSync('dist/index.html')) return 'run `npm run build` first';
  if (!existsSync(CHROME)) return `local Chrome not found at ${CHROME}`;
  return null;
}

/** Starts the fixture and a fresh headless Chrome profile; returns page helpers. */
export async function openApp({ fixtureArgs = [], width = 1280, height = 900 } = {}) {
  // Refuses a busy port and verifies the fixture serves this checkout's dist build.
  const fixture = await startFixture(process.cwd(), fixtureArgs, 'candidate fixture');
  const profileDir = mkdtempSync(join(tmpdir(), 'smogshift-ui-'));
  let chrome;
  try {
    chrome = await launchChrome({ profileDir, width, height });
  } catch (error) {
    await fixture.stop();
    throw error;
  }
  const { client } = chrome;
  await client.send('Page.enable');
  await client.send('Runtime.enable');
  await client.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700,
  });

  const paused = [];
  const advice = [];
  client.on('Fetch.requestPaused', (event) => paused.push(event));
  client.on('Network.requestWillBeSent', (event) => {
    if (/\/api\/(home-advice|outdoor|community)$/.test(new URL(event.request.url).pathname))
      advice.push(event.request.url);
  });
  // Outcome of each network request by network id: HTTP status once the body has fully loaded.
  const responses = new Map();
  const outcomes = new Map();
  client.on('Network.responseReceived', (event) =>
    responses.set(event.requestId, event.response.status),
  );
  client.on('Network.loadingFinished', (event) =>
    outcomes.set(event.requestId, { status: responses.get(event.requestId) }),
  );
  client.on('Network.loadingFailed', (event) =>
    outcomes.set(event.requestId, { failed: event.errorText }),
  );
  await client.send('Network.enable');

  async function evaluate(expression) {
    const { result, exceptionDetails } = await client.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails)
      throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  }

  async function waitFor(expression, message = expression, timeout = 10_000) {
    const until = Date.now() + timeout;
    while (Date.now() < until) {
      if (await evaluate(`Boolean(${expression})`)) return;
      await sleep(50);
    }
    throw new Error('Timed out waiting for: ' + message);
  }

  async function key(name, { shift = false } = {}) {
    const keys = {
      Tab: { code: 'Tab', keyCode: 9 },
      Enter: { code: 'Enter', keyCode: 13, text: '\r' },
      Space: { code: 'Space', keyCode: 32, text: ' ', key: ' ' },
      ArrowDown: { code: 'ArrowDown', keyCode: 40 },
      ArrowRight: { code: 'ArrowRight', keyCode: 39 },
    };
    const k = keys[name];
    const base = {
      key: k.key ?? name,
      code: k.code,
      windowsVirtualKeyCode: k.keyCode,
      modifiers: shift ? 8 : 0,
    };
    await client.send('Input.dispatchKeyEvent', {
      type: k.text ? 'keyDown' : 'rawKeyDown',
      ...base,
      ...(k.text ? { text: k.text } : {}),
    });
    await client.send('Input.dispatchKeyEvent', { type: 'keyUp', ...base });
  }

  return {
    client,
    evaluate,
    waitFor,
    key,
    advice,
    async goto(path) {
      await client.send('Page.navigate', { url: ORIGIN + path });
      await waitFor(`document.readyState === 'complete' && document.querySelector('main')`);
    },
    /** Holds matching requests until released, to observe pending and stale states. */
    async holdRequests(urlPattern) {
      await client.send('Fetch.enable', { patterns: [{ urlPattern, requestStage: 'Request' }] });
    },
    async nextPaused(timeout = 10_000) {
      const until = Date.now() + timeout;
      while (!paused.length) {
        if (Date.now() > until) throw new Error('No request was paused');
        await sleep(20);
      }
      return paused.shift();
    },
    pausedCount: () => paused.length,
    async release(event) {
      await client.send('Fetch.continueRequest', { requestId: event.requestId });
    },
    /** Waits until a released request's response has fully loaded; returns { status } or { failed }. */
    async completion(event, timeout = 10_000) {
      const until = Date.now() + timeout;
      while (!outcomes.has(event.networkId)) {
        if (Date.now() > until) throw new Error('Released request did not complete');
        await sleep(20);
      }
      return outcomes.get(event.networkId);
    },
    async stopHolding() {
      await client.send('Fetch.disable');
    },
    async setFixtureMode(mode) {
      await fetch(ORIGIN + '/__fixture', {
        method: 'POST',
        headers: { Origin: ORIGIN, 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
    },
    /**
     * Waits until the page is visually settled: web fonts loaded, every finite CSS transition or
     * animation finished, and two animation frames painted. Returns how many were awaited.
     */
    settle() {
      return evaluate(`(async () => {
        await document.fonts.ready;
        let awaited = 0;
        for (let round = 0; round < 20; round++) {
          const running = document.getAnimations().filter((animation) =>
            animation.playState !== 'finished' &&
            animation.effect?.getComputedTiming().iterations !== Infinity);
          if (!running.length) break;
          awaited += running.length;
          await Promise.all(running.map((animation) => animation.finished.catch(() => {})));
        }
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        return awaited;
      })()`);
    },
    /** Running CSS transitions or animations now, as [property or name, target text]. */
    runningAnimations() {
      return evaluate(`document.getAnimations()
        .filter((animation) => animation.playState === 'running')
        .map((animation) => [animation.transitionProperty ?? animation.animationName,
          animation.effect?.target?.textContent.trim().slice(0, 40)])`);
    },
    /**
     * Runs axe-core WCAG 2.x A/AA rules against the settled page and returns violations.
     * Auditing mid-transition would measure interpolated colours that users never rest on.
     */
    async axe(context = 'document') {
      await this.settle();
      if (!(await evaluate('typeof axe !== "undefined"'))) await evaluate(AXE);
      return evaluate(`axe.run(${context}, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        resultTypes: ['violations'],
      }).then((r) => r.violations.map((v) => ({
        id: v.id, impact: v.impact, help: v.help,
        nodes: v.nodes.map((n) => n.target.join(' ')).slice(0, 5),
      })))`);
    },
    async close() {
      await chrome.close();
      try {
        await fixture.verify(); // the same process served this build for the whole run
      } finally {
        await fixture.stop();
      }
      rmSync(profileDir, { recursive: true, force: true });
    },
  };
}
