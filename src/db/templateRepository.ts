import { exerciseIdsOf } from '@/domain/exerciseList';
import {
  templateExercisesFromWorkout,
  validateTemplate,
  type Template,
  type TemplateDraft,
  type TemplateError as TemplateInputError,
} from '@/domain/template';
import { newId } from '@/lib/id';
import { db } from './database';

export class TemplateError extends Error {
  readonly code: TemplateInputError | 'not_found';
  constructor(code: TemplateError['code']) {
    super(code);
    this.name = 'TemplateError';
    this.code = code;
  }
}

export async function listTemplates(): Promise<Template[]> {
  const all = await db.templates.toArray();
  return all.sort((a, b) => a.name.localeCompare(b.name));
}

export function getTemplate(id: string): Promise<Template | undefined> {
  return db.templates.get(id);
}

/** Creates the template if the draft has no id, otherwise replaces it. */
export async function saveTemplate(draft: TemplateDraft): Promise<Template> {
  const result = validateTemplate(draft);
  if (!result.ok) throw new TemplateError(result.error);
  const { id, name, exercises } = result.value;
  return db.transaction('rw', db.templates, async () => {
    const now = Date.now();
    const existing = id ? await db.templates.get(id) : undefined;
    if (id && !existing) throw new TemplateError('not_found');
    const template: Template = {
      id: existing?.id ?? newId(),
      name,
      exercises,
      exerciseIds: exerciseIdsOf(exercises),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    await db.templates.put(template);
    return template;
  });
}

export async function duplicateTemplate(id: string): Promise<Template> {
  const source = await db.templates.get(id);
  if (!source) throw new TemplateError('not_found');
  return saveTemplate({ name: `${source.name} (copy)`.slice(0, 60), exercises: source.exercises });
}

/** Workouts keep their own copy of everything, so history is unaffected (TP-6). */
export async function deleteTemplate(id: string): Promise<void> {
  await db.templates.delete(id);
}

/** Replaces the template's exercises with what was done in a finished workout (WO-11). */
export async function updateTemplateFromWorkout(templateId: string, workoutId: string) {
  return db.transaction('rw', db.templates, db.workouts, async () => {
    const [template, workout] = await Promise.all([
      db.templates.get(templateId),
      db.workouts.get(workoutId),
    ]);
    if (!template || !workout) throw new TemplateError('not_found');
    return saveTemplate({ ...template, exercises: templateExercisesFromWorkout(workout) });
  });
}

/** Most recent finish time per template id. */
export async function lastPerformedByTemplate(): Promise<Map<string, number>> {
  const finished = await db.workouts.where('status').equals('finished').toArray();
  const last = new Map<string, number>();
  for (const w of finished) {
    if (!w.templateId || w.finishedAt === undefined) continue;
    last.set(w.templateId, Math.max(last.get(w.templateId) ?? 0, w.finishedAt));
  }
  return last;
}
