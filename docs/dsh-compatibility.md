# DSH compatibility baseline

## Candidate release

The compatibility candidate for this plugin is DSH `0.4.0-rc.1` with Cordis `4.3.0`, matching the peer contract of the `@deepseek-ai/dsh-*` service packages this plugin depends on (`dsh-agent`, `dsh-client-connection`, `dsh-client-ui-tool`, `dsh-llm`, `dsh-subprocess`, `dsh-user-approval`, and optional `dsh-client-ui-plugin-manager` all publish `0.4.0-rc.1`). This baseline was verified against the DSH `0.4.0-rc.1` runtime shipped inside the DeepSeek Harness desktop application bundle (Windows `resources/app.asar`, `dsh/` checkout; Node 24.22.3, pnpm 11.22.0). The previous `0.3.0-rc.1` baseline with Cordis `4.2.0` remains inside the peer range; `0.2.1-rc.5` and earlier are no longer accepted.

DSH's own compatibility check lives in `@deepseek-ai/dsh-app-boot`'s `evaluatePluginCompatibility` (`lib/index.js`, exported from the package root): it reads a plugin's `peerDependencies`, keeps only the keys named `@deepseek-ai/dsh` or prefixed `@deepseek-ai/dsh-`, and rejects a peer unless `semver.satisfies(runtimeVersion, requirement, { includePrerelease: true })`. `peerDependenciesMeta`'s `optional` flag is not consulted by this function, so optional peers are checked exactly like required ones. The `dsh` field in `package.json` (used elsewhere for client injection) plays no role in this check. `workspace:^`, `workspace:~`, and `workspace:*` are special-cased to mean "this exact runtime version"; anything else is an ordinary semver range evaluated with prereleases included. A plugin that declares its own `engines.dsh` is validated against that key alone and its `peerDependencies` are ignored — this plugin now declares `engines.dsh` as `>=0.3.0-rc.1 <1.0.0-0`, so that key alone governs the gate. The checker in `0.4.0-rc.1` (`dsh-app-boot/src/plugin-compatibility.ts`) returns "compatible" for this manifest on `0.3.0-rc.1`, `0.4.0-rc.1`, `0.4.0-rc.2`, `0.5.0-rc.1`, and `0.9.0`, and rejects `0.2.1-rc.5`, `0.2.1-rc.4`, `1.0.0-rc.1` and `1.0.0`.

Because of `includePrerelease: true`, `engines.dsh: >=0.3.0-rc.1 <1.0.0-0` accepts any 0.x version from `0.3.0-rc.1` up to (but not including) `1.0.0`, prereleases included. The `@deepseek-ai/dsh-*` peer ranges mirror that window for package managers and development checks; with `engines.dsh` present, DSH's gate uses only `engines.dsh`. The `-0` upper bound is what excludes `1.0.0-rc.1` while keeping every 0.x prerelease. An *exact* version string (no range operator, e.g. a bare `0.2.1-rc.5`) is instead treated by `semver.satisfies` as "equal to that version only," which is why the original baseline pinned to `0.1.5-rc.3` failed outright against `0.1.7-rc.2` — it wasn't a range at all.

Cordis is not part of this check (`@deepseek-ai/cordis` does not start with `@deepseek-ai/dsh-`), but the DSH `0.4.0-rc.1` runtime ships `@deepseek-ai/cordis@4.3.0`, so the development dependency is pinned to `4.3.0`, while the peer range (`^4.0.2`) stays permissive since it is not gated by the DSH checker.

The exact packed artifact is installed into a temporary DSH web profile and exercised with a local stdio MCP fixture in a headless browser by `scripts/smoke-dsh.mjs` (`pnpm test:smoke`). That smoke test passed against `0.4.0-rc.1` with the default `--policy=allow --messages-policy=approve` settings: plugin install, workspace seeding, tool advertisement after delayed server readiness, real iframe render of tool input/result, cross-server resource denial, `allow`-policy reverse tool call, app-message consent and form submission with visible provenance, and a clean profile restart all verified. It previously passed against `0.2.1-rc.5`.

## Host services and public types

These Cordis services are host-side dependencies declared by `src/index.ts`'s `inject`. Their names are service keys; they are not browser module-loader identifiers.

