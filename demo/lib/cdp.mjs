// Minimal Chrome DevTools Protocol client using Node's built-in WebSocket.
// Launches the locally installed Google Chrome; no third-party packages.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

export const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

export async function launchChrome({
  profileDir,
  headless = true,
  width = 1280,
  height = 720,
  extraArgs = [],
}) {
  mkdirSync(profileDir, { recursive: true });
  const portFile = join(profileDir, 'DevToolsActivePort');
  const args = [
    `--user-data-dir=${profileDir}`,
    '--remote-debugging-port=0',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-sync',
    '--disable-background-networking',
    '--metrics-recording-only',
    '--hide-scrollbars',
    `--window-size=${width},${height}`,
    ...(headless ? ['--headless=new'] : []),
    ...extraArgs,
    'about:blank',
  ];
  // Remove a stale port file so only this launch's file counts (a locked file is left and compared instead).
  try {
    rmSync(portFile, { force: true });
  } catch {
    /* compared below */
  }
  const before = (() => {
    try {
      return existsSync(portFile) ? readFileSync(portFile, 'utf8') : '';
    } catch {
      return '';
    }
  })();
  const proc = spawn(CHROME, args, { stdio: 'ignore' });
  let port;
  for (let i = 0; i < 100 && !port; i++) {
    await sleep(100);
    // Chrome may still be writing the file (EBUSY on Windows): treat any read error as "not ready yet".
    try {
      if (existsSync(portFile)) {
        const text = readFileSync(portFile, 'utf8');
        if (text && text !== before && /^\d+\n/.test(text)) port = Number(text.split('\n')[0]);
      }
    } catch {
      /* retry */
    }
  }
  if (!port) {
    proc.kill();
    throw new Error('Chrome did not expose a DevTools port');
  }
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const client = await connect(page.webSocketDebuggerUrl);
  const exited = new Promise((r) => proc.once('exit', r));
  return {
    proc,
    port,
    client,
    async close() {
      try {
        await client.send('Browser.close');
      } catch {
        proc.kill();
      }
      // Wait for Chrome to release the profile so the next run with the same profile starts cleanly.
      await Promise.race([exited, sleep(10000).then(() => proc.kill())]);
      await sleep(3000); // helper processes release the profile shortly after the main process exits
    },
  };
}

export function connect(url) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    let id = 0;
    const pending = new Map();
    const listeners = new Map();
    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(`${msg.error.message}`));
        else res(msg.result);
      } else if (msg.method) (listeners.get(msg.method) || []).forEach((fn) => fn(msg.params));
    };
    ws.onerror = reject;
    ws.onopen = () =>
      resolve({
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const n = ++id;
            pending.set(n, { res, rej });
            ws.send(JSON.stringify({ id: n, method, params }));
          });
        },
        on(method, fn) {
          if (!listeners.has(method)) listeners.set(method, []);
          listeners.get(method).push(fn);
        },
      });
  });
}
