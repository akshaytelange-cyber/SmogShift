// Decodes a rendered video's audio track in Chrome and reports speech onsets vs planned clip times.
// Usage: node demo/verify-audio.mjs <video.mp4> <edit-name>
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { launchChrome } from './lib/cdp.mjs';
const [file, editName] = process.argv.slice(2);
const edit = JSON.parse(readFileSync(`demo/edits/${editName}.json`, 'utf8'));
const server = createServer((q, r) => {
  if (q.url === '/') {
    r.writeHead(200, { 'Content-Type': 'text/html' });
    return r.end('<video id=v src="/v" muted></video>');
  }
  r.writeHead(200, { 'Content-Type': 'video/mp4', 'Content-Length': statSync(file).size });
  r.end(readFileSync(file));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const c = await launchChrome({
  profileDir: resolve('demo/.profiles/inspect'),
  width: 800,
  height: 600,
});
await c.client.send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
await new Promise((r) => setTimeout(r, 1500));
const res = await c.client.send('Runtime.evaluate', {
  awaitPromise: true,
  returnByValue: true,
  expression: `(async()=>{
  const v=document.getElementById('v'); await new Promise(r=>v.readyState>=1?r():v.onloadedmetadata=r);
  const buf=await (await fetch('/v')).arrayBuffer(); const ctx=new OfflineAudioContext(1,48000,48000); const a=await ctx.decodeAudioData(buf);
  const d=a.getChannelData(0), win=Math.round(a.sampleRate*0.02), env=[]; for(let i=0;i+win<=d.length;i+=win){let s=0;for(let j=0;j<win;j++)s+=d[i+j]*d[i+j];env.push(Math.sqrt(s/win));}
  const thr=Math.max(...env)*0.04, onsets=[]; let quiet=999; env.forEach((e,k)=>{ if(e<thr) quiet++; else { if(quiet>=25) onsets.push(+(k*0.02).toFixed(2)); quiet=0; } });
  return {videoDuration:v.duration,w:v.videoWidth,h:v.videoHeight,audioDuration:a.duration,channels:a.numberOfChannels,rate:a.sampleRate,onsets};})()`,
});
await c.close();
server.close();
const r = res.result.value;
console.log({
  videoDuration: r.videoDuration,
  size: `${r.w}x${r.h}`,
  audioDuration: r.audioDuration,
  channels: r.channels,
  rate: r.rate,
});
const planned = edit.audio.map((a) => a.at / 1000);
console.log('speech onsets found:', r.onsets.length);
planned.forEach((p, i) => {
  const near = r.onsets.reduce((b, o) => (Math.abs(o - p) < Math.abs(b - p) ? o : b), Infinity);
  console.log(
    `vo-${String(i + 1).padStart(2, '0')} planned ${p.toFixed(2)} s, detected ${near} s, offset ${(near - p).toFixed(2)} s`,
  );
});
