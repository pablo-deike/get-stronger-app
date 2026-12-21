import { useMemo, useState } from 'react';
import { createExercise } from '@/db/exerciseRepository';
import { BODY_PARTS, EQUIPMENT, filterExercises, type BodyPart } from '@/domain/exercise';
import { cx } from '@/lib/cx';
import { useBackHandler } from '@/ui/backHandlers';
import { Button } from '@/ui/Button';
import { ChevronIcon } from '@/ui/ChevronIcon';
import { EmptyState } from '@/ui/EmptyState';
import { useExercises } from '../hooks/useExercises';
import { saveWithMessage } from '../saveError';
import { BodyPartFilter } from './BodyPartFilter';
import { ExerciseForm } from './ExerciseForm';

type ExercisePickerProps = {
  onAdd: (exerciseIds: string[]) => void;
  onClose: () => void;
};

/**
 * Full-screen multi-select. Rendered as an overlay rather than a route so the
 * page underneath (an unsaved template or a live workout) keeps its state.
 */
export function ExercisePicker({ onAdd, onClose }: ExercisePickerProps) {
  const exercises = useExercises();
  const [query, setQuery] = useState('');
  const [bodyPart, setBodyPart] = useState<BodyPart | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);
  const back = creating ? () => setCreating(false) : onClose;
  useBackHandler(true, back);

  const visible = useMemo(
    () => filterExercises(exercises ?? [], { query, bodyPart }),
    [exercises, query, bodyPart],
  );

  const toggle = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div
      role="dialog"
      aria-label="Add exercises"
      className="bg-bg fixed inset-0 z-30 flex flex-col px-4 pt-[env(safe-area-inset-top)]"
    >
      <header className="flex min-h-16 items-center gap-2">
        <button
          type="button"
          aria-label="Close"
          onClick={back}
          className="text-accent -ml-3 flex size-12 items-center justify-center"
        >
          <ChevronIcon direction="left" className="size-7" />
        </button>
        <h1 className="flex-1 text-xl font-bold">{creating ? 'New exercise' : 'Add exercises'}</h1>
        {!creating && (
          <Button variant="ghost" onClick={() => setCreating(true)}>
            + New
          </Button>
        )}
      </header>

      {creating ? (
        <div className="overflow-y-auto">
          <ExerciseForm
            initial={{
              name: query,
              bodyPart: bodyPart ?? 'chest',
              equipment: 'barbell',
              trackingType: 'weight_reps',
            }}
            submitLabel="Create and select"
            onSubmit={(input) =>
              saveWithMessage(async () => {
                const created = await createExercise(input);
                setSelected((prev) => [...prev, created.id]);
                setQuery('');
                setCreating(false);
              })
            }
          />
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 pb-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search exercises"
              aria-label="Search exercises"
              className="bg-surface border-border focus:border-accent min-h-12 rounded-xl border px-3 text-base outline-none"
            />
            <BodyPartFilter value={bodyPart} onChange={setBodyPart} />
          </div>
          <ul className="-mx-4 flex-1 overflow-y-auto px-4">
            {exercises !== undefined && visible.length === 0 && (
              <EmptyState>No exercises match. Tap “+ New” to create one.</EmptyState>
            )}
            {visible.map((e) => {
              const position = selected.indexOf(e.id);
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-pressed={position >= 0}
                    onClick={() => toggle(e.id)}
                    className="border-border flex min-h-16 w-full items-center gap-3 border-b py-2 text-left"
                  >
                    <span
                      aria-hidden
                      className={cx(
                        'flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-bold',
                        position >= 0 ? 'bg-accent border-accent text-on-accent' : 'border-border',
                      )}
                    >
                      {position >= 0 ? position + 1 : ''}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{e.name}</span>
                      <span className="text-muted block text-sm">
                        {BODY_PARTS[e.bodyPart]} · {EQUIPMENT[e.equipment]}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Button
              className="w-full"
              disabled={selected.length === 0}
              onClick={() => onAdd(selected)}
            >
              {selected.length === 0
                ? 'Select exercises'
                : `Add ${selected.length} exercise${selected.length === 1 ? '' : 's'}`}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
