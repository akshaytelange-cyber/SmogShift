// Captures the same UI states from two built checkouts (for example the submitted V1.0 and a candidate)
// through each checkout's own loopback fixture, then compares visible text and pixels.
// Usage: node scripts/compare-rendering.mjs <baseline-dir> <candidate-dir> <output-dir>
// Both checkouts need `npm ci` and `npm run build`. Requires local Chrome.
// Read-only: both fixtures use in-memory D1 and synthetic upstream data.
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { launchChrome } from '../demo/lib/cdp.mjs';

const ORIGIN = 'http://127.0.0.1:8790';
const [BASELINE, CANDIDATE, OUT] = process.argv.slice(2);
if (!OUT)
  throw new Error('usage: compare-rendering.mjs <baseline-dir> <candidate-dir> <output-dir>');
mkdirSync(OUT, { recursive: true });

const steps = [
  { name: 'home', path: '/' },
  { name: 'outdoor-empty', path: '/outdoor' },
  { name: 'outdoor-validation', path: '/outdoor', act: 'submit' },
  {
    name: 'outdoor-result',
    path: '/outdoor',
    act: 'area:dadar|radio:outdoor-activity:Walking|submit|wait',
  },
  { name: 'home-air-empty', path: '/home-air' },
  { name: 'home-air-validation', path: '/home-air', act: 'submit' },
  { name: 'home-air-result', path: '/home-air', act: 'radio:home-activity:Airing out|submit|wait' },
  { name: 'community-empty', path: '/community' },
  { name: 'community-validation', path: '/community', act: 'submit' },
  {
    name: 'community-result',
    path: '/community',
    act: 'radio:community-scenario:Construction dust|text:Dust escapes from the site gate.|submit|wait',
  },
  {
    name: 'community-edit-replace',
    path: '/community',
    act: 'radio:community-scenario:Vehicle idling|text:Vehicles wait near the gate.|submit|wait|edit| Thanks.|submit|waitReplace',
  },
];

async function capture(cwd, label, width, height) {
  const fixture = spawn(process.execPath, ['scripts/browser-fixture.ts'], { cwd, stdio: 'ignore' });
  for (let i = 0; i < 150; i++) {
    try {
      if ((await fetch(ORIGIN + '/__fixture')).ok) break;
    } catch {
      /* starting */
    }
    await sleep(100);
  }
  const chrome = await launchChrome({
    profileDir: mkdtempSync(join(tmpdir(), 'cmp-')),
    width,
    height,
  });
  const { client } = chrome;
  await client.send('Page.enable');
  await client.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700,
  });
  const ev = async (expression) => {
    const r = await client.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (r.exceptionDetails)
      throw new Error(
        label + ': ' + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text),
      );
    return r.result.value;
  };
  const waitFor = async (expr) => {
    for (let i = 0; i < 200; i++) {
      if (await ev(`Boolean(${expr})`)) return;
      await sleep(50);
    }
    throw new Error('timeout ' + expr);
  };
  const form = `document.querySelector('div:not([hidden]) > section form')`;
  const results = {};
  for (const step of steps) {
    await client.send('Page.navigate', { url: ORIGIN + step.path });
    await waitFor(`document.readyState === 'complete' && document.querySelector('main')`);
    await ev(`localStorage.clear()`);
    for (const action of (step.act ?? '').split('|').filter(Boolean)) {
      const [kind, ...rest] = action.split(':');
      const arg = rest.join(':');
      if (kind === 'submit') await ev(`${form}.querySelector('button[type=submit]').click()`);
      else if (kind === 'area')
        await ev(
          `(() => { const s = document.getElementById('locality'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, '${arg}'); s.dispatchEvent(new Event('change', { bubbles: true })); })()`,
        );
      else if (kind === 'radio') {
        const [name, text] = arg.split(':');
        await ev(
          `[...document.querySelectorAll('input[name=${name}]')].find((i) => i.closest('label').textContent.trim() === ${JSON.stringify(text)}).click()`,
        );
      } else if (kind === 'text') {
        await ev(`${form}.querySelector('textarea').focus()`);
        await client.send('Input.insertText', { text: arg });
      } else if (kind === 'wait')
        await waitFor(
          `document.querySelector('div:not([hidden]) .journey-result') && !${form}.querySelector('button[type=submit]').disabled`,
        );
      else if (kind === 'edit') {
        await ev(
          `(() => { const e = document.querySelector('.advisory-editor textarea'); e.focus(); e.setSelectionRange(e.value.length, e.value.length); })()`,
        );
        await client.send('Input.insertText', { text: ' Thanks.' });
      } else if (kind === 'waitReplace')
        await waitFor(`document.querySelector('.replacement-review')`);
      await sleep(150);
    }
    await sleep(300);
    // Normalise run-dependent clock text identically in both versions before capture.
    await ev(`(() => {
      const re = /\\d{1,2}[\\/ ](?:\\d{1,2}|[A-Z][a-z]{2})[\\/ ]\\d{4}(?:,? \\d{1,2}:\\d{2}(?::\\d{2})? ?(?:am|pm))?|\\b\\d{1,2}(?::\\d{2})? ?(?:am|pm)\\b/gi;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = walker.nextNode());) n.nodeValue = n.nodeValue.replace(re, 'TIME');
      document.activeElement?.blur();
    })()`);
    const text = await ev(`document.body.innerText`);
    const { data } = await client.send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
    });
    writeFileSync(join(OUT, `${label}-${width}-${step.name}.png`), Buffer.from(data, 'base64'));
    results[step.name] = { text, png: data };
  }
  await chrome.close();
  fixture.kill();
  await sleep(500);
  return results;
}

async function pixelDiff(a, b) {
  const chrome = await launchChrome({ profileDir: mkdtempSync(join(tmpdir(), 'cmp-diff-')) });
  const r = await chrome.client.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `(async () => {
      const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/png;base64,' + s; });
      const [x, y] = await Promise.all([load(${JSON.stringify(a)}), load(${JSON.stringify(b)})]);
      if (x.width !== y.width || x.height !== y.height) return { size: [x.width, x.height, y.width, y.height] };
      const px = (img) => { const c = new OffscreenCanvas(img.width, img.height); const g = c.getContext('2d'); g.drawImage(img, 0, 0); return g.getImageData(0, 0, img.width, img.height).data; };
      const p = px(x), q = px(y); let diff = 0;
      for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i+1] !== q[i+1] || p[i+2] !== q[i+2]) diff++;
      return { diffPixels: diff, total: x.width * x.height };
    })()`,
  });
  await chrome.close();
  return r.result.value;
}

const report = [];
for (const [width, height] of [
  [1280, 900],
  [390, 844],
]) {
  const v10 = await capture(BASELINE, 'v10', width, height);
  const v11 = await capture(CANDIDATE, 'v11', width, height);
  for (const step of steps) {
    const a = v10[step.name],
      b = v11[step.name];
    const textSame = a.text === b.text;
    const pixels = a.png === b.png ? { identicalBytes: true } : await pixelDiff(a.png, b.png);
    report.push({ viewport: `${width}x${height}`, state: step.name, textSame, ...pixels });
    if (!textSame)
      writeFileSync(
        join(OUT, `text-${width}-${step.name}.json`),
        JSON.stringify({ v10: a.text, v11: b.text }, null, 1),
      );
  }
}
console.table(report);
writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
