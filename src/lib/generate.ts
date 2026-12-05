import { RNG } from './rng';
import { CONTINENT_LATENCY, REGIONS } from './regions';
import type { HistoryPoint, NodeStatus, Region, ServerNode } from '../types';

/** 历史曲线保留的采样点数（1 点 / 秒） */
export const HISTORY_LENGTH = 60;

/** 虚构的服务商名（刻意避开真实品牌） */
const PROVIDERS = [
  'NovaCloud',
  'HyperNode',
  'Aurora Compute',
  'EdgeStack',
  'QuantumHost',
  'PolarVPS',
  'Nimbus Line',
  'Vertex Cloud',
  'Stratos Hosting',
  'IonGrid',
  'BlueHarbor',
  'KiteScale',
] as const;

interface OsProfile {
  os: string;
  kernel: string;
  arch: 'x86_64' | 'aarch64';
  weight: number;
}

const OS_PROFILES: readonly OsProfile[] = [
  { os: 'Ubuntu 24.04.3 LTS', kernel: '6.8.0-51-generic', arch: 'x86_64', weight: 26 },
  { os: 'Ubuntu 22.04.5 LTS', kernel: '5.15.0-157-generic', arch: 'x86_64', weight: 16 },
  { os: 'Debian GNU/Linux 12.11', kernel: '6.1.0-39-amd64', arch: 'x86_64', weight: 18 },
  { os: 'Rocky Linux 9.6', kernel: '5.14.0-570.el9', arch: 'x86_64', weight: 9 },
  { os: 'AlmaLinux 9.6', kernel: '5.14.0-570.el9', arch: 'x86_64', weight: 7 },
  { os: 'CentOS Stream 9', kernel: '6.12.0-1.el9', arch: 'x86_64', weight: 4 },
  { os: 'Fedora Server 41', kernel: '6.12.8-300.fc41', arch: 'x86_64', weight: 4 },
  { os: 'openEuler 24.03 LTS', kernel: '6.6.0-28.oe2403', arch: 'aarch64', weight: 5 },
  { os: 'Ubuntu 24.04.3 LTS', kernel: '6.8.0-51-generic', arch: 'aarch64', weight: 7 },
  { os: 'Debian GNU/Linux 12.11', kernel: '6.1.0-39-arm64', arch: 'aarch64', weight: 4 },
];

const CPU_MODELS: Record<'x86_64' | 'aarch64', readonly string[]> = {
  x86_64: [
    'AMD EPYC 9R14',
    'AMD EPYC 7763 64-Core',
    'AMD EPYC 7B13',
    'Intel Xeon Platinum 8480+',
    'Intel Xeon Gold 6338',
    'Intel Xeon E-2388G',
    'AMD Ryzen 9 7950X',
  ],
  aarch64: [
    'ARM Neoverse V2',
    'ARM Neoverse N1',
    'Ampere Altra Q80-30',
    'Kunpeng 920',
    'NVIDIA Grace CPU',
  ],
};

const VIRTUALIZATION = ['KVM', 'KVM', 'KVM', 'Xen', 'VMware ESXi', 'Hyper-V', 'Bare Metal'] as const;

const STORAGE = ['NVMe SSD', 'NVMe SSD', 'NVMe Gen4', 'SATA SSD', 'SAS HDD RAID-10'] as const;

