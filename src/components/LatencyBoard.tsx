import { useMemo } from 'react';
import { latencyTone } from '../lib/format';
import type { ServerNode } from '../types';
import { RegionBadge } from './Badges';

interface LatencyBoardProps {
  nodes: ServerNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const TONE = {
  good: { bar: 'linear-gradient(90deg, #10b981, #34d399)', text: 'text-emerald-300' },
  fair: { bar: 'linear-gradient(90deg, #f59e0b, #fbbf24)', text: 'text-amber-300' },
  poor: { bar: 'linear-gradient(90deg, #f43f5e, #fb7185)', text: 'text-rose-300' },
} as const;

/** 延迟排行：从观测点到各节点，数值越低越好 */
export function LatencyBoard({ nodes, selectedId, onSelect }: LatencyBoardProps) {
  const { rows, max } = useMemo(() => {
    const sorted = nodes
      .filter((n) => n.status !== 'offline')
      .sort((a, b) => a.ping - b.ping)
      .slice(0, 9);
    return { rows: sorted, max: Math.max(1, ...sorted.map((n) => n.ping)) };
  }, [nodes]);

  return (
    <div className="rp-card flex h-full flex-col px-4 py-3.5 sm:px-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">延迟排行</h2>
          <p className="text-[11px] text-slate-500">观测点 → 节点 · 越低越好</p>
        </div>
        <span className="rounded-full border border-slate-700/60 bg-slate-900/60 px-2 py-0.5 font-mono text-[10px] text-slate-400">
          ICMP
        </span>
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
        {rows.map((node, i) => {
          const tone = TONE[latencyTone(node.ping)];
          const width = Math.max(6, (node.ping / max) * 100);
          const active = node.id === selectedId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelect(node.id)}
              className={`group flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition ${
                active ? 'bg-sky-500/10' : 'hover:bg-slate-800/50'
              } ${i >= 5 ? 'max-sm:hidden' : ''}`}
            >
              <span className="w-4 shrink-0 font-mono text-[10px] text-slate-600">{i + 1}</span>
              <RegionBadge region={node.region} size="sm" />
              <span className="w-16 shrink-0 truncate text-xs text-slate-300 sm:w-20">
                {node.region.city}
              </span>
              <span className="rp-bar h-1.5 flex-1">
                <span className="rp-bar-fill" style={{ width: `${width}%`, background: tone.bar }} />
              </span>
              <span className={`w-14 shrink-0 text-right font-mono text-xs tabular-nums ${tone.text}`}>
                {node.ping} ms
              </span>
            </button>
          );
        })}
        {rows.length === 0 && (
          <p className="py-8 text-center text-xs text-slate-500">暂无在线节点</p>
        )}
      </div>
    </div>
  );
}
