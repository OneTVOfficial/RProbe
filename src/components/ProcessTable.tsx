import { useMemo } from 'react';
import { RNG, hashSeed } from '../lib/rng';
import type { ServerNode } from '../types';

const PROCESS_POOL = [
  'nginx',
  'mysqld',
  'redis-server',
  'node',
  'python3',
  'dockerd',
  'php-fpm',
  'postgres',
  'caddy',
  'xray',
  'tailscaled',
  'fail2ban-server',
  'node_exporter',
  'containerd',
  'haproxy',
  'gitea',
  'systemd-journald',
  'sshd',
];

const USERS = ['root', 'www-data', 'mysql', 'redis', 'postgres', 'app', 'nobody', 'www'];

interface Row {
  pid: number;
  name: string;
  user: string;
  cpuBase: number;
  mem: number;
}

/** 模拟的进程占用列表（数值随节点负载实时浮动） */
export function ProcessTable({ node }: { node: ServerNode }) {
  const rows = useMemo<Row[]>(() => {
    const rng = new RNG(hashSeed(`proc-${node.id}`));
    const names = rng.shuffle(PROCESS_POOL).slice(0, 7);
    return names.map((name) => ({
      pid: rng.int(1024, 62000),
      name,
      user: rng.pick(USERS),
      cpuBase: rng.range(0.6, 14),
      mem: Number(rng.range(0.4, 12).toFixed(1)),
    }));
  }, [node.id]);

  const loadFactor = node.status === 'offline' ? 0 : 0.35 + (node.cpu / 100) * 1.3;

  return (
    <section className="rounded-xl border border-slate-800/70 bg-slate-950/40 p-3.5">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-200">进程占用</h4>
        <span className="font-mono text-[10px] text-slate-500">
          {node.status === 'offline' ? '—' : `${node.processes} 个进程`}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[11px]">
          <thead>
            <tr className="border-b border-slate-800/70 text-[10px] uppercase tracking-wider text-slate-500">
              <th className="pb-1.5 font-medium">PID</th>
              <th className="pb-1.5 font-medium">进程</th>
              <th className="pb-1.5 font-medium">用户</th>
              <th className="pb-1.5 text-right font-medium">CPU%</th>
              <th className="pb-1.5 text-right font-medium">MEM%</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40 font-mono">
            {rows.map((r) => (
              <tr key={r.pid} className="text-slate-300">
                <td className="py-1.5 text-slate-500">{r.pid}</td>
                <td className="py-1.5">{r.name}</td>
                <td className="py-1.5 text-slate-500">{r.user}</td>
                <td className="py-1.5 text-right tabular-nums text-sky-300">
                  {(r.cpuBase * loadFactor).toFixed(1)}
                </td>
                <td className="py-1.5 text-right tabular-nums text-slate-400">
                  {node.status === 'offline' ? '—' : r.mem.toFixed(1)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
