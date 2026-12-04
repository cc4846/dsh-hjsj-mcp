# DSH MCP Apps 富视图插件（dsh-hjsj-mcp）

## 说明

本文说明 `dsh-hjsj-mcp` 插件的安装、HCM MCP 连接器配置、富视图（Interactive App）交互链路，以及版本递增与公司 Nexus 发布流程。插件把任意声明了 `_meta.ui.resourceUri` 的 MCP 工具结果渲染成卡片内嵌的交互式 App（Vue/HTML 页面），并允许该 App 通过宿主反向调用同一 MCP 服务器上的工具，例如列表翻页、按钮动作、表单提交。

| 字段 | 内容 |
| --- | --- |
| 适用工程 | dsh-hjsj-mcp（DSH 插件包，非 HCM 后端工程） |
| 适用版本线 | 0.3.21 及以后（富视图反向调用依赖 0.3.21 起的结果 `_meta` 透传） |
| 适用模块 | 插件宿主（DSH/DeepSeek Harness）+ MCP 连接器 + HCM MCP 服务端（`hcm-mcp`） |
| 入口定位 | 插件 bundle patch id `mcp-apps`；客户端插槽 `tool.call.toolview`；RPC 路由 `/api` → `mcp-apps/*` |
| 来源定位 | 源码 `src/`、`package.json`、`dsh/cordis.patch.yml`、`scripts/publish.sh`、`docs/configuration.md`、公司 Nexus 仓库元数据、实测运行结果 |

插件是**自激活**的 DSH bundle：安装即通过 `dsh/cordis.patch.yml` 插入一行 `id: mcp-apps`，无需手工 `insert:`。

## 适用场景

场景 | 是否适用 | 说明
--|--|--
远程 MCP 服务的富视图渲染 | 是 | 服务端工具在 `tools/list` 中声明 `_meta.ui.resourceUri` 即可内联渲染 App 卡片
App 通过宿主反向调用工具 | 是 | 由 `allowAppToolCalls` 策略控制，支持翻页、动作按钮、表单提交
HCM 人员/薪酬等只读查询的交互式展示 | 是 | 列表卡片 + 服务端远程分页（`mode: remote`）
本地 `stdio` MCP 服务 | 是 | 通过 YAML 配置 `transport: stdio`
把富视图渲染到非 DSH 宿主 | 否 | App 依赖 DSH 注入的 `AppBridge` 与 `/api` RPC，需由宿主侧实现等价桥接

## 不适用场景

- 仅需纯文本工具结果，不声明 `ui://` 资源的服务：装插件无收益。
- 期望 App 直接访问任意外网或被沙箱放行的跨域接口：iframe 按服务端 `_meta.ui.csp` 收窄 CSP，未声明的域一律拒绝。
- 期望 App 直接写库或绕过宿主审批：所有反向调用都经过宿主会话令牌校验与 `allowedReverseTools` 白名单。

## 使用方式

### 1. 安装

通过公司 Nexus（推荐，支持界面点选升级）：

```bash
# 组仓库 npm_public 聚合 npm_store(宿主) + npm_proxy(npmmirror)，是默认读取入口
dsh plugin --profile desktop add dsh-hjsj-mcp@0.3.21
```

通过 GitHub（无需发布，适合内网取不到 Nexus 的机器）：

```bash
dsh plugin --profile desktop add github:cc4846/dsh-hjsj-mcp
```

界面路径：**Plugins → + Add plugin**，输入包名或 `github:cc4846/dsh-hjsj-mcp` → Install。

注意事项：

1. Git 源不会在界面出现“可升级版本”列表，宿主只会把它标记为不可升级；需要跟随新版本时用 registry 源。
2. 已经用 Git 源装过的机器，锁文件里固定的是旧提交；`pnpm add <同一个 git 规格>` 是空操作，必须 `pnpm update dsh-hjsj-mcp` 或显式带上 `#<commit>`。
3. Git 源只换 SSH/HTTPS 形态，不解析新提交，因此不会自动取到最新 tag。

### 2. 配置 HCM MCP 连接器

