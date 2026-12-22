<p align="center">
  <img src="public/icon.png" width="72" height="72" alt="NetPulse Web" />
</p>

<h1 align="center">NetPulse Web v1.4.0</h1>

<p align="center">
  轻量在线网络诊断、开发与网工运维工具箱（纯静态 Web 版），与 <a href="https://github.com/cnxin/netpulse">NetPulse v2.11.3 跨平台客户端</a> 共享设计语言与浅/深双主题。<br />
  内置 <strong>5 大模块 · 20 个工具 · 编码加密 11 合一</strong>；零服务器、秒开、离线工具数据完全保留在本地浏览器。<br />
  在线体验：<a href="https://cnxin.github.io/netpulse-web/">https://cnxin.github.io/netpulse-web/</a>
</p>

## 界面预览

> 以下截图采集自 NetPulse Web `v1.3.1` 实际运行界面（所有演示配置、载荷与统计均为本地脱敏样例）。

| 在线工具箱全览 · 5 大模块 20 个工具（浅色） | 专业配置对比 Diff · 并排词级高亮与去噪（深色） |
| :---: | :---: |
| <img src="docs/screenshots/web_toolbox_light.png" alt="NetPulse Web 工具箱总览浅色模式" width="100%" /> | <img src="docs/screenshots/web_config_diff_dark.png" alt="NetPulse Web 配置对比 Diff 深色模式" width="100%" /> |

| 配置安全体检 Lint · 17 项离线基线扫描（浅色） | 编码与加密 · 11 合一与配方管道（深色） |
| :---: | :---: |
| <img src="docs/screenshots/web_config_lint_light.png" alt="NetPulse Web 配置安全体检 Lint 浅色模式" width="100%" /> | <img src="docs/screenshots/web_codec_recipe_dark.png" alt="NetPulse Web 编码配方管道深色模式" width="100%" /> |

## 内置功能

- **概览与 IPv6**：公网 IPv4 / IPv6 双栈出口检测、归属地与 ASN、一键隐私脱敏。
- **连通诊断（Ping / TCPing · 3 种访客本机模式）**：
  1. **浏览器直连（免安装）**：由访客浏览器直接发起 `HTTP(S)` / `WebSocket` 握手探测（真实走访客本机网络与代理），实时延迟曲线与统计（明确标注为应用层耗时，非原始 ICMP）。
  2. **本机伴侣桥接（真 ICMP / 真任意端口 TCPing）**：运行零依赖单文件 [agent/netpulse-agent.mjs](agent/netpulse-agent.mjs)（仅监听 `127.0.0.1`，每次启动生成 192 位随机 Bearer Token 鉴权），在网页内直接调用访客本机执行真实 ICMP Ping 与 `22 / 3306 / 6379` 等任意端口 TCPing。
  3. **本机命令 / 客户端**：自动生成 Windows / macOS / Linux 一键复制命令，或前往下载 [NetPulse 跨平台原生客户端](https://github.com/cnxin/netpulse/releases/latest)。
- **连通与测速 (2)**：站点 / AI 连通性测试（支持自定义）、轻量公网测速（CORS 节点）。
- **域名与站长 (4)**：DNS 多源 DoH 对比（阿里 / 腾讯 / Cloudflare / Google）、IP 归属地与 ASN 批量查询、RDAP 域名查询（含 EPP 中文释义）、ICP 备案查询（公开接口 / 自定义模板 + 官方直达）。
- **开发与分析 (5)**：API 调试台（CORS 直连、Params/Headers/Body/Auth、历史、cURL 导出）、HAR 流量分析（纯本地）、正则测试器（三色高亮/捕获组/替换/模板）、WebSocket 调试（UTF-8/Hex）、端口与协议速查。
- **计算与加密 (4 · 纯离线 · v1.3.0 升级)**：编码与加密 **11 合一**（新增 **CyberChef 风格配方管道**：18 个离线算子自由串联、原生 Gzip 4 MB 安全上限、5 套预设与本地保存；加上 MD5/SHA/HMAC、Web Crypto AES-GCM/CBC、时间戳、UUID/随机密钥、Base64/URL、URL/Query、Unicode、HTML、任意大整数进制 2–62、JWT/Punycode）、子网掩码（IPv4/IPv6 CIDR、32 位二进制条、VLSM、聚合、EUI-64）、IP/MAC 换算（含离线 OUI 厂商库）、带宽与 MTU 计算。
- **网工运维 (5 · 纯离线 · v1.4.0 升级)**：**配置安全体检 Lint（20 项基线 · 覆盖华为/华三/思科/锐捷/Juniper 及华为 USG/华三 SecPath/山石/深信服国产防火墙、默认脱敏口令、Markdown/HTML 报告）**、专业配置对比 Diff（打开本地文件、并排/统一视图、行内词级高亮、缩进块父级保留、智能去噪、回滚草案与离线 HTML 审计报告）、多厂商 CLI 速查（10 大厂商 156 条命令对照，含华为 USG / 华三 SecPath / 山石 StoneOS / 深信服 AF，支持参数填槽、分级筛选、收藏与自定义）、Cron 与配置转换（5 段 Cron 中文解析与未来 10 次触发时间，JSON / YAML / TOML 互转）、光功率与链路预算（dBm / mW 互转、光衰余量评估与 12 款常见光模块参考表）。
- **全局体验**：浅色极简 / 深色监控双主题、卡片/宫格/列表视图切换、`⌘K / Ctrl+K` 智能命令面板（识别 IP/CIDR/域名/MAC/时间戳）、每个工具独立 Hash 分享链接、移动端一体化底栏。

## 本地运行与构建

```bash
npm install
npm run dev      # 启动开发服务器 http://127.0.0.1:4173
npm test         # 运行核心算法与本机伴侣单元测试（Node.js 22+ / 26+）
npm run build    # TypeScript 检查 + 生成纯静态 dist/
```

## 可选：启动本机伴侣（真 ICMP / TCPing）

需要 Node.js 18+，无需安装任何依赖：

```bash
node agent/netpulse-agent.mjs
# 可选环境变量：
# NETPULSE_PORT=17890 NETPULSE_ORIGIN=https://your-site.example node agent/netpulse-agent.mjs
```

将终端打印的 `Token` 粘贴到网页 **连通诊断 → 本机伴侣桥接** 即可。脚本仅监听 `127.0.0.1`，使用 `execFile`（无 shell）与 `timingSafeEqual` 校验 Token，并对目标域名/IP 做严格白名单正则校验。

## 一键部署（纯静态，零成本）

项目已在 `vite.config.ts` 配置 `base: './'` 与 Hash 路由，支持任意子路径直接托管：

- **GitHub Pages**：推送到仓库 `main` 分支后，在仓库 `Settings → Pages → Source` 选择 **GitHub Actions**，自带的 `.github/workflows/deploy.yml` 会自动测试、构建并部署。
- **Cloudflare Pages / Vercel**：导入仓库，构建命令填 `npm run build`，输出目录填 `dist`。
- **Nginx / 任意静态托管**：将 `dist/` 目录直接上传即可。

## 开源许可

本项目采用 [MIT License](LICENSE) 开源许可。
