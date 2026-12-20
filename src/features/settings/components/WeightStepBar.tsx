import { useEffect, type MouseEvent } from 'react';
import { weightStepOf } from '@/domain/settings';
import { stepWeight } from '@/domain/units';
import { cx } from '@/lib/cx';
import { useKeyboardInset } from '@/lib/useKeyboardInset';
import { useStepTarget } from '@/ui/stepTarget';
import { useSettings } from '../settingsContext';

/** Keeps the weight field focused (and the keyboard open) when a button is tapped. */
const keepFocus = (e: MouseEvent) => e.preventDefault();

/** −/+ one weight step, shown above the keyboard while a weight field is focused (ST-6). */
export function WeightStepBar() {
  const target = useStepTarget();
  const settings = useSettings();
  const keyboard = useKeyboardInset();
  const targetId = target?.id;

  // The bar takes space from the page: keep the field being edited visible.
  useEffect(() => {
    if (!targetId) return;
    const id = requestAnimationFrame(() => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.scrollIntoView({ block: 'nearest' });
      }
    });
    return () => cancelAnimationFrame(id);
  }, [targetId]);

  if (!target) return null;

  const { unit } = settings;
  const step = weightStepOf(settings);
  const stepText = `${step} ${unit}`;
  const press = (direction: 1 | -1) =>
    target.set(stepWeight(target.value ?? target.fallback ?? 0, direction, step, unit));
  const button =
    'bg-surface-raised active:bg-border min-h-12 flex-1 rounded-xl text-lg font-semibold';

  return (
    <div
      role="toolbar"
      aria-label="Weight step"
      // In the layout when the keyboard resizes the page; floating above it when it overlays.
      style={keyboard > 0 ? { bottom: keyboard } : undefined}
      className={cx(
        'bg-surface border-border flex items-center gap-2 border-t px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]',
        keyboard > 0 && 'fixed inset-x-0 z-40',
      )}
    >
      <button
        type="button"
        aria-label={`Minus ${stepText}`}
        onMouseDown={keepFocus}
        onClick={() => press(-1)}
        className={button}
      >
        − {stepText}
      </button>
      <button
        type="button"
        aria-label={`Plus ${stepText}`}
        onMouseDown={keepFocus}
        onClick={() => press(1)}
        className={button}
      >
        + {stepText}
      </button>
    </div>
  );
}
