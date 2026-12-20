import { useSyncExternalStore } from 'react';

/** The focused weight field the −/+ bar acts on. */
export type StepTarget = {
  id: string;
  value: number | undefined;
  /** Where to start from when the field is empty (e.g. last time's weight). */
  fallback: number | undefined;
  set: (value: number) => void;
};

let current: StepTarget | null = null;
const listeners = new Set<() => void>();

export function setStepTarget(target: StepTarget | null) {
  current = target;
  for (const listener of listeners) listener();
}

/** Clears the target only if it still belongs to this field. */
export function clearStepTarget(id: string) {
  if (current?.id === id) setStepTarget(null);
}

export function useStepTarget(): StepTarget | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current,
  );
}
