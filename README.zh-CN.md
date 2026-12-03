# dsh-hjsj-mcp

[English](README.md) | 简体中文

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg?style=flat-square&logo=react)](https://react.dev/)
[![Cordis](https://img.shields.io/badge/Cordis-v4.0-7952b3.svg?style=flat-square)](https://cordis.moe/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**HCM（华建数智）定制版，fork 自 [dsh-mcp-apps](https://github.com/katticot/dsh-mcp-apps)。** 在 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) 网页聊天里把 [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview)（SEP-1865）渲染成沙箱 iframe，并内置 MCP Servers 管理界面、Elicitation、Tasks 与 OAuth。

相对上游，这个 fork 补了三处 HCM MCP 服务需要的能力：

- **`ui/open-link` 支持**：App 可以请求宿主在新标签页打开经校验的 `http(s)` 链接；宿主声明 `openLinks` 能力，URL 不合法或 `window.open` 失败时返回 `{ isError: true }`。
- **App CSP 允许回环 `http`/`ws`**：本地 Vite 开发服务器（`http://127.0.0.1:5173`）也能内嵌；明文源只对回环主机放行。
- **三语界面（English / 简体中文 / 繁體中文）**：跟随宿主语言设置，切换语言无需重载。
- **OAuth 请求带上自定义请求头**：需要静态头（租户 id、应用 id、网关 token）的服务器，在发现、DCR、授权、换 token 全流程都会带上该头；授权服务器跨源时可开 `oauth.forwardHeaders`。

![DSH 聊天里渲染的 MCP App](docs/screenshots/hero-mcp-app.png)
*示例 MCP App 内嵌在 DSH 聊天中（**Refresh** 按钮需要开启 `allowAppToolCalls`）。*

[快速开始](#快速开始) · [体验 Demo](#体验-demo-服务器) · [能力对比](#能力对比) · [配置与示例](docs/configuration.md) · [安全模型](docs/security.md) · [兼容性](docs/dsh-compatibility.md) · [故障排查](#故障排查)

---

## 功能

- **交互式 MCP Apps（`ui://`）**：把声明了 `_meta.ui.resourceUri` 的工具（[MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview)，SEP-1865）渲染为沙箱 iframe，自动生成 CSP、带 `Interactive App` 标记与防塌陷行为。明文 `http`/`ws` 源只对回环主机放行，本地开发服务器可以直接内嵌。
- **内置 MCP Servers 管理界面**：在 **插件 → MCP Servers** 里添加、探测、编辑、热重载、查看远端 MCP 服务器，无需重启 DSH。
- **App 动作（`tools/call` 与 `ui/message`）**：按服务器开关 `allowAppToolCalls`（默认 `'deny'`）与 `allowAppMessages`（默认 `'approve'`，带来源标记与频率限制）。
- **宿主链接跳转（`ui/open-link`）**：App 可请求宿主在新标签页打开经校验的 `http(s)` 链接；宿主声明 `openLinks`，URL 被拒或 `window.open` 失败时返回 `{ isError: true }`。
- **MCP 资源读取工具**：`list_mcp_resources({ server? })` 与 `read_mcp_resource({ server, uri })` 两个通用工具（与 Claude Code 的 `ListMcpResources`/`ReadMcpResource` 同形态）汇总所有已连接服务器的资源（例如 `hrms://…/query-rules`），让「先读 resources/read 再调用」的工具真正可用；`ui://` 的 App 文档不暴露。
- **MCP Elicitation（`form` + `url`）**：支持 [MCP Elicitation（`2025-11-25`）](https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation) 的表单/URL 提示（宿主级遮罩），并在 `-32042`（`UrlElicitationRequired`）时自动重试一次。
- **可选的 MCP Tasks**：支持 [MCP Tasks（`2025-11-25`）](https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks)（`enableTasks: true`），带实时状态与逐个任务的 **取消**。
- **原生 OAuth**：浏览器 PKCE + DCR（[MCP Authorization](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)）与机器对机器的 [OAuth Client Credentials](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials)（`io.modelcontextprotocol/oauth-client-credentials`、`client_secret_basic`）。配置的 `headers` 会带在同源 OAuth 请求上；授权服务器跨源时用 `oauth.forwardHeaders: true` 一并转发。
- **界面多语言（English、简体中文、繁體中文）**：所有文案走类型化字典，跟随宿主当前语言并在切换时即时重渲染；繁体中文会注册进宿主语言列表，可在「设置 → 通用 → 语言」中选择。
- **无头环境可用**：在 `tui`/`headless` profile 上也会注册宿主侧 MCP 工具（不硬依赖 `webServer`）。

## 能力对比

| 能力 | `dsh-hjsj-mcp`（本插件） | `@deepseek-ai/dsh-mcp-client` |
| :--- | :---: | :---: |
| 交互式 MCP Apps（`ui://` SEP-1865） | 有 | 无 |
| 宿主链接跳转（`ui/open-link`） | 有 | 无 |
| App CSP 允许回环开发服务器 | 有 | 无 |
| OAuth 请求携带自定义请求头 | 有 | 无 |
| 内置 MCP Servers 界面（热重载） | 有 | 无 |
| 原生 OAuth（PKCE + DCR + M2M） | 有 | 无 |
| MCP Elicitation（`form` + `url` + `-32042`） | 有 | 无 |
| MCP Tasks（`enableTasks` + 取消） | 有 | 无 |
| 按服务器控制 App 动作 | 有 | 不适用 |
| 无头 / `tui` profile 可用 | 有 | 有 |

## 环境要求

- Node.js `>= 22`、Cordis `>= 4.0.2`
- DSH **0.3.x**，且使用 `web` profile 才有 iframe UI 渲染。`peerDependencies` 仍声明上游的 `^0.2.1-rc.5` 区间；本 fork 的开发和验证环境是 DSH 0.3.x。详见 [docs/dsh-compatibility.md](docs/dsh-compatibility.md)。

---

## 快速开始

### 1. 安装插件

本 fork **没有发布到 npm 仓库**，直接从 GitHub 安装：

在 DSH 里打开 **插件 → + Add plugin**，输入 `github:cc4846/dsh-hjsj-mcp`，点 **Install**：

![插件入口](docs/screenshots/dsh-plugins-nav.png)

或用 DSH CLI：

```bash
dsh plugin --profile desktop add github:cc4846/dsh-hjsj-mcp
```

> 宿主在安装前会先检查 GitHub 连通性。网络到 GitHub 较慢（代理、TLS 后端、公司网关）时，把 profile 的 `cordis.patch.yml` 里 plugin-manager 的 `githubConnectionTimeoutMs`（默认 `5000`）调大；否则安装会停在 `step: 'check'`，profile 不会改动。

`dsh-hjsj-mcp` 是自激活的 DSH bundle（patch id 为 `mcp-apps`），不需要手写 `insert:`。

### 2. 添加 MCP 服务器

**通过 DSH 界面（远端服务器推荐）：**

1. 打开 **插件 → MCP Servers**。
2. 点 **Add server**，粘贴远端 MCP 端点 URL（`streamable-http` 或 `sse`）。
3. DSH 会自动探测传输方式与认证方式（`None`、`Header`、`OAuth`、`M2M`），保存到 `~/.dsh/mcp-apps/servers.json` 并立即连接，无需重启。

除 `None` 外的每种认证方式都保留请求头编辑器，所以「OAuth 保护 + 静态请求头（如 `X-MCP-APP-ID`）」可以在同一个弹窗里配完。授权服务器与 MCP 端点不同源时，勾选 *Send these headers to the authorization server too*（即 `oauth.forwardHeaders`）。

**通过 YAML（本地 `stdio` 服务器或需要高级策略时）：**

在 `~/.dsh/profiles/desktop/cordis.patch.yml` 里加一条针对 `id: mcp-apps` 的 patch（不要写 `insert:`）：

```yaml
- id: mcp-apps
  config:
    servers:
      my-server:
        transport: streamable-http
        url: 'https://your-mcp-server.example.com/mcp'
        headers:
          X-MCP-APP-ID: HRAI
        oauth: false
```

`stdio`、`${VAR}` 密钥（`allowedVars`）、OAuth PKCE / `client_credentials` / `forwardHeaders`、Elicitation、Tasks 以及完整配置参考见 [docs/configuration.md](docs/configuration.md)。

### 3. 运行验证

通过 YAML 添加的服务器需要重启 DSH。然后调用一个声明了 `_meta.ui.resourceUri`（`ui://...`）的工具——它会以内嵌卡片渲染，并带 **Interactive App** 标记。

| Elicitation 遮罩（`form` / `url`） | 服务器状态、任务与 OAuth |
| :---: | :---: |
| ![Elicitation 遮罩](docs/screenshots/elicitation-overlay.png) | ![服务器状态与任务](docs/screenshots/plugins-status-tasks.png) |

### 体验 Demo 服务器

托管 Demo 覆盖 OAuth `client_credentials`、表单/URL/带外（-32042）Elicitation，以及带实时状态与取消的任务调用。

1. **插件 → MCP Servers → Add server**，粘贴 `https://dsh-demo-all-in-one.keita-atticot.workers.dev/mcp`。
2. DSH 会探测为 **M2M**；填 client id `demo-client`、secret `demo-secret`。
3. 在对话里调用这些工具：

| 工具 | 演示内容 |
| --- | --- |
| `demo_form_elicit` | 表单遮罩：string、email、integer、boolean、`oneOf`、`anyOf`、date、date-time |
| `demo_url_elicit` | 带内 URL 遮罩；`/connect` 页面完成后关闭 |
| `demo_oob_auth` | 返回 `-32042`（需要 URL 授权），授权后重试 |
| `reset_oob_auth` | 让 `demo_oob_auth` 重新以 `-32042` 失败 |
| `demo_long_task` | 任务调用：实时 `statusMessage` 与可用的 **取消** |
| `demo_optional_task` | `taskSupport: optional` 路由：宿主增强调用时才走任务 |
| `expire_token` | 吊销 token；下次调用得到 `401` 并由 DSH 重新获取 |

这是**公开 Demo**：授权服务器是 mock（固定 client id/secret、300 秒 token、`/connect` 无鉴权），不要放任何私密数据。也可以本地跑：`node scripts/demo-all-in-one-server.mjs` 会在 `127.0.0.1:4321` 提供同一套服务。

---

## 工作原理

```mermaid
flowchart LR
  chat["DSH Web Chat<br/>(McpAppToolView)"] <-->|"postMessage<br/>AppBridge"| iframe["沙箱 iframe<br/>(ui:// MCP App)"]
  chat <-->|"RPC + 资源拉取<br/>(/api/mcp-apps/*)"| host["dsh-hjsj-mcp 宿主<br/>(ServerPool / Brokers)"]
  ui["Elicitation 遮罩<br/>与 MCP Servers 界面"] <-->|"RPC + 轮询"| host
  host <-->|"stdio / HTTP / OAuth<br/>Elicitation / Tasks"| mcp["MCP 服务器"]
```

CSP 合成、握手缓冲、工具指纹、防塌陷等内部细节见 [docs/how-it-works.md](docs/how-it-works.md)。

## 文档

- **[配置与示例](docs/configuration.md)** — 界面 vs YAML、`stdio`、OAuth PKCE 与 `client_credentials`、`forwardHeaders`、Elicitation、Tasks 及完整配置参考。
- **[安全模型](docs/security.md)** — 反向工具调用、`ui/message` 来源与边界、Elicitation 校验、MCP Tasks 限制、UI `servers.json` 边界。
- **[DSH 兼容性](docs/dsh-compatibility.md)** — peer 区间、宿主服务契约、slot 要求。
- **[工作原理](docs/how-it-works.md)** — 架构与运行时内部。

## 故障排查

- **工具出现两次**：不要把同一个 MCP 服务器同时注册到 `@deepseek-ai/dsh-mcp-client` 和 `dsh-hjsj-mcp`。
- **`${VAR}` 没展开**：`DSH_*`、密钥形状的名字（`KEY`/`PASSWORD`/`SECRET`/`TOKEN`）和 agent socket 默认被拦截，需要写在该服务器的 `allowedVars` 里（仅 YAML）。
- **App 按钮没反应**：`allowAppToolCalls` 默认 `'deny'`；改成 `'approve'`（需要正在进行的 agent 回合）或 `'allow'`（仅 YAML）。
- **App 请求打开链接但没打开**：宿主需要声明 `openLinks`（本 fork 已声明）；若标签页被拦，请允许 DSH 弹出窗口。
- **远端连接被拒**：明文 `http://` 只允许回环（`localhost`、`127.0.0.1`、`::1`），其它一律用 `https://`。
- **OAuth 登录在 `/register` 或 `.well-known` 上报 404**：插件会跟随服务器 `WWW-Authenticate: Bearer resource_metadata="…"` 的提示；若授权服务器挂在子路径（如 `/hrms` servlet context），把 `https://host/.well-known/*` 反向代理到 `https://host/hrms/.well-known/*`。
- **OAuth 弹窗失败**：默认回调监听在本机回环地址，只对 DSH 所在机器的浏览器可用；从别的设备访问时在 YAML 里设 `externalUrl` 并保证该浏览器可达。PKCE verifier 10 分钟后过期；回调地址变化时删掉 `~/.dsh/mcp-apps/oauth/<server>.json`。
- **插件页没有 MCP Servers 标签**：客户端 bundle 按包名加载，确认安装的是 `dsh-hjsj-mcp`，更新后重启 DSH。

## 开发与测试

```bash
npm install
npm run typecheck
npm run build
npm test
```

`npm run build`（tsdown）产出 `lib/`；`lib/client.js` 是 loader-only 浏览器 bundle。发布流程见 [CONTRIBUTING.md](CONTRIBUTING.md)。

发布到公司 Nexus：`bash scripts/publish.sh --registry <hosted-repo-url>`（见脚本 `-h`）。

## 许可

MIT © [katticot](https://github.com/katticot)，fork 维护于 [cc4846/dsh-hjsj-mcp](https://github.com/cc4846/dsh-hjsj-mcp)。
