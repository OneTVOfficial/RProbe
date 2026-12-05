import { Github, Pause, Play, Server, Shuffle, Timer } from 'lucide-react';
import { SITE } from '../config';

interface HeaderProps {
  paused: boolean;
  onTogglePause: () => void;
  interval: number;
  onIntervalChange: (ms: number) => void;
  onShuffle: () => void;
  seed: string;
  count: number;
  onCountChange: (value: number) => void;
}

const INTERVALS = [
  { value: 1000, label: '1s' },
  { value: 2000, label: '2s' },
  { value: 5000, label: '5s' },
];

export function Header({
  paused,
  onTogglePause,
  interval,
  onIntervalChange,
  onShuffle,
  seed,
  count,
  onCountChange,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/60 bg-[#06080f]/72 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* 品牌 */}
        <a href="/" className="group flex min-w-0 items-center gap-3">
          <svg viewBox="0 0 64 64" className="size-9 shrink-0 sm:size-10" aria-hidden="true">
            <defs>
              <linearGradient id="rp-logo" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#38bdf8" />
                <stop offset="0.55" stopColor="#6366f1" />
                <stop offset="1" stopColor="#a855f7" />
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="#0b1120" />
            <rect
              x="1.5"
              y="1.5"
              width="61"
              height="61"
              rx="14.5"
              stroke="url(#rp-logo)"
              strokeOpacity="0.45"
              strokeWidth="3"
            />
            <circle cx="32" cy="32" r="17" stroke="url(#rp-logo)" strokeWidth="3" strokeOpacity="0.35" fill="none" />
            <circle cx="32" cy="32" r="10" stroke="url(#rp-logo)" strokeWidth="3" strokeOpacity="0.7" fill="none" />
            <circle cx="32" cy="32" r="3.6" fill="url(#rp-logo)" />
            <path d="M32 32 L47 20" stroke="url(#rp-logo)" strokeWidth="3.4" strokeLinecap="round" />
            <circle cx="47" cy="20" r="3.2" fill="#38bdf8" />
          </svg>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="rp-gradient-text text-lg font-bold tracking-tight sm:text-xl">
                {SITE.name}
              </span>
              <span className="hidden rounded-full border border-sky-400/25 bg-sky-500/10 px-2 py-0.5 text-[10px] font-medium tracking-wide text-sky-300 sm:inline-block">
                DEMO
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500">
              <span className="hidden sm:inline">{SITE.tagline} · </span>纯前端演示数据
            </p>
          </div>
        </a>

        <div className="flex-1" />

        {/* 控制区 */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div
            className="hidden items-center gap-1 rounded-xl border border-slate-800/80 bg-slate-900/60 p-1 lg:flex"
            role="group"
            aria-label="节点数量"
          >
            <Server className="ml-1.5 size-3.5 text-slate-500" />
            <button
              type="button"
              onClick={() => onCountChange(count - 1)}
              disabled={count <= SITE.minNodes}
              aria-label="减少节点"
              className="rounded-lg px-1.5 py-0.5 text-sm leading-none text-slate-400 transition hover:bg-slate-800 hover:text-slate-200 disabled:opacity-30"
            >
              −
            </button>
            <span className="min-w-6 text-center font-mono text-xs tabular-nums text-slate-200">
              {count}
            </span>
            <button
              type="button"
              onClick={() => onCountChange(count + 1)}
              disabled={count >= SITE.maxNodes}
              aria-label="增加节点"
              className="rounded-lg px-1.5 py-0.5 text-sm leading-none text-slate-400 transition hover:bg-slate-800 hover:text-slate-200 disabled:opacity-30"
            >
              +
            </button>
          </div>

          <div
            className="hidden items-center gap-1 rounded-xl border border-slate-800/80 bg-slate-900/60 p-1 lg:flex"
            role="group"
            aria-label="刷新频率"
          >
            <Timer className="ml-1.5 size-3.5 text-slate-500" />
            {INTERVALS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onIntervalChange(opt.value)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  interval === opt.value
                    ? 'bg-sky-500/20 text-sky-200 shadow-[inset_0_0_0_1px_rgba(56,189,248,0.35)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onTogglePause}
            title={paused ? '继续刷新' : '暂停刷新'}
            aria-label={paused ? '继续刷新' : '暂停刷新'}
            className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900/60 text-slate-300 transition hover:border-sky-500/40 hover:text-sky-200 sm:size-auto sm:gap-1.5 sm:px-3 sm:py-2"
          >
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
            <span className="hidden text-xs font-medium sm:inline">{paused ? '继续' : '暂停'}</span>
          </button>

          <button
            type="button"
            onClick={onShuffle}
            title={`随机换一批节点（当前种子 ${seed}）`}
            className="inline-flex size-9 items-center justify-center gap-1.5 rounded-xl border border-sky-500/30 bg-gradient-to-b from-sky-500/20 to-indigo-500/20 text-sky-200 transition hover:border-sky-400/60 hover:from-sky-500/30 hover:to-indigo-500/30 sm:size-auto sm:px-3 sm:py-2"
          >
            <Shuffle className="size-4" />
            <span className="hidden text-xs font-medium sm:inline">换一批</span>
          </button>

          <a
            href={SITE.repo}
            target="_blank"
            rel="noreferrer"
            title="GitHub 仓库"
            aria-label="GitHub 仓库"
            className="inline-flex size-9 items-center justify-center rounded-xl border border-slate-800/80 bg-slate-900/60 text-slate-300 transition hover:border-sky-500/40 hover:text-sky-200"
          >
            <Github className="size-4" />
          </a>
        </div>
      </div>
    </header>
  );
}
