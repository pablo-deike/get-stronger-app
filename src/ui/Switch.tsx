import { cx } from '@/lib/cx';

type SwitchProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

/** A full-width row that toggles a setting. */
export function Switch({ label, checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center justify-between gap-4 px-4 text-left"
    >
      <span>{label}</span>
      <span
        aria-hidden
        className={cx(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors',
          checked ? 'bg-accent' : 'bg-surface-raised',
        )}
      >
        <span
          className={cx(
            'bg-text absolute top-1 left-1 size-5 rounded-full transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </span>
    </button>
  );
}
