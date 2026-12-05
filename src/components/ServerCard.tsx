import { ArrowDownRight, ArrowUpRight, Clock, Wifi } from 'lucide-react';
import { formatCapacity, formatRate, formatTraffic, formatUptimeShort } from '../lib/format';
import type { ServerNode } from '../types';
import { RegionBadge, StatusChip } from './Badges';
import { Sparkline } from './Sparkline';
import { UsageBar } from './UsageBar';

interface ServerCardProps {
  node: ServerNode;
  active: boolean;
  onSelect: () => void;
}

export function ServerCard({ node, active, onSelect }: ServerCardProps) {
  const offline = node.status === 'offline';
  const upSeries = node.history.map((h) => h.up);
  const downSeries = node.history.map((h) => h.down);
  const memUsed = ((node.mem / 100) * node.memoryGB).toFixed(1);
  const diskUsed = ((node.disk / 100) * node.diskGB).toFixed(0);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`rp-card rp-card-hover group flex w-full flex-col gap-3 p-3.5 text-left sm:p-4 ${
        active ? 'rp-card-active' : ''
      } ${offline ? 'opacity-70' : ''}`}
    >
      {/* 头部 */}
      <div className="flex items-start gap-3">
        <RegionBadge region={node.region} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-semibold text-slate-100">{node.region.city}</h3>
            <span className="truncate text-[11px] text-slate-500">{node.region.country}</span>
          </div>
          <p className="truncate font-mono text-[11px] text-slate-500">{node.hostname}</p>
        </div>
        <StatusChip status={node.status} />
      </div>

      {/* 资源占用 */}
      <div className="grid gap-2">
        <UsageBar
          label={`CPU · ${node.cores} 核`}
          value={node.cpu}
          hint={node.cpuModel}
        />
        <UsageBar
          label="内存"
          value={node.mem}
          hint={`${memUsed} / ${formatCapacity(node.memoryGB)}`}
        />
        <UsageBar
          label="磁盘"
          value={node.disk}
          hint={`${diskUsed} / ${formatCapacity(node.diskGB)}`}
        />
      </div>

      {/* 网络 */}
      <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800/70 bg-slate-950/40 p-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <ArrowUpRight className="size-3 text-rose-400" />
            上行
          </div>
          <div className="truncate font-mono text-xs font-semibold tabular-nums text-rose-200">
            {offline ? '—' : formatRate(node.netUp)}
          </div>
          <Sparkline data={upSeries} color="#f43f5e" height={22} className="mt-1" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <ArrowDownRight className="size-3 text-emerald-400" />
            下行
          </div>
          <div className="truncate font-mono text-xs font-semibold tabular-nums text-emerald-200">
            {offline ? '—' : formatRate(node.netDown)}
          </div>
          <Sparkline data={downSeries} color="#10b981" height={22} className="mt-1" />
        </div>
      </div>

      {/* 底部信息 */}
      <div className="flex items-center justify-between gap-2 border-t border-slate-800/60 pt-2.5 text-[11px] text-slate-400">
        <span className="flex items-center gap-1 font-mono tabular-nums">
          <Wifi className="size-3 text-slate-500" />
          {offline ? '不可达' : `${node.ping} ms`}
        </span>
        <span className="flex items-center gap-1 font-mono tabular-nums">
          <Clock className="size-3 text-slate-500" />
          {formatUptimeShort(node.uptime)}
        </span>
        <span className="truncate font-mono tabular-nums">
          ↓ {formatTraffic(node.totalDown)}
        </span>
      </div>
    </button>
  );
}
