/** Loopback-only browser journey fixture. Synthetic upstream data; never use for release evidence. */
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { createWorker } from '../src/worker.ts';
import { createForecastProvider } from '../src/server/environment.ts';

const origin = 'http://127.0.0.1:8790';
const root = resolve('dist');
const syntheticAi = process.argv.includes('--gemini-fixture'),
  denyClipboard = process.argv.includes('--deny-clipboard');
const geolocationFixture = process.argv
  .find((value) => value.startsWith('--geolocation='))
  ?.split('=')[1];
if (geolocationFixture && !['unsupported', 'outside', 'supported'].includes(geolocationFixture))
  throw new Error('Invalid synthetic geolocation mode');
const geolocationScript =
  geolocationFixture === 'unsupported'
    ? 'Object.defineProperty(navigator,"geolocation",{value:undefined});'
    : ['outside', 'supported'].includes(geolocationFixture ?? '')
      ? 'Object.defineProperty(navigator,"geolocation",{value:{getCurrentPosition(success){queueMicrotask(()=>success({coords:{latitude:' +
        (geolocationFixture === 'supported' ? '19.0595' : '28.6') +
        ',longitude:' +
        (geolocationFixture === 'supported' ? '72.8214' : '77.2') +
        '}}))}}});'
      : '';
const runtime = new Miniflare(
  convertV4MiniflareOptions({
    workers: [
      {
        modules: true,
        script: 'export default {fetch(){return new Response("fixture host");}}',
        compatibilityDate: '2026-11-28',
        d1Databases: ['DB'],
      },
    ],
  }),
);
const DB = await runtime.getD1Database('DB');
for (const file of ['0001-foundation.sql', '0002-reservations.sql', '0003-source-cache.sql'])
  await DB.exec(readFileSync(`migrations/${file}`, 'utf8').replaceAll('\n', ' '));
