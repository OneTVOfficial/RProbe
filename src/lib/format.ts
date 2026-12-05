/** 字节 / 流量格式化（输入单位 GB） */
export function formatTraffic(gb: number): string {
  if (gb >= 1024 * 1024) return `${(gb / 1024 / 1024).toFixed(2)} PB`;
  if (gb >= 1024) return `${(gb / 1024).toFixed(2)} TB`;
  if (gb >= 100) return `${gb.toFixed(0)} GB`;
  return `${gb.toFixed(1)} GB`;
}

/** 速率格式化（输入单位 Mbps） */
export function formatRate(mbps: number): string {
  if (mbps >= 1000) return `${(mbps / 1000).toFixed(2)} Gbps`;
  if (mbps >= 100) return `${mbps.toFixed(0)} Mbps`;
  return `${mbps.toFixed(1)} Mbps`;
}

/** 带宽上限格式化 */
export function formatBandwidth(mbps: number): string {
  if (mbps >= 1000) return `${mbps / 1000} Gbps`;
  return `${mbps} Mbps`;
}

/** 磁盘 IO 格式化（输入 MB/s） */
export function formatIO(mbps: number): string {
  if (mbps >= 1024) return `${(mbps / 1024).toFixed(2)} GB/s`;
  return `${mbps.toFixed(1)} MB/s`;
}

/** 内存 / 磁盘容量 */
export function formatCapacity(gb: number): string {
  if (gb >= 1024) return `${(gb / 1024).toFixed(gb % 1024 === 0 ? 0 : 1)} TB`;
  return `${gb} GB`;
}

/** 运行时长 */
export function formatUptime(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return `${d} 天 ${h} 小时`;
  if (h > 0) return `${h} 小时 ${m} 分`;
  return `${m} 分 ${seconds % 60} 秒`;
}

/** 紧凑运行时长（移动端用） */
export function formatUptimeShort(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  if (d > 0) return `${d}d ${h}h`;
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

/** 延迟分级，用于配色 */
export function latencyTone(ms: number): 'good' | 'fair' | 'poor' {
  if (ms <= 90) return 'good';
  if (ms <= 220) return 'fair';
  return 'poor';
}

/** 负载分级，用于配色 */
export function usageTone(percent: number): 'low' | 'mid' | 'high' {
  if (percent >= 85) return 'high';
  if (percent >= 60) return 'mid';
  return 'low';
}

/** 数字千分位 */
export function formatNumber(n: number): string {
  return n.toLocaleString('en-US');
}
