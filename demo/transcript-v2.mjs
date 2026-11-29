// Transcript for an edit with per-item cue overrides and narration: node demo/transcript-v2.mjs <edit> <narration.txt> <out.md>
import { readFileSync, writeFileSync } from 'node:fs';
const [name, narrationFile, out] = process.argv.slice(2);
const edit = JSON.parse(readFileSync(`demo/edits/${name}.json`, 'utf8'));
const narration = readFileSync(narrationFile, 'utf8')
  .trim()
  .split(/\n\s*\n/)
  .map((s) => s.trim());
const fmt = (ms) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
let T = 0,
  last = '';
const panel = [];
for (const item of edit.items) {
  const d = item.ms ?? item.to - item.from;
  const text =
    item.type === 'title'
      ? `Card: **${item.headline || 'smogshift'}**. ${String(item.points || item.subtitle || '')
          .split('\n')
          .join(' · ')}`
      : `${item.cue.section} · ${item.cue.step}: **${item.cue.title}**. ${item.cue.body}`;
  if (text !== last) panel.push(`**${fmt(T)}** — ${text}`);
  last = text;
  T += d;
}
const spoken = edit.audio.map((a, i) => `**${fmt(a.at)}** — ${narration[i]}`);
writeFileSync(
  out,
  `# SmogShift demo video (v2) — transcript

Narrated with Google AI Studio text-to-speech; the same points appear in the right-hand panel. The left side is the live deployed app (smogshift.akshaytelange.workers.dev) recorded on 29 November 2026; held frames are genuine recorded frames. "Riya" is an illustrative resident; inputs and results are real. Duration ${fmt(T)}.

## Narration

${spoken.join('\n\n')}

## On-screen panel and cards

${panel.join('\n\n')}
`,
);
console.log(`${spoken.length} narration lines, ${panel.length} panel entries, ${fmt(T)} -> ${out}`);