推荐走界面：**Plugins → MCP Servers → Add server**，粘贴 MCP 端点 URL，宿主自动探测传输方式与鉴权模式（`None` / `Header` / `OAuth` / `M2M`），保存到 `~/.dsh/mcp-apps/servers.json` 并立即连接，无需重启。

HCM 服务端（`hcm-mcp`）在本机联调时的完整连接器配置示例：

```json
{
  "version": 1,
  "servers": {
    "hrms": {
      "transport": "streamable-http",
      "url": "http://127.0.0.1:8089/hrms/mcp",
      "headers": {
        "X-MCP-APP-ID": "HRAI"
      },
      "oauth": true,
      "allowAppToolCalls": "allow",
      "allowAppMessages": "allow",
      "elicitation": "form",
      "enableTasks": false
    }
  }
}
```

HCM 服务端的三个关键约束：

1. **必须带 `X-MCP-APP-ID: HRAI` 请求头**，否则服务端返回 `401 {"code":"UNAUTHORIZED","message":"Invalid MCP credentials"}`；该头在 OAuth 模式下同样要与 Bearer Token 一起发送。
2. 鉴权为 OAuth `authorization_code`（浏览器 PKCE），动态客户端注册；令牌落在 `~/.dsh/mcp-apps/oauth/<serverId>.json`，由宿主自动刷新。
3. 要让**富视图里的翻页/按钮**生效，`allowAppToolCalls` 必须为 `"allow"`（或 `"approve"` 逐次放行）。`"deny"`（默认值）会让 App 的反向调用直接被拒，表现为“分页可以点、但数据永远不动”。

等价 YAML 写法（本地 `stdio` 或需要提高策略时使用，profile 的 `cordis.patch.yml`，**不要**加 `insert:`）：

```yaml
- id: mcp-apps
  config:
    servers:
      hrms:
        transport: streamable-http
        url: 'http://127.0.0.1:8089/hrms/mcp'
        headers:
          X-MCP-APP-ID: HRAI
        oauth: true
        allowAppToolCalls: allow
```

### 3. 使用富视图

1. 让 Agent 调用一个声明了 `ui://` 资源的工具（HCM 侧 55 个模型可见工具均声明 `ui://hjsj/rich-view/app.html`）。
2. 结果以卡片渲染，标题栏显示原始工具名与 **Interactive App** 徽标，可折叠/展开。
3. 卡片内翻页、排序、动作按钮会触发 App → 宿主 → MCP 服务器的反向调用，宿主用新的工具结果只替换该视图。

排查“分页点不动”时的判定顺序：

1. 服务端结果是否带 `_meta["com.hjsj.hcm/mcp-apps"].viewBindings`（含 `resourceId`、`actionId`、`queryRef`）。缺了它 App 拿不到翻页凭据。
2. 宿主是否把 `_meta` 透传给了视图。0.3.21 之前宿主只转发 `content` 与 `structuredContent`，App 的 `pageBindings` 为空，点击会被静默忽略。
3. 连接器 `allowAppToolCalls` 是否为 `allow`/`approve`。
4. 会话令牌是否过期。宿主会话令牌只存在内存中且有效期 1 小时，重启宿主或从历史恢复的旧卡片会得到 `invalid or expired session token`，需要重新执行工具。

### 4. 版本递增与发布

前置：Node.js ≥ 22、仓库在 `main`、工作区干净、`~/.npmrc` 里已有可发布令牌（或传 `NPM_TOKEN`）。

```bash
# 1) 改代码并自测
pnpm test            # 或 npx vitest run
npx tsc --noEmit

# 2) 提交改动
git add -A && git commit -m "fix: ..."

# 3) 递增版本并发布到 npm_store（宿主仓库，组仓库只读）
bash scripts/publish.sh --bump --registry http://jn.hjsoft.com.cn:8081/repository/npm_store/

# 4) 提交版本号并打标签
git add package.json lib && git commit -m "chore: 0.3.22"
git tag -a v0.3.22 -m "v0.3.22"
git push origin main --follow-tags     # 或 git push origin main && git push origin v0.3.22
```

版本号规则：`--bump` 对 `X.Y.Z-hjsj.N` 递增 N，对正式版 `X.Y.Z` 递增 patch。脚本只改 `package.json` 版本，**不会**自动提交或打 tag。

