export type NodeStatus = 'online' | 'busy' | 'offline';

export interface Region {
  /** 机房代号，如 us-east */
  code: string;
  /** 城市（中文） */
  city: string;
  /** 国家/地区（中文） */
  country: string;
  /** 两位地区代码，用于徽章展示（避免依赖系统 emoji 国旗字体） */
  badge: string;
  /** 所属大洲 */
  continent: '亚洲' | '欧洲' | '北美洲' | '南美洲' | '非洲' | '大洋洲';
  lat: number;
  lon: number;
}

export interface HistoryPoint {
  /** 相对时间（秒），用于 X 轴 */
  t: number;
  cpu: number;
  mem: number;
  up: number;
  down: number;
  load: number;
}

export interface ProcessItem {
  pid: number;
  name: string;
  user: string;
  cpu: number;
  mem: number;
}

export interface ServerNode {
  id: string;
  /** 主机名，如 rprobe-sg-01 */
  hostname: string;
  /** 展示用标签 */
  label: string;
  region: Region;
  /** 虚构的服务商名 */
  provider: string;
  /** 随机生成的演示 IP（非真实服务器） */
  ip: string;
  os: string;
  kernel: string;
  arch: 'x86_64' | 'aarch64';
  virtualization: string;
  cpuModel: string;
  cores: number;
  /** 内存总量 GB */
  memoryGB: number;
  /** 磁盘总量 GB */
  diskGB: number;
  /** 带宽上限 Mbps */
  bandwidthMbps: number;
  /** 磁盘介质 */
  storage: string;
  /** 运行时长（秒） */
  uptime: number;
  status: NodeStatus;

  // —— 实时指标 ——
  /** CPU 使用率 0-100 */
  cpu: number;
  /** 内存使用率 0-100 */
  mem: number;
  /** 磁盘使用率 0-100 */
  disk: number;
  /** 系统负载 1/5/15 分钟 */
  load: [number, number, number];
  /** 上行速率 Mbps */
  netUp: number;
  /** 下行速率 Mbps */
  netDown: number;
  /** 磁盘读 MB/s */
  diskRead: number;
  /** 磁盘写 MB/s */
  diskWrite: number;
  /** 相对观测点的延迟 ms */
  ping: number;
  /** 演示用基准延迟（模拟引擎的内部状态，不直接展示） */
  basePing: number;
  /** 模拟引擎内部状态：CPU 回归目标 */
  cpuTarget: number;
  /** 模拟引擎内部状态：上行 / 下行流量目标（Mbps） */
  netTarget: [number, number];
  /** 丢包率 % */
  loss: number;
  /** 累计上行流量 GB */
  totalUp: number;
  /** 累计下行流量 GB */
  totalDown: number;
  /** TCP 连接数 */
  connections: number;
  /** 进程数 */
  processes: number;

  history: HistoryPoint[];
}

export type SortKey = 'default' | 'cpu' | 'mem' | 'net' | 'ping' | 'uptime';

export interface FleetSummary {
  total: number;
  online: number;
  offline: number;
  busy: number;
  totalUp: number;
  totalDown: number;
  avgCpu: number;
  avgMem: number;
  avgPing: number;
  totalBandwidth: number;
}
