/** 站点级配置：Fork 后改这里就能换成自己的信息 */
export const SITE = {
  name: 'RProbe',
  tagline: '虚拟云服务器探针',
  /** 仓库地址：Fork 后请改成你自己的（也可用环境变量 VITE_REPO_URL 覆盖） */
  repo: import.meta.env.VITE_REPO_URL || 'https://github.com/your-username/RProbe',
  /** 节点数量范围 */
  minNodes: 4,
  maxNodes: 36,
  defaultNodes: 12,
} as const;
