<div align="center">

# RProbe

**纯前端虚拟云服务器探针 · 零后端 · 一键部署**

随机生成一批分布在全球的虚拟节点，实时模拟 CPU / 内存 / 网络 / 延迟曲线，
界面好看、兼容移动端，Fork 后可一键部署到 Vercel。

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FOneTVOfficial%2FRProbe&project-name=rprobe&repository-name=RProbe&demo-title=RProbe&demo-description=%E7%BA%AF%E5%89%8D%E7%AB%AF%E8%99%9A%E6%8B%9F%E4%BA%91%E6%9C%8D%E5%8A%A1%E5%99%A8%E6%8E%A2%E9%92%88)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8.svg)](./LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)](https://www.typescriptlang.org)
[![Vite 7](https://img.shields.io/badge/Vite-7-a855f7.svg)](https://vite.dev)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind-4-06b6d4.svg)](https://tailwindcss.com)

[部署到 Vercel](./docs/DEPLOY.md) · [本地开发](#本地开发) · [URL 参数](#随机与复现)

</div>

> [!IMPORTANT]
> 这是一个**演示项目**。所有节点、IP、配置、延迟、流量都由浏览器按随机种子生成，
> **不连接任何真实服务器，不采集、不上报任何数据**。服务商名称均为虚构。

---

## 截图

| 桌面端 | 移动端 |
| --- | --- |
| ![桌面端概览](./docs/desktop.png) | <img src="./docs/mobile.png" width="320" alt="移动端" /> |

![节点详情](./docs/detail.png)

## 特性

- **零后端** —— 纯静态页面，没有数据库、没有接口、没有环境变量，构建产物可完全离线运行
- **完全随机** —— 每次打开都用新种子生成一整批节点：机房、配置、IP、系统、服务商全部随机
- **可复现** —— 种子自动写入地址栏，复制链接给别人即可看到同一批节点
- **实时模拟** —— CPU / 内存 / 网络 / 负载 / 延迟每秒刷新，节点会在在线、高负载、离线之间自然漂移
- **好看** —— 深色玻璃质感面板 + 自绘 SVG 曲线；配色遵循中国市场惯例：**上行红、下行绿**
- **响应式** —— 桌面端右侧详情栏，移动端与平板自动切换为底部弹层
- **零外部依赖** —— 不使用图表库，不请求任何外部 CDN、字体或脚本

## 快速开始

### 部署到线上（推荐）

点击上方 **Deploy with Vercel** 按钮，或按 **[docs/DEPLOY.md](./docs/DEPLOY.md)** 的分步说明操作，全程约 1 分钟，无需任何配置。

### 本地运行

```bash
git clone https://github.com/OneTVOfficial/RProbe.git
cd RProbe
npm install
npm run dev
```

环境要求：Node.js 20.19+ 或 22.12+。

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 启动开发服务器 |
| `npm run build` | 类型检查 + 生产构建，产物在 `dist/` |
| `npm run preview` | 本地预览生产构建 |
| `npm run typecheck` | 仅做类型检查 |

## 功能一览

| 模块 | 说明 |
| --- | --- |
| 集群概览 | 在线节点、总上/下行速率、平均 CPU、平均延迟、总带宽 |
| 全球节点分布 | 抽象投影示意图，节点大小映射带宽，观测点到节点的连线，悬浮查看延迟 |
| 延迟排行 | 按延迟排序的条形榜，低延迟绿 / 中等琥珀 / 高延迟红 |
| 节点卡片 | 地区徽章、CPU / 内存 / 磁盘占用、上行（红）下行（绿）趋势线、延迟、运行时长、累计流量 |
| 节点详情 | 实时曲线（CPU / 内存 / 网络 / 负载，可悬浮读数）、系统信息、进程占用、模拟 ping 测试 |
| 交互 | 搜索、按大洲与状态筛选、多维度排序、暂停刷新、切换刷新频率、调整节点数量、随机换一批 |
| 响应式 | 桌面端右侧详情栏，移动端 / 平板底部弹层 |

## 随机与复现

- 每次打开页面都会用一个**新的随机种子**生成一整批节点（地区、配置、IP、系统全部随机）
- 种子会自动写入地址栏，**复制链接给别人即可复现同一批节点**
- 点击右上角「换一批」立刻换一组随机节点

支持的 URL 参数：

| 参数 | 说明 | 默认 |
| --- | --- | --- |
| `seed` | 随机种子，任意字符串 | 随机生成 |
| `nodes` | 节点数量，`4` ~ `36` | `12` |
| `interval` | 刷新间隔（毫秒），`1000` / `2000` / `5000` | `1000` |

示例：`https://你的域名/?seed=demo88&nodes=20`

## 自定义

| 想改什么 | 改哪里 |
| --- | --- |
| 仓库地址 / 站点名 | `src/config.ts`，或设置环境变量 `VITE_REPO_URL` |
| 机房列表与坐标 | `src/lib/regions.ts` 的 `REGIONS` |
| 服务商、系统、CPU、配置档位 | `src/lib/generate.ts` 顶部的常量表 |
| 数据波动幅度 | `src/lib/simulate.ts` |
| 配色与质感 | `src/index.css` 的 `:root` 变量与 `.rp-card` |

## 目录结构

```text
RProbe
├── index.html
├── vercel.json              # Vercel 部署配置（缓存头等）
├── docs/
│   ├── DEPLOY.md            # Vercel 部署说明（分步）
│   ├── desktop.png          # 文档截图
│   ├── detail.png
│   └── mobile.png
├── public/favicon.svg
└── src
    ├── App.tsx              # 页面骨架与状态
    ├── config.ts            # 站点配置
    ├── types.ts
    ├── components/          # 顶栏、统计卡、地图、卡片、详情面板、图表
    ├── hooks/               # 节点模拟循环、尺寸监听
    └── lib/
        ├── rng.ts           # 可复现伪随机数（mulberry32）
        ├── regions.ts       # 机房数据
        ├── generate.ts      # 节点生成
        ├── simulate.ts      # 实时指标模拟
        └── format.ts        # 单位格式化
```

## 技术栈

React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · lucide-react

## 常见问题

**数据是真实的吗？**
不是。全部指标在浏览器里由随机数算出，只为演示界面效果。

**能改成真实探针吗？**
可以。`src/lib/simulate.ts` 里的 `stepNode` 是唯一的数据来源，把 `nodes` 换成真实监控接口的返回值即可，UI 层无需改动。注意：真实探针必须有后端汇总，纯前端直接请求各服务器会被浏览器的跨域策略拦截。

**为什么地图没有国界线？**
这是抽象示意图，只表达节点的相对位置，不具备地理精度。

**刷新后节点变了吗？**
如果你复制了带 `seed` 的链接，节点不会变；不带参数直接打开首页，每次都会随机一批。

## License

[MIT](./LICENSE)
