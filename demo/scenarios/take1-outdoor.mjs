// Take 1 (live): introduction, Outdoor edge case, Walking result, then Children's play to show the
// AI response changing with one input. Uses 2 AI results = 4 Gemini requests in the recording session.
import { submitAndWait, fallbackCue } from './common.mjs';
const S = 'Outdoor planner';

export default async function take1(d) {
  await d.goto('/');
  d.panel({
    section: 'Introduction',
    step: 'Mumbai prototype',
    title: 'Air-quality decisions, explained',
    body: 'Plan an outing, act at home or raise a local issue. No sign-up: choose an area once.',
  });
  await d.sleep(3500);
  await d.select('header select', 'Bandra West');
  await d.sleep(1500);

  await d.click('a[href="/outdoor"]', { after: 500 });
  d.panel({
    section: S,
    step: 'Input check',
    title: 'Validated before sending',
    body: 'Submitting without an activity is stopped in the browser. Nothing is sent.',
  });
  await d.click('text=Find places and times', { after: 300 });
  await d.waitForText('Choose a Mumbai area above and an activity first.', 5000);
  await d.sleep(2500);

  d.panel({
    section: S,
    step: '01 / Input',
    title: 'Plan an outing',
    body: 'Walking in Bandra West, within 5 km straight-line distance, for the rest of today.',
  });
  await d.click('text=Walking', { after: 600 });
  await d.click('text=Time and travel', { after: 400 });
  await d.select('label=Discovery radius', '5 km');
  await d.sleep(2200);

  d.panel({
    section: S,
    step: '02 / GenAI',
    title: 'Contextual reasoning',
    body: 'Gemini receives the activity, travel preferences, regional forecast and mapped places, and explains which options fit.',
  });
  const first = await submitAndWait(d, 'text=Find places and times', '/api/outdoor');
  if (first === 'ai') {
    d.panel({
      section: S,
      step: '03 / Result',
      title: 'Make an informed decision',
      body: 'Precautions come first. The labelled AI explanation names places that suit walking.',
    });
    await d.scrollTo('text=AI explanation for your choices', 0.3);
    await d.sleep(7000);
    if (await d.has('exhaust')) {
      d.panel({
        section: S,
        step: 'Travel impact',
        title: 'Walking adds no exhaust',
        body: 'As the AI explanation notes, walking itself produces no vehicle exhaust. That is not a claim about your exposure or the route.',
      });
      await d.sleep(5000);
    }
  } else {
    d.panel(fallbackCue(S, first));
    await d.sleep(4000);
  }
  if (await d.has('Places to consider')) {
    d.panel({
      section: S,
      step: '03 / Result',
      title: 'Real places, honest distances',
      body: 'Ranked by activity fit and straight-line proximity, not route distance or walking suitability. Unknown hours and access are flagged.',
    });
    await d.scrollTo('text=Places to consider', 0.25);
    await d.sleep(5000);
  }
  if (await d.has('Consider a shorter outing, postponement or an appropriate indoor activity')) {
    d.panel({
      section: S,
      step: 'Your choice',
      title: 'Adjust, not just avoid',
      body: 'Precautions suggest a shorter outing, a later time or an indoor alternative, without treating any number as safe.',
    });
    await d.scrollTo('text=Consider a shorter outing', 0.35);
    await d.sleep(3500);
  }
  if (await d.has('Environmental evidence and limits')) {
    d.panel({
      section: S,
      step: 'Evidence',
      title: 'Model estimate, not a reading',
      body: 'Regional PM2.5 from Copernicus CAMS via Open-Meteo, about a 45 km grid. Not a station or park measurement.',
    });
    await d.click('text=Environmental evidence and limits', { after: 300 });
    await d.sleep(4500);
  }

  d.panel({
    section: S,
    step: '04 / Change one input',
    title: 'Same plan, new activity',
    body: "Only the activity changes to children's play. Watch the shortlist and explanation update.",
  });
  await d.click('text=Children', { after: 700 });
  const second = await submitAndWait(d, 'text=Update plan', '/api/outdoor');
  if (second === 'ai') {
    d.panel({
      section: S,
      step: '05 / Result',
      title: 'The AI response follows your input',
      body: "Places and explanation now reflect children's play, from the same deterministic shortlist rules.",
    });
    await d.scrollTo('text=AI explanation for your choices', 0.3);
    await d.sleep(7000);
    await d.scrollTo('text=Places to consider', 0.25);
    await d.sleep(3500);
  } else {
    d.panel(fallbackCue(S, second));
    await d.sleep(4000);
  }
}
