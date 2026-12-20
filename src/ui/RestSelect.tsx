import { REST_OPTIONS } from '@/domain/exerciseList';

type RestSelectProps = {
  seconds: number;
  onChange: (seconds: number) => void;
  /** Visible text before the select; when set to a different text, it becomes the aria-label. */
  label?: string;
};

export function RestSelect({ seconds, onChange, label }: RestSelectProps) {
  const select = (
    <select
      aria-label={label}
      value={String(seconds)}
      onChange={(e) => onChange(Number(e.target.value))}
      className="bg-surface-raised text-text h-9 rounded-lg px-2"
    >
      {Object.entries(REST_OPTIONS).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </select>
  );
  if (label) return select;
  return (
    <label className="text-muted flex items-center gap-2 text-sm">
      Rest
      {select}
    </label>
  );
}
