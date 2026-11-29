// Layout and pacing sample (about 15-20 s). Navigation and inputs only; nothing is submitted.
export default async function sample(d) {
  await d.goto('/');
  d.panel({
    section: 'Introduction',
    step: 'Mumbai prototype',
    title: 'Air-quality decisions, explained',
    body: 'Plan an outing, act at home or raise a local issue. No sign-up: choose an area once.',
  });
  await d.sleep(2200);
  await d.select('header select', 'Bandra West');
  await d.sleep(700);
  await d.click('a[href="/outdoor"]', { after: 500 });
  d.panel({
    section: 'Outdoor planner',
    step: '01 / Input',
    title: 'Plan an outing',
    body: 'Choose an activity, then optional time, travel mode and distance.',
  });
  await d.click('text=Walking', { after: 600 });
  await d.click('text=Time and travel', { after: 500 });
  await d.select('label=Discovery radius', '5 km');
  await d.sleep(600);
  await d.hover('text=Find places and times', 400);
  d.panel({
    section: 'Outdoor planner',
    step: 'Sample only',
    title: 'Inputs ready, not submitted',
    body: 'This layout sample makes no AI request. In the live take, Gemini explains the shortlist next.',
  });
  await d.sleep(2600);
}
