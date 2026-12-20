import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BODY_PARTS, filterExercises, type BodyPart } from '@/domain/exercise';
import { buttonClass } from '@/ui/buttonClass';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { BodyPartFilter } from '../components/BodyPartFilter';
import { ExerciseListItem } from '../components/ExerciseListItem';
import { useExercises } from '../hooks/useExercises';

const isBodyPart = (v: string | null): v is BodyPart => v !== null && v in BODY_PARTS;

export function ExercisesPage() {
  // Filters live in the URL so they survive opening an exercise and coming back.
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const part = params.get('part');
  const bodyPart = isBodyPart(part) ? part : null;
  const showArchived = params.get('archived') === '1';

  const update = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true },
    );

  const exercises = useExercises();
  const visible = useMemo(
    () => filterExercises(exercises ?? [], { query, bodyPart, includeArchived: showArchived }),
    [exercises, query, bodyPart, showArchived],
  );
  const archivedCount = exercises?.filter((e) => e.archived).length ?? 0;

  return (
    <>
      <PageHeader
        title="Exercises"
        actions={
          <Link to="/exercises/new" className={buttonClass('ghost')}>
            + New
          </Link>
        }
      />
      <div className="flex flex-col gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Search exercises"
          aria-label="Search exercises"
          className="bg-surface border-border focus:border-accent min-h-12 rounded-xl border px-3 text-base outline-none"
        />
        <BodyPartFilter value={bodyPart} onChange={(v) => update('part', v)} />
      </div>

      {exercises === undefined ? null : visible.length === 0 ? (
        <EmptyState>No exercises match.</EmptyState>
      ) : (
        <ul className="mt-2">
          {visible.map((e) => (
            <ExerciseListItem key={e.id} exercise={e} />
          ))}
        </ul>
      )}

      {archivedCount > 0 && (
        <button
          type="button"
          onClick={() => update('archived', showArchived ? null : '1')}
          className="text-muted min-h-12 w-full text-sm"
        >
          {showArchived ? 'Hide archived' : `Show archived (${archivedCount})`}
        </button>
      )}
    </>
  );
}
