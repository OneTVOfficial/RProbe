import { ArrowUpDown, Search, X } from 'lucide-react';
import { CONTINENT_ORDER } from '../lib/regions';
import type { NodeStatus, SortKey } from '../types';

interface ToolbarProps {
  query: string;
  onQuery: (value: string) => void;
  continent: string;
  onContinent: (value: string) => void;
  status: 'all' | NodeStatus;
  onStatus: (value: 'all' | NodeStatus) => void;
  sort: SortKey;
  onSort: (value: SortKey) => void;
  resultCount: number;
  totalCount: number;
  /** 当前批次里实际存在的大洲 */
  continents: string[];
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'default', label: '默认排序' },
  { value: 'cpu', label: 'CPU 使用率' },
  { value: 'mem', label: '内存使用率' },
  { value: 'net', label: '网络吞吐' },
  { value: 'ping', label: '延迟' },
  { value: 'uptime', label: '运行时长' },
];

const STATUS_OPTIONS: { value: 'all' | NodeStatus; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'online', label: '在线' },
  { value: 'busy', label: '高负载' },
  { value: 'offline', label: '离线' },
];

export function Toolbar({
  query,
  onQuery,
  continent,
  onContinent,
  status,
  onStatus,
  sort,
  onSort,
  resultCount,
  totalCount,
  continents,
}: ToolbarProps) {
  const chips = ['all', ...CONTINENT_ORDER.filter((c) => continents.includes(c))];

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        {/* 搜索 */}
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="搜索主机名 / 城市 / IP / 系统…"
            aria-label="搜索节点"
            className="w-full rounded-xl border border-slate-800/80 bg-slate-900/60 py-2 pl-9 pr-8 text-sm text-slate-200 placeholder:text-slate-500 outline-none transition focus:border-sky-500/50 focus:bg-slate-900/90"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQuery('')}
              aria-label="清空搜索"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* 状态 / 排序 */}
        <div className="flex gap-2">
          <select
            value={status}
            onChange={(e) => onStatus(e.target.value as 'all' | NodeStatus)}
            aria-label="按状态筛选"
            className="min-w-0 flex-1 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-sm text-slate-300 outline-none transition focus:border-sky-500/50 sm:w-32 sm:flex-none"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-slate-900">
                {opt.label}
              </option>
            ))}
          </select>

          <div className="relative min-w-0 flex-1 sm:w-40 sm:flex-none">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-slate-500" />
            <select
              value={sort}
              onChange={(e) => onSort(e.target.value as SortKey)}
              aria-label="排序方式"
              className="w-full rounded-xl border border-slate-800/80 bg-slate-900/60 py-2 pl-8 pr-3 text-sm text-slate-300 outline-none transition focus:border-sky-500/50"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-900">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 大洲筛选 + 结果计数 */}
      <div className="flex items-center gap-2">
        <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto">
          {chips.map((chip) => {
            const active = continent === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => onContinent(chip)}
                className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                    : 'border-slate-800/80 bg-slate-900/50 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {chip === 'all' ? '全部地区' : chip}
              </button>
            );
          })}
        </div>
        <span className="shrink-0 font-mono text-[11px] text-slate-500">
          {resultCount === totalCount ? `${totalCount} 台` : `${resultCount} / ${totalCount} 台`}
        </span>
      </div>
    </div>
  );
}