| Service key | Provider package | Public contract used by this plugin | Status |
| --- | --- | --- | --- |
| `tools` | DSH host tool registry | Host-provided service; this plugin uses the existing structural `ToolsService` contract in `src/tool-manager.ts` | Host service required |
| `connection` | `@deepseek-ai/dsh-client-connection` | `HostConnectionService` exposes `fetch.register` for the `/api/mcp-apps/<endpoint>` host routes; the browser uses `rpc.call('/api', 'mcp-apps/<endpoint>', payload)` | Required peer; provider package `0.4.0-rc.1` |
| `subprocess` | `@deepseek-ai/dsh-subprocess` | `SubprocessRuntime`, including `scrubbedParentEnv()` used by the stdio transport | Required peer; provider package `0.4.0-rc.1` |
| `agents` | `@deepseek-ai/dsh-agent` | `AgentRegistry`, `Agent`, and `ctx.agents.get(id)` | Optional peer; provider package `0.4.0-rc.1` |
| `approval` | `@deepseek-ai/dsh-user-approval` | `ApprovalService.request(req)` and `ApprovalOutcome` | Optional peer; provider package `0.4.0-rc.1` |

`agents` and `approval` are only needed for reverse tool calls configured with `allowAppToolCalls: approve`. If those services are unavailable, the request fails closed. Cordis itself is pinned in devDependencies to `4.3.0`, the exact version the DSH `0.4.0-rc.1` runtime ships, and depended on by `@deepseek-ai/dsh@0.4.0-rc.1` directly.

**`webServer` is deliberately not injected.** `src/index.ts` registers its host routes through `ctx.connection.fetch.register(route)` (`HostConnectionFetch`), which `@deepseek-ai/dsh-client-connection`'s `registerFetchRoute` stores in an in-memory route map with no reference to `ctx.webServer` — only the separate `ctx.connection.rpc.handle` path (`HostConnectionService#register`) touches `owner.webServer.register(...)`, and this plugin does not use `rpc.handle`. In Cordis 4.x every entry in a plugin's `inject` array is a hard requirement (there is no optional-vs-required split at that level), so listing `webServer` there would keep this plugin's fiber `PENDING` forever on a headless DSH host that never provides a web server — meaning none of its host-side MCP tools would register, even though nothing here needs a browser. `tests/dsh-host-contract.spec.ts`'s "registers tools on a headless host that never provides webServer" test is a regression guard for this.

**`@deepseek-ai/dsh-client-ui-slots` is still not a peer.** The package was absent from the `0.2.1-rc.5` runtime and returns in `0.3.0-rc.1` as a dynamic client plugin package; the live `slots` client service remains provided by `@deepseek-ai/dsh-client-ui-renderer` (`super(ctx, "slots")` in its client registry). This plugin injects the `slots` *service* by name only and never imports the package, so no peer was added. The slot names this plugin registers against — `tool.call.toolview` (from `dsh-client-ui-tool`), `plugins.bundle.config` (from `dsh-client-ui-plugin-manager`), and `shell.overlay` — are still registered in the `0.4.0-rc.1` runtime.

**`~/.dsh/mcp-apps/oauth/` is a plugin-owned filesystem contract, not a host-provided storage service.** DSH has no `inject`-able key-value or secret store for a plugin to persist OAuth tokens/client registrations against; there simply isn't one in the host services table above. This plugin's `OAuthTokenStore` (`src/transports/oauth-token-store.ts`) instead reads/writes one JSON file per oauth-enabled server directly under the invoking user's home directory, with directory/file permissions (`0700`/`0600`) as the only access control — the same plaintext-plus-permissions trust model already applied to `headers`/`env` secrets elsewhere in this plugin. If a future DSH release adds a real host-provided secret store service, this is the piece that would move onto it.

## Browser module-loader identifiers

`package.json#dsh.client.inject` contains package module identifiers loaded into the browser's `window.__ModuleLoader__`; these are distinct from Cordis service keys above. `src/client/index.tsx` receives the `connection`, `slots`, and `locale` context services from DSH's client plugin composition.

| Module-loader identifier | Published package / entry | Role |
| --- | --- | --- |
| `@deepseek-ai/dsh-client-connection` | `@deepseek-ai/dsh-client-connection` client entry, `0.4.0-rc.1` | Provides browser connection RPC used by the client plugin |
| `@deepseek-ai/dsh-client-ui-tool` | `@deepseek-ai/dsh-client-ui-tool` client entry, `0.4.0-rc.1` | Provides tool-call UI and the `slots` context used to register `tool.call.toolview` |

In `0.4.0-rc.1` the connection package's `./client` export still resolves to split `client.browser.js` / `client.node.js` entries behind the same subpath, so `import ... from '@deepseek-ai/dsh-client-connection/client'` keeps working unchanged. The UI tool package's published client entry injects its own connection, locale, conversation, and workspace-controller dependencies. React is supplied by the host's module loader and is React 19.3; the plugin's `react`/`react-dom` devDependencies are `^19.3.1` and its `@types/react`/`@types/react-dom` devDependencies are `~19.3`, so it compiles against the runtime it actually renders on. The plugin still ships no React copy, and `test:artifact` verifies that its browser bundle requests `react` and `react/jsx-runtime` through the loader-provided `require`, executes with `window.process` access rejected, and renders its registered view through the host React runtime.

