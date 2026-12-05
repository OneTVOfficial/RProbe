import { useId, useMemo, useState } from 'react';
import type { PointerEvent } from 'react';
import { useElementWidth } from '../hooks/useLayout';

export interface ChartSeries {
  name: string;
  color: string;
  data: number[];
}

interface AreaChartProps {
  series: ChartSeries[];
  height?: number;
  /** Y 轴上限，不传则按数据自动缩放 */
  max?: number;
  format?: (value: number) => string;
  /** Y 轴刻度的紧凑格式，不传则复用 format */
  axisFormat?: (value: number) => string;
  className?: string;
}

const PAD_L = 46;
const PAD_R = 10;
const PAD_T = 12;
const PAD_B = 24;

type Point = readonly [number, number];

/** 中点二次贝塞尔平滑，避免折线感 */
function smoothPath(points: Point[]): string {
  if (points.length < 2) return '';
  let d = `M${points[0]![0].toFixed(2)},${points[0]![1].toFixed(2)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x0, y0] = points[i]!;
    const [x1, y1] = points[i + 1]!;
    d += ` Q${x0.toFixed(2)},${y0.toFixed(2)} ${((x0 + x1) / 2).toFixed(2)},${((y0 + y1) / 2).toFixed(2)}`;
  }
  const last = points[points.length - 1]!;
  d += ` L${last[0].toFixed(2)},${last[1].toFixed(2)}`;
  return d;
}

/** 带坐标轴与悬浮读数的面积曲线图 */
export function AreaChart({
  series,
  height = 200,
  max,
  format,
  axisFormat,
  className = '',
}: AreaChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const uid = useId().replace(/:/g, '');

  const count = series[0]?.data.length ?? 0;
  const peak = useMemo(() => {
    if (max) return max;
    const m = Math.max(1, ...series.flatMap((s) => s.data));
    return m * 1.15;
  }, [series, max]);

  const plotW = Math.max(0, width - PAD_L - PAD_R);
  const plotH = height - PAD_T - PAD_B;
  const xAt = (i: number) => PAD_L + (count > 1 ? (i / (count - 1)) * plotW : 0);
  const yAt = (v: number) => PAD_T + plotH - (Math.min(Math.max(v, 0), peak) / peak) * plotH;

  const fmt = format ?? ((v: number) => v.toFixed(0));
  const fmtAxis = axisFormat ?? fmt;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const xLabels = [
    { i: 0, text: `-${count - 1}s` },
    { i: Math.floor((count - 1) / 2), text: `-${Math.floor((count - 1) / 2)}s` },
    { i: count - 1, text: '现在' },
  ];

  const handlePointer = (e: PointerEvent<HTMLDivElement>) => {
    if (count < 2 || plotW <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - PAD_L;
    const idx = Math.min(count - 1, Math.max(0, Math.round((x / plotW) * (count - 1))));
    setHover(idx);
  };

  const hoverX = hover === null ? 0 : xAt(hover);
  const tooltipRight = hoverX > width * 0.62;

  return (
    <div
      ref={ref}
      className={`relative touch-pan-y select-none ${className}`}
      onPointerMove={handlePointer}
      onPointerLeave={() => setHover(null)}
    >
      {width > 0 && (
        <svg width={width} height={height} className="block overflow-visible">
          <defs>
            {series.map((s, si) => (
              <linearGradient key={si} id={`ac-${uid}-${si}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity="0.36" />
                <stop offset="100%" stopColor={s.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {/* 水平网格 + Y 轴刻度 */}
          {ticks.map((t) => {
            const y = PAD_T + plotH - t * plotH;
            return (
              <g key={t}>
                <line
                  x1={PAD_L}
                  x2={width - PAD_R}
                  y1={y}
                  y2={y}
                  stroke="rgba(148,163,184,0.13)"
                  strokeDasharray={t === 0 ? undefined : '3 5'}
                />
                <text
                  x={PAD_L - 8}
                  y={y + 3.5}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] tabular-nums"
                >
                  {fmtAxis(peak * t)}
                </text>
              </g>
            );
          })}

          {/* X 轴时间刻度 */}
          {xLabels.map((l) => (
            <text
              key={l.i}
              x={xAt(l.i)}
              y={height - 6}
              textAnchor={l.i === 0 ? 'start' : l.i === count - 1 ? 'end' : 'middle'}
              className="fill-slate-500 text-[10px]"
            >
              {l.text}
            </text>
          ))}

          {/* 曲线 */}
          {series.map((s, si) => {
            const points = s.data.map((v, i) => [xAt(i), yAt(v)] as const);
            const line = smoothPath(points);
            const area = `${line} L${xAt(count - 1)},${PAD_T + plotH} L${xAt(0)},${PAD_T + plotH} Z`;
            return (
              <g key={si}>
                <path d={area} fill={`url(#ac-${uid}-${si})`} />
                <path
                  d={line}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {/* 悬浮指示 */}
          {hover !== null && (
            <g>
              <line
                x1={hoverX}
                x2={hoverX}
                y1={PAD_T}
                y2={PAD_T + plotH}
                stroke="rgba(226,232,240,0.35)"
                strokeWidth="1"
              />
              {series.map((s, si) => (
                <circle
                  key={si}
                  cx={hoverX}
                  cy={yAt(s.data[hover] ?? 0)}
                  r="3.6"
                  fill="#0b1120"
                  stroke={s.color}
                  strokeWidth="2"
                />
              ))}
            </g>
          )}
        </svg>
      )}

      {hover !== null && (
        <div
          className="pointer-events-none absolute top-1 z-10 min-w-[132px] rounded-lg border border-slate-700/60 bg-slate-950/90 px-2.5 py-2 text-[11px] shadow-xl backdrop-blur"
          style={tooltipRight ? { right: 12 } : { left: PAD_L + 12 }}
        >
          <div className="mb-1 font-medium text-slate-400">
            {hover === count - 1 ? '现在' : `${count - 1 - hover} 秒前`}
          </div>
          {series.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="size-1.5 rounded-full" style={{ background: s.color }} />
                {s.name}
              </span>
              <span className="font-mono tabular-nums text-slate-100">
                {fmt(s.data[hover] ?? 0)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