发布到组仓库 `npm_public` 会失败（Nexus OSS 的组仓库只读），必须指向宿主仓库 `npm_store`；读取端仍用组仓库 `npm_public`。

历史标签现状：本地已有 `v0.2.0`–`v0.3.1` 共 10 个标签，但远端一个都没有推送过；需要补推时执行 `git push origin --tags`。

## 处理流程

```mermaid
flowchart TD
  A[Agent 调用 MCP 工具] --> B[宿主 pool.callTool]
  B --> C[MCP 服务器返回 content / structuredContent / _meta]
  C --> D[宿主登记 App 会话: sessionToken + allowedReverseTools]
  D --> E[透传 _meta 并按 ui.resourceUri 读取 HTML]
  E --> F[注入 CSP 与宿主样式, srcdoc 渲染 iframe]
  F --> G[AppBridge 完成 initialize, 收到工具输入与结果]
  G --> H[用户点击翻页或动作按钮]
  H --> I[postMessage JSON-RPC tools/call]
  I --> J[宿主 /api mcp-apps/tools/call 校验会话令牌与白名单]
  J --> K{allowAppToolCalls 策略}
  K -->|deny| L[返回 forbidden, 页面无变化]
  K -->|approve| M[弹出审批, 通过后继续]
  K -->|allow| N[pool.callTool 转调 hcm_rich_view_page]
  N --> O[返回新视图, 仅替换该 resourceId 的视图]
  M --> N
```

## 关键 API

名称 | 类型 | 说明 | 入参 | 返回/结果 | 来源
--|--|--|--|--|--
`mcp-apps/tools/call` | RPC（`/api`） | App 反向调用 MCP 工具的唯一入口 | `sessionToken`、`server`、`name`、`arguments` | `{ok:true, value:<CallToolResult>}` 或 `forbidden`/`unauthorized`/`unavailable` | `src/index.ts`（`case 'tools/call'`）
`mcp-apps/resources/list` | RPC（`/api`） | App 列资源 | `sessionToken`、服务器名 | 资源列表 | `src/index.ts`
`mcp-apps/resources/read` | RPC（`/api`） | App 读资源（含 `ui://` 页面） | `uri` | 资源内容与 `_meta` | `src/index.ts`
`mcp-apps/messages` | RPC（`/api`） | App 向对话发送消息 | `sessionToken`、消息体 | 投递结果（受 `allowAppMessages` 约束） | `src/index.ts`
`AppSessionStore` | 类 | 维护 App 会话令牌与反向调用白名单 | `ttlMs`、`maxSessions` | 会话对象；过期即失效 | `src/session-store.ts`
`query_employee_list` | MCP 工具 | 按条件查询员工列表，返回远程分页视图 | `conditions`、`page`、`pageSize` | 列表视图 + `pagination` | HCM MCP 服务端
`hcm_rich_view_page` | MCP 工具（仅 App 可见） | 富视图远程翻页 | `queryRef`、`resourceId`、`actionId`、`page`、`pageSize` | 新视图 + 刷新后的 `_meta` | HCM MCP 服务端
`hcm_rich_view_action` | MCP 工具（仅 App 可见） | 富视图动作按钮 | `queryRef`、`resourceId`、`actionId` | 动作结果视图 | HCM MCP 服务端
`publish.sh` | 脚本 | 预检 → 构建 → 测试 → 发布 → 校验 | `--registry`、`--tag`、`--bump`、`--skip-tests`、`--dry-run` | 发布结果与仓库校验 | `scripts/publish.sh`

## 配置项

