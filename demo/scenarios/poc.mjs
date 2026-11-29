// Proof of concept: home screen and feature navigation only. No form is submitted.
const APP = 'https://smogshift.akshaytelange.workers.dev/';

export default async function poc(d) {
  await d.goto(APP);
  d.caption('SmogShift helps people in Mumbai turn air-quality forecasts into everyday decisions.');
  await d.sleep(1500);
  await d.hover('a[href="/outdoor"]', 900);
  await d.sleep(600);
  await d.hover('a[href="/home-air"]', 700);
  await d.sleep(600);
  await d.hover('a[href="/community"]', 700);
  await d.sleep(800);

  d.caption('No sign-up. Choose a Mumbai area once; it is remembered on this device.');
  await d.click('header select');
  await d.key('ArrowDown', 'ArrowDown', 40);
  await d.key('Enter', 'Enter', 13);
  await d.sleep(1200);

  d.caption('Outdoor Activity Planner: pick an activity and optional time and travel preferences.');
  await d.click('a[href="/outdoor"]');
  await d.sleep(1200);
  await d.click('text=Walking');
  await d.sleep(500);
  await d.click('text=Time and travel');
  await d.sleep(1500);
  d.caption(
    'Proof of concept: inputs are shown, but nothing is submitted, so no AI or quota is used.',
  );
  await d.sleep(2500);
  await d.click('text=← Back to home');
  await d.sleep(1000);

  d.caption('Smart Home Air Advisor: practical steps for what you are doing at home.');
  await d.click('a[href="/home-air"]');
  await d.sleep(1200);
  await d.click('text=Airing out');
  await d.sleep(2000);
  await d.click('text=← Back to home');
  await d.sleep(1000);

  d.caption('Community Clean Air Assistant: describe a local issue and get an editable advisory.');
  await d.click('a[href="/community"]');
  await d.sleep(1200);
  await d.click('text=Construction dust');
  await d.sleep(500);
  await d.click('textarea');
  await d.type('Uncovered sand pile beside the lane.');
  await d.sleep(2000);
  d.caption('');
  await d.click('text=← Back to home');
  await d.sleep(1500);
}
