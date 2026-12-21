import { cx } from '@/lib/cx';

type ChipProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
};

export function Chip({ label, selected, onClick }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        'min-h-10 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap',
        selected ? 'bg-accent border-accent text-on-accent' : 'border-border text-muted',
      )}
    >
      {label}
    </button>
  );
}
