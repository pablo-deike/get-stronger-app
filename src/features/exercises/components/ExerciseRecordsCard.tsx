import type { ExerciseRecords } from '@/domain/records';
import { formatWeight, type WeightUnit } from '@/domain/units';

type ExerciseRecordsCardProps = { records: ExerciseRecords; unit: WeightUnit; bodyweight: boolean };

/** Personal records, warm-ups excluded (HI-6). */
export function ExerciseRecordsCard({ records, unit, bodyweight }: ExerciseRecordsCardProps) {
  const w = (kg: number) => `${bodyweight ? '+' : ''}${formatWeight(kg, unit)} ${unit}`;
  const rows: [string, string][] = [];
  if (records.heaviest?.weightKg !== undefined) {
    rows.push(['Heaviest weight', `${w(records.heaviest.weightKg)} × ${records.heaviest.reps}`]);
  }
  if (records.bestE1rm && !bodyweight) {
    const { e1rmKg, weightKg = 0, reps } = records.bestE1rm;
    rows.push([
      'Best est. 1RM',
      `${formatWeight(e1rmKg, unit)} ${unit} (${formatWeight(weightKg, unit)}×${reps})`,
    ]);
  }
  if (records.mostReps) {
    const { reps, weightKg } = records.mostReps;
    rows.push(['Most reps', weightKg === undefined ? `${reps}` : `${reps} @ ${w(weightKg)}`]);
  }
  const repsByWeight = records.repsByWeight.slice(0, 8);

  return (
    <section aria-label="Records" className="bg-surface rounded-2xl">
      <dl className="divide-border divide-y">
        {rows.map(([term, value]) => (
          <div key={term} className="flex min-h-12 items-center justify-between gap-4 px-4">
            <dt className="text-muted">{term}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {repsByWeight.length > 1 && (
        <div className="border-border border-t px-4 py-3">
          <p className="text-muted mb-2 text-sm">Best reps by weight</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm" aria-label="Best reps by weight">
            {repsByWeight.map((r) => (
              <li key={r.weightKg} className="flex justify-between">
                <span>{w(r.weightKg)}</span>
                <span className="text-muted">× {r.reps}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
