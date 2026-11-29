// Rendered interaction and accessibility tests. Run with `npm run test:ui` after `npm run build`.
// Uses the loopback fixture (synthetic data, no external calls, no quota) and headless local Chrome.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { setTimeout as sleep } from 'node:timers/promises';
import { openApp, requirements } from './harness.mjs';

const missing = requirements() ?? false;
let app;

before(async () => {
  if (!missing) app = await openApp();
});
after(async () => {
  await app?.close();
});

const q = (selector) => `document.querySelector(${JSON.stringify(selector)})`;
const text = (selector) => app.evaluate(`${q(selector)}?.textContent.trim() ?? null`);
const attr = (selector, name) =>
  app.evaluate(`${q(selector)}?.getAttribute(${JSON.stringify(name)}) ?? null`);
const click = (selector) => app.evaluate(`${q(selector)}.click()`);
/** Selects the radio button whose visible label is `label` within the named group. */
const choose = (name, label) =>
  app.evaluate(`[...document.querySelectorAll('input[name=${name}]')]
    .find((input) => input.closest('label').textContent.trim() === ${JSON.stringify(label)}).click()`);
const activeText = () =>
  app.evaluate('document.activeElement?.textContent.trim().replace(/\\s+/g, " ")');

async function chooseArea(id) {
  await app.evaluate(`(() => {
    const select = document.getElementById('locality');
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(select, ${JSON.stringify(id)});
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
}
async function type(selector, value) {
  await app.evaluate(`${q(selector)}.focus()`);
  await app.client.send('Input.insertText', { text: value });
}
async function resetDeviceChoices() {
  await app.evaluate(`document.querySelector('.location-actions').open = true`);
  await app.evaluate(
    `[...document.querySelectorAll('.location-menu button')].find((b) => b.textContent.includes('Reset')).click()`,
  );
}
function assertNoViolations(violations, where) {
  assert.deepEqual(violations, [], `${where}: ${JSON.stringify(violations, null, 2)}`);
}

test(
  'axe-core finds no WCAG 2.2 A/AA violations on home, empty forms, validation and result states',
  { skip: missing },
  async () => {
    await app.goto('/');
    assertNoViolations(await app.axe(), 'home');

    await app.goto('/outdoor');
    assertNoViolations(await app.axe(), 'outdoor form');
    await click('#main form button[type=submit]');
    await app.waitFor(
      `${q('#main div:not([hidden]) .request-status')}.textContent.includes('Choose')`,
    );
    assertNoViolations(await app.axe(), 'outdoor validation');
    await chooseArea('dadar');
    await choose('outdoor-activity', 'Walking');
    await click('div:not([hidden]) > section form button[type=submit]');
    await app.waitFor(`${q('div:not([hidden]) .journey-result')}`, 'outdoor result');
    assertNoViolations(await app.axe(), 'outdoor result');

    await app.goto('/home-air');
    assertNoViolations(await app.axe(), 'home form');
    await click('div:not([hidden]) > section form button[type=submit]');
    await app.waitFor(
      `${q('div:not([hidden]) > section form .request-status')}.textContent.includes('Choose a household')`,
    );
    assertNoViolations(await app.axe(), 'home validation');
    await choose('home-activity', 'Cooking');
    await click('div:not([hidden]) > section form button[type=submit]');
    await app.waitFor(`${q('div:not([hidden]) .journey-result')}`, 'home result');
    assertNoViolations(await app.axe(), 'home result');

    await app.goto('/community');
    assertNoViolations(await app.axe(), 'community form');
    await click('div:not([hidden]) > section form button[type=submit]');
    assertNoViolations(await app.axe(), 'community validation');
    await choose('community-scenario', 'Construction dust');
    await type('div:not([hidden]) form textarea', 'Dust escapes from the site gate.');
    await click('div:not([hidden]) > section form button[type=submit]');
    await app.waitFor(`${q('.advisory-editor textarea')}?.value`, 'community advisory');
    assertNoViolations(await app.axe(), 'community result');
  },
);

test(
  'accessibility audits run only after the choice colour transition has finished',
  { skip: missing },
  async () => {
    await app.goto('/community');
    await choose('community-scenario', 'Waste burning');
    // Selecting a chip starts 120 ms background and colour transitions; mid-way, the interpolated
    // colours have low contrast. Audits must measure the settled state users actually see.
    const running = await app.runningAnimations();
    assert.ok(
      running.some(([property]) => property === 'background-color' || property === 'color'),
      'a chip colour transition is running immediately after selection',
    );
    assert.ok((await app.settle()) > 0, 'settle waited for the running transitions');
    assert.deepEqual(await app.runningAnimations(), []);
    assertNoViolations(await app.axe(), 'community chip after transition');
  },
);

test(
  'content reflows at a 320 CSS pixel viewport without horizontal scrolling',
  { skip: missing },
  async () => {
    // Automated proxy for WCAG 1.4.10 (equivalent to 400% zoom of a 1280px window).
    // It is not a substitute for the owner-deferred manual 200% zoom review.
    await app.client.send('Emulation.setDeviceMetricsOverride', {
      width: 320,
      height: 640,
      deviceScaleFactor: 1,
      mobile: true,
    });
    try {
      for (const path of ['/', '/outdoor', '/home-air', '/community']) {
        await app.goto(path);
        const overflow = await app.evaluate(
          'document.documentElement.scrollWidth - document.documentElement.clientWidth',
        );
        assert.ok(overflow <= 0, `${path} overflows horizontally by ${overflow}px`);
      }
    } finally {
      await app.client.send('Emulation.setDeviceMetricsOverride', {
        width: 1280,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
    }
  },
);

test(
  'keyboard users can skip to content, open a feature, land on its heading and return',
  { skip: missing },
  async () => {
    await app.goto('/');
    await app.waitFor(`document.activeElement === document.body`, 'page ready for keyboard input');
    await app.key('Tab');
    await app.waitFor(`document.activeElement.matches('a.skip')`, 'Tab reaches the skip link');
    assert.equal(await activeText(), 'Skip to content');
    await app.key('Enter');
    await app.waitFor(`document.activeElement.id === 'main'`, 'skip link moves focus to main');

    await app.evaluate(`${q('a.feature-card[href="/home-air"]')}.focus()`);
    await app.key('Enter');
    await app.waitFor(`location.pathname === '/home-air'`);
    await app.waitFor(`document.activeElement.tagName === 'H1'`, 'focus on feature heading');
    assert.equal(await activeText(), 'Breathe easier at home');

    // Radio choices are reachable and operable from the keyboard.
    await app.evaluate(`${q('input[name=home-activity]')}.focus()`);
    await app.key('ArrowDown');
    await app.waitFor(
      `document.activeElement.checked && document.activeElement.closest('label').textContent.trim() === 'Cooking'`,
      'ArrowDown selects the next activity',
    );

    await app.evaluate(`${q('a.back')}.focus()`);
    await app.key('Enter');
    await app.waitFor(`location.pathname === '/'`);
    await app.waitFor(`document.activeElement.tagName === 'H1'`, 'focus on home heading');
    assert.match(await activeText(), /What would you like/);
  },
);

test(
  'blocked submissions link the reason to the incomplete field until it is completed',
  { skip: missing },
  async () => {
    const sent = app.advice.length;
    for (const [path, group, label] of [
      ['/home-air', 'home-activity', 'Cooking'],
      ['/outdoor', 'outdoor-activity', 'Jogging'],
    ]) {
      await app.goto(path);
      const form = 'div:not([hidden]) > section form';
      await click(`${form} button[type=submit]`);
      await app.waitFor(`${q(`${form} fieldset`)}.hasAttribute('aria-describedby')`);
      const statusId = await attr(`${form} .request-status`, 'id');
      assert.ok(statusId, `${path} status message has an id`);
      assert.match(await text(`${form} .request-status`), /Choose/);
      assert.equal(await attr(`${form} fieldset`, 'aria-describedby'), statusId);
      await choose(group, label);
      await app.waitFor(`!${q(`${form} fieldset`)}.hasAttribute('aria-describedby')`);
      assert.equal(app.advice.length, sent, 'blocked submissions send nothing');
    }

    await app.goto('/community');
    const form = 'div:not([hidden]) > section form';
    await click(`${form} button[type=submit]`);
    await app.waitFor(`${q(`${form} fieldset`)}.hasAttribute('aria-describedby')`);
    const statusId = await attr(`${form} .request-status`, 'id');
    assert.equal(await attr(`${form} fieldset`, 'aria-describedby'), statusId);
    assert.equal(
      await attr(`${form} textarea`, 'aria-describedby'),
      `description-count ${statusId}`,
    );
    await type(`${form} textarea`, 'Burning near the lane.');
    await app.waitFor(
      `${q(`${form} textarea`)}.getAttribute('aria-describedby') === 'description-count'`,
    );
    assert.equal(await attr(`${form} textarea`, 'aria-invalid'), 'false');
    await type(`${form} textarea`, 'x'.repeat(500));
    await app.waitFor(`${q(`${form} textarea`)}.getAttribute('aria-invalid') === 'true'`);
    assert.match(await text('#description-count'), /Please shorten/);
    assert.equal(app.advice.length, sent, 'blocked submissions send nothing');
  },
);

test(
  'repeated submits while a request is pending send exactly one request',
  { skip: missing },
  async () => {
    await app.goto('/community');
    const form = 'div:not([hidden]) > section form';
    await choose('community-scenario', 'Vehicle idling');
    await type(`${form} textarea`, 'Vehicles wait near the school gate.');
    const before = app.advice.length;
    await app.holdRequests('*/api/community');
    try {
      // Two synchronous submits model a fast double activation before React re-renders.
      await app.evaluate(
        `(() => { const f = ${q(form)}; f.requestSubmit(); f.requestSubmit(); })()`,
      );
      const held = await app.nextPaused();
      await app.waitFor(`${q(`${form} button[type=submit]`)}.disabled`);
      assert.equal(await attr(form, 'aria-busy'), 'true');
      assert.equal(await text(`${form} button[type=submit]`), 'Creating your plan…');
      assert.match(await text(`${form} .request-status`), /Preparing actions/);
      await click(`${form} button[type=submit]`);
      await app.key('Enter');
      await sleep(400);
      assert.equal(app.pausedCount(), 0, 'no second request while pending');
      await app.release(held);
      await app.waitFor(`${q('.advisory-editor textarea')}?.value`, 'result after release');
    } finally {
      await app.stopHolding();
    }
    assert.equal(app.advice.length - before, 1);
    assert.equal(await attr(form, 'aria-busy'), 'false');
    assert.equal(await text(`${form} button[type=submit]`), 'Update action plan');
  },
);

test(
  'a response that arrives after a reset is discarded and the form stays usable',
  { skip: missing },
  async () => {
    await app.goto('/home-air');
    const form = 'div:not([hidden]) > section form';
    await choose('home-activity', 'Cleaning');
    await app.holdRequests('*/api/home-advice');
    try {
      await click(`${form} button[type=submit]`);
      const held = await app.nextPaused();
      await app.waitFor(`${q(`${form} button[type=submit]`)}.disabled`);
      await resetDeviceChoices();
      await app.waitFor(`!${q(`${form} button[type=submit]`)}.disabled`, 'reset clears pending');
      assert.equal(await app.evaluate(`${q('input[name=home-activity]:checked')} === null`), true);
      await app.release(held);
      // The stale response must actually arrive, in full and successfully, before we check it was ignored.
      assert.deepEqual(await app.completion(held), { status: 200 });
      await app.settle(); // lets React process the resolved request and paint
      assert.equal(await app.evaluate(`${q('div:not([hidden]) .journey-result')} === null`), true);
      assert.equal(await text(`${form} .request-status`), '');
    } finally {
      await app.stopHolding();
    }
    // A fresh request after the reset still works.
    await choose('home-activity', 'General indoor reduction');
    await click(`${form} button[type=submit]`);
    await app.waitFor(`${q('div:not([hidden]) .journey-result')}`, 'new result');
  },
);

test(
  'changed inputs mark the shown result as based on previous choices',
  { skip: missing },
  async () => {
    await app.goto('/home-air');
    const form = 'div:not([hidden]) > section form';
    await choose('home-activity', 'Purifier use');
    await click(`${form} button[type=submit]`);
    await app.waitFor(`${q('div:not([hidden]) .journey-result')}`);
    assert.equal(await app.evaluate(`${q('div:not([hidden]) .previous-result')} === null`), true);
    await choose('home-activity', 'Cooking');
    await app.waitFor(`${q('div:not([hidden]) .previous-result')}`, 'previous-choices note');
  },
);

test(
  'community advisory edits survive a new draft until the user chooses, and reset clears everything',
  { skip: missing },
  async () => {
    await app.goto('/community');
    const form = 'div:not([hidden]) > section form';
    const editor = '.advisory-editor textarea';
    await choose('community-scenario', 'Common-area cleaning dust');
    await type(`${form} textarea`, 'Dry sweeping in the stairwell.');
    await click(`${form} button[type=submit]`);
    await app.waitFor(`${q(editor)}?.value`);
    const original = await app.evaluate(`${q(editor)}.value`);
    assert.ok(original.length > 20);

    await app.evaluate(
      `(() => { const e = ${q(editor)}; e.focus(); e.setSelectionRange(e.value.length, e.value.length); })()`,
    );
    await app.client.send('Input.insertText', { text: ' Thank you, neighbours.' });
    const edited = original + ' Thank you, neighbours.';
    assert.equal(await app.evaluate(`${q(editor)}.value`), edited);

    await click(`${form} button[type=submit]`);
    await app.waitFor(`${q('.replacement-review')}`, 'replacement review');
    assert.equal(await app.evaluate(`${q(editor)}.value`), edited, 'edits preserved');
    await app.evaluate(
      `[...document.querySelectorAll('.replacement-review button')].find((b) => b.textContent === 'Keep my edits').click()`,
    );
    await app.waitFor(`!${q('.replacement-review')}`);
    assert.equal(await app.evaluate(`${q(editor)}.value`), edited);

    await click(`${form} button[type=submit]`);
    await app.waitFor(`${q('.replacement-review')}`);
    await app.evaluate(
      `[...document.querySelectorAll('.replacement-review button')].find((b) => b.textContent === 'Replace advisory').click()`,
    );
    await app.waitFor(`!${q('.replacement-review')}`);
    assert.equal(await app.evaluate(`${q(editor)}.value`), original);

    await resetDeviceChoices();
    await app.waitFor(`!${q(editor)}`, 'advisory editor removed');
    assert.equal(await app.evaluate(`${q(`${form} textarea`)}.value`), '');
    assert.equal(
      await app.evaluate(`${q('input[name=community-scenario]:checked')} === null`),
      true,
    );
    assert.equal(await app.evaluate(`document.getElementById('locality').value`), '');
  },
);
