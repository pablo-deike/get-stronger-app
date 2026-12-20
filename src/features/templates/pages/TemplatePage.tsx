import { useState, type ReactNode } from 'react';
import { supersetPosition } from '@/domain/exerciseList';
import { cx } from '@/lib/cx';
import { supersetCardClass } from '@/ui/supersetStyle';
import { SupersetTag } from '@/ui/SupersetTag';
import { Link, useNavigate, useParams } from 'react-router';
import { deleteTemplate, duplicateTemplate } from '@/db/templateRepository';
import { useExerciseLookup } from '@/features/exercises';
import { useWeightUnit } from '@/features/settings';
import { formatWeight } from '@/domain/units';
import { formatRelativeDay, formatRest } from '@/lib/time';
import { Button } from '@/ui/Button';
import { buttonClass } from '@/ui/buttonClass';
import { ConfirmDialog } from '@/ui/ConfirmDialog';
import { EmptyState } from '@/ui/EmptyState';
import { PageHeader } from '@/ui/PageHeader';
import { useLastPerformed, useTemplate } from '../hooks/useTemplates';

type TemplatePageProps = {
  /** Start button, provided by the workout feature (templates don't depend on it). */
  renderStart?: (templateId: string) => ReactNode;
};

export function TemplatePage({ renderStart }: TemplatePageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const template = useTemplate(id);
  const lastPerformed = useLastPerformed();
  const exercises = useExerciseLookup();
  const unit = useWeightUnit();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (template === undefined) return null;
  if (template === null) {
    return (
      <>
        <PageHeader title="Template" backTo="/workout" />
        <EmptyState>This template no longer exists.</EmptyState>
      </>
    );
  }

  const last = lastPerformed?.get(template.id);

  return (
    <>
      <PageHeader
        title={template.name}
        backTo="/workout"
        actions={
          <Link to={`/templates/${template.id}/edit`} className={buttonClass('ghost')}>
            Edit
          </Link>
        }
      />
      <p className="text-muted mb-4 text-sm">
        {last ? `Last performed ${formatRelativeDay(last).toLowerCase()}` : 'Never performed'}
      </p>

      {renderStart?.(template.id)}

      <ol className="mt-4 flex flex-col gap-3">
        {template.exercises.map((entry, i) => {
          const working = entry.sets.filter((s) => s.kind === 'working');
          const warmups = entry.sets.filter((s) => s.kind === 'warmup').length;
          const drops = entry.sets.filter((s) => s.kind === 'drop').length;
          const targets = working
            .map((s) =>
              s.targetWeightKg !== undefined || s.targetReps !== undefined
                ? `${s.targetWeightKg !== undefined ? formatWeight(s.targetWeightKg, unit) : '—'}×${s.targetReps ?? '—'}`
                : null,
            )
            .filter(Boolean);
          return (
            <li
              key={i}
              className={cx(
                'bg-surface rounded-xl p-3',
                supersetCardClass(supersetPosition(template.exercises, i)),
              )}
            >
              <SupersetTag position={supersetPosition(template.exercises, i)} />
              <p className="font-medium">
                {exercises?.get(entry.exerciseId)?.name ?? 'Unknown exercise'}
              </p>
              <p className="text-muted text-sm">
                {working.length} set{working.length === 1 ? '' : 's'}
                {warmups > 0 && ` + ${warmups} warm-up`}
                {drops > 0 && ` + ${drops} drop`}
                {' · '}
                {entry.supersetWithNext ? 'No rest' : `Rest ${formatRest(entry.restSeconds)}`}
              </p>
              {targets.length > 0 && (
                <p className="text-muted text-sm">
                  {unit}: {targets.join(', ')}
                </p>
              )}
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex flex-col gap-2 pb-6">
        <Button
          variant="secondary"
          onClick={() =>
            void duplicateTemplate(template.id).then((copy) =>
              navigate(`/templates/${copy.id}`, { replace: true }),
            )
          }
        >
          Duplicate
        </Button>
        <Button variant="danger" onClick={() => setConfirmDelete(true)}>
          Delete template
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete template?"
        message="Your workout history stays as it is."
        confirmLabel="Delete"
        danger
        onConfirm={() => {
          setConfirmDelete(false);
          void deleteTemplate(template.id).then(() => navigate('/workout', { replace: true }));
        }}
        onCancel={() => setConfirmDelete(false)}
      />
    </>
  );
}
