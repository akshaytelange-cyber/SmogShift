// Starts and stops a checkout's loopback browser fixture (scripts/browser-fixture.ts) with
// verified identity, so a test can never pass against a fixture from another checkout.
//
// Guarantees:
// - the fixture port must be free before start; an existing server (from any checkout) is an error
// - the spawned process must stay alive, and the server must answer
// - the served page must reference exactly the JS and CSS assets in <cwd>/dist/index.html,
//   and the served bytes of both must equal the local files (SHA-256)
// - stop kills the whole process tree, waits for exit, then waits until the port refuses connections
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { createConnection } from 'node:net';
import { request } from 'node:http';
import { join, resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

export const FIXTURE_HOST = '127.0.0.1';
export const FIXTURE_PORT = 8790; // fixed by scripts/browser-fixture.ts (and by the V1.0 baseline)
export const FIXTURE_ORIGIN = `http://${FIXTURE_HOST}:${FIXTURE_PORT}`;

/** Resolves true if something accepts TCP connections on the fixture port. */
export function portInUse(port = FIXTURE_PORT, host = FIXTURE_HOST) {
  return new Promise((done) => {
    const socket = createConnection({ port, host });
    socket.once('connect', () => {
      socket.destroy();
      done(true);
    });
    socket.once('error', () => done(false));
    socket.setTimeout(1000, () => {
      socket.destroy();
      done(false);
    });
  });
}

/**
 * GET on a fresh, unpooled connection. Pooled keep-alive sockets could otherwise carry a request
 * to a server that has since been replaced on the same port.
 */
export function get(path) {
  return new Promise((done, fail) => {
    const call = request(
      {
        host: FIXTURE_HOST,
        port: FIXTURE_PORT,
        path,
        agent: false,
        headers: { Connection: 'close' },
      },
      (response) => {
        const chunks = [];
        response.on('data', (chunk) => chunks.push(chunk));
        response.on('end', () =>
          done({ status: response.statusCode, body: Buffer.concat(chunks) }),
        );
        response.on('error', fail);
      },
    );
    call.on('error', fail);
    call.setTimeout(10_000, () => call.destroy(new Error('request timed out')));
    call.end();
  });
}

const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const assetsIn = (html) =>
  [...html.matchAll(/\/assets\/[\w.-]+\.(?:js|css)/g)].map((m) => m[0]).sort();

/** The build identity a checkout should serve: asset paths and their SHA-256 hashes. */
export function expectedBuild(cwd) {
  const dist = resolve(cwd, 'dist');
  if (!existsSync(join(dist, 'index.html')))
    throw new Error(`${cwd}: no dist/index.html; build first`);
  const assets = assetsIn(readFileSync(join(dist, 'index.html'), 'utf8'));
  if (!assets.length) throw new Error(`${cwd}: dist/index.html references no assets`);
  return assets.map((path) => ({ path, sha256: sha256(readFileSync(join(dist, path))) }));
}

/** Throws unless the server on the fixture port serves exactly `expected`. */
export async function verifyServedBuild(expected, label = 'fixture') {
  const html = (await get('/')).body.toString('utf8');
  const served = assetsIn(html);
  const wanted = expected.map((asset) => asset.path);
  if (JSON.stringify(served) !== JSON.stringify(wanted))
    throw new Error(
      `${label}: served assets ${served.join(', ')} but expected ${wanted.join(', ')}`,
    );
  for (const asset of expected) {
    const { body: bytes } = await get(asset.path);
    if (sha256(bytes) !== asset.sha256)
      throw new Error(`${label}: served ${asset.path} differs from local build`);
  }
}

function killTree(child) {
  if (child.exitCode !== null || child.signalCode !== null) return;
  if (process.platform === 'win32') {
    try {
      execFileSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    } catch {
      child.kill();
    }
  } else child.kill('SIGTERM');
}

/**
 * Starts <cwd>/scripts/browser-fixture.ts and verifies it serves <cwd>/dist.
 * Returns { stop, output }. Rejects if the port is busy, the process exits, or identity differs.
 */
export async function startFixture(cwd, args = [], label = cwd) {
  const expected = expectedBuild(cwd);
  if (await portInUse())
    throw new Error(
      `${label}: port ${FIXTURE_PORT} is already in use by another server; refusing to test against it`,
    );
  const child = spawn(process.execPath, ['scripts/browser-fixture.ts', ...args], {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let output = '';
  child.stdout.on('data', (chunk) => (output += chunk));
  child.stderr.on('data', (chunk) => (output += chunk));
  const exited = new Promise((done) => child.once('exit', done));

  async function stop() {
    killTree(child);
    await Promise.race([exited, sleep(10_000)]);
    for (let i = 0; i < 100 && (await portInUse()); i++) await sleep(100);
    if (await portInUse())
      throw new Error(`${label}: port ${FIXTURE_PORT} still in use after stop`);
  }

  try {
    let ready = false;
    for (let i = 0; i < 200 && !ready; i++) {
      if (child.exitCode !== null) throw new Error(`${label}: fixture exited (${child.exitCode})`);
      try {
        ready = (await get('/__fixture')).status === 200;
      } catch {
        await sleep(100);
      }
    }
    if (!ready) throw new Error(`${label}: fixture did not answer`);
    if (child.exitCode !== null) throw new Error(`${label}: fixture exited (${child.exitCode})`);
    await verifyServedBuild(expected, label);
  } catch (error) {
    await stop().catch(() => {});
    throw new Error(`${error.message}\n${output}`.trim());
  }
  /** Re-checks, for example after a test run, that the same process still serves this build. */
  async function verify() {
    if (child.exitCode !== null) throw new Error(`${label}: fixture exited during the run`);
    await verifyServedBuild(expected, label);
  }
  return { stop, verify, expected, output: () => output };
}
