import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Check,
  Copy,
  Cpu,
  HardDrive,
  MemoryStick,
  Network,
  Server,
  X,
} from 'lucide-react';
import {
  formatBandwidth,
  formatCapacity,
  formatIO,
  formatNumber,
  formatRate,
  formatTraffic,
  formatUptime,
} from '../lib/format';
import type { ServerNode } from '../types';
import { AreaChart } from './AreaChart';
import { RegionBadge, StatusChip } from './Badges';
import { PingTest } from './PingTest';
import { ProcessTable } from './ProcessTable';

type MetricKey = 'cpu' | 'mem' | 'net' | 'load';

interface ServerDetailProps {
  node: ServerNode;
  onClose: () => void;
  /** 面板高度约束：桌面侧栏与移动端弹层不同 */
  className?: string;
}

const METRIC_TABS: { key: MetricKey; label: string }[] = [
  { key: 'cpu', label: 'CPU' },
  { key: 'mem', label: '内存' },
  { key: 'net', label: '网络' },
  { key: 'load', label: '负载' },
];

export function ServerDetail({ node, onClose, className = '' }: ServerDetailProps) {
  const [metric, setMetric] = useState<MetricKey>('cpu');
  const [copied, setCopied] = useState(false);
  const offline = node.status === 'offline';

  const chart = (() => {
    const h = node.history;
    switch (metric) {
      case 'cpu':
        return {
          series: [{ name: 'CPU', color: '#38bdf8', data: h.map((p) => p.cpu) }],
          max: 100,
          format: (v: number) => `${v.toFixed(0)}%`,
        };
      case 'mem':
        return {
          series: [{ name: '内存', color: '#a78bfa', data: h.map((p) => p.mem) }],
          max: 100,
          format: (v: number) => `${v.toFixed(0)}%`,
        };
      case 'net':
        return {
          series: [
            { name: '上行', color: '#f43f5e', data: h.map((p) => p.up) },
            { name: '下行', color: '#10b981', data: h.map((p) => p.down) },
          ],
          max: node.bandwidthMbps,
          format: (v: number) => formatRate(v),
          axisFormat: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}G` : `${v.toFixed(0)}M`),
        };
      case 'load':
        return {
          series: [{ name: '负载', color: '#fbbf24', data: h.map((p) => p.load) }],
          max: Math.max(1, Number((node.cores * 1.2).toFixed(2))),
          format: (v: number) => v.toFixed(2),
        };
    }
  })();

  const copyIp = async () => {
    try {
      await navigator.clipboard.writeText(node.ip);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const stats = [
    {
      label: '系统负载',
      value: offline ? '—' : node.load.map((l) => l.toFixed(2)).join(' / '),
      hint: `${node.cores} 核`,
    },
    {
      label: '磁盘读',
      value: offline ? '—' : formatIO(node.diskRead),
      hint: node.storage,
    },
    {
      label: '磁盘写',
      value: offline ? '—' : formatIO(node.diskWrite),
      hint: '实时',
    },
    {
      label: 'TCP 连接',
      value: offline ? '—' : formatNumber(node.connections),
      hint: 'ESTABLISHED',
    },
    {
      label: '丢包率',
      value: offline ? '100%' : `${node.loss.toFixed(1)}%`,
      hint: '最近 60 秒',
    },
    {
      label: '累计流量',
      value: `↑ ${formatTraffic(node.totalUp)}`,
      hint: `↓ ${formatTraffic(node.totalDown)}`,
    },
  ];

  const specs = [
    { label: '系统', value: node.os },
    { label: '内核', value: node.kernel },
    { label: '架构', value: node.arch },
    { label: '虚拟化', value: node.virtualization },
    { label: '处理器', value: node.cpuModel },
    { label: '核心 / 内存', value: `${node.cores} vCPU · ${formatCapacity(node.memoryGB)}` },
    { label: '磁盘', value: `${formatCapacity(node.diskGB)} · ${node.storage}` },
    { label: '带宽', value: formatBandwidth(node.bandwidthMbps) },
    { label: '服务商', value: `${node.provider}（虚构）` },
    { label: '机房', value: `${node.region.country} · ${node.region.city}` },
    { label: '运行时长', value: formatUptime(node.uptime) },
  ];

  return (
    <div className={`rp-card flex flex-col overflow-hidden ${className}`}>
      {/* 头部 */}
      <div className="flex items-start gap-3 border-b border-slate-800/70 px-4 py-3.5">
        <RegionBadge region={node.region} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-semibold text-slate-50">{node.region.city}</h2>
            <StatusChip status={node.status} />
          </div>
          <p className="truncate font-mono text-xs text-slate-400">{node.hostname}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={copyIp}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-900/70 px-2 py-0.5 font-mono text-[11px] text-slate-300 transition hover:border-sky-500/40 hover:text-sky-200"
              title="复制 IP"
            >
              {node.ip}
              {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3 text-slate-500" />}
            </button>
            <span className="text-[11px] text-slate-500">
              {node.region.country} · {node.provider}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭详情"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-slate-800/80 bg-slate-900/60 text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
        >
          <X className="size-4" />
        </button>
      </div>

      {/* 内容 */}
      <div className="space-y-3.5 overflow-y-auto px-4 py-3.5">
        {/* 三大件 */}
        <div className="grid grid-cols-3 gap-2">
          <BigStat
            icon={<Cpu className="size-3.5 text-sky-400" />}
            label="CPU"
            value={offline ? '—' : `${node.cpu.toFixed(1)}%`}
            hint={`${node.cores} 核`}
          />
          <BigStat
            icon={<MemoryStick className="size-3.5 text-violet-400" />}
            label="内存"
            value={offline ? '—' : `${node.mem.toFixed(1)}%`}
            hint={`${((node.mem / 100) * node.memoryGB).toFixed(1)} / ${formatCapacity(node.memoryGB)}`}
          />
          <BigStat
            icon={<HardDrive className="size-3.5 text-amber-400" />}
            label="磁盘"
            value={`${node.disk.toFixed(1)}%`}
            hint={`${((node.disk / 100) * node.diskGB).toFixed(0)} / ${formatCapacity(node.diskGB)}`}
          />
        </div>

        {/* 实时曲线 */}
        <section className="rounded-xl border border-slate-800/70 bg-slate-950/40 p-3.5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Network className="size-4 text-sky-400" />
              <h4 className="text-xs font-semibold text-slate-200">实时曲线</h4>
            </div>
            <div className="flex rounded-lg border border-slate-800/80 bg-slate-900/60 p-0.5">
              {METRIC_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setMetric(tab.key)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition ${
                    metric === tab.key
                      ? 'bg-sky-500/20 text-sky-200'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
          <AreaChart
            series={chart.series}
            max={chart.max}
            format={chart.format}
            axisFormat={'axisFormat' in chart ? chart.axisFormat : undefined}
            height={190}
          />
        </section>

        {/* 指标网格 */}
        <div className="grid grid-cols-2 gap-2">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-slate-800/70 bg-slate-950/40 px-3 py-2"
            >
              <div className="text-[10px] text-slate-500">{s.label}</div>
              <div className="mt-0.5 truncate font-mono text-xs font-semibold tabular-nums text-slate-100">
                {s.value}
              </div>
              <div className="truncate text-[10px] text-slate-600">{s.hint}</div>
            </div>
          ))}
        </div>

        <PingTest node={node} />

        {/* 系统信息 */}
        <section className="rounded-xl border border-slate-800/70 bg-slate-950/40 p-3.5">
          <div className="mb-2 flex items-center gap-2">
            <Server className="size-4 text-sky-400" />
            <h4 className="text-xs font-semibold text-slate-200">系统信息</h4>
          </div>
          <dl className="divide-y divide-slate-800/50 text-[11px]">
            {specs.map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-3 py-1.5">
                <dt className="shrink-0 text-slate-500">{s.label}</dt>
                <dd className="truncate text-right font-mono text-slate-200">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <ProcessTable node={node} />
      </div>
    </div>
  );
}

function BigStat({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800/70 bg-slate-950/40 px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        {icon}
        {label}
      </div>
      <div className="mt-1 font-mono text-lg font-bold tabular-nums text-slate-50">{value}</div>
      <div className="truncate text-[10px] text-slate-500">{hint}</div>
    </div>
  );
}