await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
let mode: 'available' | 'stale' | 'limited' = 'available';
let calls = 0;
const server = createServer(async (request, response) => {
  try {
    if (request.headers.host !== '127.0.0.1:8790') {
      response.writeHead(403).end();
      return;
    }
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of request) {
      size += chunk.length;
      if (size > 8192) {
        response.writeHead(413).end();
        return;
      }
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks);
    const url = new URL(request.url ?? '/', origin);
    if (url.pathname === '/__fixture') {
      if (request.method === 'POST' && request.headers.origin === origin) {
        const next = JSON.parse(body.toString()).mode;
        if (!['available', 'stale', 'limited'].includes(next)) {
          response.writeHead(400).end();
          return;
        }
        mode = next;
        await DB.prepare('DELETE FROM source_cache').run();
      }
      response.setHeader('Content-Type', 'application/json');
      response.end(JSON.stringify({ mode, syntheticDispatches: calls }));
      return;
    }
    const sourceNow = () => Date.now() - (mode === 'stale' ? 4 * 3_600_000 : 0);
    const provider = createForecastProvider({
      now: sourceNow,
      transport: async () => {
        calls++;
        const start = Math.floor(sourceNow() / 3_600_000) * 3600;
        return Response.json({
          latitude: 19.1,
          longitude: 72.8,
          utc_offset_seconds: 0,
          hourly_units: { time: 'unixtime', pm2_5: 'μg/m³' },
          hourly: {
            time: Array.from({ length: 25 }, (_, index) => start + index * 3600),
            pm2_5: Array.from({ length: 25 }, (_, index) => 20 + index),
          },
        });
      },
    });
    if (mode === 'limited')
      provider.budgets = {
        requests: {
          global: { minute: 1, day: 1, month: 1 },
          session: { minute: 1, day: 1, month: 1 },
        },
      };
    const worker = createWorker({
      providers: { air: provider },
      ...(syntheticAi
        ? {
            gemini: {
              model: 'gemini-3.5-flash-lite',
              apiKey: 'synthetic-fixture-only',
              prepare() {
                throw new Error('Consumer must prepare');
              },
              transport: async (url, init) => {
                if (String(url).endsWith(':countTokens'))
                  return Response.json({ totalTokens: 400 });
                await new Promise((resolve) => setTimeout(resolve, 700));
                const task = JSON.parse(JSON.parse(String(init?.body)).contents[0].parts[0].text);
                const content = {
                  feature: task.feature,
                  actionIds: [task.approvedActionIds[0]],
                  explanation:
                    'Synthetic test explanation: consider the reviewed action and confirm local circumstances.',
                  ...(task.feature === 'community'
                    ? {
                        advisory:
                          'Synthetic test advisory: please coordinate the reviewed action with the responsible team.',
                      }
                    : {}),
                };
                return Response.json({
                  candidates: [
                    {
                      finishReason: 'STOP',
                      content: { parts: [{ text: JSON.stringify(content) }] },
                    },
                  ],
                  usageMetadata: {
                    promptTokenCount: 400,
                    candidatesTokenCount: 40,
                    totalTokenCount: 440,
                  },
                });
              },
            },
          }
        : {}),
    });
    const result = await worker.fetch(
      new Request(url, {
        method: request.method,
        headers: new Headers(
          Object.entries(request.headers).flatMap(([key, value]) =>
            typeof value === 'string' ? [[key, value]] : [],
          ),
        ),
        ...(request.method === 'GET' || request.method === 'HEAD' ? {} : { body }),
      }),
      {
        DB,
        SESSION_SECRET: 'synthetic-browser-fixture-secret-32-characters',
        EXTERNAL_API_ENABLED: 'true',
        ASSETS: {
          async fetch(assetRequest) {
            const path = resolve(
              root,
              '.' + decodeURIComponent(new URL(assetRequest.url).pathname),
            );
            if (path !== root && !path.startsWith(root + '\\'))
              return new Response('not found', { status: 404 });
            const target = existsSync(path) && path !== root ? path : resolve(root, 'index.html');
            const type = extname(target);
            let bytes: Uint8Array<ArrayBuffer> | string = new Uint8Array(readFileSync(target));
            if (type === '.html')
              bytes = Buffer.from(bytes)
                .toString('utf8')
                .replace(
                  '<body>',
                  `<body>${geolocationScript ? '<script>' + geolocationScript + '</script>' : ''}${denyClipboard ? '<script>Object.defineProperty(navigator,"clipboard",{value:{writeText:async()=>{throw new DOMException("Synthetic clipboard denial","NotAllowedError")}}});</script>' : ''}<p role="note" style="padding:12px;background:#fff1c8;color:#1b2140">TEST FIXTURE · Synthetic environmental data${syntheticAi ? ' and AI responses' : ''}${denyClipboard ? ' · Clipboard failure simulated' : ''} · ${geolocationFixture ? 'Geolocation simulated: ' + geolocationFixture : 'Geolocation blocked by test policy'} · No real upstream calls</p>`,
                );
            return new Response(bytes, {
              headers: {
                'Content-Type':
                  (
                    {
                      '.html': 'text/html',
                      '.js': 'text/javascript',
                      '.css': 'text/css',
                      '.svg': 'image/svg+xml',
                    } as Record<string, string>
                  )[type] ?? 'application/octet-stream',
              },
            });
          },
        },
      },
    );
    response.writeHead(result.status, {
      ...Object.fromEntries(result.headers),
      'Permissions-Policy': 'geolocation=()' + (denyClipboard ? ', clipboard-write=()' : ''),
    });
    response.end(Buffer.from(await result.arrayBuffer()));
  } catch {
    response.writeHead(500).end('Fixture unavailable');
  }
});
server.listen(8790, '127.0.0.1', () =>
  console.log(
    'Synthetic browser fixture ready at http://127.0.0.1:8790; no real provider transport.',
  ),
);
process.on('SIGINT', () => {
  server.close();
  void runtime.dispose().then(() => process.exit());
});
