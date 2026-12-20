import type { SupersetPosition } from '@/domain/exerciseList';

/** Small tag shown on each exercise of a superset. */
export function SupersetTag({ position }: { position: SupersetPosition }) {
  if (!position.inSuperset) return null;
  return (
    <span className="text-superset text-xs font-semibold tracking-wide uppercase">Superset</span>
  );
}
