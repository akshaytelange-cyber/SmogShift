// Take 2 (live, at least 65 minutes after take 1's first submission, same profile):
// Home airing out, Previous choices label, Community long-text refusal, construction dust advisory.
// Uses 2 AI results = 4 Gemini requests in the recording session.
import { submitAndWait, fallbackCue } from './common.mjs';
const H = 'Home air advisor',
  C = 'Community assistant';
const LONG = 'Dust from the uncovered sand pile blows across the lane every afternoon. '
  .repeat(7)
  .slice(0, 501);

export default async function take2(d) {
  await d.goto('/');
  await d.click('a[href="/home-air"]', { after: 500 });
  d.panel({
    section: H,
    step: '01 / Input',
    title: 'Act at home',
    body: 'Choose what you are doing. Equipment details are optional.',
  });
  await d.click('text=Airing out', { after: 600 });
  await d.sleep(1800);

  d.panel({
    section: H,
    step: '02 / GenAI',
    title: 'Grounded advice',
    body: 'Gemini combines your activity with the regional forecast and selects from reviewed actions only.',
  });
  const home = await submitAndWait(d, 'text=Get home air advice', '/api/home-advice');
  if (await d.has('If you can choose when to air out')) {
    const noForecast = await d.has('No current regional forecast is available');
    const similar = await d.has('Little change expected');
    d.panel(
      noForecast
        ? {
            section: H,
            step: '03 / Result',
            title: 'No forecast, no guess',
            body: 'No current regional forecast was available, so the app does not compare times.',
          }
        : similar
          ? {
              section: H,
              step: '03 / Result',
              title: 'Timing makes little difference',
              body: 'Regional estimates stay similar over the next 12 hours, and the app says so.',
            }
          : {
              section: H,
              step: '03 / Result',
              title: 'When to air out',
              body: 'A comparatively lower regional estimate in the next 12 hours, from model time steps.',
            },
    );
    await d.scrollTo('text=If you can choose when to air out', 0.3);
    await d.sleep(5000);
  }
  if (home === 'ai') {
    d.panel({
      section: H,
      step: '03 / Result',
      title: 'Practical steps, explained',
      body: 'Reviewed steps with a labelled AI explanation. Indoor air is never claimed as measured.',
    });
    await d.scrollTo('text=AI explanation for your choices', 0.3);
    await d.sleep(6500);
  } else {
    d.panel(fallbackCue(H, home));
    await d.sleep(4000);
  }
  if (await d.has('Reduce avoidable indoor pollution sources first')) {
    const free = await d.has('No purchase needed');
    d.panel({
      section: H,
      step: 'Indoor air',
      title: 'Start with the source',
      body: `Cut avoidable indoor sources and keep necessary ventilation${free ? '. No purchase needed.' : '.'}`,
    });
    await d.scrollTo('text=Reduce avoidable indoor pollution sources first', 0.35);
    await d.sleep(4000);
  }

  d.panel({
    section: H,
    step: 'Inputs changed',
    title: 'Results stay honest',
    body: 'Changing an input without updating labels the earlier result as previous choices.',
  });
  await d.click('text=Cooking', { after: 400 });
  await d.waitForText('Previous choices', 5000).catch(() => {});
  await d.scrollTo('text=Previous choices', 0.4).catch(() => {});
  await d.sleep(2500);

  await d.click('text=← Back to home', { after: 400 });
  await d.click('a[href="/community"]', { after: 500 });
  d.panel({
    section: C,
    step: '01 / Input',
    title: 'Raise a local issue',
    body: 'Pick a scenario and describe it in up to 500 characters.',
  });
  await d.click('text=Construction dust', { after: 500 });
  await d.click('label=Describe what you noticed', { after: 200 });
  d.panel({
    section: C,
    step: 'Input check',
    title: 'Too long is refused',
    body: 'A 501-character report is stopped before any request is sent.',
  });
  await d.paste(LONG);
  await d.click('text=Create an action plan', { after: 300 });
  await d
    .waitForText('Choose a scenario and describe it in up to 500 characters.', 5000)
    .catch(() => {});
  await d.sleep(2500);

  d.panel({
    section: C,
    step: '01 / Input',
    title: 'Raise a local issue',
    body: 'A short, factual description of what was noticed.',
  });
  await d.click('label=Describe what you noticed', { after: 150 });
  await d.selectAll();
  await d.type(
    'An uncovered sand pile at the corner site blows dust across the lane every afternoon.',
  );
  await d.sleep(2000);

  d.panel({
    section: C,
    step: '02 / GenAI',
    title: 'Draft, not dispatch',
    body: 'Gemini selects reviewed actions and drafts a polite advisory. Nothing is sent automatically.',
  });
  const community = await submitAndWait(d, 'text=Create an action plan', '/api/community');
  if (community === 'ai') {
    d.panel({
      section: C,
      step: '03 / Result',
      title: 'Who can act',
      body: 'Actions you can take and requests for the responsible party, with an AI explanation.',
    });
    await d.scrollTo('text=AI explanation for your choices', 0.3);
    await d.sleep(5500);
  } else {
    d.panel(fallbackCue(C, community));
    await d.sleep(4000);
  }
  if (await d.has('Ask the contractor to contain dusty materials')) {
    d.panel({
      section: C,
      step: 'Direct impact',
      title: 'Fix it at the source',
      body: 'Covering materials and controlled dampening can reduce dust becoming airborne. The request goes to the party who can act.',
    });
    await d.scrollTo('text=Ask the contractor to contain dusty materials', 0.35);
    await d.sleep(4000);
  }
  if (await d.has('Advisory — edit before sharing')) {
    d.panel({
      section: C,
      step: '03 / Result',
      title: 'Edit, copy, share yourself',
      body: 'The advisory is editable. Copy it and send it through your own channel.',
    });
    await d.scrollTo('label=Advisory', 0.4);
    await d.click('label=Advisory', { after: 150 });
    await d.key('End', 'End', 35);
    await d.type('\n\nRegards, residents of the lane');
    await d.click('text=Copy advisory', { after: 300 });
    await d.sleep(5500);
  }

  d.panel({
    section: 'How it works',
    step: 'Built for zero cost',
    title: 'Safe by design',
    body: 'Cloudflare Worker and D1 on free plans. Every AI call is reserved against persistent quotas first. Code owns the data; Gemini explains.',
  });
  await d.sleep(5000);
}
