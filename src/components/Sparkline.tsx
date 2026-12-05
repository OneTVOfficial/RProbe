import { useId } from 'react';

interface SparklineProps {
  data: number[];
  color: string;
  /** 最大值；不传则按数据自动缩放 */
  max?: number;
  height?: number;
  className?: string;
}

/** 卡片里的迷你趋势线（无坐标轴） */
export function Sparkline({ data, color, max, height = 30, className = '' }: SparklineProps) {
  const id = useId().replace(/:/g, '');
  if (data.length < 2) return null;

  const width = 120;
  const peak = Math.max(max ?? 0, ...data, 1);
  const step = width / (data.length - 1);
  const pad = 2;
  const h = height;

  const points = data.map((v, i) => {
    const x = i * step;
    const y = h - pad - (Math.min(v, peak) / peak) * (h - pad * 2);
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });

  const line = `M${points.join(' L')}`;
  const area = `${line} L${width},${h} L0,${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${h}`}
      preserveAspectRatio="none"
      className={`w-full ${className}`}
      style={{ height }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.42" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sp-${id})`} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
