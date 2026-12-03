# Lanhai UGC Platform · 澜海跨境视频营销平台

> A full-stack UGC video marketing platform for cross-border e-commerce — vanilla JS storefront, Express REST API, SQLite persistence, creator onboarding, order flow and an operations console.

面向跨境电商卖家的海外种草视频平台。前台展示达人/案例、接收创作者入驻与客户询单；后台完成达人、案例、客户、订单、评价与站点配置的全流程管理。

![Node.js](https://img.shields.io/badge/Node.js-Express_4-339933?logo=nodedotjs)
![SQLite](https://img.shields.io/badge/SQLite-WAL-003b57?logo=sqlite)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-ES2020-f7df1e?logo=javascript)

---

## Highlights · 项目亮点

- **零构建前端**：原生 HTML/CSS/JS，首屏无框架体积，适合低配服务器与快速上线。
- **REST + SQLite**：Express 提供 30+ 接口，`better-sqlite3` + WAL 模式，单机部署无需额外数据库。
- **双端管理**：C 端展示（达人墙 / 案例墙 / 客户评价 / 入驻表单）+ B 端控制台（7 个管理模块）。
- **文件上传链路**：Multer 落盘 + 图片/视频预览；检测到 `ffmpeg-static` 时自动执行 `+faststart`，让 MP4 边下边播。
- **数据兜底**：前端 `DB` 层支持 API 模式与 localStorage 回退，后端未启动也能演示。
- **一键部署脚本**：`deploy.ps1` 打包（排除 `node_modules`）→ pscp 上传 → 远程解压 → 重启服务 → HTTP 健康检查。

## Tech Stack · 技术栈

| Layer | Choice |
| --- | --- |
| Frontend | HTML5, CSS3, Vanilla JavaScript (ES6) |
| Backend | Node.js, Express 4, Multer, CORS |
| Database | SQLite (`better-sqlite3`, WAL mode) |
| Media | `ffmpeg-static` for MP4 faststart |
| Ops | PowerShell deploy script (pscp/plink), systemd |

## Architecture · 架构

```mermaid
flowchart TB
    subgraph Client
      Site[index.html<br/>达人 / 案例 / 入驻]
      Admin[admin.html<br/>运营控制台]
    end
    Site -->|fetch /api/*| API[Express app.js]
    Admin -->|fetch /api/*| API
    API --> DB[(SQLite<br/>data/lanhai.db)]
    API --> FS[(uploads/<br/>image · video)]
    API --> FF[ffmpeg-static<br/>+faststart]
```

## Features · 功能模块

| Module | Description |
| --- | --- |
| 达人库 | 创作者列表、国家/类型/角色筛选、定价、作品视频、入驻审核状态 |
| 案例墙 | 按类型展示成片案例，支持图片与视频封面 |
| 客户评价 | 轮播展示真实反馈，后台增删 |
| 客户询单 | 留资表单入库，后台跟进状态（潜在/洽谈/成交） |
| 订单管理 | 下单数量、金额、状态与备注 |
| 站点设置 | 站点名称、Slogan、Hero 文案、统计数字 |
| 访客统计 | 记录 PV/UV、来源与时间，用于看板 |
| 文件上传 | 统一上传接口 + 自动转存 + 视频 faststart |

## Quick Start · 本地运行

```bash
cd server
npm install
cp .env.example .env     # 填写管理员密码等
npm start                # http://localhost:3000
```

前端为纯静态文件，由 Express 直接托管；开发时也可用任意静态服务器打开根目录 `index.html`（API 模式需同时启动 `server/app.js`）。

```text
GET  /api/creators          GET  /api/cases
POST /api/creators          POST /api/cases
GET  /api/customers         GET  /api/orders
POST /api/orders            GET  /api/feedbacks
GET  /api/settings          PUT  /api/settings
GET  /api/stats             POST /api/upload
```

## Project Structure · 目录结构

```text
index.html            # 前台单页
admin.html            # 运营后台
css/style.css         # 前台样式
css/admin.css         # 后台样式
js/main.js            # 前台交互
js/admin.js           # 后台逻辑
js/data.js            # 数据层（API / localStorage 双模式）
images/               # 静态素材
server/
  app.js              # Express 路由与上传
  db.js               # SQLite 初始化（WAL）
  init-db.js          # 初始化脚本
  init.sql            # MySQL 版建表参考
  .env.example
deploy.ps1            # 一键部署
```

## License

Private project. Code shared for portfolio review only.
