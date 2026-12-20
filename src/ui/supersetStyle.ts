import type { SupersetPosition } from '@/domain/exerciseList';
import { cx } from '@/lib/cx';

/** Card classes that draw linked exercises as one group with a bar on the side. */
export function supersetCardClass(position: SupersetPosition): string {
  return cx(
    position.inSuperset && 'border-superset border-l-4',
    position.inSuperset && !position.first && '-mt-2',
  );
}

/** Menu entry to link an exercise with the next one, or unlink it. */
export function supersetAction(linked: boolean, isLast: boolean, onSelect: () => void) {
  return {
    label: linked ? 'Unlink from next exercise' : 'Superset with next exercise',
    disabled: !linked && isLast,
    onSelect,
  };
}
