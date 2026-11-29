// Verifies a rendered video plays in Chrome and saves stills: node demo/inspect.mjs <file> <sec,sec,...>
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { launchChrome } from './lib/cdp.mjs';
const file = resolve(process.argv[2]);
const times = (process.argv[3] || '5').split(',').map(Number);
const server = createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end('<video id=v src="/v" muted></video>');
  }
  const size = statSync(file).size,
    m = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
  const start = m ? Number(m[1]) : 0,
    end = m && m[2] ? Number(m[2]) : size - 1;
  res.writeHead(m ? 206 : 200, {
    'Content-Type': file.endsWith('.mp4') ? 'video/mp4' : 'video/webm',
    'Accept-Ranges': 'bytes',
    'Content-Length': end - start + 1,
    ...(m ? { 'Content-Range': `bytes ${start}-${end}/${size}` } : {}),
  });
  res.end(readFileSync(file).subarray(start, end + 1));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const chrome = await launchChrome({
  profileDir: resolve('demo/.profiles/inspect'),
  width: 1000,
  height: 600,
});
const ev = async (e) =>
  (
    await chrome.client.send('Runtime.evaluate', {
      expression: e,
      awaitPromise: true,
      returnByValue: true,
    })
  ).result.value;
await chrome.client.send('Page.navigate', { url: `http://127.0.0.1:${server.address().port}/` });
await new Promise((r) => setTimeout(r, 1500));
console.log(
  await ev(
    `new Promise(r=>{const v=document.getElementById('v');const go=()=>{if(v.duration===Infinity){v.currentTime=1e9;v.ontimeupdate=()=>{v.ontimeupdate=null;r({duration:v.duration,w:v.videoWidth,h:v.videoHeight,fragmentedNoDuration:true});v.currentTime=0}}else r({duration:v.duration,w:v.videoWidth,h:v.videoHeight})};v.readyState>=1?go():v.onloadedmetadata=go})`,
  ),
);
for (const t of times) {
  const png = await ev(
    `new Promise(r=>{const v=document.getElementById('v');const grab=()=>{const c=document.createElement('canvas');c.width=960;c.height=540;c.getContext('2d').drawImage(v,0,0,960,540);r(c.toDataURL('image/jpeg',0.85).split(',')[1])};v.playbackRate=2;v.play().then(()=>{const w=()=>v.currentTime>=${t}?(v.pause(),grab()):requestAnimationFrame(w);w()})})`,
  );
  const out = join(
    resolve('demo/output'),
    `${basename(file).replace(/\.\w+$/, '')}-still-${t}s.jpg`,
  );
  writeFileSync(out, Buffer.from(png, 'base64'));
  console.log(out);
}
await chrome.close();
server.close();
