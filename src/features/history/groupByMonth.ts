/** Groups items (already sorted newest first) under "December 2026"-style headings. */
export function groupByMonth<T>(items: readonly T[], dateOf: (item: T) => number) {
  const groups: { label: string; items: T[] }[] = [];
  for (const item of items) {
    const label = new Date(dateOf(item)).toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric',
    });
    const last = groups.at(-1);
    if (last?.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}
