<p align="center">
  <img src="public/icon.png" width="72" height="72" alt="NetPulse Web" />
</p>

<h1 align="center">NetPulse Web (v3.4.0)</h1>

<p align="center">
  <strong>NetPulse v3 统一纯静态 Web 版在线发布站</strong> — 与 <a href="https://github.com/cnxin/netpulse/tree/v3"><code>cnxin/netpulse</code> (v3 分支)</a> 客户端完全同源构建，版本号与客户端保持 1:1 一致，并实时联动 GitHub Releases 展示最新客户端版本。<br />
  在线访问：<a href="https://cnxin.github.io/netpulse-web/">https://cnxin.github.io/netpulse-web/</a>
</p>

## 自动同步架构

- **同源构建**：本仓库的 GitHub Actions 工作流（[.github/workflows/deploy.yml](.github/workflows/deploy.yml)）直接拉取 [`cnxin/netpulse`](https://github.com/cnxin/netpulse) 的 `v3` 分支执行 `npm ci && npm test && npm run build`，并将生成的静态产物发布至 GitHub Pages（附带 [`version.json`](https://cnxin.github.io/netpulse-web/version.json)）。
- **版本完全同步**：Web 端版本号（`WEB_VERSION`）与客户端版本号（`CLIENT_VERSION`）均直接读取自 `cnxin/netpulse@v3` 的 `package.json`；同时 Web 页面会在浏览器端自动读取 `https://api.github.com/repos/cnxin/netpulse/releases/latest`（10 分钟缓存），随时在「设置与更新」、「客户端专属」与侧边栏展示最新已发布的客户端版本。
- **自动更新周期**：支持 `push`、每 6 小时定时同步（`schedule`）、以及手动一键触发（`workflow_dispatch`）。

> 完整源码、桌面/移动客户端（Windows / macOS / Linux / Android / iOS）、无头 CLI/TUI 与只读 MCP 服务请前往主仓库：[https://github.com/cnxin/netpulse](https://github.com/cnxin/netpulse)
