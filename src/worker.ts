import type { Env } from './env.ts';

function json(body: unknown, status = 200): Response {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer'
    }
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    if (path === '/api/health') {
      if (!env.DB) return json({ database: 'unavailable', externalApis: 'disabled' }, 503);
      try {
        await env.DB.prepare('SELECT value FROM app_settings WHERE key = ?')
          .bind('external_api_enabled').first<string>('value');
        return json({ database: 'ready', externalApis: 'disabled' });
      } catch {
        return json({ database: 'unavailable', externalApis: 'disabled' }, 503);
      }
    }
    if (path.startsWith('/api/')) {
      return json({ status: 'unavailable', message: 'This feature is awaiting integration validation.' }, 503);
    }
    return env.ASSETS ? env.ASSETS.fetch(request) : json({ status: 'not_found' }, 404);
  }
};
