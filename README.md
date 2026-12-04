# dsh-hjsj-mcp

English | [简体中文](README.zh-CN.md)

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61dafb.svg?style=flat-square&logo=react)](https://react.dev/)
[![Cordis](https://img.shields.io/badge/Cordis-v4.0-7952b3.svg?style=flat-square)](https://cordis.moe/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](https://opensource.org/licenses/MIT)

**HCM-tailored fork of [dsh-mcp-apps](https://github.com/katticot/dsh-mcp-apps).** It renders [MCP Apps](https://modelcontextprotocol.io/extensions/apps/overview) (SEP-1865) as sandboxed interactive iframes in [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) web chat, with a built-in MCP Servers UI, Elicitation, Tasks, and OAuth.

Compared with upstream, this fork adds three things the HCM (华建数智) MCP servers need:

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
- **Built-in MCP Servers UI**: Add, probe, edit, hot-reload, and inspect remote MCP servers directly from **Plugins → MCP Servers** without restarting DSH.
- **App actions (`tools/call` & `ui/message`)**: Gated per server via `allowAppToolCalls` (default `'deny'`) and `allowAppMessages` (default `'approve'`, with provenance stamping and rate limits).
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
- DSH **0.3.x** with a `web` profile for the iframe UI. `peerDependencies` still declare the upstream `^0.2.1-rc.5` range; DSH 0.3.x is what this fork is developed and tested against. See [docs/dsh-compatibility.md](docs/dsh-compatibility.md).

---

## Quickstart

### 1. Install the plugin

This fork publishes to the company Nexus (`npm_store`, readable through the `npm_public` group). Install it from there:

```bash
# npm_public is the group that aggregates npm_store (hosted) + npm_proxy (npmmirror)
dsh plugin --profile desktop add dsh-hjsj-mcp@0.3.21
```

In DSH, open **Plugins** → **+ Add plugin**, enter `dsh-hjsj-mcp@0.3.21`, and click **Install**:

![Plugins nav](docs/screenshots/dsh-plugins-nav.png)

A registry install is what makes the UI offer upgrades; a Git install shows as "not updatable".

Still supported, but it never shows an upgrade list and locks the resolved commit:

```bash
dsh plugin --profile desktop add github:cc4846/dsh-hjsj-mcp
```

> The host checks GitHub connectivity before installing. If your network reaches GitHub slowly (proxy, TLS backend, company gateway), raise the host plugin-manager's `githubConnectionTimeoutMs` (default `5000`) in the profile's `cordis.patch.yml`; otherwise the install stops at `step: 'check'` without touching the profile.

`dsh-hjsj-mcp` is a self-activating DSH bundle (patch id `mcp-apps`) — no manual `insert:` entry is needed.

### 2. Add an MCP server

**Via the DSH UI (recommended for remote servers):**

1. Open **Plugins → MCP Servers**.
2. Click **Add server** and paste your remote MCP endpoint URL (`streamable-http` or `sse`).
3. DSH auto-probes the transport and auth mode (`None`, `Header`, `OAuth`, or `M2M`), saves to `~/.dsh/mcp-apps/servers.json`, and connects immediately — no restart needed.

The header editor stays available for every auth mode except `None`, so an OAuth-protected gateway that also requires a static header (e.g. `X-MCP-APP-ID`) is configured in one dialog. When the authorization server runs on a different origin than the MCP endpoint, tick *Send these headers to the authorization server too* (`oauth.forwardHeaders`).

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

1. **Plugins → MCP Servers → Add server** and paste `https://dsh-demo-all-in-one.keita-atticot.workers.dev/mcp`.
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
- **App button does nothing**: `allowAppToolCalls` defaults to `'deny'`. Set `'approve'` (requires an active agent turn) or `'allow'` (YAML only).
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

Publishing to the company Nexus registry: `bash scripts/publish.sh --registry <hosted-repo-url>` (see the script's `-h`).

## License

MIT © [katticot](https://github.com/katticot) — fork maintained at [cc4846/dsh-hjsj-mcp](https://github.com/cc4846/dsh-hjsj-mcp).
