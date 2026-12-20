import { useLiveQuery } from 'dexie-react-hooks';
import { getTemplate, lastPerformedByTemplate, listTemplates } from '@/db/templateRepository';

export function useTemplates() {
  return useLiveQuery(listTemplates);
}

/** `undefined` while loading, `null` if it doesn't exist. */
export function useTemplate(id: string | undefined) {
  return useLiveQuery(async () => (id ? ((await getTemplate(id)) ?? null) : null), [id]);
}

export function useLastPerformed() {
  return useLiveQuery(lastPerformedByTemplate);
}
