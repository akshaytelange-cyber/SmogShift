// Records a genuine browser session against the deployed app.
// Usage: node demo/record.mjs <scenario> <take> [--profile=name] [--allow-ai] [--base=url]
// Output: demo/output/<take>/frames/*.jpg + timeline.json (frames, cursor, clicks, panel cues, marks, network).
// Without --allow-ai a network guard blocks every /api/* call except session creation and health,
// so a take cannot reach Gemini or the forecast provider.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { launchChrome } from './lib/cdp.mjs';

const [scenarioName, take] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const flag = (name) => process.argv.find((a) => a.startsWith(`--${name}`));
const allowAi = Boolean(flag('allow-ai'));
const profile = (flag('profile') || `--profile=${take}`).split('=')[1];
const base = (flag('base') || '--base=https://smogshift.akshaytelange.workers.dev')
  .slice(7)
  .replace(/\/$/, '');
if (!scenarioName || !take) {
  console.error(
    'usage: node demo/record.mjs <scenario> <take> [--profile=name] [--allow-ai] [--base=url]',
  );
  process.exit(2);
}

// Desktop layout width (the app switches to tablet below 1041 CSS px), scaled to fill the
// 1536x1080 application area of the final 1920x1080 video (80:20 split) without stretching.
const loopback = /^http:\/\/(127\.0\.0\.1|localhost)(:|\/|$)/.test(base);
const VIEW = { width: 1088, height: 765, scale: 1536 / 1088 };
const root = resolve('demo');
const outDir = join(root, 'output', take);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(join(outDir, 'frames'), { recursive: true });

// Launch failures happen before any page loads, so retrying cannot send an API request.
let chrome;
for (let attempt = 1; !chrome; attempt++) {
  try {
    chrome = await launchChrome({
      profileDir: join(root, '.profiles', profile),
      width: VIEW.width,
      height: VIEW.height,
      extraArgs: [`--force-device-scale-factor=${VIEW.scale}`],
    });
  } catch (error) {
    if (attempt >= 3) throw error;
    console.log(`Chrome launch attempt ${attempt} failed (${error.message}); retrying`);
    await sleep(2000);
  }
}
const cdp = chrome.client;
const t0 = Date.now();
const now = () => Date.now() - t0;
const timeline = {
  take,
  scenario: scenarioName,
  base,
  allowAi,
  view: VIEW,
  startedAt: new Date(t0).toISOString(),
  frames: [],
  cursor: [],
  clicks: [],
  cues: [],
  marks: [],
  network: [],
};

await cdp.send('Page.enable');
await cdp.send('Runtime.enable');
await cdp.send('Network.enable');
try {
  await cdp.send('Browser.grantPermissions', {
    origin: base,
    permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'],
  });
} catch {
  console.log('clipboard permission not granted; the app will fall back to manual copy');
}
await cdp.send('Emulation.setDeviceMetricsOverride', {
  width: VIEW.width,
  height: VIEW.height,
  deviceScaleFactor: VIEW.scale,
  mobile: false,
});

cdp.on('Network.requestWillBeSent', (p) => {
  if (p.request.url.includes('/api/'))
    timeline.network.push({
      t: now(),
      method: p.request.method,
      url: new URL(p.request.url).pathname,
    });
});
cdp.on('Network.responseReceived', (p) => {
  if (p.response.url.includes('/api/'))
    timeline.network.push({
      t: now(),
      status: p.response.status,
      url: new URL(p.response.url).pathname,
    });
});
await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] });
cdp.on('Fetch.requestPaused', async (p) => {
  const path = new URL(p.request.url).pathname;
  const allowed = allowAi || loopback || path === '/api/session' || path === '/api/health';
  if (!allowed) {
    timeline.network.push({ t: now(), blocked: true, method: p.request.method, url: path });
    console.log(`BLOCKED ${p.request.method} ${path}`);
  }
  await cdp.send(
    allowed ? 'Fetch.continueRequest' : 'Fetch.failRequest',
    allowed
      ? { requestId: p.requestId }
      : { requestId: p.requestId, errorReason: 'BlockedByClient' },
  );
});

