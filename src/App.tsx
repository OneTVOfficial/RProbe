import { MousePointerClick, SearchX } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { LatencyBoard } from './components/LatencyBoard';
import { NodeMap } from './components/NodeMap';
import { ServerCard } from './components/ServerCard';
import { ServerDetail } from './components/ServerDetail';
import { StatTiles } from './components/StatTiles';
import { Toolbar } from './components/Toolbar';
import { SITE } from './config';
import { useFleet } from './hooks/useFleet';
import { useMediaQuery } from './hooks/useLayout';
import { randomSeed } from './lib/rng';
import type { NodeStatus, SortKey } from './types';

const INTERVALS = [1000, 2000, 5000];

function readInitialParams() {
  const params = new URLSearchParams(window.location.search);
  const seed = params.get('seed')?.trim() || randomSeed();

  const rawNodes = Number(params.get('nodes'));
  const count =
    Number.isFinite(rawNodes) && rawNodes > 0
      ? Math.min(SITE.maxNodes, Math.max(SITE.minNodes, Math.round(rawNodes)))
      : SITE.defaultNodes;

  const rawInterval = Number(params.get('interval'));
  const interval = INTERVALS.includes(rawInterval) ? rawInterval : 1000;

  return { seed, count, interval };
}

export default function App() {
  const [initial] = useState(readInitialParams);
  const [seed, setSeed] = useState(initial.seed);
  const [count, setCount] = useState(initial.count);
  const [interval, setInterval] = useState(initial.interval);
  const [paused, setPaused] = useState(false);

  const [query, setQuery] = useState('');
  const [continent, setContinent] = useState('all');
  const [status, setStatus] = useState<'all' | NodeStatus>('all');
  const [sort, setSort] = useState<SortKey>('default');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { nodes, summary } = useFleet({ seed, count, interval, paused });
  const isDesktop = useMediaQuery('(min-width: 1280px)');

  // 把种子与节点数同步到地址栏，方便复制链接复现同一批节点
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('seed', seed);
      url.searchParams.set('nodes', String(count));
      window.history.replaceState(null, '', url.toString());
    } catch {
      // 某些嵌入环境禁止修改地址栏，忽略即可
    }
  }, [seed, count]);

  const continents = useMemo(
    () => Array.from(new Set(nodes.map((n) => n.region.continent))),
    [nodes],
  );

  const visibleNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = nodes.filter((n) => {
      if (continent !== 'all' && n.region.continent !== continent) return false;
      if (status !== 'all' && n.status !== status) return false;
      if (!q) return true;
      return (
        n.hostname.toLowerCase().includes(q) ||
        n.region.city.toLowerCase().includes(q) ||
        n.region.country.toLowerCase().includes(q) ||
        n.region.badge.toLowerCase().includes(q) ||
        n.ip.includes(q) ||
        n.os.toLowerCase().includes(q) ||
        n.provider.toLowerCase().includes(q)
      );
    });

    if (sort === 'default') return filtered;
    const sorted = [...filtered];
    switch (sort) {
      case 'cpu':
        return sorted.sort((a, b) => b.cpu - a.cpu);
      case 'mem':
        return sorted.sort((a, b) => b.mem - a.mem);
      case 'net':
        return sorted.sort((a, b) => b.netUp + b.netDown - (a.netUp + a.netDown));
      case 'ping':
        return sorted.sort((a, b) => {
          if (a.status === 'offline') return 1;
          if (b.status === 'offline') return -1;
          return a.ping - b.ping;
        });
      case 'uptime':
        return sorted.sort((a, b) => b.uptime - a.uptime);
    }
  }, [nodes, query, continent, status, sort]);

  const selectedNode = useMemo(
    () => (selectedId ? (nodes.find((n) => n.id === selectedId) ?? null) : null),
    [nodes, selectedId],
  );

  // 移动端弹层：锁定页面滚动 + ESC 关闭
  const sheetOpen = Boolean(selectedNode) && !isDesktop;
  useEffect(() => {
    if (!sheetOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [sheetOpen]);

  const shuffle = () => {
    setSeed(randomSeed());
    setSelectedId(null);
  };

  const resetFilters = () => {
    setQuery('');
    setContinent('all');
    setStatus('all');
    setSort('default');
  };

  return (
    <div className="min-h-dvh">
      <div className="rp-backdrop" />

      <Header
        paused={paused}
        onTogglePause={() => setPaused((p) => !p)}
        interval={interval}
        onIntervalChange={setInterval}
        onShuffle={shuffle}
        seed={seed}
        count={count}
        onCountChange={(value) =>
          setCount(Math.min(SITE.maxNodes, Math.max(SITE.minNodes, value)))
        }
      />

      <main className="mx-auto max-w-[1440px] space-y-4 px-4 py-4 sm:space-y-5 sm:px-6 sm:py-5 lg:px-8">
        <StatTiles summary={summary} />

        <section className="grid gap-3 sm:gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <NodeMap nodes={nodes} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
          <div className="lg:col-span-4">
            <LatencyBoard nodes={nodes} selectedId={selectedId} onSelect={setSelectedId} />
          </div>
        </section>

        <Toolbar
          query={query}
          onQuery={setQuery}
          continent={continent}
          onContinent={setContinent}
          status={status}
          onStatus={setStatus}
          sort={sort}
          onSort={setSort}
          resultCount={visibleNodes.length}
          totalCount={nodes.length}
          continents={continents}
        />

        <section className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
          {visibleNodes.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {visibleNodes.map((node) => (
                <ServerCard
                  key={node.id}
                  node={node}
                  active={node.id === selectedId}
                  onSelect={() => setSelectedId((prev) => (prev === node.id ? null : node.id))}
                />
              ))}
            </div>
          ) : (
            <div className="rp-card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <SearchX className="size-8 text-slate-600" />
              <div>
                <p className="text-sm font-medium text-slate-300">没有匹配的节点</p>
                <p className="mt-1 text-xs text-slate-500">换个关键词，或者放宽筛选条件</p>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-200 transition hover:bg-sky-500/20"
              >
                重置筛选
              </button>
            </div>
          )}

          {/* 桌面端侧栏 */}
          <div className="hidden xl:block xl:sticky xl:top-20">
            {selectedNode ? (
              <ServerDetail
                node={selectedNode}
                onClose={() => setSelectedId(null)}
                className="max-h-[calc(100dvh-6rem)]"
              />
            ) : (
              <div className="rp-card flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
                <MousePointerClick className="size-7 text-slate-600" />
                <p className="text-sm font-medium text-slate-300">选择一个节点</p>
                <p className="max-w-[240px] text-xs leading-relaxed text-slate-500">
                  点击任意卡片或地图上的光点，查看实时曲线、系统信息与延迟测试
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer seed={seed} nodeCount={count} />

      {/* 移动端 / 平板：底部弹层 */}
      {sheetOpen && selectedNode && (
        <div className="fixed inset-0 z-50 flex items-end justify-center xl:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={() => setSelectedId(null)}
          />
          <div className="rp-fade-up relative z-10 w-full max-w-2xl">
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-600/70" />
            <ServerDetail
              node={selectedNode}
              onClose={() => setSelectedId(null)}
              className="max-h-[86dvh] rounded-b-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
