import { useEffect, useId, useState } from 'react';
import { cx } from '@/lib/cx';
import { clearStepTarget, setStepTarget } from './stepTarget';

type NumberInputProps = {
  value: number | undefined;
  /** Called with each valid value as the user types (`undefined` when cleared). */
  onChange: (value: number | undefined) => void;
  /** `undefined` for empty text, `null` for invalid text. */
  parse: (text: string) => number | undefined | null;
  format: (value: number) => string;
  label: string;
  placeholder?: string;
  decimal?: boolean;
  className?: string;
  /**
   * Offer the −/+ weight bar while focused; the number is where an empty
   * field starts from (`null` for nothing).
   */
  stepFrom?: number | null;
};

/**
 * Keeps the typed text locally so half-typed values like "82," survive, and
 * only reports parsed numbers upwards.
 */
export function NumberInput(props: NumberInputProps) {
  const { value, onChange, parse, format, label, placeholder, decimal, className, stepFrom } =
    props;
  const id = useId();
  const [focused, setFocused] = useState(false);
  const steppable = stepFrom !== undefined;

  // Keep the −/+ bar pointed at this field's latest value while it has focus.
  useEffect(() => {
    if (!steppable || !focused) return;
    setStepTarget({ id, value, fallback: stepFrom ?? undefined, set: onChange });
  }, [steppable, focused, id, value, stepFrom, onChange]);
  useEffect(() => () => clearStepTarget(id), [id]);
  const toText = (v: number | undefined) => (v === undefined ? '' : format(v));
  const [text, setText] = useState(() => toText(value));
  const [lastValue, setLastValue] = useState(value);

  // Value changed from outside (e.g. copied from "previous"): show it, unless
  // the text already means the same number.
  if (value !== lastValue) {
    setLastValue(value);
    if (parse(text) !== value) setText(toText(value));
  }

  const invalid = parse(text) === null;

  return (
    <input
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      enterKeyHint="next"
      autoComplete="off"
      aria-label={label}
      aria-invalid={invalid || undefined}
      value={text}
      placeholder={placeholder}
      onChange={(e) => {
        setText(e.target.value);
        const parsed = parse(e.target.value);
        if (parsed !== null) onChange(parsed);
      }}
      onBlur={() => {
        if (invalid) setText(toText(value));
        setFocused(false);
        clearStepTarget(id);
      }}
      onFocus={(e) => {
        e.target.select();
        setFocused(true);
      }}
      className={cx(
        'bg-surface-raised placeholder:text-muted/60 h-10 w-full min-w-0 rounded-lg text-center text-base outline-none',
        invalid ? 'ring-danger ring-2' : 'focus:ring-accent focus:ring-2',
        className,
      )}
    />
  );
}
