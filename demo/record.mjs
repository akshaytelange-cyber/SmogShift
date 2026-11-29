// Records a genuine browser session against the deployed app.
// Usage: node demo/record.mjs <scenario> <take> [--profile=name] [--allow-ai]
// Output: demo/output/<take>/frames/*.jpg + timeline.json (frames, cursor, clicks, captions, network).
// Without --allow-ai a network guard blocks every /api/* call except session creation and health,
// so a take cannot reach Gemini or the forecast provider.
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { launchChrome } from './lib/cdp.mjs';

const [scenarioName, take] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const flag = name => process.argv.find(a => a.startsWith(`--${name}`));
const allowAi = Boolean(flag('allow-ai'));
const profile = (flag('profile') || `--profile=${take}`).split('=')[1];
if (!scenarioName || !take) { console.error('usage: node demo/record.mjs <scenario> <take> [--profile=name] [--allow-ai]'); process.exit(2); }

const VIEW = { width: 1280, height: 720, scale: 1.5 };
const root = resolve('demo');
const outDir = join(root, 'output', take);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(join(outDir, 'frames'), { recursive: true });

const chrome = await launchChrome({ profileDir: join(root, '.profiles', profile), width: VIEW.width, height: VIEW.height, extraArgs: [`--force-device-scale-factor=${VIEW.scale}`] });
const cdp = chrome.client;
const t0 = Date.now();
const now = () => Date.now() - t0;
const timeline = { take, scenario: scenarioName, allowAi, view: VIEW, startedAt: new Date(t0).toISOString(), frames: [], cursor: [], clicks: [], captions: [], network: [] };

await cdp.send('Page.enable'); await cdp.send('Runtime.enable'); await cdp.send('Network.enable');
await cdp.send('Emulation.setDeviceMetricsOverride', { width: VIEW.width, height: VIEW.height, deviceScaleFactor: VIEW.scale, mobile: false });

// Network audit (every request) and, unless --allow-ai, the API guard.
cdp.on('Network.requestWillBeSent', p => { if (p.request.url.includes('/api/')) timeline.network.push({ t: now(), method: p.request.method, url: new URL(p.request.url).pathname }); });
await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/*' }] });
cdp.on('Fetch.requestPaused', async p => {
  const path = new URL(p.request.url).pathname;
  const allowed = allowAi || path === '/api/session' || path === '/api/health';
  if (!allowed) { timeline.network.push({ t: now(), blocked: true, method: p.request.method, url: path }); console.log(`BLOCKED ${p.request.method} ${path}`); }
  await cdp.send(allowed ? 'Fetch.continueRequest' : 'Fetch.failRequest', allowed ? { requestId: p.requestId } : { requestId: p.requestId, errorReason: 'BlockedByClient' });
});

let frameNo = 0;
cdp.on('Page.screencastFrame', async ({ data, sessionId }) => {
  const file = `${String(++frameNo).padStart(6, '0')}.jpg`;
  writeFileSync(join(outDir, 'frames', file), Buffer.from(data, 'base64'));
  timeline.frames.push({ t: now(), file });
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});

// Director: deliberate, human-paced interactions using real input events.
let pos = { x: VIEW.width / 2, y: VIEW.height / 2 };
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const evaluate = async expression => (await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;
async function box(target) {
  const finder = typeof target === 'string' && target.startsWith('text=')
    ? `[...document.querySelectorAll('a,button,label,summary,[role=button],h1,h2,h3,p,span,textarea,input,select')].find(e=>e.offsetParent!==null&&e.textContent.trim().startsWith(${JSON.stringify(target.slice(5))}))`
    : `document.querySelector(${JSON.stringify(target)})`;
  const b = await evaluate(`(()=>{const e=${finder};if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}})()`);
  if (!b) throw new Error(`Element not found: ${target}`);
  return b;
}
const d = {
  sleep, now,
  async goto(url) { await cdp.send('Page.navigate', { url }); await sleep(2500); },
  caption(text) { timeline.captions.push({ t: now(), text }); console.log(`[${(now() / 1000).toFixed(1)}s] ${text || '(caption cleared)'}`); },
  async move(x, y, ms = 700) {
    const from = { ...pos }, steps = Math.max(8, Math.round(ms / 16));
    for (let i = 1; i <= steps; i++) {
      const k = ease(i / steps); pos = { x: from.x + (x - from.x) * k, y: from.y + (y - from.y) * k };
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y });
      timeline.cursor.push({ t: now(), x: pos.x, y: pos.y }); await sleep(ms / steps);
    }
  },
  async scrollTo(target, block = 0.4) {
    for (let i = 0; i < 40; i++) {
      const b = await box(target); const delta = b.y + b.h / 2 - VIEW.height * block;
      if (Math.abs(delta) < 40) break;
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: pos.x, y: pos.y, deltaX: 0, deltaY: Math.sign(delta) * Math.min(Math.abs(delta), 120) });
      await sleep(40);
    }
    await sleep(400);
  },
  async hover(target, ms) { const b = await box(target); await d.move(b.x + b.w / 2, b.y + b.h / 2, ms); },
  async click(target, { pause = 350 } = {}) {
    await d.scrollTo(target); await d.hover(target); await sleep(pause);
    timeline.clicks.push({ t: now(), x: pos.x, y: pos.y });
    for (const type of ['mousePressed', 'mouseReleased']) await cdp.send('Input.dispatchMouseEvent', { type, x: pos.x, y: pos.y, button: 'left', clickCount: 1 });
    await sleep(600);
  },
  async type(text, perChar = 55) { for (const ch of text) { await cdp.send('Input.insertText', { text: ch }); await sleep(perChar + Math.random() * 40); } },
  async key(key, code = key, keyCode) {
    for (const type of ['rawKeyDown', 'keyUp']) await cdp.send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
    await sleep(250);
  },
  evaluate,
};

await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VIEW.width * VIEW.scale, maxHeight: VIEW.height * VIEW.scale, everyNthFrame: 1 });
let failed = null;
try {
  const scenario = (await import(`./scenarios/${scenarioName}.mjs`)).default;
  await scenario(d);
  await sleep(800);
} catch (error) { failed = error; console.error(error); }
await cdp.send('Page.stopScreencast');
timeline.durationMs = now();
writeFileSync(join(outDir, 'timeline.json'), JSON.stringify(timeline, null, 1));
await chrome.close();
console.log(`Recorded ${timeline.frames.length} frames, ${(timeline.durationMs / 1000).toFixed(1)} s -> ${outDir}`);
console.log(`API requests: ${JSON.stringify(timeline.network)}`);
process.exit(failed ? 1 : 0);
