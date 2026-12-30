import Schema from "@deepseek-ai/schemastery";
import "@modelcontextprotocol/sdk/types.js";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { Context } from "@deepseek-ai/cordis";

//#region src/config.d.ts
interface ReconnectOptions {
  maxRetries?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffFactor?: number;
}
type AppToolCallsSetting = 'deny' | 'approve' | 'allow';
type AppMessagesSetting = 'deny' | 'approve' | 'allow';
/**
 * Which MCP elicitation modes this server may ask the human for. `form`
 * renders schema-driven fields inside the host, `url` asks the human to
 * open a server-chosen link, `all` allows both, `deny` allows neither.
 */
type ElicitationSetting = 'deny' | 'form' | 'url' | 'all';
interface StdioServerConfig {
  transport: 'stdio';
  /** Optional human-readable name shown in the UI; the map key remains the stable server ID. */
  displayName?: string;
  command: string;
  args?: string[];
  env?: Record<string, string>;
  cwd?: string;
  toolCallTimeoutMs?: number;
  reconnectOptions?: ReconnectOptions;
  allowAppToolCalls?: AppToolCallsSetting | boolean;
  allowAppMessages?: AppMessagesSetting | boolean;
  /** Which `elicitation/create` modes this server may use. Default `form`. */
  elicitation?: ElicitationSetting;
  /** Opt in to the experimental MCP Tasks extension: task-augmented tool calls are executed through `client.experimental.tasks.callToolStream` and tracked for status/cancel. Default `false`. */
  enableTasks?: boolean;
  allowedPermissions?: string[];
  /** Names normally blocked from `${VAR}` expansion (DSH_*, secret-shaped, agent sockets) that this server may read. */
  allowedVars?: string[];
  /** Maximum size in bytes of a single incoming stdio message (bytes buffered since the last newline). Default 16MB. */
  maxMessageBytes?: number;
}
interface OAuthOptions {
  clientId?: string;
  clientSecret?: string;
  scopes?: string[];
  /** `authorization_code` (default; browser sign-in) or `client_credentials` (machine-to-machine, no browser). */
  grantType?: OAuthGrantType;
  /**
   * Send this server's configured `headers` on OAuth requests aimed at a
   * different origin (the authorization server). Requests to the MCP
   * endpoint's own origin always carry them; headers are treated as secrets,
   * so sending them to another host is opt-in. Default `false`.
   */
  forwardHeaders?: boolean;
}
/** OAuth grants this plugin supports for a remote server. */
type OAuthGrantType = 'authorization_code' | 'client_credentials';
interface RemoteServerConfig {
  transport: 'sse' | 'streamable-http';
  /** Optional human-readable name shown in the UI; the map key remains the stable server ID. */
  displayName?: string;
  url: string;
  headers?: Record<string, string>;
  toolCallTimeoutMs?: number;
  reconnectOptions?: ReconnectOptions;
  allowAppToolCalls?: AppToolCallsSetting | boolean;
  allowAppMessages?: AppMessagesSetting | boolean;
  /** Which `elicitation/create` modes this server may use. Default `form`. */
  elicitation?: ElicitationSetting;
  /** Opt in to the experimental MCP Tasks extension: task-augmented tool calls are executed through `client.experimental.tasks.callToolStream` and tracked for status/cancel. Default `false`. */
  enableTasks?: boolean;
  allowedPermissions?: string[];
  /** Names normally blocked from `${VAR}` expansion (DSH_*, secret-shaped, agent sockets) that this server may read. */
  allowedVars?: string[];
  /** Maximum size in bytes of a single incoming message (an SSE event or a streamable-http response body). Default 16MB. */
  maxMessageBytes?: number;
  /** Enables OAuth for this remote server. `true` uses dynamic client registration; an object statically configures a client. Remote-transport only — `stdio` servers use the `mcp-remote` workaround instead. */
  oauth?: true | OAuthOptions;
  /** Origin of this config entry (`'yaml'` from cordis.patch.yml, `'ui'` from ServerConfigStore). Defaults to `'yaml'`. */
  source?: 'yaml' | 'ui';
}
type ServerConfig = StdioServerConfig | RemoteServerConfig;
interface Config {
  servers: Record<string, ServerConfig>;
  defaultTimeoutMs?: number;
  /** This DSH host's own externally reachable base URL (e.g. `https://dsh.example.com`), used to build the OAuth `redirect_uri` for `oauth`-enabled servers. Needed only when the browser runs on another machine; otherwise a host-owned loopback listener supplies the redirect base. Never derived from an inbound request (that value is caller-controlled and cannot be trusted for a redirect URI baked into dynamic client registration). */
  externalUrl?: string;
}
declare const Config: Schema<Config>;
//#endregion
//#region src/tool-manager.d.ts
interface ToolsService {
  register(definition: unknown): () => void;
}
//#endregion
//#region src/index.d.ts
declare const name = "mcp-apps";
declare const inject: string[];
declare module '@deepseek-ai/cordis' {
  interface Events {
    'ui-tools/changed': () => void;
    'elicitation/changed': () => void;
    'tasks/changed': () => void;
  }
  interface Context {
    tools: ToolsService;
  }
}
declare function apply(ctx: Context, config: Config): void;
//#endregion
export { Config, apply, inject, name };