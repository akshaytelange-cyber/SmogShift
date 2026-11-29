// Writes a timestamped transcript of on-screen panel text for an edit: node demo/transcript.mjs <edit> <out.md>
import { readFileSync, writeFileSync } from 'node:fs';
const [name, out] = process.argv.slice(2);
const edit = JSON.parse(readFileSync(`demo/edits/${name}.json`, 'utf8'));
const tl = {};
const lines = [];
let T = 0;
const fmt = (ms) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
for (const item of edit.items) {
  if (item.type === 'title') {
    lines.push(`**${fmt(T)}** — Title card: smogshift. ${item.subtitle}`);
    T += item.ms;
    continue;
  }
  const t = (tl[item.take] ??= JSON.parse(
    readFileSync(`demo/output/${item.take}/timeline.json`, 'utf8'),
  ));
  if (item.holdAt != null) {
    const c = item.cue;
    lines.push(`**${fmt(T)}** — ${c.section} · ${c.step}: **${c.title}**. ${c.body}`);
    T += item.ms;
    continue;
  }
  const from = item.from ?? 0,
    to = item.to ?? t.durationMs;
  const before = t.cues.filter((c) => c.t <= from).at(-1);
  for (const c of [before, ...t.cues.filter((c) => c.t > from && c.t < to)].filter(Boolean))
    lines.push(
      `**${fmt(T + Math.max(0, c.t - from))}** — ${c.section} · ${c.step}: **${c.title}**. ${c.body}`,
    );
  T += to - from;
}
writeFileSync(
  out,
  `# SmogShift demo video — transcript\n\nThe video has no audio. All explanatory text appears in the right-hand panel; the left side is the live deployed app (smogshift.akshaytelange.workers.dev) recorded on 29 November 2026. Duration ${fmt(T)}.\n\n${lines.join('\n\n')}\n`,
);
console.log(`${lines.length} entries, ${fmt(T)} -> ${out}`);