配置项 | 说明 | 类型 | 默认值 | 影响范围 | 来源
--|--|--|--|--|--
`servers.<id>.transport` | 传输方式 | `stdio` &#124; `sse` &#124; `streamable-http` | 必填 | 连接建立方式 | `src/config.ts`
`servers.<id>.url` | MCP 端点地址（远程传输） | string | 必填 | 远程连接目标 | `src/config.ts`
`servers.<id>.headers` | 附加请求头（与 OAuth 可同时使用） | object | 无 | 如 HCM 的 `X-MCP-APP-ID` | `src/config.ts`
`servers.<id>.oauth` | 启用 OAuth；`true` 走动态客户端注册 | `true` &#124; object | 未启用 | 鉴权与令牌存储 | `src/config.ts`
`servers.<id>.allowAppToolCalls` | App 反向调用策略 | `deny` &#124; `approve` &#124; `allow`（布尔为兼容写法） | `deny` | 富视图翻页/按钮是否可用 | `src/config.ts`、`src/tool-manager.ts`
`servers.<id>.allowAppMessages` | App 向对话发消息策略 | `deny` &#124; `approve` &#124; `allow` | `approve` | App 能否回写消息 | `src/config.ts`
`servers.<id>.elicitation` | 允许的 `elicitation/create` 模式 | `deny` &#124; `form` &#124; `url` &#124; `all` | `form` | 表单/链接式追问 | `src/config.ts`
`servers.<id>.enableTasks` | 启用实验性 MCP Tasks | boolean | `false` | 任务型调用的状态与取消 | `src/config.ts`
`servers.<id>.maxMessageBytes` | 单条消息上限 | number | 16 MB | 大结果截断行为 | `src/config.ts`
`maxSessions` / `ttlMs` | App 会话容量与有效期 | number | 1000 / 3600000 ms | 旧卡片反向调用的可用性 | `src/session-store.ts`

## 示例

HCM 员工名册翻页（服务端返回的关键结构，节选）：

```json
{
  "_meta": {
    "com.hjsj.hcm/mcp-apps": {
      "viewBindings": [
        {
          "resourceId": "employee-list-table",
          "actionId": "employee-list-page",
          "queryRef": "<服务端下发的分页凭据>"
        }
      ]
    }
  },
  "structuredContent": {
    "views": [
      {
        "resourceId": "employee-list-table",
        "data": {
          "pagination": {
            "total": 121,
            "page": 1,
            "currentPage": 1,
            "pageSize": 5,
            "mode": "remote",
            "actionId": "employee-list-page"
          }
        }
      }
    ],
    "viewResourceIds": ["employee-list-table"]
  }
}
```

App 点击第 2 页时，宿主转发的等价调用：

```json
{
  "name": "hcm_rich_view_page",
  "arguments": {
    "queryRef": "<服务端下发的分页凭据>",
    "resourceId": "employee-list-table",
    "actionId": "employee-list-page",
    "page": 2,
    "pageSize": 5
  }
}
```

返回结果 `_meta` 会重新下发新的 `queryRef`，因此可以连续翻页；视图只替换 `employee-list-table`，不会重绘整张卡片。

## 待确认项

1. HCM MCP 服务端的 `queryRef` 有效期与失效后的降级行为：待确认（服务端未在本仓库，未取得该实现）。
2. 生产环境 HCM MCP 端点地址与网关鉴权方式：待确认（本文示例为本机联调地址）。
3. 历史标签 `v0.2.0`–`v0.3.1` 是否需要补推到远端：待确认（当前远端无任何标签）。

## 来源清单

- `package.json`（版本号、`dsh.bundle` 与 `dsh.client` 声明）
- `dsh/cordis.patch.yml`（bundle 自激活与按 id 打补丁的约定）
- `src/config.ts`（连接器配置项与默认值）
- `src/tool-manager.ts`（`allowedReverseTools` 生成、结果 `_meta` 透传与输出 schema）
- `src/session-store.ts`（App 会话令牌与有效期）
- `src/index.ts`（`mcp-apps/*` RPC 路由与 `tools/call` 校验）
- `src/client/McpAppToolView.tsx`（iframe 沙箱、AppBridge、尺寸与折叠）
- `scripts/publish.sh`（发布参数、认证与版本递增规则）
- `docs/configuration.md`（配置参考与 UI/YAML 能力对照）
- 公司 Nexus 仓库元数据（`npm_public` 组成员 `npm_store`、`npm_proxy`；`dsh-hjsj-mcp@0.3.21` 已发布）
- 实测运行结果（`hcm-mcp` 服务端 `tools/list`、`resources/read`、`query_employee_list`、`hcm_rich_view_page` 响应）
