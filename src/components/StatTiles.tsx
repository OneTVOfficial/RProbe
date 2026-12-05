import type { LucideIcon } from 'lucide-react';
import { Activity, ArrowDownRight, ArrowUpRight, Cpu, Gauge, Server } from 'lucide-react';
import { formatBandwidth, formatRate } from '../lib/format';
import type { FleetSummary } from '../types';

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: string;
  hint?: string;
  tone?: 'default' | 'up' | 'down' | 'warn';
}

const TONE_STYLES = {
  default: {
    icon: 'border-sky-500/25 bg-sky-500/10 text-sky-300',
    value: 'text-slate-50',
  },
  up: {
    icon: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    value: 'text-rose-200',
  },
  down: {
    icon: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    value: 'text-emerald-200',
  },
  warn: {
    icon: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    value: 'text-amber-200',
  },
} as const;

function StatTile({ icon: Icon, label, value, hint, tone = 'default' }: StatTileProps) {
  const styles = TONE_STYLES[tone];
  return (
    <div className="rp-card rp-card-hover flex flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-center sm:gap-3 sm:px-4 sm:py-3">
      <span
        className={`inline-flex size-7 shrink-0 items-center justify-center rounded-lg border sm:size-9 sm:rounded-xl ${styles.icon}`}
      >
        <Icon className="size-3.5 sm:size-4" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[11px] text-slate-400">{label}</div>
        <div className={`truncate font-mono text-sm font-semibold tabular-nums sm:text-base ${styles.value}`}>
          {value}
        </div>
        {hint && <div className="hidden truncate text-[10px] text-slate-500 sm:block">{hint}</div>}
      </div>
    </div>
  );
}

export function StatTiles({ summary }: { summary: FleetSummary }) {
  return (
    <section
      aria-label="集群概览"
      className="grid grid-cols-3 gap-2 sm:grid-cols-3 sm:gap-3 xl:grid-cols-6"
    >
      <StatTile
        icon={Server}
        label="在线节点"
        value={`${summary.online} / ${summary.total}`}
        hint={summary.offline > 0 ? `${summary.offline} 台离线` : '全部在线'}
        tone={summary.offline > 0 ? 'warn' : 'default'}
      />
      <StatTile
        icon={ArrowUpRight}
        label="总上行"
        value={formatRate(summary.totalUp)}
        hint="实时聚合"
        tone="up"
      />
      <StatTile
        icon={ArrowDownRight}
        label="总下行"
        value={formatRate(summary.totalDown)}
        hint="实时聚合"
        tone="down"
      />
      <StatTile
        icon={Cpu}
        label="平均 CPU"
        value={`${summary.avgCpu.toFixed(1)}%`}
        hint={`平均内存 ${summary.avgMem.toFixed(1)}%`}
      />
      <StatTile
        icon={Activity}
        label="平均延迟"
        value={`${summary.avgPing.toFixed(0)} ms`}
        hint={`${summary.busy} 台高负载`}
        tone={summary.avgPing > 200 ? 'warn' : 'default'}
      />
      <StatTile
        icon={Gauge}
        label="总带宽"
        value={formatBandwidth(summary.totalBandwidth)}
        hint="端口上限合计"
      />
    </section>
  );
}
