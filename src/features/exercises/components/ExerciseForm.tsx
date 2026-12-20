import { useState, type FormEvent } from 'react';
import {
  BODY_PARTS,
  defaultTrackingType,
  EQUIPMENT,
  EXERCISE_NAME_MAX_LENGTH,
  TRACKING_TYPES,
  type Equipment,
  type ExerciseInput,
} from '@/domain/exercise';
import { Button } from '@/ui/Button';
import { SelectField } from '@/ui/SelectField';
import { TextField } from '@/ui/TextField';

type ExerciseFormProps = {
  initial: ExerciseInput;
  submitLabel: string;
  /** Resolves to an error message to show, or null on success. */
  onSubmit: (input: ExerciseInput) => Promise<string | null>;
};

export function ExerciseForm({ initial, submitLabel, onSubmit }: ExerciseFormProps) {
  const [input, setInput] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Follow the equipment's default tracking until the user picks one explicitly.
  const [trackingTouched, setTrackingTouched] = useState(false);

  const set = (patch: Partial<ExerciseInput>) => setInput((prev) => ({ ...prev, ...patch }));

  const changeEquipment = (equipment: Equipment) =>
    set(
      trackingTouched ? { equipment } : { equipment, trackingType: defaultTrackingType(equipment) },
    );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(await onSubmit(input));
    setSaving(false);
  };

  return (
    <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-4 pb-6">
      <TextField
        label="Name"
        value={input.name}
        maxLength={EXERCISE_NAME_MAX_LENGTH + 10}
        autoFocus
        autoCapitalize="words"
        placeholder="e.g. Incline Cable Fly"
        error={error}
        onChange={(e) => {
          set({ name: e.target.value });
          setError(null);
        }}
      />
      <SelectField
        label="Body part"
        value={input.bodyPart}
        options={BODY_PARTS}
        onChange={(bodyPart) => set({ bodyPart })}
      />
      <SelectField
        label="Equipment"
        value={input.equipment}
        options={EQUIPMENT}
        onChange={changeEquipment}
      />
      <SelectField
        label="Tracking"
        value={input.trackingType}
        options={TRACKING_TYPES}
        onChange={(trackingType) => {
          setTrackingTouched(true);
          set({ trackingType });
        }}
      />
      <Button type="submit" disabled={saving} className="mt-2">
        {submitLabel}
      </Button>
    </form>
  );
}
