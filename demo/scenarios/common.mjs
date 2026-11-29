// Shared helpers for the live takes. Panel text is chosen from what the page actually shows.
export const AI = 'AI-generated advice';
export const FALLBACK = 'Reviewed general guidance';
export const LIMIT = 'The information limit has been reached';
export const CONNECTION = 'The connection was interrupted';

/** Submits with a real click and waits for the real API response. Returns 'ai' | 'fallback' | 'limit' | 'error'. */
export async function submitAndWait(d, button, apiPath) {
  const since = d.now();
  await d.click(button, { after: 200 });
  d.mark(`submit ${apiPath}`);
  const hit = await d.waitForApi(apiPath, since);
  d.mark(`response ${apiPath} ${hit.status ?? 'blocked'}`);
  await d.sleep(500);
  if (await d.has(LIMIT)) return 'limit';
  if (await d.has(CONNECTION)) return 'error';
  return (await d.has(AI)) ? 'ai' : (await d.has(FALLBACK)) ? 'fallback' : 'error';
}

/** Honest panel copy for a non-AI outcome. */
export function fallbackCue(section, outcome) {
  return outcome === 'limit'
    ? {
        section,
        step: 'Limit reached',
        title: 'Quota protection working',
        body: 'The session limit was reached, so no AI request was sent. Choices are kept and reviewed guidance is shown.',
      }
    : outcome === 'error'
      ? {
          section,
          step: 'Not available',
          title: 'Request did not complete',
          body: 'No result was returned. Choices and earlier results are kept.',
        }
      : {
          section,
          step: 'Labelled fallback',
          title: 'Reviewed guidance, not AI',
          body: 'AI was unavailable for this request, so the app shows clearly labelled reviewed guidance instead.',
        };
}
