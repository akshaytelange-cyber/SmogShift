import { homeGuidance, homeInput, prepareHome } from './server/home-advisor.ts';
import { outdoorInput, outdoorPlan, prepareOutdoor } from './server/outdoor.ts';
import { communityGuidance, communityInput, prepareCommunity } from './server/community.ts';
import {
  createGeminiProvider,
  generateCounted,
  type CountedGeminiOptions,
} from './server/gemini.ts';
import type { Env } from './env.ts';
import { session, sameOrigin } from './server/session.ts';
import { cleanupReservations, dispatchGuarded, type Provider } from './server/gateway.ts';
import { createForecastProvider, type AirEvidence } from './server/environment.ts';
import { createRoutingProvider, routeFallback } from './server/routing.ts';

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

export function createWorker(
  options: {
    providers?: Record<string, Provider>;
    gemini?: CountedGeminiOptions;
    now?: () => number;
  } = {},
) {
  return {
    async scheduled(_event: unknown, env: Env) {
      await cleanupReservations(env, (options.now ?? Date.now)());
    },
    async fetch(request: Request, env: Env): Promise<Response> {
      const path = new URL(request.url).pathname;
      if (path === '/api/session' || path === '/api/reset') {
        if (request.method !== 'POST') return json({ status: 'method_not_allowed' }, 405);
        if (!sameOrigin(request)) return json({ status: 'forbidden' }, 403);
        if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32)
          return json({ status: 'unavailable' }, 503);
        const visitor = await session(request, env.SESSION_SECRET, (options.now ?? Date.now)());
        if (!visitor) return json({ status: 'invalid_session' }, 401);
        const response = json({ status: 'ready' });
        response.headers.set('Set-Cookie', visitor.cookie);
        return response;
      }
      const action = path.slice('/api/'.length);
      const advice = ['community', 'home-advice', 'outdoor'].includes(action);
      let gemini = advice
        ? {
            ...options.gemini,
            model: env.GEMINI_MODEL ?? options.gemini?.model ?? '',
            apiKey: env.GEMINI_API_KEY ?? options.gemini?.apiKey ?? '',
            prepare:
              action === 'community'
                ? prepareCommunity
                : action === 'outdoor'
                  ? prepareOutdoor
                  : prepareHome,
          }
        : options.gemini;
      const provider = path.startsWith('/api/')
        ? (options.providers?.[action] ??
          ((action === 'ai-check' || advice) && gemini
            ? createGeminiProvider({
                ...gemini,
                accounting: {
                  verified: false,
                  inputTokenUpperBound: 1,
                  outputThinkingTokenUpperBound: 2048,
                  maxRequestBytes: 16000,
                },
                budgets: {},
              })
            : action === 'air'
              ? createForecastProvider({ now: options.now })
              : action === 'routes'
                ? createRoutingProvider()
                : undefined))
        : undefined;
      if (provider) {
        if (request.method !== 'POST') return json({ outcome: 'method_not_allowed' }, 405);
        if (!sameOrigin(request)) return json({ outcome: 'forbidden' }, 403);
        if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32)
          return json({ outcome: 'unavailable' }, 503);
        if (!request.headers.get('Cookie')) return json({ outcome: 'invalid_session' }, 401);
        const now = (options.now ?? Date.now)();
        const visitor = await session(request, env.SESSION_SECRET, now);
        if (!visitor?.existing) return json({ outcome: 'invalid_session' }, 401);
        if (!(request.headers.get('Content-Type') ?? '').startsWith('application/json'))
          return json({ outcome: 'invalid_input' }, 400);
        let body;
        try {
          const reader = request.body?.getReader();
          if (!reader) return json({ outcome: 'invalid_input' }, 400);
          const chunks: Uint8Array[] = [];
          let size = 0;
          while (true) {
            const chunk = await reader.read();
            if (chunk.done) break;
            size += chunk.value.byteLength;
            if (size > 8192) {
              await reader.cancel();
              return json({ outcome: 'invalid_input' }, 413);
            }
            chunks.push(chunk.value);
          }
          const bytes = new Uint8Array(size);
          let offset = 0;
          for (const chunk of chunks) {
            bytes.set(chunk, offset);
            offset += chunk.length;
          }
          body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
        } catch {
          return json({ outcome: 'invalid_input' }, 400);
        }
        if (
          !body ||
          typeof body !== 'object' ||
          typeof body.submissionId !== 'string' ||
          !/^[a-f0-9-]{36}$/.test(body.submissionId)
        )
          return json({ outcome: 'invalid_input' }, 400);
        if (advice) {
          try {
            if (action === 'community') communityInput(body.input);
            else if (action === 'outdoor') outdoorInput(body.input, now);
            else homeInput(body.input);
          } catch {
            return json({ outcome: 'invalid_input' }, 400);
          }
        }
        const dispatchContext = {
          sessionId: visitor.id,
          action,
          submissionId: body.submissionId,
          ip: request.headers.get('CF-Connecting-IP') ?? 'local-unknown',
          input: body.input,
          now,
        };
        let evidence: AirEvidence | undefined;
        let contextNow = now;
        if (action === 'home-advice' || action === 'outdoor') {
          const input =
            action === 'outdoor' ? outdoorInput(body.input, now) : homeInput(body.input);
          if (input.locality) {
            const air = await dispatchGuarded(
              env,
              options.providers?.air ?? createForecastProvider({ now: options.now }),
              { ...dispatchContext, action: 'air', input: { locality: input.locality } },
            );
            if (air.status === 200) evidence = air.result as AirEvidence;
          }
          contextNow = (options.now ?? Date.now)();
          const snapshot =
            action === 'outdoor'
              ? prepareOutdoor(body.input, evidence, contextNow, now)
              : prepareHome(body.input, evidence, contextNow);
          if (gemini) gemini = { ...gemini, prepare: () => snapshot };
        }
        const result =
          (action === 'ai-check' || advice) && gemini
            ? await generateCounted(env, gemini, dispatchContext, options.now ?? Date.now)
            : await dispatchGuarded(env, provider, {
                sessionId: visitor.id,
                action,
                submissionId: body.submissionId,
                ip: request.headers.get('CF-Connecting-IP') ?? 'local-unknown',
                input: body.input,
                now,
              });
        if (advice) {
          const fallback =
            action === 'community'
              ? communityGuidance(body.input)
              : action === 'outdoor'
                ? outdoorPlan(body.input, evidence, contextNow, now)
                : homeGuidance(body.input, evidence, contextNow);
          return json({
            status: 200,
            outcome: result.status === 200 ? 'complete' : 'partial',
            result: {
              ...fallback,
              preparedAt: new Date((options.now ?? Date.now)()).toISOString(),
              generation: result.status === 200 ? 'ai' : 'general-guidance',
              aiStatus: result.outcome,
              ...(result.status === 200 ? { ai: result.result } : {}),
            },
          });
        }
        if (action === 'routes' && [429, 503].includes(result.status)) {
          try {
            return json({ status: 200, outcome: 'partial', result: routeFallback(body.input) });
          } catch {
            return json({ outcome: 'invalid_input' }, 400);
          }
        }
        if (
          action === 'routes' &&
          result.status === 200 &&
          Array.isArray(result.result) &&
          result.result.some((entry) => entry.route?.status === 'unavailable')
        )
          return json({ ...result, outcome: 'partial' });
        return json(result, result.status);
      }
      if (path === '/api/health') {
        if (!env.DB) return json({ database: 'unavailable', externalApis: 'disabled' }, 503);
        try {
          const enabled = await env.DB.prepare('SELECT value FROM app_settings WHERE key = ?')
            .bind('external_api_enabled')
            .first<string>('value');
          return json({
            database: 'ready',
            externalApis:
              env.EXTERNAL_API_ENABLED === 'true' && enabled === 'true' ? 'enabled' : 'disabled',
          });
        } catch {
          return json({ database: 'unavailable', externalApis: 'disabled' }, 503);
        }
      }
      if (path.startsWith('/api/')) {
        return json(
          { status: 'unavailable', message: 'This feature is awaiting integration validation.' },
          503,
        );
      }
      return env.ASSETS ? env.ASSETS.fetch(request) : json({ status: 'not_found' }, 404);
    },
  };
}

export default createWorker();
