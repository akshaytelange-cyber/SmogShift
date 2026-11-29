import { useEffect, useRef, useState, useId } from 'react';
import type { GuidancePlan } from '../domain/guidance.ts';
import type { environmentalContext, forecastWindow } from '../server/environment.ts';
import { requestAdvice, adviceError } from '../client/advice.ts';
import { EnvironmentNote, WindowNote } from './EnvironmentNote.tsx';
import { Journey, ResultHeader, ActionList, EmptyAdvice, AiExplanation } from './Journey.tsx';
import kitchen from '../../docs/design/assets/home-kitchen-mobile.svg';
interface Result {
  preparedAt: string;
  input: {
    activity: string;
    equipment: string[] | null;
    sensitive: boolean | null;
    locality: string | null;
  };
  generation: string;
  aiStatus: string;
  guidance: GuidancePlan;
  limitation: string;
  environment: ReturnType<typeof environmentalContext>;
  window?: ReturnType<typeof forecastWindow>;
  ai?: { content: { explanation: string; actionIds: string[] } };
}
const activities = [
  ['airing-out', 'Airing out'],
  ['cooking', 'Cooking'],
  ['cleaning', 'Cleaning'],
  ['purifier', 'Purifier use'],
  ['general', 'General indoor reduction'],
];
const equipmentLabels: Record<string, string> = {
  'outdoor-exhaust': 'Kitchen exhaust vented outdoors',
  purifier: 'Existing purifier',
  vacuum: 'Existing vacuum',
  ventilation: 'Ventilation available',
};
const relevantEquipment: Record<string, string[]> = {
  'airing-out': ['ventilation'],
  cooking: ['outdoor-exhaust', 'ventilation'],
  cleaning: ['vacuum', 'ventilation'],
  purifier: ['purifier'],
  general: ['ventilation', 'purifier'],
};
export function HomeAdvisor({
  resetVersion,
  locality,
}: {
  resetVersion: number;
  locality: string;
}) {
  const [activity, setActivity] = useState(''),
    [household, setHousehold] = useState<Record<string, { known: boolean; items: string[] }>>({}),
    [sensitivity, setSensitivity] = useState('unknown'),
    [result, setResult] = useState<Result | null>(null),
    [status, setStatus] = useState(''),
    [busy, setBusy] = useState(false),
    [checked, setChecked] = useState(false);
  const statusId = useId();
  const lock = useRef(false),
    sequence = useRef(0);
  useEffect(() => {
    sequence.current++;
    lock.current = false;
    setBusy(false);
    setActivity('');
    setHousehold({});
    setSensitivity('unknown');
    setResult(null);
    setStatus('');
    setChecked(false);
  }, [resetVersion]);
  const equipment = household[activity]?.items ?? [],
    equipmentKnown = household[activity]?.known ?? false;
  const input = {
    activity,
    ...(locality ? { locality } : {}),
    ...(equipmentKnown ? { equipment } : {}),
    ...(sensitivity !== 'unknown' ? { sensitive: sensitivity === 'yes' } : {}),
  };
  const prior =
    result &&
    (result.input.locality !== (locality || null) ||
      result.input.activity !== activity ||
      JSON.stringify(result.input.equipment) !==
        JSON.stringify(equipmentKnown ? equipment : null) ||
      result.input.sensitive !== (sensitivity === 'unknown' ? null : sensitivity === 'yes'));
  function equipmentChoice(known: boolean, items = equipment) {
    setHousehold((old) => ({ ...old, [activity]: { known, items } }));
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (lock.current) return;
    if (!activity) {
      setChecked(true);
      setStatus('Choose a household activity first.');
      return;
    }
    lock.current = true;
    setBusy(true);
    setStatus('Using your choices and available regional context…');
    const attempt = ++sequence.current;
    try {
      const next = await requestAdvice<Result>('home-advice', input);
      if (attempt !== sequence.current) return;
      setResult(next);
      setStatus(
        next.generation === 'ai'
          ? 'Your contextual advice is ready.'
          : 'Your reviewed guidance is ready.',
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
      title="Breathe easier at home"
      description="Choose what you’re doing. We’ll use your selected area and available regional forecast automatically—no air readings to enter."
      image={kitchen}
    >
      <form className="journey-form" onSubmit={submit} aria-busy={busy}>
        <fieldset
          className="choice-grid"
          aria-describedby={checked && !activity ? statusId : undefined}
        >
          <legend>What would you like help with?</legend>
          {activities.map(([id, label]) => (
            <label className="scenario-choice" key={id}>
              <input
                type="radio"
                name="home-activity"
                checked={activity === id}
                onChange={() => setActivity(id)}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <p className="form-note">
          {locality
            ? 'Your selected Mumbai area will be included.'
            : 'No area selected? You can still get practical household guidance.'}
        </p>
        <details className="optional-context">
          <summary>
            Household details <span>optional</span>
          </summary>
          {activity && (
            <>
              <label className="scenario-choice">
                <input
                  type="checkbox"
                  checked={equipmentKnown}
                  onChange={(event) => equipmentChoice(event.target.checked)}
                />
                Specify available equipment
              </label>
              {equipmentKnown &&
                relevantEquipment[activity].map((id) => (
                  <label className="scenario-choice" key={id}>
                    <input
                      type="checkbox"
                      checked={equipment.includes(id)}
                      onChange={(event) =>
                        equipmentChoice(
                          true,
                          event.target.checked
                            ? [...equipment, id]
                            : equipment.filter((item) => item !== id),
                        )
                      }
                    />
                    {equipmentLabels[id]}
                  </label>
                ))}
            </>
          )}
          <label className="field">
            Personal sensitivity context
            <select value={sensitivity} onChange={(event) => setSensitivity(event.target.value)}>
              <option value="unknown">Not specified</option>
              <option value="yes">Extra caution requested</option>
              <option value="no">No extra caution reported</option>
            </select>
          </label>
          <p className="form-note">
            Skipped details stay unknown. This is not a medical assessment.
          </p>
        </details>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Preparing advice…' : result ? 'Update advice' : 'Get home air advice'}
        </button>
        <p className="request-status" role="status" id={statusId}>
          {status}
        </p>
      </form>
      {result ? (
        <section className="journey-result" aria-label="Home air advice">
          <ResultHeader
            title="Your practical steps"
            generation={result.generation}
            aiStatus={result.aiStatus}
            preparedAt={result.preparedAt}
          />
          {prior && (
            <p className="previous-result">Previous choices: update advice to use your changes.</p>
          )}
          {result.ai && <AiExplanation text={result.ai.content.explanation} />}
          <p className="safety-note">
            Indoor air quality has not been measured. Keep necessary ventilation and follow
            appliance instructions.
          </p>
          <ActionList
            actions={result.guidance.actions}
            selectedIds={result.ai?.content.actionIds}
          />
          {result.window && (
            <WindowNote
              window={result.window}
              heading="If you can choose when to air out"
              better="Regional outdoor estimates are comparatively lower around this time in the next twelve hours. Keep essential ventilation whenever cooking, cleaning or comfort needs it."
              similar="Regional outdoor estimates change little over the next twelve hours, so focus on indoor sources and ventilate when needed."
            />
          )}
          <EnvironmentNote environment={result.environment} />
        </section>
      ) : (
        <EmptyAdvice>
          Choose one activity, then ask for advice. You’ll get up to three reviewed actions, with an
          AI explanation when available.
        </EmptyAdvice>
      )}
    </Journey>
  );
}
