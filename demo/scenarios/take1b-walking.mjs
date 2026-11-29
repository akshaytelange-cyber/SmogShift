// Recovery take (live, same recording profile): Walking again after Children's play, to show the
// AI explanation changing with one input. Uses 1 AI result = 2 Gemini requests.
import { submitAndWait, fallbackCue } from './common.mjs';
const S = 'Outdoor planner';

export default async function take1b(d) {
  await d.goto('/outdoor');
  await d.select('header select', 'Bandra West');
  d.panel({
    section: S,
    step: '04 / Change one input',
    title: 'Back to walking',
    body: "Same area, radius and time range. Only the activity changes from children's play to walking.",
  });
  await d.click('text=Walking', { after: 600 });
  await d.click('text=Time and travel', { after: 400 });
  await d.select('label=Discovery radius', '5 km');
  await d.sleep(2000);
  d.panel({
    section: S,
    step: '02 / GenAI',
    title: 'Contextual reasoning',
    body: 'Gemini receives the activity, travel preferences, regional forecast and mapped places, and explains which options fit.',
  });
  const result = await submitAndWait(d, 'text=Find places and times', '/api/outdoor');
  if (result === 'ai') {
    d.panel({
      section: S,
      step: '05 / Result',
      title: 'The AI response follows your input',
      body: "The explanation now addresses walking rather than children's play, from the same deterministic shortlist rules.",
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
    await d.scrollTo('text=Places to consider', 0.25);
    await d.sleep(3500);
  } else {
    d.panel(fallbackCue(S, result));
    await d.sleep(4000);
  }
}