/** 配置档位：核心 / 内存 / 磁盘 / 带宽 / 权重 */
const PLANS = [
  { cores: 1, memoryGB: 1, diskGB: 25, bandwidthMbps: 100, weight: 8 },
  { cores: 2, memoryGB: 2, diskGB: 40, bandwidthMbps: 200, weight: 16 },
  { cores: 2, memoryGB: 4, diskGB: 80, bandwidthMbps: 500, weight: 20 },
  { cores: 4, memoryGB: 8, diskGB: 160, bandwidthMbps: 1000, weight: 22 },
  { cores: 8, memoryGB: 16, diskGB: 320, bandwidthMbps: 1000, weight: 14 },
  { cores: 16, memoryGB: 32, diskGB: 640, bandwidthMbps: 2000, weight: 10 },
  { cores: 32, memoryGB: 64, diskGB: 1280, bandwidthMbps: 5000, weight: 6 },
  { cores: 64, memoryGB: 128, diskGB: 2560, bandwidthMbps: 10000, weight: 4 },
] as const;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** 生成一个看起来像公网地址的演示 IP（跳过私有 / 保留 / 文档 / 组播段） */
function randomPublicIp(rng: RNG): string {
  const blockedFirst = new Set([
    0, 10, 100, 127, 169, 172, 192, 198, 224, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234, 235,
    236, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254,
    255,
  ]);
  let a = 0;
  do {
    a = rng.int(1, 223);
  } while (blockedFirst.has(a));
  const b = rng.int(0, 255);
  const c = rng.int(0, 255);
  const d = rng.int(1, 254);
  return `${a}.${b}.${c}.${d}`;
}

/** 按大洲给机房分配权重，让分布看起来自然一些 */
function regionWeight(region: Region): number {
  switch (region.continent) {
    case '亚洲':
      return 34;
    case '欧洲':
      return 26;
    case '北美洲':
      return 22;
    case '南美洲':
      return 8;
    case '非洲':
      return 5;
    case '大洋洲':
      return 5;
  }
}

function pickRegion(rng: RNG, used: Set<string>): Region {
  const pool = REGIONS.filter((r) => !used.has(r.code));
  const picked = rng.weighted(pool.map((r) => [r, regionWeight(r)] as const));
  used.add(picked.code);
  return picked;
}

function statusFromLoad(cpu: number, load: number, cores: number): NodeStatus {
  if (cpu >= 85 || load >= cores * 0.95) return 'busy';
  return 'online';
}

function buildHistory(rng: RNG, node: Omit<ServerNode, 'history'>): HistoryPoint[] {
  const history: HistoryPoint[] = [];
  let cpu = node.cpu;
  let mem = node.mem;
  let up = node.netUp;
  let down = node.netDown;
  for (let i = 0; i < HISTORY_LENGTH; i++) {
    const offline = node.status === 'offline';
    cpu = clamp(cpu + rng.gaussian() * 3.2, 0.5, 100);
    mem = clamp(mem + rng.gaussian() * 0.7, 4, 98);
    up = clamp(up * (1 + rng.gaussian() * 0.12), 0, node.bandwidthMbps);
    down = clamp(down * (1 + rng.gaussian() * 0.12), 0, node.bandwidthMbps);
    history.push({
      t: i - HISTORY_LENGTH + 1,
      cpu: offline ? 0 : Number(cpu.toFixed(1)),
      mem: offline ? 0 : Number(mem.toFixed(1)),
      up: offline ? 0 : Number(up.toFixed(1)),
      down: offline ? 0 : Number(down.toFixed(1)),
      load: offline ? 0 : Number(((cpu / 100) * node.cores * rng.range(0.8, 1.15)).toFixed(2)),
    });
  }
  return history;
}

export interface GenerateOptions {
  /** 节点数量 */
  count: number;
  /** 随机种子字符串 */
  seed: string;
}

