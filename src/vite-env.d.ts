/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 仓库地址，用于页脚的 GitHub 链接（Vercel 环境变量可覆盖） */
  readonly VITE_REPO_URL?: string;
  /** 展示用的站点标题，可选 */
  readonly VITE_SITE_TITLE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
