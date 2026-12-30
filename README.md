# dsh-hjsj-mcp

English | [简体中文](README.zh-CN.md)

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg?style=flat-square&logo=react)](https://react.dev/)
[![Cordis](https://img.shields.io/badge/Cordis-v4.0-7952b3.svg?style=flat-square)](https://cordis.moe/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**HCM-tailored fork of [dsh-mcp-apps](https://github.com/katticot/dsh-mcp-apps).** It renders [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview) (SEP-1865) as sandboxed interactive iframes in [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) web chat, with a built-in MCP Servers UI, Elicitation, Tasks, and OAuth.

Compared with upstream, this fork adds three things the 宏景HCM MCP servers need:

- **`ui/open-link` support**: apps may ask the host to open a validated `http(s)` link in a new tab; the host advertises `openLinks` and answers `{ isError: true }` when the URL is rejected or `window.open` fails.
- **Loopback `http`/`ws` in app CSP**: a local Vite dev server (`http://127.0.0.1:5173`) can be embedded; plaintext origins are allowed only on loopback hosts.
- **Three-language UI (English / 简体中文 / 繁體中文)**: follows the host language setting and updates without a reload.
- **Request headers on OAuth requests**: a server that requires a static header (tenant id, app id, gateway token) now keeps that header through discovery, DCR, authorize and token exchange — optionally forwarded to a cross-origin authorization server via `oauth.forwardHeaders`.

![Rendered MCP App in DSH web chat](docs/screenshots/hero-mcp-app.png)
*Fixture MCP App rendered inline in DSH chat (**Refresh** requires `allowAppToolCalls` enabled).*

[Quickstart](#quickstart) · [Try Demo](#try-the-demo-server) · [Comparison](#comparison) · [Configuration & Recipes](docs/configuration.md) · [Security Model](docs/security.md) · [Compatibility](docs/dsh-compatibility.md) · [Troubleshooting](#troubleshooting)

---

## Features

- **Interactive MCP Apps (`ui://`)**: Renders tools declaring `_meta.ui.resourceUri` ([MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview), SEP-1865) as sandboxed iframes with auto-generated CSP, `Interactive App` badge, and anti-collapse behavior. Plain `http`/`ws` origins are accepted only on loopback hosts, so a local dev server can be embedded.
- **Built-in MCP Servers UI**: Import remote MCP servers from `mcp.json` by drag-and-drop, edit, hot-reload, and inspect them directly from **Plugins → dsh-hjsj-mcp → Settings** without restarting DSH.
- **App actions (`tools/call` & `ui/message`)**: Gated per server via `allowAppToolCalls` (default `'deny'`; `mcp.json` import defaults to `'allow'`) and `allowAppMessages` (default `'approve'`, with provenance stamping and rate limits).
- **Host link opening (`ui/open-link`)**: apps can ask the host to open a validated `http(s)` link in a new tab; the host advertises `openLinks` and answers `{ isError: true }` when the URL is rejected or `window.open` fails.
- **MCP resources as tools**: `list_mcp_resources({ server? })` and `read_mcp_resource({ server, uri })` expose resources published by any connected server (for example `hrms://…/query-rules`), the same generic shape Claude Code uses, so tools whose instructions say "read resources/read first" work; `ui://` app documents are not exposed.
- **MCP Elicitation (`form` + `url`)**: Supports [MCP Elicitation (`2025-11-25`)](https://modelcontextprotocol.io/specification/2025-11-25/client/elicitation) prompts in a host-wide overlay (`shell.overlay`) plus automatic single retry on `-32042` (`UrlElicitationRequired`).
- **Opt-in MCP Tasks**: Supports [MCP Tasks (`2025-11-25`)](https://modelcontextprotocol.io/specification/2025-11-25/basic/utilities/tasks) (`enableTasks: true`) with live status and a per-task **Cancel** action.
- **Native OAuth**: Browser PKCE + DCR ([MCP Authorization](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization)) and machine-to-machine [OAuth Client Credentials](https://modelcontextprotocol.io/extensions/auth/oauth-client-credentials) (`io.modelcontextprotocol/oauth-client-credentials`, `client_secret_basic`). Configured `headers` are sent on OAuth requests to the server's own origin; set `oauth.forwardHeaders: true` to also send them to a cross-origin authorization server.
- **Localized UI (English, 简体中文, 繁體中文)**: all bundle copy goes through a typed dictionary; the UI follows the host's active language and re-renders on change. Traditional Chinese is registered with the host language list, so it can be picked in Settings → General → Language.
- **Headless-safe**: Registers host-side MCP tools on `tui`/`headless` profiles too (no hard `webServer` requirement).

## Comparison

| Capability | `dsh-hjsj-mcp` (this plugin) | `@deepseek-ai/dsh-mcp-client` |
| :--- | :---: | :---: |
| Interactive MCP Apps (`ui://` SEP-1865) | Yes | No |
| Host link opening (`ui/open-link`) | Yes | No |
| Loopback dev server in app CSP | Yes | No |
| Custom headers on OAuth requests | Yes | No |
| Built-in MCP Servers UI (hot-reload) | Yes | No |
| Native OAuth (PKCE + DCR + M2M) | Yes | No |
| MCP Elicitation (`form` + `url` + `-32042`) | Yes | No |
| MCP Tasks (`enableTasks` + cancel) | Yes | No |
| Per-server app action gating | Yes | N/A |
| Headless / `tui` profile safe | Yes | Yes |

## Requirements

- Node.js `>= 22` and Cordis `>= 4.0.2`
- DSH `>= 0.3.0-rc.1 < 1.0.0-0` (including `0.x` prereleases) with a `web` profile for the iframe UI. This window is declared in `engines.dsh` (and mirrored in the `@deepseek-ai/dsh-*` peers); DSH `0.4.0-rc.1` is the tested baseline, and a scheduled CI patrol checks new DSH releases. See [docs/dsh-compatibility.md](docs/dsh-compatibility.md).

---

## Quickstart

### 1. Install the plugin

Copy the URL of `dsh-hjsj-mcp-X.Y.Z.tgz` from the **Assets** section of a [GitHub Release](https://github.com/cc4846/dsh-hjsj-mcp/releases). Use the `.tgz` asset, not GitHub's source archive.

In DSH, open **Plugins** → **+ Add plugin**, paste the asset URL, and click **Install**:

![Plugins nav](docs/screenshots/dsh-plugins-nav.png)

Or use the DSH CLI (replace `X.Y.Z` with a published version):

```bash
dsh plugin --profile desktop add https://github.com/cc4846/dsh-hjsj-mcp/releases/download/vX.Y.Z/dsh-hjsj-mcp-X.Y.Z.tgz
```

`dsh-hjsj-mcp` is a self-activating DSH bundle (patch id `mcp-apps`) — no manual `insert:` entry is needed.

### 2. Add an MCP server

**Via the DSH UI (recommended for remote servers):**

1. Prepare an `mcp.json` in the common `{ "mcpServers": { "<id>": { ... } } }` format. The outer key is the stable internal server ID (ASCII letters, digits, `-` or `_`; no `__` and no trailing `_`); an optional inner `name` is shown as the Chinese display name. `type: "streamableHttp"` / `"sse"`, `timeout`, `headers`, `oauth` and the optional plugin policies are mapped automatically; see [Configuration](docs/configuration.md#importing-mcpjson-from-the-mcp-servers-page).
2. Open **Plugins → dsh-hjsj-mcp → Settings**.
3. Drag `mcp.json` onto the page, or click **Import JSON** and choose the file. New names are created and an existing UI-managed name is updated in place; imported servers are saved to `~/.dsh/mcp-apps/servers.json` and connect immediately — no restart needed. Unspecified `allowAppToolCalls` defaults to `'allow'` and can be turned off under **Edit → Advanced**; enable `oauth` explicitly when needed.

To change an existing server (including headers, OAuth and advanced policies), open its row menu and choose **Edit**.

**Via YAML (for local `stdio` servers or elevated policies):**

Add a bare patch targeting `id: mcp-apps` in `~/.dsh/profiles/desktop/cordis.patch.yml` (no `insert:`):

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

See [docs/configuration.md](docs/configuration.md) for `stdio`, `${VAR}` secrets (`allowedVars`), OAuth PKCE / `client_credentials` / `forwardHeaders`, Elicitation, Tasks, and the full Configuration Reference.

### 3. Run & verify

If you added servers via YAML, restart DSH. Then call a tool whose definition declares `_meta.ui.resourceUri` (`ui://...`) — it renders inline with an **Interactive App** badge.

| Elicitation overlay (`form` / `url`) | Server status, tasks & OAuth |
| :---: | :---: |
| ![Elicitation overlay](docs/screenshots/elicitation-overlay.png) | ![Server status and active task](docs/screenshots/plugins-status-tasks.png) |

### Try the demo server

A hosted demo exercises OAuth `client_credentials`, form + URL + out-of-band (-32042) elicitation, and task-augmented calls with live status and cancellation.

1. Open **Plugins → dsh-hjsj-mcp → Settings** and, via **Import JSON**, add a server for `https://dsh-demo-all-in-one.keita-atticot.workers.dev/mcp`.
2. DSH probes it as **M2M**; enter client id `demo-client` and secret `demo-secret`.
3. Call these tools from the agent:

| Tool | What it demonstrates |
| --- | --- |
| `demo_form_elicit` | Form overlay with string, email, integer, boolean, `oneOf`, `anyOf`, date and date-time fields |
| `demo_url_elicit` | In-band URL overlay; the served `/connect` page closes it |
| `demo_oob_auth` | Server responds `-32042` (URL elicitation required); authorize, then retry |
| `reset_oob_auth` | Makes `demo_oob_auth` fail with `-32042` again |
| `demo_long_task` | Task-augmented call with live `statusMessage` and a working **Cancel** |
| `demo_optional_task` | `taskSupport: optional` routing — a task when the host augments the call |
| `expire_token` | Revokes the token; the next call gets `401` and DSH re-fetches one |

It is a **public demo**: the authorization server is a mock (fixed client id/secret, 300 s tokens, unauthenticated `/connect`), so do not put anything private behind it. Run your own instead: `node scripts/demo-all-in-one-server.mjs` serves the same server on `127.0.0.1:4321`.

---

## How it works

```mermaid
flowchart LR
  chat["DSH Web Chat<br/>(McpAppToolView)"] <-->|"postMessage<br/>AppBridge"| iframe["Sandboxed iframe<br/>(ui:// MCP App)"]
  chat <-->|"RPC + resource fetch<br/>(/api/mcp-apps/*)"| host["dsh-hjsj-mcp Host<br/>(ServerPool / Brokers)"]
  ui["Elicitation Overlay<br/>& MCP Servers UI"] <-->|"RPC + poll"| host
  host <-->|"stdio / HTTP / OAuth<br/>Elicitation / Tasks"| mcp["MCP Servers"]
```

For full internals (CSP synthesis, handshake buffering, tool fingerprinting, anti-collapse), see [docs/how-it-works.md](docs/how-it-works.md).

## Documentation

- **[Configuration & How-To Recipes](docs/configuration.md)** — UI vs YAML comparison, `stdio`, OAuth PKCE & `client_credentials`, `forwardHeaders`, Elicitation, Tasks, full Configuration Reference.
- **[Security Model](docs/security.md)** — Reverse tool calls, `ui/message` provenance & bounds, Elicitation validation, MCP Tasks limits, and UI `servers.json` boundaries.
- **[DSH Compatibility](docs/dsh-compatibility.md)** — Peer ranges, host service contracts, and slot requirements.
- **[How It Works](docs/how-it-works.md)** — Architecture and runtime internals.

## Troubleshooting

- **Tools show up twice**: Do not register the same MCP server in both `@deepseek-ai/dsh-mcp-client` and `dsh-hjsj-mcp`.
- **`${VAR}` isn't expanding**: `DSH_*`, secret-shaped names (`KEY`/`PASSWORD`/`SECRET`/`TOKEN`), and agent sockets are blocked unless listed in that server's `allowedVars` (YAML only).
- **App button does nothing**: `allowAppToolCalls` defaults to `'deny'` for manual/YAML configs and `'allow'` for `mcp.json` imports. Set `'approve'` (requires an active agent turn) or `'allow'` in **Edit → Advanced → App tool calls**.
- **App asks for a link and nothing opens**: the host must advertise `openLinks`, which this fork does; if the tab is blocked, allow pop-ups for DSH.
- **Remote connection rejected**: Plain `http://` is loopback-only (`localhost`, `127.0.0.1`, `::1`); use `https://` elsewhere.
- **OAuth sign-in 404s on `/register` or `.well-known`**: the plugin follows the server's `WWW-Authenticate: Bearer resource_metadata="…"` hint; if the authorization server lives under a sub-path (e.g. a `/hrms` servlet context), reverse-proxy `https://host/.well-known/*` to `https://host/hrms/.well-known/*`.
- **OAuth popup fails**: sign-in completes against a loopback listener on this machine by default, so it only works from a browser on the DSH host; set `externalUrl` in YAML when using DSH from another device, and keep it reachable by that browser. PKCE verifiers expire after 10 minutes. Clear `~/.dsh/mcp-apps/oauth/<server>.json` if the callback address changed.
- **Plugin tab missing / "MCP Servers" not shown**: the client bundle is loaded by package name; make sure the installed version matches the repo (`dsh-hjsj-mcp`), and restart DSH after updating.

## Development & Testing

```bash
npm install
npm run typecheck
npm run build
npm test
```

`npm run build` (tsdown) emits `lib/`; `lib/client.js` is the loader-only browser bundle. See [CONTRIBUTING.md](CONTRIBUTING.md) for the release process.

## License

MIT © [katticot](https://github.com/katticot) — fork maintained at [cc4846/dsh-hjsj-mcp](https://github.com/cc4846/dsh-hjsj-mcp).
