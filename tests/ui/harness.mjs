// Rendered UI test harness: the real built UI and Worker handlers served by the loopback
// browser fixture (synthetic upstream data, disposable local D1, no external calls),
// driven in headless local Chrome through the Chrome DevTools Protocol. No quota is used.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { launchChrome, CHROME } from '../../demo/lib/cdp.mjs';

export const ORIGIN = 'http://127.0.0.1:8790';
const AXE = readFileSync('node_modules/axe-core/axe.min.js', 'utf8');

export function requirements() {
  if (!existsSync('dist/index.html')) return 'run `npm run build` first';
  if (!existsSync(CHROME)) return `local Chrome not found at ${CHROME}`;
  return null;
}

async function startFixture(args) {
  const child = spawn(process.execPath, ['scripts/browser-fixture.ts', ...args], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.on('data', (chunk) => (output += chunk));
  child.stderr.on('data', (chunk) => (output += chunk));
  for (let i = 0; i < 150; i++) {
    try {
      if ((await fetch(ORIGIN + '/__fixture')).ok) return child;
    } catch {
      /* not listening yet */
    }
    if (child.exitCode !== null) break;
    await sleep(100);
  }
  child.kill();
  throw new Error('Browser fixture did not start:\n' + output);
}

/** Starts the fixture and a fresh headless Chrome profile; returns page helpers. */
export async function openApp({ fixtureArgs = [], width = 1280, height = 900 } = {}) {
  const fixture = await startFixture(fixtureArgs);
  const profileDir = mkdtempSync(join(tmpdir(), 'smogshift-ui-'));
  let chrome;
  try {
    chrome = await launchChrome({ profileDir, width, height });
  } catch (error) {
    fixture.kill();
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
    /** Runs axe-core WCAG 2.x A/AA rules against the current page and returns violations. */
    async axe(context = 'document') {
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
      fixture.kill();
      rmSync(profileDir, { recursive: true, force: true });
    },
  };
}