## Version constraints

The compatibility window is declared in `engines.dsh` as `>=0.3.0-rc.1 <1.0.0-0` (0.3.x through 0.9.x, including prereleases) and mirrored in the seven `@deepseek-ai/dsh-*` peer ranges; DSH's own `evaluatePluginCompatibility` checker uses `engines.dsh` alone (see above), while the peer ranges keep package managers and development checks aligned with the same window. `0.2.x` is intentionally excluded. The corresponding devDependencies are exact-pinned to `0.4.0-rc.1` so CI builds and tests against the current tested runtime. `@deepseek-ai/cordis` is pinned in devDependencies to the exact `4.3.0` the DSH `0.4.0-rc.1` runtime ships, with a permissive `^4.0.2` peer range (cordis is not covered by the DSH compatibility checker). The MCP SDK, ext-apps, schemastery, and zod are ordinary runtime dependencies because the host bundle imports them directly. `@deepseek-ai/dsh-subprocess` is a required peer because the host uses its runtime helper; the service provider remains host-owned.

## Host contract changes carried by `0.4.0-rc.1`

Verified against the `0.4.0-rc.1` runtime extracted from the DeepSeek Harness desktop bundle:

- `HostConnectionService`'s constructor still takes `(ctx, trustedHosts)`; authentication is the associated `connection:authentication` Cordis service (the upgrade guide `v0.4.0-alpha.1/cordis-associate-colon` renamed the service key from `connection.authentication`). `createSharedFetchHandler(channel)` and its `fetch(request, peer)` dispatch are unchanged, and exact routes still answer `403` for a non-owner peer. `tests/dsh-host-contract.spec.ts` provides `connection:authentication` and declares it in the provider's `inject`; the plugin's own production code never reads that sub-service.
- Client plugins run on React 19.3 and compile against `@types/react` 19.3 (upgrade guide `v0.2.3-alpha.2/react-19-client-runtime`); the plugin uses none of the removed React 18 APIs, so only the devDependencies changed.
- Upgrade guide `v0.4.0-alpha.3/llm-type-map-declarations` moves LLM map declarations to `@deepseek-ai/dsh-llm/types`; the `mcp-apps` `MessageSourceMap` entry in `src/app-message.ts` now augments that module (type-only change; message contents and runtime exports are unchanged).
- The other `v0.4.0-*` guide items were checked against the plugin's imports, `inject` list, patch, and client slots and do not apply: the plugin does not create agents through `ctx.agentLoop`, inject `timer`, mount `client-commands` or `input-trigger`, add Conversation scroll marks or `conversation.chat.node` views, call `session/search` or the Forge services, implement `JobRegistry`, or store `workspace`/`schedule` domains. It never reads the removed transcript width CSS variables.
- The `tool.call.toolview`, `plugins.bundle.config`, and `shell.overlay` slot contracts, the `tools`/`connection` host services, `dsh.bundle.patch`, and `dsh.client.inject` with `platform: web` are unchanged in `0.4.0-rc.1`.

## DSH compatibility patrol

[`.github/workflows/dsh-compat.yml`](../.github/workflows/dsh-compat.yml) runs weekly (Monday 02:00 UTC / 10:00 Asia/Shanghai) and on manual `workflow_dispatch` (optional exact `@deepseek-ai/dsh` version; otherwise it resolves the `latest` and `next` dist-tags and de-duplicates them). For each target version it:

1. Installs the repository dependencies, then sets every `@deepseek-ai/dsh-*` devDependency to the target version and aligns `@deepseek-ai/cordis` with the target DSH package's Cordis dependency range. These changes stay in the CI workspace and are not committed.
2. Runs `pnpm typecheck`, `pnpm test`, and `pnpm test:artifact`.
3. Packs the plugin and runs the packaged smoke test for `allow`, `deny`, and `approve` reverse-tool policies with `DSH_SMOKE_VERSION` set to the target version.
4. On failure, opens or updates a GitHub issue titled `DSH compatibility patrol failed: <version>` with a link to the run.

Scheduled workflows run from the default branch, so the patrol becomes active once this workflow is merged to `main`. A passed patrol shows the code still works against that DSH version; because `engines.dsh` deliberately accepts the whole 0.x line, a failed patrol is the signal to apply the relevant DSH upgrade guide and ship a plugin fix rather than relying on the manifest gate to block installation. `scripts/smoke-dsh.mjs` uses `DSH_SMOKE_VERSION` when set and otherwise targets `0.4.0-rc.1`.
