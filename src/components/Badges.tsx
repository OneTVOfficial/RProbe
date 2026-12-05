import type { NodeStatus, Region } from '../types';

export const STATUS_META: Record<
  NodeStatus,
  { label: string; dot: string; chip: string; ring: string }
> = {
  online: {
    label: '在线',
    dot: 'bg-emerald-400',
    chip: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    ring: 'rgba(16,185,129,0.9)',
  },
  busy: {
    label: '高负载',
    dot: 'bg-amber-400',
    chip: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    ring: 'rgba(245,158,11,0.9)',
  },
  offline: {
    label: '离线',
    dot: 'bg-slate-500',
    chip: 'border-slate-600/40 bg-slate-700/20 text-slate-400',
    ring: 'rgba(100,116,139,0.9)',
  },
};

export function StatusChip({ status }: { status: NodeStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.chip}`}
    >
      <span className={`size-1.5 rounded-full ${meta.dot} ${status !== 'offline' ? 'rp-status-dot' : ''}`} />
      {meta.label}
    </span>
  );
}

/** 地区徽章：用两位代码方块代替 emoji 国旗，Windows 上也不会退化成字母 */
export function RegionBadge({ region, size = 'md' }: { region: Region; size?: 'sm' | 'md' | 'lg' }) {
  const dims =
    size === 'lg'
      ? 'h-11 w-12 text-sm rounded-xl'
      : size === 'sm'
        ? 'h-6 w-7 text-[10px] rounded-md'
        : 'h-9 w-10 text-xs rounded-lg';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border border-sky-400/25 bg-gradient-to-br from-sky-500/20 via-indigo-500/15 to-violet-500/20 font-mono font-semibold tracking-tight text-sky-200 ${dims}`}
      title={`${region.country} · ${region.city}`}
    >
      {region.badge}
    </span>
  );
}
