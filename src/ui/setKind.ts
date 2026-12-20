import type { SetKind } from '@/domain/exerciseList';

const ACTION_LABELS: Record<SetKind, string> = {
  warmup: 'Mark as warm-up',
  working: 'Mark as working set',
  drop: 'Mark as drop set',
};

/** Set-menu entries to switch a set to each of the other kinds. */
export function setKindActions(current: SetKind, onSelect: (kind: SetKind) => void) {
  return (Object.keys(ACTION_LABELS) as SetKind[])
    .filter((kind) => kind !== current)
    .map((kind) => ({ label: ACTION_LABELS[kind], onSelect: () => onSelect(kind) }));
}

/** Text colour for a set label by kind. */
export const SET_KIND_TEXT: Record<SetKind, string> = {
  warmup: 'text-warmup',
  working: 'text-text',
  drop: 'text-drop',
};
