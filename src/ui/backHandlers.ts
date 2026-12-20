import { useEffect, useEffectEvent } from 'react';

const stack: (() => void)[] = [];

/** Adds a back handler on top of the others. Returns a function that removes it. */
export function registerBackHandler(handler: () => void): () => void {
  const entry = () => handler();
  stack.push(entry);
  return () => {
    const i = stack.indexOf(entry);
    if (i !== -1) stack.splice(i, 1);
  };
}

/** Lets the newest open overlay or guarded form handle back. False if none did. */
export function handleBack(): boolean {
  const top = stack.at(-1);
  top?.();
  return top !== undefined;
}

/**
 * While `active`, the Android back button calls `handler` instead of
 * navigating. The latest registration wins, so a dialog opened over a form
 * closes first.
 */
export function useBackHandler(active: boolean, handler: () => void) {
  const run = useEffectEvent(handler);
  useEffect(() => (active ? registerBackHandler(() => run()) : undefined), [active]);
}
