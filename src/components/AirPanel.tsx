import { useEffect, useRef, useState } from 'react';
import { localities } from '../domain/localities.ts';
import type { AirEvidence } from '../server/environment.ts';
import { regionalWindow } from '../domain/forecast.ts';
import { readAirEvidenceResponse } from '../client/responses.ts';

function time(value: string) {
  return (
    new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value)) + ' IST'
  );
}

export function AirPanel({ locality, resetVersion }: { locality: string; resetVersion: number }) {
  const [evidence, setEvidence] = useState<AirEvidence | null>(null);
  const [loading, setLoading] = useState(false);
  const [clock, setClock] = useState(Date.now);
  const [message, setMessage] = useState('Regional information loads only when you ask.');
  const busy = useRef(false);
  const sequence = useRef(0);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    sequence.current++;
    controller.current?.abort();
    busy.current = false;
    setLoading(false);
    setEvidence(null);
    setMessage('Regional information loads only when you ask.');
  }, [resetVersion]);
  async function check() {
    if (!locality || busy.current) return;
    busy.current = true;
    setLoading(true);
    setMessage('Checking regional information…');
    const attempt = ++sequence.current;
    const submitted = locality;
    controller.current = new AbortController();
    try {
      const session = await fetch('/api/session', {
        method: 'POST',
        signal: controller.current.signal,
      });
      if (!session.ok) throw new Error('unavailable');
      const response = await fetch('/api/air', {
        method: 'POST',
        signal: controller.current.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: crypto.randomUUID(), input: { locality: submitted } }),
      });
      if (attempt !== sequence.current) return;
      if (!response.ok) {
        setMessage(
          response.status === 429
            ? 'The information limit has been reached. Your choices are kept; try again later.'
            : 'Local air information is unavailable. Your choices are kept; you can still explore every feature.',
        );
        return;
      }
      const next = readAirEvidenceResponse(await response.json());
      if (attempt !== sequence.current) return;
      setEvidence(next);
      setClock(Date.now());
      setMessage(
        next.forecast.status === 'stale' ||
          Date.now() - Date.parse(next.forecast.retrievedAt) > 3 * 3_600_000
          ? 'Showing older regional evidence. Check again when fresh information is available.'
          : 'Regional forecast loaded.',
      );
    } catch {
      if (attempt === sequence.current)
        setMessage('Could not load local air information. Your choices are kept.');
    } finally {
      if (attempt === sequence.current) {
        busy.current = false;
        setLoading(false);
      }
    }
  }
  const area = localities.find((item) => item.id === evidence?.locality)?.name;
  const age = evidence ? Math.max(0, clock - Date.parse(evidence.forecast.retrievedAt)) : 0;
  const stale = evidence?.forecast.status === 'stale' || age > 3 * 3_600_000;
  const expired = age > 86_400_000;
  const sample =
    evidence?.forecast.samples.find(
      (item) => Date.parse(item.time) >= clock && item.value !== null,
    ) ?? evidence?.forecast.samples.filter((item) => item.value !== null).at(-1);
  const nextWindow =
    evidence && !stale && evidence.locality === locality
      ? regionalWindow(evidence.forecast, {
          start: new Date(clock).toISOString(),
          end: new Date(clock + 12 * 3_600_000).toISOString(),
          now: new Date(clock).toISOString(),
        })
      : undefined;
  return (
    <aside className="air" aria-label="Environmental information">
      <h2>Your local air</h2>
      {evidence && (
        <p className="evidence-context">
          <strong>
            {area}
            {evidence.locality !== locality ? ' · previous selection' : ''}
          </strong>
        </p>
      )}
      <div className="evidence">
        <span className="forecast" aria-hidden="true" />
        <div>
          <strong>Regional forecast</strong>
          {evidence && sample && !expired ? (
            <>
              <p>
                <strong>
                  Modeled PM2.5: {String(sample.value)} {evidence.forecast.unit}
                </strong>
              </p>
              <p>Sample: {time(sample.time)}</p>
              <p>{stale ? 'Stale evidence · ' : ''}CAMS global · approximately 45 km grid</p>
              <p>Retrieved {time(evidence.forecast.retrievedAt)}</p>
            </>
          ) : (
            <p>
              {expired
                ? 'Earlier evidence is over a day old. Check again for usable information.'
                : 'Model estimates for your area, on request.'}
            </p>
          )}
        </div>
      </div>
      {nextWindow?.kind === 'comparative-window' && (
        <p className="air-window">
          <strong>
            {'Comparatively lower next: around '}
            <time dateTime={nextWindow.step}>{time(nextWindow.step)}</time>
          </strong>{' '}
          <span>Regional estimate over the next 12 hours, not a local reading.</span>
        </p>
      )}
      {nextWindow?.kind === 'similar' && (
        <p className="air-window">
          <strong>Little change expected over the next 12 hours</strong>{' '}
          <span>Regional estimates stay similar.</span>
        </p>
      )}
      <div className="evidence station-note">
        <span className="observation" aria-hidden="true" />
        <div>
          <strong>Station observation</strong>
          <p>Not connected yet, so no measured AQI is shown.</p>
        </div>
      </div>
      {evidence && (
        <details>
          <summary>Sources and forecast limits</summary>
          <p>
            Retrieved {time(evidence.forecast.retrievedAt)}
            {'. Valid sample range: '}
            {time(evidence.forecast.validFrom)} to {time(evidence.forecast.validUntil)}.
          </p>
          <p>
            Instantaneous model estimates. Hourly output may be interpolated, so time comparisons
            use only model time steps (every three hours).
          </p>
          <p>No park-specific or indoor AQI. These estimates do not establish safe exposure.</p>
          <p>
            The selected area uses a checked map anchor, not your precise position or a station
            location.
          </p>
          <p>
            {'Data: '}
            <a href={evidence.forecast.sourceUrl} target="_blank" rel="noreferrer">
              Open-Meteo
            </a>
            {' / '}
            <a href={evidence.forecast.attributionUrl} target="_blank" rel="noreferrer">
              Copernicus CAMS
            </a>
            {' · '}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">
              CC BY 4.0
            </a>
            .
          </p>
        </details>
      )}
      <p role="status">{message}</p>
      <button type="button" className="air-check" disabled={!locality || loading} onClick={check}>
        {loading ? 'Checking…' : 'Check local air'}
      </button>
    </aside>
  );
}
