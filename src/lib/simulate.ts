import { HISTORY_LENGTH } from './generate';
import { RNG } from './rng';
import type { ServerNode } from '../types';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round1 = (v: number) => Number(v.toFixed(1));
const round2 = (v: number) => Number(v.toFixed(2));

/**
 * 推进一帧。所有指标都是浏览器里算出来的假数据：
 * 均值回归 + 高斯噪声 + 偶发尖峰，看起来像真实的监控曲线。
 */
export function stepNode(node: ServerNode, rng: RNG, now: number): ServerNode {
  const isOffline = node.status === 'offline';

  // 离线节点：小概率恢复上线
  if (isOffline) {
    if (!rng.chance(0.012)) {
      const history = [
        ...node.history.slice(1),
        { t: now, cpu: 0, mem: 0, up: 0, down: 0, load: 0 },
      ];
      return { ...node, history };
    }
    return {
      ...node,
      status: 'online',
      cpuTarget: rng.range(8, 55),
      cpu: round1(rng.range(3, 22)),
      mem: round1(clamp(node.mem || rng.range(20, 60), 6, 95)),
      uptime: rng.int(30, 900),
      loss: 0,
      basePing: node.basePing || 60,
    };
  }

  // 在线节点：极小概率掉线
  if (rng.chance(0.0015)) {
    return {
      ...node,
      status: 'offline',
      cpu: 0,
      mem: 0,
      load: [0, 0, 0],
      netUp: 0,
      netDown: 0,
      diskRead: 0,
      diskWrite: 0,
      ping: 0,
      loss: 100,
      connections: 0,
      processes: 0,
    };
  }

  // —— CPU：均值回归 + 尖峰 ——
  let cpu = node.cpu + (node.cpuTarget - node.cpu) * 0.12 + rng.gaussian() * 2.4;
  if (rng.chance(0.022)) cpu += rng.range(10, 34);
  let cpuTarget = node.cpuTarget;
  if (rng.chance(0.02)) cpuTarget = clamp(cpuTarget + rng.range(-14, 14), 5, 97);
  cpu = clamp(cpu, 1.2, 99.6);

  // —— 内存：缓慢游走 ——
  let mem = node.mem + rng.gaussian() * 0.55;
  if (rng.chance(0.01)) mem += rng.range(-6, 9);
  mem = clamp(mem, 5, 98);

  // —— 网络：向目标速率回归，目标偶尔重取，模拟流量波峰 ——
  const bw = node.bandwidthMbps;
  let [upTarget, downTarget] = node.netTarget;
  if (rng.chance(0.05)) upTarget = bw * rng.range(0.02, 0.72);
  if (rng.chance(0.05)) downTarget = bw * rng.range(0.04, 0.88);
  let netUp = node.netUp + (upTarget - node.netUp) * 0.28 + rng.gaussian() * bw * 0.012;
  let netDown = node.netDown + (downTarget - node.netDown) * 0.28 + rng.gaussian() * bw * 0.015;
  netUp = clamp(netUp, 0.2, bw);
  netDown = clamp(netDown, 0.4, bw);

  // —— 磁盘 IO ——
  const ioBurst = rng.chance(0.06) ? rng.range(3, 9) : 1;
  const diskRead = clamp(node.diskRead * 0.55 + rng.range(0, 26) * ioBurst, 0, 1400);
  const diskWrite = clamp(node.diskWrite * 0.55 + rng.range(0, 18) * ioBurst, 0, 1100);

  // —— 延迟：围绕基准抖动，偶发网络抖动 ——
  let ping = node.basePing * (1 + rng.gaussian() * 0.035);
  if (rng.chance(0.03)) ping += rng.range(12, 90);
  ping = clamp(ping, 4, 900);

  // —— 负载 ——
  const loadNow = (cpu / 100) * node.cores * rng.range(0.86, 1.14);
  const load: [number, number, number] = [
    round2(loadNow),
    round2(node.load[1] * 0.9 + loadNow * 0.1),
    round2(node.load[2] * 0.96 + node.load[1] * 0.04),
  ];

  // —— 累计流量：Mbps → GB/s ——
  const totalUp = node.totalUp + netUp / 8 / 1024;
  const totalDown = node.totalDown + netDown / 8 / 1024;

  const status = cpu >= 85 || load[0] >= node.cores * 0.95 ? 'busy' : 'online';

  const history = [
    ...node.history.slice(-(HISTORY_LENGTH - 1)),
    {
      t: now,
      cpu: round1(cpu),
      mem: round1(mem),
      up: round1(netUp),
      down: round1(netDown),
      load: load[0],
    },
  ];

  return {
    ...node,
    cpu: round1(cpu),
    mem: round1(mem),
    disk: clamp(node.disk + rng.gaussian() * 0.02, 4, 99),
    load,
    netUp: round1(netUp),
    netDown: round1(netDown),
    diskRead: round1(diskRead),
    diskWrite: round1(diskWrite),
    ping: Math.round(ping),
    loss: round1(clamp(node.loss + rng.gaussian() * 0.25, 0, 6)),
    totalUp: round1(totalUp),
    totalDown: round1(totalDown),
    connections: Math.max(4, Math.round(node.connections + rng.gaussian() * 14)),
    processes: clamp(Math.round(node.processes + rng.gaussian() * 1.6), 60, 900),
    uptime: node.uptime + 1,
    status,
    cpuTarget,
    netTarget: [upTarget, downTarget],
    history,
  };
}

/** 推进整批节点 */
export function stepFleet(nodes: ServerNode[], rng: RNG, now: number): ServerNode[] {
  return nodes.map((node) => stepNode(node, rng, now));
}
