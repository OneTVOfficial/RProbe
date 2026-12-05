# RProbe · 纯前端虚拟云服务器探针

一个**只有前端**的云服务器探针演示面板：随机生成一批分布在全球的虚拟节点，实时模拟 CPU / 内存 / 网络 / 延迟曲线，界面好看、兼容移动端。

> [!IMPORTANT]
> 这是一个**演示项目**。所有节点、IP、配置、延迟、流量都由浏览器按随机种子生成，不连接任何真实服务器，不采集、不上报任何数据。服务商名称均为虚构。

## 截图

| 桌面端 | 移动端 |
| --- | --- |
| ![桌面端概览](./docs/desktop.png) | <img src="./docs/mobile.png" width="320" alt="移动端" /> |

![节点详情](./docs/detail.png)

## 一键部署

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fyour-username%2FRProbe&project-name=rprobe&repository-name=RProbe&demo-title=RProbe&demo-description=%E7%BA%AF%E5%89%8D%E7%AB%AF%E8%99%9A%E6%8B%9F%E4%BA%91%E6%9C%8D%E5%8A%A1%E5%99%A8%E6%8E%A2%E9%92%88)

把上面链接里的 `your-username/RProbe` 换成你自己的仓库地址即可。Fork 后部署流程：

1. 点击右上角 **Fork**，把仓库复制到你的账号下
2. 打开 [vercel.com/new](https://vercel.com/new)，选择刚 Fork 的 `RProbe` 仓库
3. 全部保持默认（框架会被自动识别为 **Vite**，输出目录 `dist`），点击 **Deploy**
4. 几秒后即可拿到 `https://你的项目名.vercel.app`

无需配置任何环境变量、无需数据库、无需后端。

## 功能一览

| 模块 | 说明 |
| --- | --- |
| 集群概览 | 在线节点、总上/下行速率、平均 CPU、平均延迟、总带宽 |
| 全球节点分布 | 抽象投影示意图，节点大小映射带宽，观测点到节点的连线，悬浮查看延迟 |
| 延迟排行 | 按延迟排序的条形榜，低延迟绿 / 中等琥珀 / 高延迟红 |
| 节点卡片 | 地区徽章、CPU / 内存 / 磁盘占用、上行（红）下行（绿）趋势线、延迟、运行时长、累计流量 |
| 节点详情 | 实时曲线（CPU / 内存 / 网络 / 负载，可悬浮读数）、系统信息、进程占用、模拟 ping 测试 |
| 交互 | 搜索、按大洲与状态筛选、多维度排序、暂停刷新、切换刷新频率、调整节点数量、随机换一批 |
| 响应式 | 桌面端右侧详情栏，移动端/平板底部弹层 |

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

示例：`https://your-project.vercel.app/?seed=demo88&nodes=20`

## 本地开发

```bash
npm install
npm run dev      # 开发服务器
npm run build    # 类型检查 + 生产构建，产物在 dist/
npm run preview  # 本地预览生产构建
```

环境要求：Node.js 20.19+ 或 22.12+。

## 自定义

| 想改什么 | 改哪里 |
| --- | --- |
| 仓库地址 / 站点名 | `src/config.ts`，或设置环境变量 `VITE_REPO_URL` |
| 机房列表与坐标 | `src/lib/regions.ts` 的 `REGIONS` |
| 服务商、系统、CPU、配置档位 | `src/lib/generate.ts` 顶部的常量表 |
| 数据波动幅度 | `src/lib/simulate.ts` |
| 配色与质感 | `src/index.css` 的 `:root` 变量与 `.rp-card` |

配色遵循中国市场惯例：**上行 / 增长用红色，下行 / 下降用绿色**。

## 目录结构

```text
RProbe
├── index.html
├── vercel.json              # Vercel 部署配置（缓存头等）
├── src
│   ├── App.tsx              # 页面骨架与状态
│   ├── config.ts            # 站点配置
│   ├── types.ts
│   ├── components/          # 顶栏、统计卡、地图、卡片、详情面板、图表
│   ├── hooks/               # 节点模拟循环、尺寸监听
│   └── lib/
│       ├── rng.ts           # 可复现伪随机数（mulberry32）
│       ├── regions.ts       # 机房数据
│       ├── generate.ts      # 节点生成
│       ├── simulate.ts      # 实时指标模拟
│       └── format.ts        # 单位格式化
└── public/favicon.svg
```

## 技术栈

React 19 · TypeScript · Vite 7 · Tailwind CSS 4 · lucide-react

图表全部为自绘 SVG，**没有任何外部 CDN、字体或图表库请求**，构建产物可完全离线运行。

## License

[MIT](./LICENSE)
