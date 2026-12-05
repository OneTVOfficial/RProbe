import { Check, Info, Link2, Rocket } from 'lucide-react';
import { useState } from 'react';
import { SITE } from '../config';

interface FooterProps {
  seed: string;
  nodeCount: number;
}

export function Footer({ seed, nodeCount }: FooterProps) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('seed', seed);
    url.searchParams.set('nodes', String(nodeCount));
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const deployUrl = `https://vercel.com/new/clone?repository-url=${encodeURIComponent(SITE.repo)}`;

  return (
    <footer className="mt-8 border-t border-slate-800/60 bg-slate-950/40">
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-2.5 text-xs text-slate-400">
            <Info className="mt-0.5 size-4 shrink-0 text-sky-400" />
            <p className="max-w-2xl leading-relaxed">
              <strong className="font-medium text-slate-200">演示站点：</strong>
              所有节点、IP、配置、延迟与流量均由浏览器按种子
              <code className="mx-1 rounded bg-slate-800/70 px-1.5 py-0.5 font-mono text-[11px] text-sky-300">
                {seed}
              </code>
              随机生成，不连接任何真实服务器，也不上报任何数据。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={share}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800/80 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-sky-500/40 hover:text-sky-200"
            >
              {copied ? <Check className="size-3.5 text-emerald-400" /> : <Link2 className="size-3.5" />}
              {copied ? '链接已复制' : '复制当前批次链接'}
            </button>

            <a
              href={deployUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/70 bg-white px-3 py-2 text-xs font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              <Rocket className="size-3.5" />
              部署到 Vercel
            </a>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-1 text-[11px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {SITE.name} · 纯前端虚拟探针 · MIT License
          </span>
          <span>URL 参数：?seed=任意字符串&amp;nodes=4~36</span>
        </div>
      </div>
    </footer>
  );
}
