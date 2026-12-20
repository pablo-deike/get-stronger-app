import { cx } from '@/lib/cx';

type SegmentedControlProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
  const { label, options, value, onChange } = props;
  return (
    <div role="radiogroup" aria-label={label} className="bg-surface-raised flex rounded-xl p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cx(
            'min-h-10 flex-1 rounded-lg font-semibold',
            o.value === value ? 'bg-accent text-bg' : 'text-muted',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
