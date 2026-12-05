# 部署到 Vercel

RProbe 是纯前端静态站点，**不需要后端、数据库、环境变量或任何密钥**，整个部署过程约 1 分钟。

---

## 方式一：Deploy 按钮（最快）

> 适合：想立刻拿到一个在线地址。

1. 点击下方按钮（用 Vercel 账号登录，GitHub / GitLab / 邮箱均可）

   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FOneTVOfficial%2FRProbe&project-name=rprobe&repository-name=RProbe&demo-title=RProbe&demo-description=%E7%BA%AF%E5%89%8D%E7%AB%AF%E8%99%9A%E6%8B%9F%E4%BA%91%E6%9C%8D%E5%8A%A1%E5%99%A8%E6%8E%A2%E9%92%88)

2. 在 **Create Git Repository** 一栏选择你的 GitHub 账号，Vercel 会自动把项目复制到你的账号下
3. 点击 **Deploy**，等待 20~40 秒
4. 完成后点击 **Continue to Dashboard**，打开 `https://你的项目名.vercel.app` 即可

## 方式二：从你 Fork 的仓库导入

> 适合：已经 Fork 到自己账号、想长期维护改动的场景。

1. 打开 [github.com/OneTVOfficial/RProbe](https://github.com/OneTVOfficial/RProbe)，点击右上角 **Fork**
2. 打开 [vercel.com/new](https://vercel.com/new)，在列表中找到刚 Fork 的 `RProbe`，点击 **Import**
   - 首次使用需要先点击 **Adjust GitHub App Permissions**，授权 Vercel 访问该仓库
3. 保持所有默认配置，直接点 **Deploy**：
   - **Framework Preset**：自动识别为 `Vite`
   - **Build Command**：`npm run build`
   - **Output Directory**：`dist`
   - **Install Command**：`npm install`
   - **Environment Variables**：留空即可
4. 部署完成后访问 `https://你的项目名.vercel.app`

## 方式三：Vercel CLI

```bash
npm i -g vercel
vercel login
cd RProbe
vercel          # 预览部署，按提示确认即可
vercel --prod   # 正式部署到生产环境
```

---

## 构建配置一览

| 项目 | 值 | 说明 |
| --- | --- | --- |
| Framework Preset | Vite | 仓库根目录有 `vite.config.ts`，会被自动识别 |
| Build Command | `npm run build` | 即 `tsc -b && vite build` |
| Output Directory | `dist` | Vercel 只发布这个目录 |
| Install Command | `npm install` | 默认 |
| Node.js | 22.x | Vite 7 要求 Node ≥ 20.19，`package.json` 的 `engines` 已声明 |
| 环境变量 | 无 | 全部配置写在源码里 |

仓库里的 `vercel.json` 已配置静态资源长效缓存（`/assets/*` 一年），一般无需改动。

## 可选：环境变量

只有一个，且完全可选：

| 变量名 | 作用 | 示例 |
| --- | --- | --- |
| `VITE_REPO_URL` | 覆盖页面右上角 GitHub 图标与页脚「部署到 Vercel」按钮指向的仓库地址。默认是 `https://github.com/OneTVOfficial/RProbe`，Fork 后想指向自己的仓库时再设置 | `https://github.com/你的用户名/RProbe` |

在 Vercel 项目 **Settings → Environment Variables** 添加后，需要 **Redeploy** 一次才生效（前端构建时注入）。

## 绑定自定义域名

1. Vercel 项目 → **Settings → Domains** → **Add Domain**，输入域名后点 **Add**
   - 填根域名 `example.com` 时，Vercel 会询问是否一并添加 `www.example.com`，建议同意（自动 301 重定向）
2. 页面会给出**该项目专属**的记录值，去你的域名服务商（阿里云万网、腾讯云、Namesilo、Cloudflare 等）DNS 解析页面添加：

   | 绑定的域名 | 记录类型 | Name | Value |
   | --- | --- | --- | --- |
   | 根域名 `example.com` | `A` | `@` | 页面显示的 IP（常见 `76.76.21.21`，新项目也可能是 `216.198.79.1`） |
   | 子域名 `probe.example.com` | `CNAME` | `probe` | 页面显示的项目专属地址（形如 `xxxx.vercel-dns-017.com`） |
   | 域名已被其他 Vercel 账号使用 | `TXT` | `_vercel` | 页面显示的验证串 |

   **务必以 Domains 页面显示的值为准**，Vercel 按项目分配记录值，不要照抄网上的通用值。
3. TTL 保持默认（60 秒），等待生效，通常 5~30 分钟。域名状态从 `Invalid Configuration` 变为绿色对勾的 `Valid Configuration` 即成功，HTTPS 证书自动签发。

注意事项：

- **Cloudflare 托管的域名**请把橙色云朵改为灰色（DNS only），否则可能出现证书签发失败或重定向循环
- 同一主机名不要同时存在 A 和 CNAME 记录；不要添加指向 Vercel 的 `AAAA` 记录（Vercel 不支持 IPv6）
- 若域名配置过 `CAA` 记录，需包含 `0 issue "letsencrypt.org"`
- 绑定域名不影响原有的 `*.vercel.app` 地址，也**不需要重新部署**

自查方式（PowerShell）：

```powershell
Resolve-DnsName probe.example.com -Type CNAME   # 子域名
Resolve-DnsName example.com -Type A             # 根域名
```

或使用 Vercel CLI（需 54.15.1 及以上）直接诊断：

```bash
vercel domains verify probe.example.com --project r-probe
```


## 后续更新

只要往 GitHub 仓库的 `main` 分支推送，Vercel 就会自动重新构建并上线：

```bash
git add -A
git commit -m "更新内容"
git push
```

在 Vercel 项目的 **Deployments** 页面可以查看每次构建日志、回滚到任意历史版本。

---

## 常见问题

**构建失败，提示 Node 版本过低**
Vercel 项目 → **Settings → Build & Deployment → Node.js Version**，选择 `22.x` 后重新部署。

**页面打开是空白**
先在本地跑 `npm run build && npm run preview` 确认能正常渲染；再看 Vercel 的构建日志是否有报错。常见原因是改坏了 `src/` 里的文件导致类型检查失败（构建命令包含 `tsc -b`）。

**想改节点数量、机房或数据波动**
这些属于代码改动，修改后 `git push` 即可，见 [README 的自定义章节](../README.md#自定义)。临时调整也可以直接用 URL 参数：`?nodes=24&seed=abc`。

**刷新页面后节点变了**
首页每次打开都会随机一批。带 `seed` 参数的链接（例如 `/?seed=demo88`）才会固定同一批节点。

**会有费用吗**
个人使用 Vercel Hobby 计划免费额度即可覆盖本项目（Hobby 计划仅限非商业用途）。

---

## 部署到其他平台

构建产物 `dist/` 是纯静态文件，同样可以托管在 GitHub Pages、Cloudflare Pages、Netlify、对象存储或任意静态服务器上：

```bash
npm install
npm run build
# 把 dist/ 目录上传到任意静态托管服务即可
```

注意：不要直接双击打开 `dist/index.html`，浏览器对 `file://` 协议的模块脚本有限制，请通过 HTTP 服务访问。
