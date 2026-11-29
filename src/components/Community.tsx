import { useEffect, useRef, useState, useId } from 'react';
import type { GuidancePlan } from '../domain/guidance.ts';
import { requestAdvice, adviceError } from '../client/advice.ts';
import { Journey, ResultHeader, ActionList, EmptyAdvice, AiExplanation } from './Journey.tsx';
import noticeboard from '../../docs/design/assets/community-noticeboard-mobile.svg';
const scenarios = [
  ['construction-dust', 'Construction dust'],
  ['waste-burning', 'Waste burning'],
  ['vehicle-idling', 'Vehicle idling'],
  ['cleaning-dust', 'Common-area cleaning dust'],
];
const prompts: Record<string, string> = {
  'construction-dust':
    'Where does dust escape? Who could arrange containment? Leave out names and contact details.',
  'waste-burning':
    'Describe the burning and collection alternatives. Do not approach an active fire.',
  'vehicle-idling':
    'Where do drivers wait? Could pickup be coordinated? Leave out vehicle numbers.',
  'cleaning-dust':
    'Describe the shared area, cleaning method and available supplies. Leave out names.',
};
interface Result {
  preparedAt: string;
  input: { scenario: string; description: string; role: string | null };
  generation: string;
  aiStatus: string;
  guidance: GuidancePlan;
  ai?: { content: { explanation: string; advisory: string; actionIds: string[] } };
}
export function Community({ resetVersion }: { resetVersion: number }) {
  const [scenario, setScenario] = useState(''),
    [description, setDescription] = useState(''),
    [role, setRole] = useState('');
  const [result, setResult] = useState<Result | null>(null),
    [draft, setDraft] = useState(''),
    [replacement, setReplacement] = useState<string | null>(null),
    [edited, setEdited] = useState(false),
    [busy, setBusy] = useState(false),
    [status, setStatus] = useState(''),
    [copyStatus, setCopyStatus] = useState(''),
    [checked, setChecked] = useState(false);
  const statusId = useId();
  const editedLatest = useRef(false),
    lock = useRef(false),
    sequence = useRef(0),
    editor = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    sequence.current++;
    editedLatest.current = false;
    lock.current = false;
    setBusy(false);
    setCopyStatus('');
    setScenario('');
    setDescription('');
    setRole('');
    setResult(null);
    setDraft('');
    setReplacement(null);
    setEdited(false);
    setStatus('');
    setChecked(false);
  }, [resetVersion]);
  const normalized = description.replace(/\r\n?/g, '\n'),
    count = [...normalized].length;
  const prior =
    result &&
    (result.input.scenario !== scenario ||
      result.input.description !== normalized ||
      result.input.role !== (role || null));
  const descriptionMissing = checked && !normalized.trim();
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current) return;
    if (!scenario || !normalized.trim() || count > 500) {
      setChecked(true);
      setStatus('Choose a scenario and describe it in up to 500 characters.');
      return;
    }
    lock.current = true;
    setBusy(true);
    setStatus('Preparing actions and a draft advisory…');
    const attempt = ++sequence.current;
    try {
      const next = await requestAdvice<Result>('community', {
        scenario,
        description: normalized,
        ...(role ? { role } : {}),
      });
      if (attempt !== sequence.current) return;
      setResult(next);
      const advisory = next.ai?.content.advisory ?? next.guidance.advisory ?? '';
      if (editedLatest.current || edited) setReplacement(advisory);
      else {
        setDraft(advisory);
        setCopyStatus('');
      }
      setStatus(
        next.generation === 'ai'
          ? 'Your plan is ready. Review the advisory before sharing.'
          : next.aiStatus === 'limited'
            ? 'AI limit reached. Your reviewed guidance is ready.'
            : 'AI unavailable. Your reviewed guidance is ready.',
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
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyStatus('Advisory copied.');
    } catch {
      editor.current?.focus();
      editor.current?.select();
      setCopyStatus(
        'Automatic copying was unavailable. The advisory is selected for manual copying.',
      );
    }
  }
  return (
    <Journey
      title="Clean up your street"
      description="Describe a shared concern. Get practical actions and an advisory you can edit and share yourself."
      image={noticeboard}
    >
      <form className="journey-form" onSubmit={submit} aria-busy={busy}>
        <fieldset
          className="choice-grid"
          aria-describedby={checked && !scenario ? statusId : undefined}
        >
          <legend>What is happening?</legend>
          {scenarios.map(([id, label]) => (
            <label className="scenario-choice" key={id}>
              <input
                type="radio"
                name="community-scenario"
                value={id}
                checked={scenario === id}
                onChange={() => setScenario(id)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <label className="field">
          Describe what you noticed
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value.replace(/\r\n?/g, '\n'))}
            rows={4}
            aria-describedby={
              descriptionMissing ? `description-count ${statusId}` : 'description-count'
            }
            aria-invalid={count > 500}
            placeholder={
              prompts[scenario] ?? 'Choose a scenario, then briefly describe the concern.'
            }
          />
        </label>
        <p className="character-count" id="description-count">
          {count}/500 characters{count > 500 ? ' · Please shorten your description.' : ''}
        </p>
        <details className="optional-context">
          <summary>
            Your role <span>optional</span>
          </summary>
          <label className="field">
            I am responding as
            <select value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="">Not specified</option>
              <option value="resident">Resident</option>
              <option value="management">Management</option>
              <option value="driver">Driver</option>
            </select>
          </label>
        </details>
        <button className="primary" disabled={busy} type="submit">
          {busy ? 'Creating your plan…' : result ? 'Update action plan' : 'Create an action plan'}
        </button>
        <p className="request-status" role="status" id={statusId}>
          {status}
        </p>
      </form>
      {result ? (
        <section className="journey-result" aria-label="Community action plan">
          <ResultHeader
            title="Your action plan"
            generation={result.generation}
            aiStatus={result.aiStatus}
            preparedAt={result.preparedAt}
          />
          {prior && (
            <p className="previous-result">
              Previous inputs: update the plan to reflect your changes.
            </p>
          )}
          {result.ai && <AiExplanation text={result.ai.content.explanation} />}
          <p className="safety-note">
            This is a user-reported concern. No air measurement establishes its cause or impact.
          </p>
          <ActionList
            actions={result.guidance.actions}
            selectedIds={result.ai?.content.actionIds}
            showActor
          />
          <div className="advisory-editor">
            <label className="field">
              Advisory — edit before sharing
              <textarea
                ref={editor}
                rows={7}
                value={draft}
                onChange={(event) => {
                  setDraft(event.target.value);
                  setCopyStatus('');
                  editedLatest.current = true;
                  setEdited(true);
                }}
              />
            </label>
            {replacement !== null && (
              <div
                className="replacement-review"
                role="group"
                aria-label="Review replacement advisory"
              >
                <h3>Keep your edits or use the new draft?</h3>
                <p>Your current advisory is preserved until you choose.</p>
                <blockquote>{replacement}</blockquote>
                <div className="button-row">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(replacement);
                      setCopyStatus('');
                      setReplacement(null);
                      editedLatest.current = false;
                      setEdited(false);
                    }}
                  >
                    Replace advisory
                  </button>
                  <button type="button" onClick={() => setReplacement(null)}>
                    Keep my edits
                  </button>
                </div>
              </div>
            )}
            <button type="button" className="secondary" disabled={!draft} onClick={copy}>
              Copy advisory
            </button>
            <p className="request-status" role="status">
              {copyStatus}
            </p>
            <p className="form-note">Nothing is sent automatically. No complaint is submitted.</p>
          </div>
        </section>
      ) : (
        <EmptyAdvice>
          Choose one scenario and add a short description. We’ll separate actions you can take from
          requests to the responsible people.
        </EmptyAdvice>
      )}
    </Journey>
  );
}
