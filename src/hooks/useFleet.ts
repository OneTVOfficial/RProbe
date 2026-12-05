import { useEffect, useMemo, useRef, useState } from 'react';
import { generateFleet } from '../lib/generate';
import { RNG, hashSeed } from '../lib/rng';
import { stepFleet } from '../lib/simulate';
import type { FleetSummary, ServerNode } from '../types';

export interface FleetOptions {
  seed: string;
  count: number;
  /** 刷新间隔（毫秒） */
  interval: number;
  paused: boolean;
}

export function useFleet({ seed, count, interval, paused }: FleetOptions) {
  const key = `${seed}::${count}`;
  const appliedKey = useRef(key);
  const rngRef = useRef<RNG>(new RNG(hashSeed(`${seed}-live`) ^ (Date.now() & 0xffff)));
  const tickRef = useRef(0);

  const [nodes, setNodes] = useState<ServerNode[]>(() => generateFleet({ count, seed }));

  // 种子或数量变化时重新生成整批节点
  useEffect(() => {
    if (appliedKey.current === key) return;
    appliedKey.current = key;
    rngRef.current = new RNG(hashSeed(`${seed}-live`) ^ (Date.now() & 0xffff));
    tickRef.current = 0;
    setNodes(generateFleet({ count, seed }));
  }, [key, count, seed]);

  // 定时推进模拟；页面不可见时自动跳过，避免后台空转
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      tickRef.current += interval / 1000;
      const now = tickRef.current;
      const rng = rngRef.current;
      setNodes((prev) => stepFleet(prev, rng, now));
    }, interval);
    return () => window.clearInterval(id);
  }, [interval, paused]);

  const summary = useMemo<FleetSummary>(() => {
    const onlineNodes = nodes.filter((n) => n.status !== 'offline');
    const sum = (fn: (n: ServerNode) => number) => nodes.reduce((acc, n) => acc + fn(n), 0);
    const onlineSum = (fn: (n: ServerNode) => number) =>
      onlineNodes.reduce((acc, n) => acc + fn(n), 0);
    const online = onlineNodes.length;
    return {
      total: nodes.length,
      online,
      offline: nodes.length - online,
      busy: nodes.filter((n) => n.status === 'busy').length,
      totalUp: sum((n) => n.netUp),
      totalDown: sum((n) => n.netDown),
      avgCpu: online ? onlineSum((n) => n.cpu) / online : 0,
      avgMem: online ? onlineSum((n) => n.mem) / online : 0,
      avgPing: online ? onlineSum((n) => n.ping) / online : 0,
      totalBandwidth: sum((n) => n.bandwidthMbps),
    };
  }, [nodes]);

  return { nodes, summary };
}