/** 根据种子生成一整批虚拟节点 */
export function generateFleet({ count, seed }: GenerateOptions): ServerNode[] {
  const rng = new RNG(
    // 把字符串种子打散成 32 位整数
    Array.from(seed).reduce((acc, ch) => (Math.imul(acc ^ ch.charCodeAt(0), 16777619) >>> 0), 2166136261),
  );

  const usedRegions = new Set<string>();
  const perRegionIndex = new Map<string, number>();
  const nodes: ServerNode[] = [];

  for (let i = 0; i < count; i++) {
    const region = pickRegion(rng, usedRegions);
    const index = (perRegionIndex.get(region.code) ?? 0) + 1;
    perRegionIndex.set(region.code, index);

    const osProfile = rng.weighted(OS_PROFILES.map((p) => [p, p.weight] as const));
    const plan = rng.weighted(PLANS.map((p) => [p, p.weight] as const));

    const status: NodeStatus = rng.weighted([
      ['online', 80],
      ['busy', 12],
      ['offline', 8],
    ] as const);

    const offline = status === 'offline';
    const baseCpu = status === 'busy' ? rng.range(84, 97) : rng.range(6, 58);
    const cpu = clamp(baseCpu + rng.gaussian() * 4, 0, 100);
    const mem = clamp(rng.range(24, 86) + (status === 'busy' ? 10 : 0), 6, 97);
    const [latMin, latMax] = CONTINENT_LATENCY[region.continent];
    const basePing = Math.round(rng.range(latMin, latMax));

    const load0 = (cpu / 100) * plan.cores * rng.range(0.85, 1.15);
    const load: [number, number, number] = [
      Number(load0.toFixed(2)),
      Number((load0 * rng.range(0.82, 1.02)).toFixed(2)),
      Number((load0 * rng.range(0.7, 0.98)).toFixed(2)),
    ];

    const base: Omit<ServerNode, 'history'> = {
      id: `${region.code}-${index}`,
      hostname: `rprobe-${region.code}-${String(index).padStart(2, '0')}`,
      label: `${region.city} · ${String(index).padStart(2, '0')}`,
      region,
      provider: rng.pick(PROVIDERS),
      ip: randomPublicIp(rng),
      os: osProfile.os,
      kernel: osProfile.kernel,
      arch: osProfile.arch,
      virtualization: rng.pick(VIRTUALIZATION),
      cpuModel: rng.pick(CPU_MODELS[osProfile.arch]),
      cores: plan.cores,
      memoryGB: plan.memoryGB,
      diskGB: plan.diskGB,
      bandwidthMbps: plan.bandwidthMbps,
      storage: rng.pick(STORAGE),
      uptime: Math.round(rng.range(3_600, 420 * 86_400)),
      status,

      cpu: offline ? 0 : Number(cpu.toFixed(1)),
      mem: offline ? 0 : Number(mem.toFixed(1)),
      disk: Number(rng.range(12, 93).toFixed(1)),
      load: offline ? [0, 0, 0] : load,
      netUp: offline ? 0 : Number((plan.bandwidthMbps * rng.range(0.04, 0.42)).toFixed(1)),
      netDown: offline ? 0 : Number((plan.bandwidthMbps * rng.range(0.08, 0.62)).toFixed(1)),
      diskRead: offline ? 0 : Number(rng.range(0, 180).toFixed(1)),
      diskWrite: offline ? 0 : Number(rng.range(0, 120).toFixed(1)),
      ping: offline ? 0 : Math.round(basePing + rng.gaussian() * basePing * 0.05),
      basePing,
      cpuTarget: status === 'busy' ? rng.range(87, 96) : rng.range(8, 62),
      netTarget: [
        plan.bandwidthMbps * rng.range(0.03, 0.5),
        plan.bandwidthMbps * rng.range(0.06, 0.68),
      ],
      loss: offline ? 100 : Number(clamp(rng.gaussian() * 0.4 + 0.2, 0, 3).toFixed(1)),
      totalUp: Number(rng.range(8, 4200).toFixed(1)),
      totalDown: Number(rng.range(40, 18_000).toFixed(1)),
      connections: offline ? 0 : rng.int(18, 2600),
      processes: offline ? 0 : rng.int(96, 640),
    };

    nodes.push({ ...base, history: buildHistory(rng, base) });
  }

  return nodes;
}

/** 展示用的"满载"状态重算 */
export function resolveStatus(node: Pick<ServerNode, 'status' | 'cpu' | 'load' | 'cores'>): NodeStatus {
  if (node.status === 'offline') return 'offline';
  return statusFromLoad(node.cpu, node.load[0], node.cores);
}
