import type { ReactNode } from 'react';
import type { Action } from '../domain/guidance.ts';
import { sources } from '../domain/guidance.ts';
export function Journey({
  title,
  description,
  image,
  children,
}: {
  title: string;
  description: string;
  image: string;
  children: ReactNode;
}) {
  return (
    <section className="community-flow journey">
      <div className="journey-heading">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <img src={image} alt="" width="56" height="56" />
      </div>
      <div className="journey-grid">{children}</div>
    </section>
  );
}
export function ResultHeader({
  title,
  generation,
  aiStatus,
  preparedAt,
}: {
  title: string;
  generation: string;
  aiStatus?: string;
  preparedAt?: string;
}) {
  return (
    <>
      <div className="result-meta">
        <span className={'result-kind ' + (generation === 'ai' ? 'is-ai' : '')}>
          {generation === 'ai' ? 'AI-generated advice' : 'Reviewed general guidance'}
        </span>
        {generation !== 'ai' && (
          <span>
            {aiStatus === 'limited' ? 'AI request limit reached' : 'AI currently unavailable'}
          </span>
        )}
        {preparedAt && (
          <time dateTime={preparedAt}>
            {'Prepared '}
            {new Date(preparedAt).toLocaleString('en-IN', {
              timeZone: 'Asia/Kolkata',
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
            {' IST'}
          </time>
        )}
      </div>
      <h2>{title}</h2>
    </>
  );
}
const costs = {
  'no-purchase': 'No purchase needed',
  'existing-equipment': 'Uses existing equipment, if available',
  'may-cost': 'May involve a cost',
};
export function ActionList({
  actions,
  selectedIds,
  showActor = false,
}: {
  actions: Action[];
  selectedIds?: string[];
  showActor?: boolean;
}) {
  return (
    <ol className="action-list">
      {actions
        .filter((action) => !selectedIds || selectedIds.includes(action.id))
        .slice(0, 3)
        .map((action) => (
          <li key={action.id}>
            <h3>{action.title}</h3>
            {showActor && (
              <p className="action-actor">
                Who can act: {action.actor === 'you' ? 'You' : action.actor}
              </p>
            )}
            <p>{action.reason}</p>
            <p className="action-condition">{action.condition}</p>
            <div className="action-support">
              <span>{costs[action.cost]}</span>
              <a
                aria-label={'Guidance source: ' + action.title}
                href={sources[action.source]}
                target="_blank"
                rel="noreferrer"
              >
                Guidance source
              </a>
            </div>
          </li>
        ))}
    </ol>
  );
}
/** Validated Gemini text, visibly marked so AI output is never confused with reviewed guidance. */
export function AiExplanation({ text }: { text: string }) {
  return (
    <div className="contextual-explanation">
      <p className="ai-label">AI explanation for your choices</p>
      <p>{text}</p>
    </div>
  );
}
export function EmptyAdvice({ children }: { children: ReactNode }) {
  return (
    <aside className="journey-empty">
      <h2>A practical next step</h2>
      <p>{children}</p>
      <p className="muted">Your choices stay in this tab. Nothing is sent until you ask.</p>
    </aside>
  );
}
