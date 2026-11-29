import { useEffect, useRef, useState, useId } from 'react';
import type { outdoorPlan } from '../server/outdoor.ts';
import { sources } from '../domain/guidance.ts';
import { requestAdvice, adviceError } from '../client/advice.ts';
import { EnvironmentNote, WindowNote } from './EnvironmentNote.tsx';
import { Journey, ResultHeader, EmptyAdvice, AiExplanation } from './Journey.tsx';
import park from '../../docs/design/assets/outdoor-park-mobile.svg';
type Result = ReturnType<typeof outdoorPlan> & {
  preparedAt: string;
  aiStatus: string;
  ai?: { content: { explanation: string; actionIds: string[] } };
};
function utcTime(value: string) {
  const timestamp = Date.parse(value + '+05:30');
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : value;
}
const activities = [
  ['walking', 'Walking'],
  ['jogging', 'Jogging'],
  ['children-play', 'Children’s play'],
  ['sports', 'Sports'],
  ['family-outing', 'Family outing'],
];
export function Outdoor({ locality, resetVersion }: { locality: string; resetVersion: number }) {
  const [activity, setActivity] = useState(''),
    [mode, setMode] = useState('walking'),
    [radius, setRadius] = useState(3),
    [start, setStart] = useState(''),
    [end, setEnd] = useState(''),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(''),
    [result, setResult] = useState<Result | null>(null),
    [submitted, setSubmitted] = useState(''),
    [expanded, setExpanded] = useState(false),
    [checked, setChecked] = useState(false);
  const statusId = useId();
  const lock = useRef(false),
    sequence = useRef(0);
  useEffect(() => {
    sequence.current++;
    lock.current = false;
    setBusy(false);
    setActivity('');
    setMode('walking');
    setRadius(3);
    setStart('');
    setEnd('');
    setResult(null);
    setStatus('');
    setSubmitted('');
    setExpanded(false);
    setChecked(false);
  }, [resetVersion]);
  const input = {
    locality,
    activity,
    mode,
    radiusKm: radius,
    ...(start ? { start: utcTime(start) } : {}),
    ...(end ? { end: utcTime(end) } : {}),
  };
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current) return;
    if (!activity || !locality) {
      setChecked(true);
      setStatus('Choose a Mumbai area above and an activity first.');
      return;
    }
    lock.current = true;
    setBusy(true);
    setStatus('Finding mapped places and preparing your plan…');
    const attempt = ++sequence.current,
      signature = JSON.stringify(input);
    try {
      const next = await requestAdvice<Result>('outdoor', input);
      if (attempt !== sequence.current) return;
      setResult(next);
      setSubmitted(signature);
      setExpanded(false);
      setStatus(
        next.generation === 'ai'
          ? 'Your contextual plan is ready.'
          : 'Your mapped places and reviewed guidance are ready.',
      );
    } catch (error) {
      if (attempt === sequence.current) setStatus(adviceError(error));
    } finally {
      if (attempt === sequence.current) {
        lock.current = false;
        setBusy(false);
      }
    }
  }
  return (
    <Journey
      title="Plan time outside"
      description="Choose an activity. We’ll use your selected area to find nearby mapped places and explain what to check before going."
      image={park}
    >
      <form className="journey-form" onSubmit={submit} aria-busy={busy}>
        <fieldset
          className="choice-grid"
          aria-describedby={checked && !activity ? statusId : undefined}
        >
          <legend>What would you like to do?</legend>
          {activities.map(([id, label]) => (
            <label className="scenario-choice" key={id}>
              <input
                type="radio"
                name="outdoor-activity"
                checked={activity === id}
                onChange={() => setActivity(id)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <p className="form-note">
          {locality
            ? 'Your selected Mumbai area is ready to use.'
            : 'Choose a Mumbai area in the header to find nearby places.'}
        </p>
        <details className="optional-context">
          <summary>
            Time and travel <span>optional</span>
          </summary>
          <p className="form-note">
            Defaults: remaining time today in Mumbai, walking, within 3 km straight-line proximity.
          </p>
          <label className="field">
            Start time (Mumbai IST)
            <input
              type="datetime-local"
              value={start}
              onInput={(event) => setStart(event.currentTarget.value)}
              onChange={(event) => setStart(event.target.value)}
            />
          </label>
          <label className="field">
            End time (Mumbai IST)
            <input
              type="datetime-local"
              value={end}
              onInput={(event) => setEnd(event.currentTarget.value)}
              onChange={(event) => setEnd(event.target.value)}
            />
          </label>
          <label className="field">
            Travel mode
            <select value={mode} onChange={(event) => setMode(event.target.value)}>
              <option value="walking">Walking</option>
              <option value="driving">Driving</option>
            </select>
          </label>
          <label className="field">
            Discovery radius
            <select value={radius} onChange={(event) => setRadius(Number(event.target.value))}>
              {[1, 3, 5].map((value) => (
                <option key={value} value={value}>
                  {value} km straight-line
                </option>
              ))}
            </select>
          </label>
        </details>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Preparing your plan…' : result ? 'Update plan' : 'Find places and times'}
        </button>
        <p className="request-status" role="status" id={statusId}>
          {status}
        </p>
      </form>
      {result ? (
        <section className="journey-result" aria-label="Your outdoor plan">
          <ResultHeader
            title="Your outing plan"
            generation={result.generation}
            aiStatus={result.aiStatus}
            preparedAt={result.preparedAt}
          />
          {submitted !== JSON.stringify(input) && (
            <p className="previous-result">
              Previous choices: update the plan to use your changes.
            </p>
          )}
          <div className="precaution">
            <h3>Consider conditions before going</h3>
            {result.precautions.actions.map((action) => (
              <div key={action.id}>
                <p>
                  <strong>{action.title}</strong>
                </p>
                <p>{action.condition}</p>
                <a href={sources[action.source]} target="_blank" rel="noreferrer">
                  Precaution source
                </a>
              </div>
            ))}
          </div>
          {result.ai && <AiExplanation text={result.ai.content.explanation} />}
          <WindowNote
            window={result.window}
            heading="Activity window"
            better="The regional forecast is lowest around this time within your range. Check the place’s opening hours, and adapt if you feel unwell."
            similar="Timing makes little difference to regional conditions in your range, so go when it suits you and check opening hours."
          />
          <h2>Places to consider</h2>
          <p className="form-note">
            Ranked by activity fit, usable hours and straight-line proximity—not park air quality.
            Route times are unavailable.
          </p>
          {!result.destinations.length ? (
            <p className="empty-result">
              No suitable mapped places were found in this radius. Try another supported area or
              radius, or consider postponing or a suitable indoor activity.
            </p>
          ) : (
            <ol className="destination-list">
              {result.destinations.slice(0, expanded ? 5 : 3).map((place) => (
                <li key={place.id}>
                  <h3>{place.name}</h3>
                  {result.ai?.content.actionIds.includes(place.optionId) && (
                    <span className="option-highlight">Highlighted in the AI explanation</span>
                  )}
                  <p>{place.fit}</p>
                  <p className="distance">
                    {place.straightLineKm < 0.1 ? 'Under 0.1' : place.straightLineKm.toFixed(1)} km
                    straight-line <span>from your area anchor</span>
                  </p>
                  <p className="form-note">
                    Opening hours {place.hours.status}
                    {'. '}
                    {place.access === 'unknown' ? 'Access unverified. ' : ''}Check facilities and
                    the entrance before visiting.
                  </p>
                  <a
                    className="map-link"
                    aria-label={'Directions in Google Maps: ' + place.name}
                    href={place.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Directions in Google Maps
                  </a>
                  <details>
                    <summary>Place source and limitations</summary>
                    <p>{place.limitation}</p>
                    <p>
                      Mapped hours text: {place.hours.raw ?? 'not supplied'}; not verified for your
                      interval.
                    </p>
                    <p>
                      <a href={place.sourceUrl} target="_blank" rel="noreferrer">
                        OpenStreetMap source
                      </a>
                      {' · retrieved '}
                      {new Date(place.retrievedAt).toLocaleDateString('en-IN')} · ODbL.
                    </p>
                  </details>
                </li>
              ))}
            </ol>
          )}
          {result.destinations.length > 3 && (
            <button
              type="button"
              className="secondary"
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? 'Show three places' : 'Show all places'}
            </button>
          )}
          <EnvironmentNote environment={result.environment} />
          <details>
            <summary>Coverage and planning limits</summary>
            <p>{result.limitation}</p>
            <p>{result.precautions.limitation}</p>
            <p>
              Time comparisons use only regional model time steps (every three hours) and a short
              range may be too brief to compare.
            </p>
            <p>
              Place data © OpenStreetMap contributors, ODbL. Limited curated coverage; not an
              exhaustive list.
            </p>
          </details>
        </section>
      ) : (
        <EmptyAdvice>
          One activity is enough when your area is selected. We’ll show precautions first, then up
          to five nearby mapped options.
        </EmptyAdvice>
      )}
    </Journey>
  );
}
