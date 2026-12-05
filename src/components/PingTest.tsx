import { useEffect, useRef, useState } from 'react';
import { Activity, Play } from 'lucide-react';
import type { ServerNode } from '../types';

const TOTAL = 12;

interface PingTestProps {
  node: ServerNode;
}

/** 模拟一次 ping 序列：数值围绕该节点的基准延迟抖动，偶发丢包 */
export function PingTest({ node }: PingTestProps) {
  const [samples, setSamples] = useState<(number | null)[]>([]);
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);

  // 切换节点时清空上一轮结果
  useEffect(() => {
    setSamples([]);
    setRunning(false);
    if (timer.current) window.clearTimeout(timer.current);
  }, [node.id]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const run = () => {
    if (running) return;
    setSamples([]);
    setRunning(true);
    let i = 0;

    const step = () => {
      i += 1;
      const offline = node.status === 'offline';
      const lost = offline || Math.random() < 0.04;
      const jitter = 1 + (Math.random() + Math.random() - 1) * 0.22;
      const value = lost ? null : Math.max(2, Math.round(node.basePing * jitter + (Math.random() < 0.08 ? 40 : 0)));
      setSamples((prev) => [...prev, value]);
      if (i < TOTAL) {
        timer.current = window.setTimeout(step, 190);
      } else {
        setRunning(false);
      }
    };

    timer.current = window.setTimeout(step, 120);
  };

  const ok = samples.filter((s): s is number => s !== null);
  const max = Math.max(1, ...ok);
  const avg = ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : 0;
  const min = ok.length ? Math.min(...ok) : 0;
  const loss = samples.length ? ((samples.length - ok.length) / samples.length) * 100 : 0;

  return (
    <section className="rounded-xl border border-slate-800/70 bg-slate-950/40 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="size-4 text-sky-400" />
          <h4 className="text-xs font-semibold text-slate-200">延迟测试</h4>
        </div>
        <button
          type="button"
          onClick={run}
          disabled={running}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] font-medium text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-500/20 disabled:opacity-50"
        >
          <Play className="size-3" />
          {running ? '测试中…' : samples.length ? '重新测试' : '运行测试'}
        </button>
      </div>

      <div className="mt-3 flex h-20 items-end gap-1">
        {samples.length === 0 && (
          <p className="w-full self-center text-center text-[11px] text-slate-500">
            点击「运行测试」模拟 {TOTAL} 次 ICMP 探测
          </p>
        )}
        {samples.map((s, idx) => (
          <div key={idx} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            {s === null ? (
              <span className="text-[10px] text-rose-400">✕</span>
            ) : (
              <div
                className="w-full rounded-t transition-all duration-300"
                style={{
                  height: `${Math.max(10, (s / max) * 100)}%`,
                  background: 'linear-gradient(180deg, #38bdf8, rgba(99,102,241,0.35))',
                }}
                title={`${s} ms`}
              />
            )}
          </div>
        ))}
      </div>

      {samples.length > 0 && (
        <div className="mt-2.5 grid grid-cols-4 gap-2 border-t border-slate-800/60 pt-2.5 text-center">
          <div>
            <div className="text-[10px] text-slate-500">平均</div>
            <div className="font-mono text-xs font-semibold tabular-nums text-slate-100">
              {avg.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">最低</div>
            <div className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
              {min}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">最高</div>
            <div className="font-mono text-xs font-semibold tabular-nums text-amber-300">{max}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-500">丢包</div>
            <div
              className={`font-mono text-xs font-semibold tabular-nums ${
                loss > 0 ? 'text-rose-300' : 'text-slate-100'
              }`}
            >
              {loss.toFixed(0)}%
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
