// Negative checks: an unrelated server on the fixture port can never produce a passing UI run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import {
  FIXTURE_HOST,
  FIXTURE_PORT,
  expectedBuild,
  portInUse,
  startFixture,
  verifyServedBuild,
} from '../../scripts/fixture-control.mjs';
import { openApp } from './harness.mjs';

const missing = existsSync('dist/index.html') ? false : 'run `npm run build` first';

/** Starts an impostor that looks like a fixture: answers /__fixture and serves `html` and assets. */
async function impostor(html, assetBody = 'not this build') {
  const server = createServer((request, response) => {
    if (request.url === '/__fixture') {
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify({ mode: 'available', syntheticDispatches: 0 }));
    } else if (request.url?.startsWith('/assets/')) response.end(assetBody);
    else response.end(html);
  });
  await new Promise((done) => server.listen(FIXTURE_PORT, FIXTURE_HOST, done));
  return () => new Promise((done) => server.close(done));
}

test(
  'an existing server on the fixture port is refused before any test can run',
  { skip: missing },
  async () => {
    assert.equal(await portInUse(), false, 'precondition: fixture port is free');
    const close = await impostor(readFileSync('dist/index.html', 'utf8'));
    try {
      await assert.rejects(startFixture(process.cwd()), /already in use/);
      await assert.rejects(openApp(), /already in use/);
    } finally {
      await close();
    }
    assert.equal(await portInUse(), false);
  },
);

test(
  'identity verification rejects a server that serves another build',
  { skip: missing },
  async () => {
    const expected = expectedBuild(process.cwd());
    // Same index.html (same asset names) but different asset bytes, as a stale or other build.
    let close = await impostor(readFileSync('dist/index.html', 'utf8'));
    try {
      await assert.rejects(verifyServedBuild(expected), /differs from local build/);
    } finally {
      await close();
    }
    // Different asset names, as another checkout's build.
    close = await impostor(
      '<script src="/assets/index-OTHER.js"></script><link href="/assets/index-OTHER.css">',
    );
    try {
      await assert.rejects(verifyServedBuild(expected), /served assets/);
    } finally {
      await close();
    }
  },
);

test(
  "the real fixture is verified as this checkout's build and fully released on stop",
  { skip: missing },
  async () => {
    const fixture = await startFixture(process.cwd());
    try {
      await fixture.verify();
    } finally {
      await fixture.stop();
    }
    assert.equal(await portInUse(), false, 'port released after stop');
  },
);
