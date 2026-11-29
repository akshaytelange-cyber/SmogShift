import type { environmentalContext, forecastWindow } from '../server/environment.ts';
const ist = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
/** Server-computed comparison; numbers shown here are the regional model's own estimates. */
export function WindowNote({
  window,
  heading,
  better,
  similar,
}: {
  window: ReturnType<typeof forecastWindow>;
  heading: string;
  better: string;
  similar: string;
}) {
  return (
    <div className={'window-note' + (window.kind === 'comparative-window' ? ' window-found' : '')}>
      <h3>{heading}</h3>
      {window.kind === 'comparative-window' ? (
        <>
          <p className="window-time">
            Around <time dateTime={window.step}>{ist(window.step)} IST</time>{' '}
            <span>(model time step)</span>
          </p>
          <p>{better}</p>
          <p className="form-note">
            Regional PM2.5 estimates across your range: about {Math.round(window.lowest)}–
            {Math.round(window.highest)} {window.unit}, lowest at this time. Whole-region model, not
            a park or room measurement.
          </p>
        </>
      ) : window.kind === 'similar' ? (
        <>
          <p>{similar}</p>
          <p className="form-note">
            Regional PM2.5 estimates stay within about {Math.round(window.lowest)}–
            {Math.round(window.highest)} {window.unit} across your range.
          </p>
        </>
      ) : (
        <p>{window.reason}</p>
      )}
    </div>
  );
}
export function EnvironmentNote({
  environment,
}: {
  environment: ReturnType<typeof environmentalContext>;
}) {
  const available = environment.status === 'available';
  return (
    <div className="environment-note">
      <p className="environment-summary">
        <strong>
          {available
            ? 'Regional forecast included'
            : environment.status === 'stale'
              ? 'No current forecast available'
              : 'Outdoor context unavailable'}
        </strong>
        <span>
          {available
            ? 'Modeled outdoor context, not a station or indoor measurement.'
            : environment.status === 'stale'
              ? 'Older evidence is not used as a current reading.'
              : 'Reviewed guidance is available without an air reading.'}
        </span>
      </p>
      <details>
        <summary>Environmental evidence and limits</summary>
        <p>{environment.limitation}</p>
        {'source' in environment && (
          <>
            <p>
              {environment.source}
              {' · retrieved '}
              {new Date(environment.retrievedAt).toLocaleString('en-IN', {
                timeZone: 'Asia/Kolkata',
              })}
              {' IST.'}
            </p>
            {environment.sample && (
              <p>
                Modeled PM2.5: {environment.sample.value} {environment.sample.unit}
                {' at '}
                {new Date(environment.sample.time).toLocaleString('en-IN', {
                  timeZone: 'Asia/Kolkata',
                })}
                {
                  ' IST. Approximately 45 km regional grid; instantaneous estimates, possibly interpolated.'
                }
              </p>
            )}
            <p>
              <a href={environment.sourceUrl} target="_blank" rel="noreferrer">
                Open-Meteo
              </a>
              {' / '}
              <a href={environment.attributionUrl} target="_blank" rel="noreferrer">
                Copernicus CAMS
              </a>
              {' · CC BY 4.0.'}
            </p>
          </>
        )}
      </details>
    </div>
  );
}
