// Splits a single narration WAV (16-bit PCM) into N clips at its N-1 longest pauses.
// Usage: node demo/vo-split.mjs <input.wav> <clips> [--write]
// Prints speech segments and gaps; with --write saves demo/audio/vo-01.wav ... (trimmed of edge silence).
import { readFileSync, writeFileSync } from 'node:fs';
const [input, nArg] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const write = process.argv.includes('--write');
const prefix = (process.argv.find((a) => a.startsWith('--prefix=')) || '--prefix=vo').slice(9);
const n = Number(nArg || 11);
const buf = readFileSync(input);
// Parse RIFF chunks
let off = 12,
  fmt,
  data;
while (off < buf.length - 8) {
  const id = buf.toString('ascii', off, off + 4),
    size = buf.readUInt32LE(off + 4);
  if (id === 'fmt ')
    fmt = {
      channels: buf.readUInt16LE(off + 10),
      rate: buf.readUInt32LE(off + 12),
      bits: buf.readUInt16LE(off + 22),
    };
  if (id === 'data') {
    data = buf.subarray(off + 8, off + 8 + size);
    break;
  }
  off += 8 + size + (size % 2);
}
if (!fmt || fmt.bits !== 16) throw new Error('Expected 16-bit PCM WAV');
const samples = data.length / 2 / fmt.channels,
  dur = samples / fmt.rate;
const win = Math.round(fmt.rate * 0.02),
  rms = [];
for (let i = 0; i + win <= samples; i += win) {
  let s = 0;
  for (let j = 0; j < win; j++) {
    const v = data.readInt16LE((i + j) * 2 * fmt.channels) / 32768;
    s += v * v;
  }
  rms.push(Math.sqrt(s / win));
}
const peak = Math.max(...rms),
  thr = Math.max(0.01, peak * 0.04);
const gaps = [];
let start = null;
rms.forEach((v, k) => {
  if (v < thr) {
    if (start === null) start = k;
  } else if (start !== null) {
    gaps.push([start * 0.02, k * 0.02]);
    start = null;
  }
});
if (start !== null) gaps.push([start * 0.02, rms.length * 0.02]);
const inner = gaps.filter(([a, b]) => a > 0.05 && b < dur - 0.05);
// --at=t1,t2,... picks the pause nearest each given time (use when paragraph and sentence pauses are similar).
const atArg = process.argv.find((a) => a.startsWith('--at='));
const cuts = atArg
  ? atArg
      .slice(5)
      .split(',')
      .map(Number)
      .map((t) =>
        inner.reduce((best, g) =>
          Math.abs((g[0] + g[1]) / 2 - t) < Math.abs((best[0] + best[1]) / 2 - t) ? g : best,
        ),
      )
  : [...inner]
      .sort((x, y) => y[1] - y[0] - (x[1] - x[0]))
      .slice(0, n - 1)
      .sort((x, y) => x[0] - y[0]);
console.log(`duration ${dur.toFixed(2)} s, rate ${fmt.rate}, threshold ${thr.toFixed(4)}`);
console.log(
  'longest pauses used as boundaries:',
  cuts.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)} (${(b - a).toFixed(2)} s)`).join(', '),
);
const shortestKept = [...inner].sort((x, y) => y[1] - y[0] - (x[1] - x[0]))[n - 1];
if (shortestKept)
  console.log(
    `next-longest pause (inside a clip): ${(shortestKept[1] - shortestKept[0]).toFixed(2)} s at ${shortestKept[0].toFixed(2)}`,
  );
const lead = gaps[0] && gaps[0][0] <= 0.05 ? gaps[0][1] : 0;
const tail = gaps.at(-1) && gaps.at(-1)[1] >= dur - 0.05 ? gaps.at(-1)[0] : dur;
const bounds = [lead, ...cuts.flatMap(([a, b]) => [a, b]), tail];
const clips = [];
for (let k = 0; k < n; k++) {
  const a = Math.max(0, bounds[2 * k] - 0.06),
    b = Math.min(dur, bounds[2 * k + 1] + 0.12);
  clips.push({
    clip: `${prefix}-${String(k + 1).padStart(2, '0')}`,
    from: +a.toFixed(3),
    to: +b.toFixed(3),
    seconds: +(b - a).toFixed(2),
  });
}
console.table(clips);
if (write) {
  for (const c of clips) {
    const s0 = Math.round(c.from * fmt.rate),
      s1 = Math.round(c.to * fmt.rate),
      bytes = (s1 - s0) * 2 * fmt.channels;
    const h = Buffer.alloc(44);
    h.write('RIFF', 0);
    h.writeUInt32LE(36 + bytes, 4);
    h.write('WAVE', 8);
    h.write('fmt ', 12);
    h.writeUInt32LE(16, 16);
    h.writeUInt16LE(1, 20);
    h.writeUInt16LE(fmt.channels, 22);
    h.writeUInt32LE(fmt.rate, 24);
    h.writeUInt32LE(fmt.rate * 2 * fmt.channels, 28);
    h.writeUInt16LE(2 * fmt.channels, 32);
    h.writeUInt16LE(16, 34);
    h.write('data', 36);
    h.writeUInt32LE(bytes, 40);
    writeFileSync(
      `demo/audio/${c.clip}.wav`,
      Buffer.concat([h, data.subarray(s0 * 2 * fmt.channels, s1 * 2 * fmt.channels)]),
    );
  }
  writeFileSync(`demo/audio/${prefix}-clips.json`, JSON.stringify(clips, null, 1));
  console.log('wrote', clips.length, 'clips to demo/audio/');
}
