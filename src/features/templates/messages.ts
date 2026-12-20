import { TemplateError } from '@/db/templateRepository';

const messages: Record<TemplateError['code'], string> = {
  name_required: 'Give the template a name.',
  name_too_long: 'Keep the name under 60 characters.',
  no_exercises: 'Add at least one exercise.',
  empty_exercise: 'Every exercise needs at least one set.',
  not_found: 'This template no longer exists.',
};

export function templateErrorMessage(e: unknown): string {
  if (e instanceof TemplateError) return messages[e.code];
  console.error(e);
  return 'Something went wrong. Please try again.';
}
