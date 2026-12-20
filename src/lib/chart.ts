/**
 * Round axis ticks covering [min, max]: steps of 1, 2, 2.5 or 5 × 10ⁿ,
 * about `count` of them. A flat series gets a small range around its value.
 */
export function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [];
  let lo = Math.min(min, max);
  let hi = Math.max(min, max);
  if (hi - lo < 1e-9) {
    const pad = Math.abs(hi) * 0.1 || 1;
    lo -= pad;
    hi += pad;
  }
  const raw = (hi - lo) / Math.max(1, count - 1);
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * power >= raw) ?? 10) * power;
  const first = Math.floor(lo / step) * step;
  const ticks: number[] = [];
  for (let v = first; v <= hi + step * 1e-9; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  if ((ticks.at(-1) ?? -Infinity) < hi)
    ticks.push(Math.round((first + ticks.length * step) * 1e6) / 1e6);
  return ticks;
}

/** Maps a value from one range onto another (a linear scale). */
export function scale(value: number, from: [number, number], to: [number, number]): number {
  const [a, b] = from;
  const [c, d] = to;
  if (b === a) return (c + d) / 2;
  return c + ((value - a) / (b - a)) * (d - c);
}
