// Renders an edit list (demo/edits/<name>.json) into a video using local Chrome only.
// Usage: node demo/render.mjs <edit-name>
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync, appendFileSync, statSync } from 'node:fs';
import { join, resolve, extname, normalize } from 'node:path';
import { launchChrome } from './lib/cdp.mjs';

const name = process.argv[2];
if (!name) {
  console.error('usage: node demo/render.mjs <edit-name>');
  process.exit(2);
}
const root = resolve('demo');
// Fail early if the edit list is missing or malformed; the page loads it itself.
JSON.parse(readFileSync(join(root, 'edits', `${name}.json`), 'utf8'));
const types = {
  '.html': 'text/html',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.mjs': 'text/javascript',
  '.wav': 'audio/wav',
};

const server = createServer((req, res) => {
  const path = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!path.startsWith(root) || !existsSync(path) || statSync(path).isDirectory()) {
    res.writeHead(404);
    return res.end();
  }
  res.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream' });
  res.end(readFileSync(path));
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const port = server.address().port;

const chrome = await launchChrome({
  profileDir: join(root, '.profiles', 'render'),
  width: 1000,
  height: 600,
  extraArgs: [
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const cdp = chrome.client;
let outFile = null;
const tmp = join(root, 'output', `${name}.part`);
writeFileSync(tmp, '');
const done = new Promise((resolveDone) => {
  cdp.on('Runtime.bindingCalled', ({ name: binding, payload }) => {
    if (binding === '__chunk') appendFileSync(tmp, Buffer.from(payload, 'base64'));
    else if (binding === '__log') console.log(`renderer: ${payload}`);
    else if (binding === '__done') resolveDone(payload);
  });
});
await cdp.send('Runtime.enable');
for (const b of ['__chunk', '__log', '__done']) await cdp.send('Runtime.addBinding', { name: b });
cdp.on('Runtime.exceptionThrown', (e) =>
  console.error(
    'renderer error:',
    e.exceptionDetails?.exception?.description || e.exceptionDetails?.text,
  ),
);
const started = Date.now();
await cdp.send('Page.navigate', {
  url: `http://127.0.0.1:${port}/render.html?edit=edits/${name}.json`,
});
const mime = await done;
outFile = join(root, 'output', `${name}.${mime.startsWith('video/mp4') ? 'mp4' : 'webm'}`);
writeFileSync(outFile, readFileSync(tmp));
writeFileSync(tmp, '');
await chrome.close();
server.close();
console.log(
  `Rendered ${outFile} (${(statSync(outFile).size / 1e6).toFixed(1)} MB, ${mime}) in ${((Date.now() - started) / 1000).toFixed(0)} s`,
);
