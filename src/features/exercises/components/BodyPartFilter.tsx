import { BODY_PARTS, type BodyPart } from '@/domain/exercise';
import { Chip } from '@/ui/Chip';

type BodyPartFilterProps = {
  value: BodyPart | null;
  onChange: (value: BodyPart | null) => void;
};

const parts = Object.entries(BODY_PARTS) as [BodyPart, string][];

export function BodyPartFilter({ value, onChange }: BodyPartFilterProps) {
  return (
    <div className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1">
      <Chip label="All" selected={value === null} onClick={() => onChange(null)} />
      {parts.map(([key, label]) => (
        <Chip
          key={key}
          label={label}
          selected={value === key}
          onClick={() => onChange(value === key ? null : key)}
        />
      ))}
    </div>
  );
}
