import { useExerciseLookup } from '@/features/exercises';
import { useWeightUnit } from '@/features/settings';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { HistoryCard } from '../components/HistoryCard';
import { groupByMonth } from '../groupByMonth';
import { useFinishedWorkouts } from '../hooks/useHistory';

export function HistoryPage() {
  const workouts = useFinishedWorkouts();
  const exercises = useExerciseLookup();
  const unit = useWeightUnit();
  const nameOf = (id: string) => exercises?.get(id)?.name ?? '…';

  return (
    <>
      <PageHeader title="History" />
      {workouts?.length === 0 && (
        <EmptyState>No workouts yet. Finished workouts show up here.</EmptyState>
      )}
      <div className="flex flex-col gap-6 pb-6">
        {groupByMonth(workouts ?? [], (w) => w.startedAt).map((group) => (
          <section key={group.label} aria-label={group.label}>
            <h2 className="text-muted mb-2 text-sm font-semibold uppercase">{group.label}</h2>
            <ul className="flex flex-col gap-3">
              {group.items.map((w) => (
                <li key={w.id}>
                  <HistoryCard workout={w} unit={unit} nameOf={nameOf} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
