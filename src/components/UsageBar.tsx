import { usageTone } from '../lib/format';

interface UsageBarProps {
  label: string;
  value: number;
  /** 右侧附加说明，如 "3.2 / 8 GB" */
  hint?: string;
  size?: 'sm' | 'md';
}

const TONES = {
  low: {
    fill: 'linear-gradient(90deg, #38bdf8, #818cf8)',
    text: 'text-sky-300',
  },
  mid: {
    fill: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
    text: 'text-amber-300',
  },
  high: {
    fill: 'linear-gradient(90deg, #f43f5e, #fb7185)',
    text: 'text-rose-300',
  },
} as const;

/** 带平滑动画的使用率进度条：低负载蓝、高负载琥珀、满载红 */
export function UsageBar({ label, value, hint, size = 'sm' }: UsageBarProps) {
  const tone = TONES[usageTone(value)];
  const pct = Math.min(100, Math.max(0, value));

  return (
    <div className="min-w-0">
      <div className="mb-1 flex items-baseline justify-between gap-2 text-[11px]">
        <span className="truncate font-medium text-slate-400">{label}</span>
        <span className="flex shrink-0 items-baseline gap-1.5">
          {hint && <span className="hidden text-[10px] text-slate-500 sm:inline">{hint}</span>}
          <span className={`font-mono text-xs font-semibold tabular-nums ${tone.text}`}>
            {pct.toFixed(1)}%
          </span>
        </span>
      </div>
      <div className={`rp-bar ${size === 'md' ? 'h-2' : 'h-1.5'}`}>
        <div className="rp-bar-fill" style={{ width: `${pct}%`, background: tone.fill }} />
      </div>
    </div>
  );
}
