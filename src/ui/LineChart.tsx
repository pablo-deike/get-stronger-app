import type { KeyboardEvent, PointerEvent } from 'react';
import { niceTicks, scale } from '@/lib/chart';

export type ChartPoint = { x: number; y: number };

type LineChartProps = {
  points: readonly ChartPoint[];
  /** Short labels for the y axis ("120", "12.5k"). */
  formatY: (value: number) => string;
  formatX: (value: number) => string;
  selected: number | null;
  onSelect: (index: number) => void;
  /** Describes the chart for screen readers. */
  label: string;
};

const W = 320;
const H = 180;
const PAD = { left: 40, right: 12, top: 12, bottom: 24 };

/**
 * A small time-series line chart in SVG. Tap (or use ←/→) to select a point;
 * the parent shows its details.
 */
export function LineChart({ points, formatY, formatX, selected, onSelect, label }: LineChartProps) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const ticks = niceTicks(Math.min(...ys), Math.max(...ys));
  const yDomain: [number, number] = [ticks[0] ?? 0, ticks.at(-1) ?? 1];
  const xDomain: [number, number] = [Math.min(...xs), Math.max(...xs)];
  const px = (x: number) => scale(x, xDomain, [PAD.left, W - PAD.right]);
  const py = (y: number) => scale(y, yDomain, [H - PAD.bottom, PAD.top]);
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${px(p.x)},${py(p.y)}`).join(' ');

  const selectNearest = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    points.forEach((p, i) => {
      if (Math.abs(px(p.x) - x) < Math.abs(px(points[best]?.x ?? 0) - x)) best = i;
    });
    onSelect(best);
  };
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const from = selected ?? (step > 0 ? -1 : points.length);
    onSelect(Math.min(points.length - 1, Math.max(0, from + step)));
  };

  const first = points[0];
  const last = points.at(-1);
  const sel = selected === null ? undefined : points[selected];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={label}
      tabIndex={0}
      onPointerDown={selectNearest}
      onKeyDown={onKeyDown}
      className="w-full touch-pan-y outline-none select-none"
    >
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={py(t)}
            y2={py(t)}
            className="stroke-border"
            strokeWidth={1}
          />
          <text
            x={PAD.left - 6}
            y={py(t)}
            dy="0.32em"
            textAnchor="end"
            className="fill-muted text-[10px]"
          >
            {formatY(t)}
          </text>
        </g>
      ))}
      {first && (
        <text
          x={px(first.x)}
          y={H - 6}
          textAnchor={points.length > 1 ? 'start' : 'middle'}
          className="fill-muted text-[10px]"
        >
          {formatX(first.x)}
        </text>
      )}
      {last && points.length > 1 && (
        <text x={px(last.x)} y={H - 6} textAnchor="end" className="fill-muted text-[10px]">
          {formatX(last.x)}
        </text>
      )}
      {sel && (
        <line
          x1={px(sel.x)}
          x2={px(sel.x)}
          y1={PAD.top}
          y2={H - PAD.bottom}
          className="stroke-muted"
          strokeDasharray="3 3"
        />
      )}
      <path
        d={path}
        fill="none"
        className="stroke-accent"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      {points.map((p, i) => (
        <circle
          key={i}
          cx={px(p.x)}
          cy={py(p.y)}
          r={i === selected ? 6 : 3.5}
          className={i === selected ? 'fill-accent stroke-bg' : 'fill-accent'}
          strokeWidth={i === selected ? 2 : 0}
        />
      ))}
    </svg>
  );
}
