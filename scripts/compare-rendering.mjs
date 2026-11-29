// Captures the same UI states from two built checkouts (for example the submitted V1.0 and a candidate)
// through each checkout's own loopback fixture, then compares visible text and pixels.
// Usage: node scripts/compare-rendering.mjs <baseline-dir> <candidate-dir> <output-dir>
// Exit status: 0 pass; 1 a stable difference between builds; 2 inconclusive. See CRITERIA below.
// Both checkouts need `npm ci` and `npm run build`. Requires local Chrome.
// Read-only: both fixtures use in-memory D1 and synthetic upstream data.
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { launchChrome } from '../demo/lib/cdp.mjs';
import { startFixture, FIXTURE_ORIGIN as ORIGIN } from './fixture-control.mjs';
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

/** Waits for fonts, finite CSS transitions/animations and two painted frames. */
function settle(ev) {
  return ev(`(async () => {
    await document.fonts.ready;
    for (let round = 0; round < 20; round++) {
      const running = document.getAnimations().filter((a) =>
        a.playState !== 'finished' && a.effect?.getComputedTiming().iterations !== Infinity);
      if (!running.length) break;
      await Promise.all(running.map((a) => a.finished.catch(() => {})));
    }
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
  })()`);
}

/** One Chrome per viewport, shared by every capture so all builds render in the same raster mode. */
async function openBrowser(width, height) {
  const chrome = await launchChrome({
    profileDir: mkdtempSync(join(tmpdir(), 'cmp-')),
    width,
    height,
  });
  const { client } = chrome;
  await client.send('Page.enable');
  await client.send('Network.enable');
  await client.send('Network.setCacheDisabled', { cacheDisabled: true });
  await client.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 700,
  });
  return chrome;
}

async function capture(cwd, label, width, chrome) {
  // Refuses a busy port and verifies that this checkout's own dist build is what gets served.
  const fixture = await startFixture(cwd, [], label);
  const { client } = chrome;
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
    await settle(ev);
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
  try {
    await fixture.verify(); // the same process served this build for every capture
  } finally {
    await fixture.stop(); // process tree gone and port released before the next checkout starts
  }
  return { results, served: fixture.expected };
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
      const p = px(x), q = px(y); let diff = 0, x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;
      for (let i = 0; i < p.length; i += 4) if (p[i] !== q[i] || p[i+1] !== q[i+1] || p[i+2] !== q[i+2]) {
        diff++; const k = i / 4, cx = k % x.width, cy = Math.floor(k / x.width);
        x0 = Math.min(x0, cx); y0 = Math.min(y0, cy); x1 = Math.max(x1, cx); y1 = Math.max(y1, cy);
      }
      return { diffPixels: diff, total: x.width * x.height, ...(diff ? { bbox: [x0, y0, x1, y1] } : {}) };
    })()`,
  });
  await chrome.close();
  return r.result.value;
}

// Acceptance criteria, fixed before measuring. Per viewport, one browser captures every state in the
// order baseline, candidate, baseline, candidate, so each build is captured twice in the same
// raster environment. No pixel tolerance is applied anywhere. Per state:
//   pass          all four captures have identical visible text and are pixel-identical
//   fail          a stable difference: each build matches its own repeat, but the builds differ
//                 (visible text, or pixels)
//   inconclusive  a build does not match its own repeat, so a difference cannot be attributed
// Exit status: 1 if any state fails; otherwise 2 if any state is inconclusive; otherwise 0.
// Both fixtures must also be verified (SHA-256 of served assets) to serve their own dist build.
const CRITERIA = [
  'each fixture verified to serve its own checkout dist build, before and after its captures',
  'pass: visible text identical and screenshots pixel-identical across all four captures (no tolerance)',
  'fail (exit 1): stable difference, each build reproduces itself but the builds differ',
  'inconclusive (exit 2): a build does not reproduce its own screenshot within the same browser',
];
const states = [];
const builds = {};
for (const [width, height] of [
  [1280, 900],
  [390, 844],
]) {
  const chrome = await openBrowser(width, height);
  let b1, c1, b2, c2;
  try {
    b1 = await capture(BASELINE, 'v10', width, chrome);
    c1 = await capture(CANDIDATE, 'v11', width, chrome);
    b2 = await capture(BASELINE, 'v10-repeat', width, chrome);
    c2 = await capture(CANDIDATE, 'v11-repeat', width, chrome);
  } finally {
    await chrome.close();
  }
  builds.baseline = { dir: resolve(BASELINE), served: b1.served };
  builds.candidate = { dir: resolve(CANDIDATE), served: c1.served };
  for (const step of steps) {
    const [a1, a2, x1, x2] = [b1, b2, c1, c2].map((run) => run.results[step.name]);
    const baselineStable = a1.text === a2.text && a1.png === a2.png;
    const candidateStable = x1.text === x2.text && x1.png === x2.png;
    const textSame = a1.text === x1.text;
    const pixels = a1.png === x1.png ? { diffPixels: 0 } : await pixelDiff(a1.png, x1.png);
    const pixelIdentical = pixels.diffPixels === 0 && a2.png === x2.png;
    const verdict =
      textSame && pixelIdentical && baselineStable && candidateStable
        ? 'pass'
        : baselineStable && candidateStable
          ? 'fail'
          : 'inconclusive';
    states.push({
      viewport: `${width}x${height}`,
      state: step.name,
      verdict,
      baselineStable,
      candidateStable,
      textSame,
      ...pixels,
    });
    if (!textSame)
      writeFileSync(
        join(OUT, `text-${width}-${step.name}.json`),
        JSON.stringify({ v10: a1.text, v11: x1.text }, null, 1),
      );
  }
}
const failed = states.filter((item) => item.verdict === 'fail');
const inconclusive = states.filter((item) => item.verdict === 'inconclusive');
const outcome = failed.length ? 'FAIL' : inconclusive.length ? 'INCONCLUSIVE' : 'PASS';
console.table(states);
console.log(
  `baseline  ${builds.baseline.dir}  ${builds.baseline.served.map((a) => a.path + ' ' + a.sha256.slice(0, 12)).join('  ')}`,
);
console.log(
  `candidate ${builds.candidate.dir}  ${builds.candidate.served.map((a) => a.path + ' ' + a.sha256.slice(0, 12)).join('  ')}`,
);
console.log(
  `${outcome}: ${states.length - failed.length - inconclusive.length} pass, ${failed.length} fail, ${inconclusive.length} inconclusive of ${states.length} states`,
);
writeFileSync(
  join(OUT, 'report.json'),
  JSON.stringify({ criteria: CRITERIA, outcome, builds, states }, null, 2),
);
process.exitCode = failed.length ? 1 : inconclusive.length ? 2 : 0;