let frameNo = 0;
cdp.on('Page.screencastFrame', async ({ data, sessionId }) => {
  const file = `${String(++frameNo).padStart(6, '0')}.jpg`;
  writeFileSync(join(outDir, 'frames', file), Buffer.from(data, 'base64'));
  timeline.frames.push({ t: now(), file });
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});

// Director: brisk, deliberate interactions using real input events.
let pos = { x: VIEW.width * 0.6, y: VIEW.height * 0.4 };
const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const evaluate = async (expression) =>
  (await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }))
    .result.value;
const finder = (target) =>
  typeof target === 'string' && target.startsWith('label=')
    ? `[...document.querySelectorAll('select,input,textarea')].find(e=>e.offsetParent!==null&&e.labels?.[0]?.textContent.includes(${JSON.stringify(target.slice(6))}))`
    : typeof target === 'string' && target.startsWith('text=')
      ? `[...document.querySelectorAll('a,button,label,summary,[role=button],h1,h2,h3,h4,p,span,strong,li,textarea,input,select')].find(e=>e.offsetParent!==null&&e.textContent.trim().startsWith(${JSON.stringify(target.slice(5))}))`
      : `document.querySelector(${JSON.stringify(target)})`;
async function box(target) {
  const b = await evaluate(
    `(()=>{const e=${finder(target)};if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`,
  );
  if (!b) throw new Error(`Element not found: ${target}`);
  return b;
}
const d = {
  sleep,
  now,
  base,
  evaluate,
  async goto(path = '/') {
    const loaded = new Promise((r) => cdp.on('Page.loadEventFired', r));
    await cdp.send('Page.navigate', { url: base + path });
    await loaded;
    await evaluate('document.fonts.ready.then(()=>true)');
    await sleep(300);
  },
  /** Right-panel cue: { section, step, title, body }. Shown from now until the next cue. */
  panel(cue) {
    timeline.cues.push({ t: now(), ...cue });
    console.log(`[${(now() / 1000).toFixed(1)}s] ${cue.step || ''} ${cue.title || ''}`);
  },
  mark(name) {
    timeline.marks.push({ t: now(), name });
  },
  async move(x, y, ms = 380) {
    const from = { ...pos },
      steps = Math.max(6, Math.round(ms / 16));
    for (let i = 1; i <= steps; i++) {
      const k = ease(i / steps);
      pos = { x: from.x + (x - from.x) * k, y: from.y + (y - from.y) * k };
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y });
      timeline.cursor.push({ t: now(), x: pos.x, y: pos.y });
      await sleep(ms / steps);
    }
  },
  async scrollTo(target, block = 0.45) {
    let moved = false;
    for (let i = 0; i < 40; i++) {
      const b = await box(target);
      if (b.y >= 70 && b.y + Math.min(b.h, 200) <= VIEW.height - 50) break;
      const delta = b.y + Math.min(b.h, VIEW.height * 0.5) / 2 - VIEW.height * block;
      const before = await evaluate('scrollY');
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseWheel',
        x: pos.x,
        y: pos.y,
        deltaX: 0,
        deltaY: Math.sign(delta) * Math.min(Math.abs(delta), 110),
      });
      await sleep(24);
      if ((await evaluate('scrollY')) === before) break;
      moved = true;
    }
    if (moved) await sleep(160);
  },
  async hover(target, ms) {
    const b = await box(target);
    await d.move(b.x + Math.min(b.w / 2, 120), b.y + b.h / 2, ms);
  },
  async click(target, { after = 150 } = {}) {
    await d.scrollTo(target);
    await d.hover(target);
    await sleep(70);
    timeline.clicks.push({ t: now(), x: pos.x, y: pos.y });
    for (const type of ['mousePressed', 'mouseReleased'])
      await cdp.send('Input.dispatchMouseEvent', {
        type,
        x: pos.x,
        y: pos.y,
        button: 'left',
        clickCount: 1,
      });
    await sleep(after);
  },
  /** Chooses a dropdown option with real keyboard input (opens it with a click, arrows, Enter). */
  async select(target, optionText) {
    await d.click(target, { after: 120 });
    const [current, wanted] = await evaluate(
      `(()=>{const e=${finder(target)};return [e.selectedIndex,[...e.options].findIndex(o=>o.text.trim().startsWith(${JSON.stringify(optionText)}))]})()`,
    );
    if (wanted < 0) throw new Error(`Option not found: ${optionText}`);
    const key = wanted > current ? ['ArrowDown', 40] : ['ArrowUp', 38];
    for (let i = 0; i < Math.abs(wanted - current); i++) await d.key(key[0], key[0], key[1]);
    await d.key('Enter', 'Enter', 13);
  },
  async type(text, perChar = 26) {
    for (const ch of text) {
      await cdp.send('Input.insertText', { text: ch });
      await sleep(perChar + Math.random() * 18);
    }
  },
  async selectAll() {
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'rawKeyDown',
      key: 'a',
      code: 'KeyA',
      windowsVirtualKeyCode: 65,
      modifiers: 2,
      commands: ['selectAll'],
    });
    await cdp.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: 'a',
      code: 'KeyA',
      windowsVirtualKeyCode: 65,
      modifiers: 2,
    });
    await sleep(120);
  },
  /** Waits for the response (or guard block) of an API call made after `since`. */
  async waitForApi(path, since, timeoutMs = 45000) {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const hit = timeline.network.find(
        (n) => n.t >= since && n.url === path && (n.status || n.blocked),
      );
      if (hit) {
        await sleep(400);
        return hit;
      }
      await sleep(100);
    }
    throw new Error(`No response from ${path}`);
  },
  /** Reads visible text so cues can describe what actually happened. */
  async has(text) {
    return evaluate(`document.body.innerText.includes(${JSON.stringify(text)})`);
  },
  rehearsal: !allowAi,
  async paste(text) {
    await cdp.send('Input.insertText', { text });
    await sleep(200);
  },
  async key(key, code = key, keyCode) {
    for (const type of ['rawKeyDown', 'keyUp'])
      await cdp.send('Input.dispatchKeyEvent', {
        type,
        key,
        code,
        windowsVirtualKeyCode: keyCode,
        nativeVirtualKeyCode: keyCode,
      });
    await sleep(120);
  },
  /** Waits until one of the texts is visible; returns the one found. */
  async waitForText(texts, timeoutMs = 30000) {
    const list = [].concat(texts),
      end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const found = await evaluate(
        `(()=>{const t=document.body.innerText;return ${JSON.stringify(list)}.find(x=>t.includes(x))||null})()`,
      );
      if (found) return found;
      await sleep(150);
    }
    throw new Error(`Timed out waiting for: ${list.join(' | ')}`);
  },
  async scrollBy(dy, steps = 8) {
    for (let i = 0; i < steps; i++) {
      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseWheel',
        x: pos.x,
        y: pos.y,
        deltaX: 0,
        deltaY: dy / steps,
      });
      await sleep(25);
    }
    await sleep(150);
  },
};

await cdp.send('Page.startScreencast', {
  format: 'jpeg',
  quality: 92,
  maxWidth: 1536,
  maxHeight: 1080,
  everyNthFrame: 1,
});
let failed = null;
try {
  const scenario = (await import(`./scenarios/${scenarioName}.mjs`)).default;
  await scenario(d);
  await sleep(500);
} catch (error) {
  failed = error;
  console.error(error);
}
await cdp.send('Page.stopScreencast');
timeline.durationMs = now();
timeline.failed = failed ? String(failed.message || failed) : null;
writeFileSync(join(outDir, 'timeline.json'), JSON.stringify(timeline, null, 1));
await chrome.close();
console.log(
  `Recorded ${timeline.frames.length} frames, ${(timeline.durationMs / 1000).toFixed(1)} s -> ${outDir}`,
);
console.log(`API traffic: ${JSON.stringify(timeline.network)}`);
process.exit(failed ? 1 : 0);
