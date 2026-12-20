import { Link } from 'react-router';
import { templateSummary } from '@/domain/template';
import { useExerciseLookup } from '@/features/exercises';
import { formatRelativeDay } from '@/lib/time';
import { buttonClass } from '@/ui/buttonClass';
import { EmptyState } from '@/ui/EmptyState';
import { useLastPerformed, useTemplates } from '../hooks/useTemplates';

export function TemplateList() {
  const templates = useTemplates();
  const lastPerformed = useLastPerformed();
  const exercises = useExerciseLookup();
  const nameOf = (id: string) => exercises?.get(id)?.name ?? '…';

  return (
    <section aria-label="Templates">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Templates</h2>
        <Link to="/templates/new" className={buttonClass('ghost')}>
          + New
        </Link>
      </div>
      {templates?.length === 0 && (
        <EmptyState>No templates yet. Create one to reuse your routine.</EmptyState>
      )}
      <ul className="flex flex-col gap-3">
        {templates?.map((t) => {
          const last = lastPerformed?.get(t.id);
          return (
            <li key={t.id}>
              <Link
                to={`/templates/${t.id}`}
                className="bg-surface active:bg-surface-raised block rounded-2xl p-4"
              >
                <p className="font-semibold">{t.name}</p>
                <p className="text-muted mt-1 line-clamp-2 text-sm">{templateSummary(t, nameOf)}</p>
                <p className="text-muted mt-2 text-xs">
                  {last ? `Last: ${formatRelativeDay(last)}` : 'Never performed'}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
