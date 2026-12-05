import { useState } from 'react';
import { formatRate } from '../lib/format';
import type { ServerNode } from '../types';
import { STATUS_META } from './Badges';

interface NodeMapProps {
  nodes: ServerNode[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

/** 画布逻辑尺寸（等距圆柱投影，仅作抽象示意，不绘制任何地理边界） */
const W = 960;
const H = 440;
const LAT_MAX = 85;
const LAT_MIN = -60;

/** 观测点：演示中假定位于东亚 */
const OBSERVER = { lat: 34.3, lon: 108.9, label: '观测点' };

/** 大洲标签的大致位置，仅用于构图平衡（刻意避开节点密集的纬度带） */
const CONTINENT_LABELS = [
  { label: '亚洲', lat: 67, lon: 100 },
  { label: '欧洲', lat: 69, lon: 22 },
  { label: '北美洲', lat: 66, lon: -104 },
  { label: '南美洲', lat: 1, lon: -52 },
  { label: '非洲', lat: 15, lon: 26 },
  { label: '大洋洲', lat: -19, lon: 128 },
];

function project(lat: number, lon: number) {
  return {
    x: ((lon + 180) / 360) * W,
    y: ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * H,
  };
}

/** 观测点 → 节点的弧线（向上弯曲，弯曲度随距离变化） */
function arcPath(toLat: number, toLon: number) {
  const from = project(OBSERVER.lat, OBSERVER.lon);
  const to = project(toLat, toLon);
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2 - Math.hypot(to.x - from.x, to.y - from.y) * 0.28;
  return `M${from.x},${from.y} Q${mx},${my} ${to.x},${to.y}`;
}

const LON_LINES = [-180, -150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180];
const LAT_LINES = [-60, -30, 0, 30, 60];

const lonLabel = (lon: number) => (lon === 0 ? '0°' : lon > 0 ? `${lon}°E` : `${-lon}°W`);
const latLabel = (lat: number) => (lat === 0 ? '0°' : lat > 0 ? `${lat}°N` : `${-lat}°S`);

/** 节点大小按带宽分档 */
function sizeByBandwidth(mbps: number) {
  if (mbps >= 5000) return 'size-3.5';
  if (mbps >= 2000) return 'size-3';
  if (mbps >= 500) return 'size-2.5';
  return 'size-2';
}

export function NodeMap({ nodes, selectedId, onSelect }: NodeMapProps) {
  const [hoverId, setHoverId] = useState<string | null>(null);
  const observer = project(OBSERVER.lat, OBSERVER.lon);
  const selected = nodes.find((n) => n.id === selectedId) ?? null;
  const hovered = nodes.find((n) => n.id === hoverId) ?? null;

  return (
    <div className="rp-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">全球节点分布</h2>
          <p className="text-[11px] text-slate-500">
            抽象投影示意 · 节点位置与延迟均为随机生成
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          {(['online', 'busy', 'offline'] as const).map((status) => (
            <span key={status} className="flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${STATUS_META[status].dot}`} />
              {STATUS_META[status].label}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mt-2 aspect-[16/10] w-full select-none sm:aspect-[960/440]">
        {/* 网格、刻度与连线 */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="rp-arc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.15" />
              <stop offset="50%" stopColor="#7dd3fc" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.85" />
            </linearGradient>
            <radialGradient id="rp-map-glow" cx="0.5" cy="0.45" r="0.6">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width={W} height={H} fill="url(#rp-map-glow)" />

          {LON_LINES.map((lon) => {
            const { x } = project(0, lon);
            return (
              <line
                key={`lon-${lon}`}
                x1={x}
                x2={x}
                y1={0}
                y2={H}
                stroke={lon === 0 ? 'rgba(148,163,184,0.2)' : 'rgba(148,163,184,0.08)'}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}

          {LAT_LINES.map((lat) => {
            const { y } = project(lat, 0);
            return (
              <line
                key={`lat-${lat}`}
                x1={0}
                x2={W}
                y1={y}
                y2={y}
                stroke={lat === 0 ? 'rgba(148,163,184,0.22)' : 'rgba(148,163,184,0.08)'}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}

          {/* 所有在线节点的淡色连线，构成"星图" */}
          {nodes.map((node) =>
            node.status === 'offline' || node.id === selectedId ? null : (
              <path
                key={`link-${node.id}`}
                d={arcPath(node.region.lat, node.region.lon)}
                fill="none"
                stroke="rgba(125,211,252,0.13)"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            ),
          )}

          {selected && (
            <>
              <path
                d={arcPath(selected.region.lat, selected.region.lon)}
                fill="none"
                stroke="url(#rp-arc)"
                strokeOpacity="0.28"
                strokeWidth="5"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={arcPath(selected.region.lat, selected.region.lon)}
                fill="none"
                stroke="url(#rp-arc)"
                strokeWidth="1.8"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                className="rp-dash-flow"
              />
            </>
          )}
        </svg>

        {/* 刻度与大洲标注（HTML 层，文字不被拉伸） */}
        {LON_LINES.filter((lon) => lon % 60 === 0 && Math.abs(lon) < 180).map((lon) => (
          <span
            key={`lonl-${lon}`}
            className="pointer-events-none absolute bottom-1 -translate-x-1/2 font-mono text-[9px] text-slate-600"
            style={{ left: `${(project(0, lon).x / W) * 100}%` }}
          >
            {lonLabel(lon)}
          </span>
        ))}
        {LAT_LINES.filter((lat) => lat !== 0 && lat > -60).map((lat) => (
          <span
            key={`latl-${lat}`}
            className="pointer-events-none absolute left-1.5 -translate-y-1/2 font-mono text-[9px] text-slate-600"
            style={{ top: `${(project(lat, 0).y / H) * 100}%` }}
          >
            {latLabel(lat)}
          </span>
        ))}
        {CONTINENT_LABELS.map((c) => {
          const p = project(c.lat, c.lon);
          return (
            <span
              key={c.label}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-[10px] font-medium tracking-[0.3em] text-slate-600/70 sm:text-[11px]"
              style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
            >
              {c.label}
            </span>
          );
        })}

        {/* 观测点 */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${(observer.x / W) * 100}%`, top: `${(observer.y / H) * 100}%` }}
        >
          <div className="flex flex-col items-center">
            <span className="size-3 rotate-45 border border-sky-300/80 bg-sky-400/20 shadow-[0_0_14px_rgba(56,189,248,0.7)]" />
            <span className="mt-1.5 whitespace-nowrap text-[10px] font-medium text-sky-200/80">
              {OBSERVER.label}
            </span>
          </div>
        </div>

        {/* 节点 */}
        {nodes.map((node) => {
          const p = project(node.region.lat, node.region.lon);
          const meta = STATUS_META[node.status];
          const isSelected = node.id === selectedId;
          const isHovered = node.id === hoverId;
          const color = meta.ring;
          const size = sizeByBandwidth(node.bandwidthMbps);

          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onSelect(node.id)}
              onMouseEnter={() => setHoverId(node.id)}
              onMouseLeave={() => setHoverId((prev) => (prev === node.id ? null : prev))}
              onFocus={() => setHoverId(node.id)}
              onBlur={() => setHoverId((prev) => (prev === node.id ? null : prev))}
              aria-label={`${node.region.city} ${node.hostname}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 p-2 outline-none"
              style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
            >
              <span className="relative flex items-center justify-center">
                {node.status !== 'offline' && (
                  <span
                    className="rp-map-ring absolute size-3 rounded-full"
                    style={{ background: color, animationDelay: `${(p.x % 7) * 0.3}s` }}
                  />
                )}
                <span
                  className={`relative rounded-full transition-transform duration-200 ${size} ${
                    isSelected || isHovered ? 'scale-125' : ''
                  }`}
                  style={{
                    background: color,
                    boxShadow: `0 0 ${isSelected ? 20 : 12}px ${color}`,
                  }}
                />
              </span>
            </button>
          );
        })}

        {/* 悬浮 / 选中标签 */}
        {(hovered ?? selected) &&
          (() => {
            const node = (hovered ?? selected)!;
            const p = project(node.region.lat, node.region.lon);
            const flipLeft = p.x > W * 0.72;
            // 靠近顶部时改为向下展开，避免被吸顶的页头遮挡
            const flipDown = p.y < H * 0.22;
            return (
              <div
                className="pointer-events-none absolute z-10"
                style={{
                  left: `${(p.x / W) * 100}%`,
                  top: `calc(${(p.y / H) * 100}% ${flipDown ? '+ 14px' : '- 14px'})`,
                  transform: `translate(${flipLeft ? '-100%' : '-50%'}, ${flipDown ? '0' : '-100%'})`,
                }}
              >
                <div className="rounded-lg border border-slate-700/70 bg-slate-950/90 px-2.5 py-1.5 text-[11px] shadow-xl backdrop-blur">
                  <div className="flex items-center gap-1.5 font-medium text-slate-100">
                    <span className={`size-1.5 rounded-full ${STATUS_META[node.status].dot}`} />
                    {node.region.city}
                    <span className="font-mono text-[10px] text-slate-500">{node.region.badge}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-slate-400">
                    <span>{node.status === 'offline' ? '离线' : `${node.ping} ms`}</span>
                    {node.status !== 'offline' && <span>↓ {formatRate(node.netDown)}</span>}
                  </div>
                </div>
              </div>
            );
          })()}
      </div>
    </div>
  );
}
