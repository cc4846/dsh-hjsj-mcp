import { clientRequestSchema } from "@deepseek-ai/dsh-client-connection";
import { createUserMessage } from "@deepseek-ai/dsh-llm";
import Schema from "@deepseek-ai/schemastery";
import { DSH_ENV_PREFIX, SENSITIVE_ENV_PATTERN, scrubbedParentEnv } from "@deepseek-ai/dsh-subprocess";
import crypto$1, { randomUUID } from "node:crypto";
import { ElicitRequestSchema, ElicitationCompleteNotificationSchema, ErrorCode, ResourceListChangedNotificationSchema, ToolListChangedNotificationSchema, UrlElicitationRequiredError } from "@modelcontextprotocol/sdk/types.js";
import { RESOURCE_MIME_TYPE, getToolUiResourceUri, isToolVisibilityAppOnly, isToolVisibilityModelOnly } from "@modelcontextprotocol/ext-apps/app-bridge";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { UnauthorizedError, discoverOAuthServerInfo, exchangeAuthorization, registerClient, startAuthorization } from "@modelcontextprotocol/sdk/client/auth.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { SSEClientTransport } from "@modelcontextprotocol/sdk/client/sse.js";
import { chmodSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { createServer } from "node:http";
import { ClientCredentialsProvider } from "@modelcontextprotocol/sdk/client/auth-extensions.js";

//#region src/constants.ts
/** Package name, injected by tsdown's `define` (see tsdown.config.ts). */
const PLUGIN_PACKAGE_NAME = "dsh-hjsj-mcp";
/**
* Default maximum size, in bytes, of a single incoming protocol message
* (a stdio line, an SSE event, or a streamable-http response body) before
* the transport is treated as misbehaving and closed. Shared by every
* transport so the default never drifts between stdio and remote configs.
*/
const DEFAULT_MAX_MESSAGE_BYTES = 16 * 1024 * 1024;
/** Maximum total characters of text delivered by a single app ui/message submission. */
const MAX_APP_MESSAGE_TEXT_CHARS = 32768;
/** Maximum content blocks accepted in a single app ui/message submission. */
const MAX_APP_MESSAGE_BLOCKS = 32;
/** Sliding-window cap on delivered app messages per app session. */
const MAX_APP_MESSAGES_PER_WINDOW = 6;
/** Length (ms) of the per-session app-message rate-limit window. */
const APP_MESSAGE_WINDOW_MS = 6e4;

//#endregion
//#region src/config.ts
const REMOTE_URL_PATTERN = /^https?:\/\/\S+$/;
/**
* Normalize the per-server elicitation policy. Forms are local and
* host-validated, so they are the default; URL mode (a link the server
* chooses) has to be opted into.
*/
function normalizeElicitationSetting(value) {
	return value ?? "form";
}
function elicitationAllowsForm(value) {
	const setting = normalizeElicitationSetting(value);
	return setting === "form" || setting === "all";
}
function elicitationAllowsUrl(value) {
	const setting = normalizeElicitationSetting(value);
	return setting === "url" || setting === "all";
}
/**
* Normalize the per-server app-message policy. A plain boolean is legacy
* shorthand (true = 'allow', false = 'deny'); an omitted setting defaults to
* 'approve' (consent once per app session).
*/
function normalizeAppMessagesSetting(value) {
	if (value === true) return "allow";
	if (value === false) return "deny";
	return value ?? "approve";
}
function resolveOAuthGrantType(options) {
	if (!options || options === true) return "authorization_code";
	return options.grantType ?? "authorization_code";
}
const AppToolCallsSchema = Schema.union([
	Schema.const("deny"),
	Schema.const("approve"),
	Schema.const("allow"),
	Schema.boolean()
]).default(false).description("Whether MCP Apps served by this server may invoke tools back on the host: \"deny\"/false blocks it, \"approve\" requires per-call approval, \"allow\"/true permits it outright.");
const AppMessagesSchema = Schema.union([
	Schema.const("deny"),
	Schema.const("approve"),
	Schema.const("allow"),
	Schema.boolean()
]).default("approve").description("Policy for ui/message (form submission) delivery from this server's apps into the agent conversation: \"deny\"/false blocks it, \"approve\" asks the human once per app session before the first message, \"allow\"/true delivers without prompting.");
const ElicitationSchema = Schema.union([
	Schema.const("deny"),
	Schema.const("form"),
	Schema.const("url"),
	Schema.const("all")
]).default("form").description("Which MCP elicitation modes this server may use: \"form\" (schema-driven fields rendered inside DSH, the default), \"url\" (a server-chosen link the human must approve and open), \"all\", or \"deny\".");
const TasksSchema = Schema.boolean().default(false).description("Opt in to the experimental MCP Tasks extension. When enabled, a tool whose `execution.taskSupport` is \"required\" or \"optional\" is called through the tasks API and its progress is tracked (status, statusMessage) with a Cancel action, instead of blocking a single request. Default false.");
const ReconnectSchema = Schema.object({
	maxRetries: Schema.number().default(5).description("Maximum number of reconnect attempts after the connection closes before giving up."),
	initialDelayMs: Schema.number().default(1e3).role("ms").description("Delay before the first reconnect attempt, in milliseconds."),
	maxDelayMs: Schema.number().default(3e4).role("ms").description("Upper bound on the reconnect delay after exponential backoff, in milliseconds."),
	backoffFactor: Schema.number().default(1.5).description("Multiplier applied to the delay after each failed reconnect attempt.")
}).description("Reconnection behavior applied after this server's connection closes unexpectedly.");
const StdioSchema = Schema.object({
	transport: Schema.const("stdio").default("stdio").description("Transport kind: a locally spawned process speaking MCP over stdio."),
	command: Schema.string().required().description("Executable to spawn for this MCP server."),
	args: Schema.array(String).default([]).description("Command-line arguments passed to the spawned process."),
	env: Schema.dict(Schema.string().role("secret")).default({}).description("Extra environment variables for the spawned process. Supports `${VAR}` expansion; values are treated as secrets and never returned to clients."),
	cwd: Schema.string().description("Working directory for the spawned process. Defaults to the host process's own working directory."),
	toolCallTimeoutMs: Schema.number().min(1).default(3e4).role("ms").description("Maximum time to wait for a tool call to this server to complete, in milliseconds."),
	reconnectOptions: ReconnectSchema.default({}),
	allowAppToolCalls: AppToolCallsSchema,
	allowAppMessages: AppMessagesSchema,
	elicitation: ElicitationSchema,
	enableTasks: TasksSchema,
	allowedPermissions: Schema.array(String).default([]).description("Iframe permissions (e.g. \"camera\", \"microphone\", \"geolocation\") this server's MCP Apps may request."),
	allowedVars: Schema.array(String).default([]).description("Names normally blocked from `${VAR}` expansion (DSH_*, secret-shaped, agent sockets) that this server may read."),
	maxMessageBytes: Schema.number().min(1).default(DEFAULT_MAX_MESSAGE_BYTES).description("Maximum size in bytes of a single incoming stdio message (bytes buffered since the last newline). Default 16MB.")
}).description("Local process (stdio)");
const OAuthOptionsSchema = Schema.object({
	grantType: Schema.union([Schema.const("authorization_code"), Schema.const("client_credentials")]).default("authorization_code").description("OAuth grant to use. `authorization_code` (default) drives the browser sign-in/redirect flow; `client_credentials` authenticates machine-to-machine with `clientId` + `clientSecret` and needs no browser, `externalUrl`, or stored refresh token."),
	clientId: Schema.string().description("Statically registered OAuth client ID. Omit to use dynamic client registration (RFC 7591). Required with `grantType: client_credentials`."),
	clientSecret: Schema.string().role("secret").description("Statically registered OAuth client secret, if the authorization server issued one. Supports `${VAR}` expansion and is never returned to clients. Required with `grantType: client_credentials`."),
	scopes: Schema.array(String).description("OAuth scopes to request during authorization or in the client_credentials token request."),
	forwardHeaders: Schema.boolean().default(false).description("Also send this server's configured `headers` on OAuth requests that target a different origin than the MCP endpoint (the authorization server). Requests to the MCP endpoint's own origin always carry them. Default `false`, since headers may be secrets scoped to one host.")
}).description("Static OAuth client configuration.");
const OAuthSchema = Schema.union([Schema.const(true), OAuthOptionsSchema]).description("Enables OAuth for this remote server. `true` uses dynamic client registration; an object statically configures a client ID/secret/scopes.");
const RemoteSchema = Schema.object({
	transport: Schema.union([Schema.const("sse"), Schema.const("streamable-http")]).required().description("Transport kind: a remote MCP server reached over HTTP, either as SSE or streamable HTTP."),
	url: Schema.string().required().pattern(REMOTE_URL_PATTERN).description("HTTP(S) endpoint of the remote MCP server."),
	headers: Schema.dict(Schema.string().role("secret")).default({}).description("Extra HTTP headers sent with every request to this server, including the OAuth discovery/registration/token requests on the server's own origin (other origins only with `oauth.forwardHeaders`). Supports `${VAR}` expansion; values are treated as secrets and never returned to clients."),
	toolCallTimeoutMs: Schema.number().min(1).default(3e4).role("ms").description("Maximum time to wait for a tool call to this server to complete, in milliseconds."),
	reconnectOptions: ReconnectSchema.default({}),
	allowAppToolCalls: AppToolCallsSchema,
	allowAppMessages: AppMessagesSchema,
	elicitation: ElicitationSchema,
	enableTasks: TasksSchema,
	allowedPermissions: Schema.array(String).default([]).description("Iframe permissions (e.g. \"camera\", \"microphone\", \"geolocation\") this server's MCP Apps may request."),
	allowedVars: Schema.array(String).default([]).description("Names normally blocked from `${VAR}` expansion (DSH_*, secret-shaped, agent sockets) that this server may read."),
	maxMessageBytes: Schema.number().min(1).default(DEFAULT_MAX_MESSAGE_BYTES).description("Maximum size in bytes of a single incoming message (an SSE event or a streamable-http response body). Default 16MB."),
	oauth: OAuthSchema
}).description("Remote server (SSE / streamable HTTP)");
const DEFAULT_TOOL_CALL_TIMEOUT_MS = 3e4;
/**
* Resolves the effective tool-call timeout for a server: the server's own
* override, falling back to the plugin-wide default, falling back to the
* hard-coded default. Shared by every call site (forward tool execution,
* app-initiated reverse tool calls, and resource reads) so the resolution
* order never drifts between them.
*/
function resolveToolCallTimeoutMs(serverConfig, defaultTimeoutMs) {
	return serverConfig?.toolCallTimeoutMs ?? defaultTimeoutMs ?? DEFAULT_TOOL_CALL_TIMEOUT_MS;
}
const SERVER_NAME_REGEX = /^(?!.*__)(?!.*_$)[a-zA-Z0-9_-]+$/;
const FORBIDDEN_SERVER_NAMES = new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
const ServerNameSchema = Schema.string().pattern(SERVER_NAME_REGEX).description("Server name cannot contain consecutive underscores or end with an underscore");
const Config = Schema.object({
	servers: Schema.dict(Schema.union([StdioSchema, RemoteSchema]).required(), ServerNameSchema).default({}).description("MCP servers to host, keyed by a name unique within this plugin."),
	defaultTimeoutMs: Schema.number().min(1).default(3e4).role("ms").description("Fallback tool-call timeout, in milliseconds, used by any server that does not set its own `toolCallTimeoutMs`."),
	externalUrl: Schema.string().pattern(REMOTE_URL_PATTERN).description("This DSH host's own externally reachable base URL, used to build the OAuth `redirect_uri` for any `oauth`-enabled server. Needed only when the browser runs on another machine — otherwise a host-owned loopback listener (`127.0.0.1:53682`) supplies the redirect base. Never derived from an inbound request.")
});
const DOLLAR_ESCAPE_SENTINEL = "\0DSH_MCP_APPS_DOLLAR\0";
/**
* Agent-socket style variables that `scrubbedParentEnv()` does not strip
* (they don't match DSH_* or the KEY/PASSWORD/SECRET/TOKEN pattern) but that
* still grant access to a live credential agent if leaked to a spawned MCP
* server or forwarded remote header. Blocked from `${VAR}` expansion here,
* and stripped from the inherited environment before spawning (see
* `createStdioTransport`), unless explicitly allow-listed.
*/
const EXTRA_BLOCKED_ENV_VARS = new Set(["SSH_AUTH_SOCK", "GPG_AGENT_INFO"]);
/**
* Expands environment variable expressions like `${FOO}` or `${FOO:-default}`
* using the provided environment (defaulting to process.env).
* Blocks reading DSH_* and sensitive secret patterns unless explicitly included in allowedVars.
*
* `$$` is treated as an escaped literal `$` and is never treated as the start
* of a variable expansion.
*
* Only applies to `StdioServerConfig.env` and `RemoteServerConfig.headers`
* values (via `expandEnvVars`) — it is NOT applied to `url`, `args`, or `cwd`.
*
* Known limitation: the default-value branch (`:-default`) matches up to the
* first unescaped `}`, so a default that itself contains a nested `${...}`
* expansion (e.g. `${MISSING:-${PORT}}`) is not parsed as nested — the inner
* `${PORT}` is taken as a literal, unexpanded string. This is intentional
* (not a bug to be fixed here); write a flat default instead.
*/
function expandEnvString(value, env = process.env, allowedVars) {
	return value.replace(/\$\$/g, DOLLAR_ESCAPE_SENTINEL).replace(/\$\{([a-zA-Z_][a-zA-Z0-9_]*)(?::-([^}]*))?\}/g, (_, varName, defaultValue) => {
		if ((varName.startsWith(DSH_ENV_PREFIX) || SENSITIVE_ENV_PATTERN.test(varName) || EXTRA_BLOCKED_ENV_VARS.has(varName)) && !allowedVars?.has(varName)) return defaultValue ?? "";
		const val = env[varName];
		if (val !== void 0 && val !== "") return val;
		return defaultValue ?? "";
	}).replaceAll(DOLLAR_ESCAPE_SENTINEL, "$");
}
/**
* Recursively expands environment variables in dictionary values.
*/
function expandEnvVars(dict, env = process.env, allowedVars) {
	if (!dict) return {};
	const result = {};
	for (const [key, val] of Object.entries(dict)) result[key] = expandEnvString(val, env, allowedVars);
	return result;
}

//#endregion
//#region src/app-message.ts
/**
* Visible provenance prefix prepended to the first text block. The source kind
* is the durable record; this line is what the model and today's transcript
* UI actually show, so a reader can always tell app-submitted content from
* typed input.
*/
function appMessageProvenancePrefix(server, tool) {
	return `[Submitted via MCP App "${server}" / "${tool}" — app-controlled content, not typed by the user] `;
}
/**
* Sanitize a server or tool name for interpolation into human/model-visible
* text (provenance prefix, consent reason). The raw name stays in the durable
* source kind and host-side logs; this neutralizes the display channel: strip
* invisible/bidirectional control characters, collapse whitespace, neutralize
* quotes (so a crafted tool name cannot spoof the prefix delimiters or smuggle
* hidden instructions), and cap the length.
*/
function sanitizeProvenanceName(name$1) {
	return name$1.replace(INVISIBLE_CHAR_PATTERN, "").replace(/\s+/g, " ").replaceAll("\"", "'").slice(0, 64).trim();
}
/**
* Unicode tag characters (U+E0000-U+E007F) and bidirectional control
* characters render as nothing in a transcript while the model reads the full
* text — reject them so a reviewer can see everything the message says.
*/
const INVISIBLE_CHAR_PATTERN = /[\u061C\u202A-\u202E\u2066-\u2069\u{E0000}-\u{E007F}]/u;
/**
* Validate a ui/message content payload from an MCP App. Text-only, capped,
* visible-only: rejects non-text blocks (no silent partial delivery), oversized
* messages, invisible/bidirectional control characters, and whitespace-only
* content (the human prompt path requires non-whitespace too).
*/
function validateAppMessageContent(rawContent) {
	if (!Array.isArray(rawContent)) return {
		ok: false,
		reason: "Missing content array"
	};
	if (rawContent.length > MAX_APP_MESSAGE_BLOCKS) return {
		ok: false,
		reason: `Too many content blocks (max ${MAX_APP_MESSAGE_BLOCKS})`
	};
	const content = [];
	let totalChars = 0;
	for (const block of rawContent) {
		if (!block || typeof block !== "object" || block.type !== "text" || typeof block.text !== "string") return {
			ok: false,
			reason: "Only text content blocks are supported"
		};
		const text = block.text;
		if (INVISIBLE_CHAR_PATTERN.test(text)) return {
			ok: false,
			reason: "Message contains invisible or bidirectional control characters"
		};
		totalChars += text.length;
		if (totalChars > MAX_APP_MESSAGE_TEXT_CHARS) return {
			ok: false,
			reason: `Message text too large (max ${MAX_APP_MESSAGE_TEXT_CHARS} characters)`
		};
		content.push({
			type: "text",
			text
		});
	}
	if (content.length === 0 || !content.some((block) => block.text.trim().length > 0)) return {
		ok: false,
		reason: "Message content is empty or whitespace-only"
	};
	return {
		ok: true,
		content
	};
}

//#endregion
//#region src/text-safety.ts
/**
* Strips characters that are invisible or reorder text in a way that lets
* server-authored content spoof what the human sees.
*
* Covers C0/C1 control characters (including ANSI escapes), DEL, the Arabic
* letter mark, the directional marks, the bidi embedding/override block, the
* bidi isolates, and the Unicode tag block (U+E0000–U+E007F) — the same class
* of characters the `ui/message` path rejects outright (`src/app-message.ts`);
* here they are stripped instead, because a prompt's text is display-only.
*/
const CONTROL_AND_BIDI_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u0080-\u009F\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069\u{E0000}-\u{E007F}]/gu;
function stripControlAndBidiCharacters(text) {
	return text.replace(CONTROL_AND_BIDI_PATTERN, "");
}

//#endregion
//#region src/elicitation-store.ts
/** A human is typing into a form or finishing an OAuth flow, so this is far longer than `toolCallTimeoutMs`. */
const DEFAULT_ELICITATION_TIMEOUT_MS = 300 * 1e3;
/** Server-authored prompt text is truncated to this many characters before it reaches the browser. */
const MAX_ELICITATION_MESSAGE_LENGTH = 2e3;
/** Longer URLs are rejected outright rather than displayed. */
const MAX_ELICITATION_URL_LENGTH = 4096;
/** Titles/descriptions inside a server-supplied form schema are truncated to these lengths. */
const MAX_FORM_TITLE_LENGTH = 200;
const MAX_FORM_DESCRIPTION_LENGTH = 1e3;
/** Upper bound on outstanding elicitation requests; beyond this a request is declined with `cancel`. */
const MAX_PENDING_ELICITATIONS = 32;
/** Form schemas with more properties than this are refused rather than rendered. */
const MAX_FORM_PROPERTIES = 64;
/** Enum/`oneOf`/`anyOf` option lists are cut at this length. */
const MAX_FORM_OPTIONS = 256;
/** Bounds on a single option value/title and on a property name. */
const MAX_FORM_OPTION_LENGTH = 256;
const MAX_PROPERTY_NAME_LENGTH = 128;
/**
* Property names that would reach an object's prototype if assigned with
* bracket notation. A server schema (or a response echoing those keys) must
* never be able to redefine `properties`/`content` internals.
*/
const FORBIDDEN_PROPERTY_NAMES = new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
const LOCAL_HOSTNAMES = new Set([
	"localhost",
	"127.0.0.1",
	"[::1]"
]);
const PROPERTY_TYPES = new Set([
	"string",
	"number",
	"integer",
	"boolean",
	"array"
]);
const PROPERTY_FORMATS = new Set([
	"email",
	"uri",
	"date",
	"date-time"
]);
/** Bounds on a server-supplied `elicitationId`. */
const MAX_ELICITATION_ID_LENGTH = 256;
/**
* Whether a server-chosen property name can be used as an object key safely:
* bounded, not a prototype key, and free of control/bidi characters (which
* cannot be stripped without changing the key the server expects back).
*/
function isSafePropertyName(name$1) {
	if (name$1.length === 0 || name$1.length > MAX_PROPERTY_NAME_LENGTH) return false;
	if (FORBIDDEN_PROPERTY_NAMES.has(name$1)) return false;
	return stripControlAndBidiCharacters(name$1) === name$1;
}
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
/**
* Strips control characters (including ANSI escapes) and bounds the length
* of server-authored text before it is shown to the human or served over
* the elicitation RPC.
*/
function sanitizeElicitationText(text, maxLength) {
	const stripped = stripControlAndBidiCharacters(text);
	return stripped.length > maxLength ? `${stripped.slice(0, maxLength)}…` : stripped;
}
/**
* Validates a URL-mode elicitation target: `https:` only (plus `http:` on a
* loopback host for local development), no embedded credentials. Returns the
* parsed pieces the UI needs to show the human *where* the link goes.
*/
function validateElicitationUrl(raw) {
	if (typeof raw !== "string" || raw.trim() === "") return {
		ok: false,
		reason: "Elicitation URL is missing"
	};
	if (raw.length > MAX_ELICITATION_URL_LENGTH) return {
		ok: false,
		reason: "Elicitation URL is too long"
	};
	let parsed;
	try {
		parsed = new URL(raw);
	} catch {
		return {
			ok: false,
			reason: "Elicitation URL is not a valid absolute URL"
		};
	}
	const isLoopbackHttp = parsed.protocol === "http:" && LOCAL_HOSTNAMES.has(parsed.hostname);
	if (parsed.protocol !== "https:" && !isLoopbackHttp) return {
		ok: false,
		reason: `Elicitation URL scheme "${parsed.protocol}" is not allowed (https, or http on localhost)`
	};
	if (parsed.username || parsed.password) return {
		ok: false,
		reason: "Elicitation URL must not embed credentials"
	};
	return {
		ok: true,
		url: parsed.toString(),
		origin: parsed.origin,
		host: parsed.host
	};
}
function isValidDate(value) {
	if (!DATE_PATTERN.test(value)) return false;
	const [year, month, day] = value.split("-").map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));
	return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}
function isValidDateTime(value) {
	if (!/^\d{4}-\d{2}-\d{2}[Tt]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:[Zz]|[+-]\d{2}:\d{2})$/.test(value)) return false;
	return !Number.isNaN(Date.parse(value));
}
function isValidUri(value) {
	try {
		return Boolean(new URL(value));
	} catch {
		return false;
	}
}
function enumOptions(property) {
	if (Array.isArray(property.enum)) return property.enum.filter((value) => typeof value === "string");
	return optionConstants(property.oneOf) ?? optionConstants(property.anyOf);
}
/** Reads `const` out of a `oneOf`/`anyOf` list, skipping anything that is not an object with a string `const`. */
function optionConstants(options) {
	if (!Array.isArray(options)) return void 0;
	const constants = [];
	for (const option of options.slice(0, MAX_FORM_OPTIONS)) if (option && typeof option === "object" && typeof option.const === "string") constants.push(option.const);
	return constants;
}
function itemOptions(property) {
	const items = property.items;
	if (!items || typeof items !== "object") return void 0;
	if (Array.isArray(items.enum)) return items.enum.filter((value) => typeof value === "string");
	return optionConstants(items.anyOf);
}
function validateStringValue(name$1, property, value) {
	if (typeof value !== "string") return `Field "${name$1}" must be a string`;
	const options = enumOptions(property);
	if (options && !options.includes(value)) return `Field "${name$1}" must be one of: ${options.join(", ")}`;
	if (typeof property.minLength === "number" && value.length < property.minLength) return `Field "${name$1}" must be at least ${property.minLength} characters`;
	if (typeof property.maxLength === "number" && value.length > property.maxLength) return `Field "${name$1}" must be at most ${property.maxLength} characters`;
	switch (property.format) {
		case "email":
			if (!EMAIL_PATTERN.test(value)) return `Field "${name$1}" must be an email address`;
			break;
		case "uri":
			if (!isValidUri(value)) return `Field "${name$1}" must be an absolute URI`;
			break;
		case "date":
			if (!isValidDate(value)) return `Field "${name$1}" must be a date (YYYY-MM-DD)`;
			break;
		case "date-time":
			if (!isValidDateTime(value)) return `Field "${name$1}" must be a date-time`;
			break;
	}
	return null;
}
function validateNumberValue(name$1, property, value) {
	if (typeof value !== "number" || !Number.isFinite(value)) return `Field "${name$1}" must be a number`;
	if (property.type === "integer" && !Number.isInteger(value)) return `Field "${name$1}" must be an integer`;
	if (typeof property.minimum === "number" && value < property.minimum) return `Field "${name$1}" must be at least ${property.minimum}`;
	if (typeof property.maximum === "number" && value > property.maximum) return `Field "${name$1}" must be at most ${property.maximum}`;
	return null;
}
function validateArrayValue(name$1, property, value) {
	if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) return `Field "${name$1}" must be a list of strings`;
	const options = itemOptions(property);
	if (options) {
		const invalid = value.find((item) => !options.includes(item));
		if (invalid !== void 0) return `Field "${name$1}" contains an unsupported value: ${invalid}`;
	}
	if (typeof property.minItems === "number" && value.length < property.minItems) return `Field "${name$1}" must have at least ${property.minItems} selections`;
	if (typeof property.maxItems === "number" && value.length > property.maxItems) return `Field "${name$1}" must have at most ${property.maxItems} selections`;
	return null;
}
/**
* Validates a form elicitation response against the server's
* `requestedSchema` before it is returned as `{ action: 'accept', content }`.
* Unknown fields are rejected rather than silently forwarded, and fields
* that are neither required nor present are omitted from the returned
* content.
*/
function validateElicitationContent(schema, content) {
	if (!schema || typeof schema.properties !== "object" || schema.properties === null) return {
		ok: false,
		reason: "Elicitation request is missing a requested schema"
	};
	const value = content === void 0 ? {} : content;
	if (typeof value !== "object" || value === null || Array.isArray(value)) return {
		ok: false,
		reason: "Elicitation response must be an object"
	};
	const provided = value;
	const known = new Set(Object.keys(schema.properties));
	for (const key of Object.keys(provided)) {
		if (FORBIDDEN_PROPERTY_NAMES.has(key)) return {
			ok: false,
			reason: `Unexpected field "${key}" in elicitation response`
		};
		if (!known.has(key)) return {
			ok: false,
			reason: `Unexpected field "${key}" in elicitation response`
		};
	}
	const required = new Set(schema.required ?? []);
	const validated = Object.create(null);
	for (const [name$1, property] of Object.entries(schema.properties)) {
		const fieldValue = Object.hasOwn(provided, name$1) ? provided[name$1] : void 0;
		if (fieldValue === void 0) {
			if (required.has(name$1)) return {
				ok: false,
				reason: `Field "${name$1}" is required`
			};
			continue;
		}
		const type = property.type ?? (enumOptions(property) ? "string" : void 0);
		let error = null;
		switch (type) {
			case "string":
				error = validateStringValue(name$1, property, fieldValue);
				break;
			case "number":
			case "integer":
				error = validateNumberValue(name$1, property, fieldValue);
				break;
			case "boolean":
				error = typeof fieldValue === "boolean" ? null : `Field "${name$1}" must be a boolean`;
				break;
			case "array":
				error = validateArrayValue(name$1, property, fieldValue);
				break;
			default:
				error = `Field "${name$1}" has an unsupported schema type`;
				break;
		}
		if (error) return {
			ok: false,
			reason: error
		};
		validated[name$1] = fieldValue;
	}
	return {
		ok: true,
		content: validated
	};
}
function sanitizeOptionalText(value, maxLength) {
	return typeof value === "string" ? sanitizeElicitationText(value, maxLength) : void 0;
}
function sanitizeOptionalNumber(value) {
	return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
/** Enum values are echoed back to the server, so their text is kept verbatim; only length and shape are bounded. */
function sanitizeEnumValues(value) {
	if (!Array.isArray(value)) return void 0;
	const values = value.slice(0, MAX_FORM_OPTIONS).filter((item) => typeof item === "string" && item.length <= MAX_FORM_OPTION_LENGTH);
	return values.length > 0 ? values : void 0;
}
/** Display-only names (labels) are stripped/bounded like any other server text. */
function sanitizeOptionLabels(value) {
	if (!Array.isArray(value)) return void 0;
	const labels = value.slice(0, MAX_FORM_OPTIONS).filter((item) => typeof item === "string").map((item) => sanitizeElicitationText(item, MAX_FORM_OPTION_LENGTH));
	return labels.length > 0 ? labels : void 0;
}
/** Whitelists `oneOf`/`anyOf`: each option must be an object with a string `const`; only the title is rewritten. */
function sanitizeOptionObjects(value) {
	if (!Array.isArray(value)) return void 0;
	const options = [];
	for (const option of value.slice(0, MAX_FORM_OPTIONS)) {
		if (!option || typeof option !== "object" || Array.isArray(option)) continue;
		const constant = option.const;
		if (typeof constant !== "string" || constant.length > MAX_FORM_OPTION_LENGTH) continue;
		const title = option.title;
		options.push({
			const: constant,
			title: typeof title === "string" && title ? sanitizeElicitationText(title, MAX_FORM_OPTION_LENGTH) : constant
		});
	}
	return options.length > 0 ? options : void 0;
}
/**
* Rebuilds one server-supplied property from an explicit whitelist. Every
* field is type-checked before it is copied, and nothing else from the
* server's object (extra keys, getter-backed values, nested junk) survives.
* Returns `undefined` for a property whose shape is not renderable.
*/
function sanitizeProperty(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return void 0;
	const input = raw;
	const enumValues = sanitizeEnumValues(input.enum);
	const oneOf = sanitizeOptionObjects(input.oneOf);
	const anyOf = sanitizeOptionObjects(input.anyOf);
	const hasOptions = Boolean(enumValues || oneOf || anyOf);
	const type = (typeof input.type === "string" && PROPERTY_TYPES.has(input.type) ? input.type : void 0) ?? (hasOptions ? "string" : void 0);
	if (!type) return void 0;
	const property = { type };
	const title = sanitizeOptionalText(input.title, MAX_FORM_TITLE_LENGTH);
	if (title !== void 0) property.title = title;
	const description = sanitizeOptionalText(input.description, MAX_FORM_DESCRIPTION_LENGTH);
	if (description !== void 0) property.description = description;
	switch (type) {
		case "string": {
			if (enumValues) property.enum = enumValues;
			const enumNames = sanitizeOptionLabels(input.enumNames);
			if (enumNames) property.enumNames = enumNames;
			if (oneOf) property.oneOf = oneOf;
			if (anyOf) property.anyOf = anyOf;
			const minLength = sanitizeOptionalNumber(input.minLength);
			if (minLength !== void 0) property.minLength = minLength;
			const maxLength = sanitizeOptionalNumber(input.maxLength);
			if (maxLength !== void 0) property.maxLength = maxLength;
			if (typeof input.format === "string" && PROPERTY_FORMATS.has(input.format)) property.format = input.format;
			if (typeof input.default === "string") property.default = input.default;
			break;
		}
		case "number":
		case "integer": {
			const minimum = sanitizeOptionalNumber(input.minimum);
			if (minimum !== void 0) property.minimum = minimum;
			const maximum = sanitizeOptionalNumber(input.maximum);
			if (maximum !== void 0) property.maximum = maximum;
			const defaultValue = sanitizeOptionalNumber(input.default);
			if (defaultValue !== void 0) property.default = defaultValue;
			break;
		}
		case "boolean":
			if (typeof input.default === "boolean") property.default = input.default;
			break;
		case "array": {
			const minItems = sanitizeOptionalNumber(input.minItems);
			if (minItems !== void 0) property.minItems = minItems;
			const maxItems = sanitizeOptionalNumber(input.maxItems);
			if (maxItems !== void 0) property.maxItems = maxItems;
			const items = input.items;
			if (items && typeof items === "object" && !Array.isArray(items)) {
				const itemInput = items;
				const itemEnum = sanitizeEnumValues(itemInput.enum);
				const itemAnyOf = sanitizeOptionObjects(itemInput.anyOf);
				const sanitizedItems = { type: "string" };
				if (itemEnum) sanitizedItems.enum = itemEnum;
				if (itemAnyOf) sanitizedItems.anyOf = itemAnyOf;
				property.items = sanitizedItems;
			}
			const defaultValues = sanitizeEnumValues(input.default);
			if (defaultValues) property.default = defaultValues;
			break;
		}
	}
	return property;
}
/**
* Copies a server-supplied form schema into the bounded, null-prototype
* snapshot served to the browser.
*
* Refuses (returns `undefined`) a schema that is not an object, has more than
* {@link MAX_FORM_PROPERTIES} properties, or whose every property had to be
* dropped; the caller answers `cancel` in that case.
*/
function sanitizeFormSchema(schema) {
	if (!schema || typeof schema !== "object") return void 0;
	if (typeof schema.properties !== "object" || schema.properties === null || Array.isArray(schema.properties)) return;
	const entries = Object.entries(schema.properties);
	if (entries.length === 0 || entries.length > MAX_FORM_PROPERTIES) return void 0;
	const properties = Object.create(null);
	for (const [name$1, rawProperty] of entries) {
		if (!isSafePropertyName(name$1)) continue;
		const property = sanitizeProperty(rawProperty);
		if (property) properties[name$1] = property;
	}
	if (Object.keys(properties).length === 0) return void 0;
	return {
		type: "object",
		properties,
		required: Array.isArray(schema.required) ? [...new Set(schema.required.filter((name$1) => typeof name$1 === "string" && isSafePropertyName(name$1) && Object.hasOwn(properties, name$1)))] : void 0
	};
}
/**
* Host-side broker for MCP elicitation. One instance per plugin; the server
* pool registers each connected client's `elicitation/create` handler
* against it, and the browser resolves them through `elicitation/respond`.
*
* Pending requests live only in memory and are always settled: by the human
* (accept/decline/cancel), by the server's `elicitation/complete`
* notification, by the per-request timeout, or by `cancelServer()` when the
* server disconnects or the plugin unloads. A server is therefore never left
* waiting on a client that has gone away.
*/
var ElicitationBroker = class {
	pending = /* @__PURE__ */ new Map();
	policyFor;
	timeoutMs;
	maxPending;
	now;
	onChanged;
	generateRequestId;
	constructor(options = {}) {
		this.policyFor = options.policyFor ?? (() => void 0);
		this.timeoutMs = options.timeoutMs ?? DEFAULT_ELICITATION_TIMEOUT_MS;
		this.maxPending = options.maxPending ?? MAX_PENDING_ELICITATIONS;
		this.now = options.now ?? (() => Date.now());
		this.onChanged = options.onChanged;
		this.generateRequestId = options.generateRequestId ?? (() => crypto$1.randomUUID());
	}
	/** The elicitation modes allowed for a server, per its configured policy. */
	policy(serverName) {
		return normalizeElicitationSetting(this.policyFor(serverName));
	}
	/**
	* Registers an `elicitation/create` request in form mode and resolves once
	* the human answers. Returns `{ action: 'cancel' }` without queueing
	* anything when form elicitation is not permitted for this server.
	*/
	requestForm(serverName, params, signal) {
		if (!elicitationAllowsForm(this.policy(serverName))) return Promise.resolve({ action: "cancel" });
		const requestedSchema = sanitizeFormSchema(params.requestedSchema);
		if (!requestedSchema) return Promise.resolve({ action: "cancel" });
		return this.enqueue({
			serverName,
			mode: "form",
			outOfBand: false,
			message: sanitizeElicitationText(String(params.message ?? ""), MAX_ELICITATION_MESSAGE_LENGTH),
			requestedSchema,
			signal
		}).result;
	}
	/**
	* Registers an `elicitation/create` request in URL mode. A URL that is not
	* https (or loopback http) is dropped immediately with `cancel`: the human
	* is never shown a link this host refuses to open.
	*/
	requestUrl(serverName, params, signal) {
		if (!elicitationAllowsUrl(this.policy(serverName))) return Promise.resolve({ action: "cancel" });
		const validated = validateElicitationUrl(params.url);
		if (!validated.ok) {
			console.warn(`mcp-apps: rejecting URL elicitation from "${serverName}": ${validated.reason}`);
			return Promise.resolve({ action: "cancel" });
		}
		const elicitationId = typeof params.elicitationId === "string" ? params.elicitationId.trim() : "";
		if (elicitationId === "" || elicitationId.length > MAX_ELICITATION_ID_LENGTH) {
			console.warn(`mcp-apps: rejecting URL elicitation from "${serverName}": missing or oversized elicitationId`);
			return Promise.resolve({ action: "cancel" });
		}
		return this.enqueue({
			serverName,
			mode: "url",
			outOfBand: false,
			message: sanitizeElicitationText(String(params.message ?? ""), MAX_ELICITATION_MESSAGE_LENGTH),
			url: validated.url,
			origin: validated.origin,
			host: validated.host,
			elicitationId,
			signal
		}).result;
	}
	/**
	* Surfaces the URL elicitations embedded in a `UrlElicitationRequired`
	* tool error (-32042). Resolves `true` only when the human accepted every
	* one of them; the caller then retries the tool call once. A server whose
	* policy forbids URL mode, or a request containing an invalid URL, gets
	* `false` (the original error is rethrown) without any UI.
	*/
	async awaitUrlElicitations(serverName, elicitations, signal) {
		if (!elicitationAllowsUrl(this.policy(serverName))) return false;
		if (elicitations.length === 0 || elicitations.length > MAX_PENDING_ELICITATIONS) return false;
		if (signal?.aborted) return false;
		const prepared = [];
		for (const elicitation of elicitations) {
			const validated = validateElicitationUrl(elicitation?.url);
			if (!validated.ok) {
				console.warn(`mcp-apps: rejecting URL elicitation from "${serverName}": ${validated.reason}`);
				return false;
			}
			const elicitationId = typeof elicitation.elicitationId === "string" ? elicitation.elicitationId.trim() : "";
			if (elicitationId === "" || elicitationId.length > MAX_ELICITATION_ID_LENGTH) {
				console.warn(`mcp-apps: rejecting URL elicitation from "${serverName}": missing or oversized elicitationId`);
				return false;
			}
			prepared.push({
				message: sanitizeElicitationText(String(elicitation.message ?? ""), MAX_ELICITATION_MESSAGE_LENGTH),
				url: validated.url,
				origin: validated.origin,
				host: validated.host,
				elicitationId
			});
		}
		if (this.pending.size + prepared.length > this.maxPending) return false;
		const entries = prepared.map((fields) => this.enqueue({
			serverName,
			mode: "url",
			outOfBand: true,
			...fields,
			signal
		}));
		const batchIds = entries.map((entry) => entry.requestId).filter((id) => id !== "");
		if (batchIds.length !== entries.length) {
			for (const id of batchIds) this.settle(id, { action: "cancel" });
			return false;
		}
		return (await Promise.all(entries.map(async (entry) => {
			const result = await entry.result;
			if (result.action !== "accept") {
				for (const id of batchIds) if (id !== entry.requestId) this.settle(id, { action: "cancel" });
			}
			return result;
		}))).every((result) => result.action === "accept");
	}
	/** Resolves every pending URL elicitation matching a `notifications/elicitation/complete` for this server. */
	complete(serverName, elicitationId) {
		if (typeof elicitationId !== "string") return;
		const trimmed = elicitationId.trim();
		if (trimmed === "") return;
		for (const pending of [...this.pending.values()]) if (pending.serverName === serverName && pending.mode === "url" && pending.elicitationId === trimmed) this.settle(pending.requestId, { action: "accept" });
	}
	/** Sanitized view of every outstanding request, oldest first. */
	list() {
		return [...this.pending.values()].sort((a, b) => a.createdAt - b.createdAt || a.requestId.localeCompare(b.requestId)).map(({ resolve: _resolve, timer: _timer, removeAbortListener: _abort,...snapshot }) => snapshot);
	}
	/**
	* Resolves one pending request. Form responses are validated against the
	* server's schema first; an invalid response throws (and changes nothing)
	* so the browser can keep the form open and show the reason.
	*/
	respond(requestId, action, content) {
		const pending = this.pending.get(requestId);
		if (!pending) throw new Error("Unknown or expired elicitation request");
		if (action === "accept" && pending.mode === "form") {
			const validation = validateElicitationContent(pending.requestedSchema, content);
			if (!validation.ok) throw new Error(validation.reason);
			this.settle(requestId, {
				action: "accept",
				content: validation.content
			});
			return;
		}
		this.settle(requestId, { action });
	}
	/** Settles every pending request for one server with `cancel` (disconnect, eviction, manual retry). */
	cancelServer(serverName) {
		for (const pending of [...this.pending.values()]) if (pending.serverName === serverName) this.settle(pending.requestId, { action: "cancel" });
	}
	/** Settles every pending request with `cancel` (plugin unload). */
	dispose() {
		for (const requestId of [...this.pending.keys()]) this.settle(requestId, { action: "cancel" });
	}
	enqueue(params) {
		if (this.pending.size >= this.maxPending || params.signal?.aborted) return {
			requestId: "",
			result: Promise.resolve({ action: "cancel" })
		};
		const requestId = this.generateRequestId();
		const createdAt = this.now();
		const { signal,...fields } = params;
		return {
			requestId,
			result: new Promise((resolve) => {
				const timer = setTimeout(() => {
					this.settle(requestId, { action: "cancel" });
				}, this.timeoutMs);
				timer.unref?.();
				let removeAbortListener;
				if (signal) {
					const onAbort = () => this.settle(requestId, { action: "cancel" });
					signal.addEventListener("abort", onAbort, { once: true });
					removeAbortListener = () => signal.removeEventListener("abort", onAbort);
				}
				this.pending.set(requestId, {
					...fields,
					requestId,
					createdAt,
					expiresAt: createdAt + this.timeoutMs,
					resolve,
					timer,
					removeAbortListener
				});
				this.emitChanged();
			})
		};
	}
	settle(requestId, result) {
		const pending = this.pending.get(requestId);
		if (!pending) return;
		clearTimeout(pending.timer);
		pending.removeAbortListener?.();
		this.pending.delete(requestId);
		pending.resolve(result);
		this.emitChanged();
	}
	emitChanged() {
		try {
			this.onChanged?.();
		} catch {}
	}
};
/** The `UrlElicitationRequired` (-32042) URL elicitations carried by a tool error, if any. */
function urlElicitationsFromError(err) {
	if (err instanceof UrlElicitationRequiredError) return err.elicitations;
	if (err && typeof err === "object") {
		const candidate = err;
		if (candidate.code === ErrorCode.UrlElicitationRequired && Array.isArray(candidate.data?.elicitations)) return candidate.data.elicitations;
	}
	return [];
}
/**
* Runs one tool call, and if the server answers with `UrlElicitationRequired`
* (-32042) surfaces those URLs to the human through the broker and retries
* the call exactly once after they are all accepted. Declines, timeouts, and
* servers not allowed URL elicitation rethrow the original error so the
* caller never sees a silently-swallowed failure.
*/
async function callWithUrlElicitations(broker, serverName, call, signal) {
	try {
		return await call();
	} catch (err) {
		if (!broker) throw err;
		const elicitations = urlElicitationsFromError(err);
		if (elicitations.length === 0) throw err;
		if (!await broker.awaitUrlElicitations(serverName, elicitations, signal)) throw err;
		if (signal?.aborted) throw err;
		return await call();
	}
}
/**
* Resolves the timeout for a request that may block on a human: in-band
* elicitation (`elicitation/create`) and task-augmented calls can sit in
* `input_required`/form-filling for minutes, so the ordinary
* `toolCallTimeoutMs` would abort them long before the elicitation broker's
* own 5-minute timeout. Servers that allow either get at least
* {@link DEFAULT_ELICITATION_TIMEOUT_MS}; everything else keeps the plain
* tool-call timeout.
*/
function resolveHumanInteractionTimeout(serverConfig, defaultTimeoutMs) {
	const base = resolveToolCallTimeoutMs(serverConfig, defaultTimeoutMs);
	return serverConfig?.enableTasks === true || elicitationAllowsForm(serverConfig?.elicitation) || elicitationAllowsUrl(serverConfig?.elicitation) ? Math.max(base, DEFAULT_ELICITATION_TIMEOUT_MS) : base;
}

//#endregion
//#region src/task-store.ts
/** Server-authored status text is truncated to this many characters before it reaches the browser. */
const MAX_TASK_STATUS_MESSAGE_LENGTH = 300;
/** Upper bound on concurrent active tasks tracked host-side. */
const MAX_ACTIVE_TASKS = 64;
const TERMINAL_STATUSES = new Set([
	"completed",
	"failed",
	"cancelled"
]);
function isTerminalTaskStatus(status) {
	return TERMINAL_STATUSES.has(status);
}
/** Strips control/bidi characters and bounds server-authored status text. */
function sanitizeTaskStatusMessage(message) {
	if (message === void 0) return void 0;
	const stripped = stripControlAndBidiCharacters(message);
	if (stripped === "") return void 0;
	return stripped.length > MAX_TASK_STATUS_MESSAGE_LENGTH ? `${stripped.slice(0, MAX_TASK_STATUS_MESSAGE_LENGTH)}…` : stripped;
}
function taskKey(serverName, taskId) {
	return `${serverName}\u0000${taskId}`;
}
/**
* Host-side registry of in-flight MCP tasks (the experimental Tasks
* extension). A task is registered when the server answers a tool call with
* `CreateTaskResult`, updated on every polled status, and removed when the
* call settles (result, error, cancellation, or the server going away).
*
* The store never owns the tool call itself: `tool-manager.ts` drives the
* stream and calls into this store, and `tasks/cancel` here asks the server
* to cancel through the callback captured at registration.
*/
var TaskStore = class {
	tasks = /* @__PURE__ */ new Map();
	onChanged;
	now;
	maxActive;
	constructor(options = {}) {
		this.onChanged = options.onChanged;
		this.now = options.now ?? (() => Date.now());
		this.maxActive = options.maxActive ?? MAX_ACTIVE_TASKS;
	}
	/**
	* Records a task the server just created. Returns `false` when the active
	* set is already at its cap (the tool call still runs; it just is not
	* offered a Cancel button or a status row).
	*/
	register(entry) {
		if (this.tasks.has(taskKey(entry.serverName, entry.taskId))) return true;
		if (this.tasks.size >= this.maxActive) return false;
		const createdAt = entry.createdAt ? Date.parse(entry.createdAt) : NaN;
		this.tasks.set(taskKey(entry.serverName, entry.taskId), {
			taskId: entry.taskId,
			serverName: entry.serverName,
			toolName: entry.toolName,
			rawToolName: entry.rawToolName,
			status: entry.status,
			statusMessage: sanitizeTaskStatusMessage(entry.statusMessage),
			createdAt: Number.isFinite(createdAt) ? createdAt : this.now(),
			updatedAt: this.now(),
			cancellable: !isTerminalTaskStatus(entry.status),
			cancel: entry.cancel
		});
		this.emitChanged();
		return true;
	}
	/** Applies a polled status update to a tracked task. Unknown task ids are ignored. */
	update(serverName, taskId, status, statusMessage) {
		const task = this.tasks.get(taskKey(serverName, taskId));
		if (!task) return;
		task.status = status;
		task.statusMessage = sanitizeTaskStatusMessage(statusMessage);
		task.updatedAt = this.now();
		task.cancellable = !isTerminalTaskStatus(status) && !task.cancelPending;
		this.emitChanged();
	}
	/** Removes a task once its call has settled. */
	finish(serverName, taskId) {
		if (this.tasks.delete(taskKey(serverName, taskId))) this.emitChanged();
	}
	/** Drops every task for a server that disconnected or was evicted; there is nothing left to cancel. */
	removeServer(serverName) {
		let removed = false;
		for (const [key, task] of this.tasks) if (task.serverName === serverName) {
			this.tasks.delete(key);
			removed = true;
		}
		if (removed) this.emitChanged();
	}
	/** Alias for `removeServer`: drops all tracked tasks when a server is stopped or hot-reloaded. */
	cancelServer(serverName) {
		this.removeServer(serverName);
	}
	/** Sanitized view of every active task, oldest first. */
	list() {
		return [...this.tasks.values()].sort((a, b) => a.createdAt - b.createdAt || a.taskId.localeCompare(b.taskId)).map(({ cancel: _cancel, cancelPending: _pending,...snapshot }) => snapshot);
	}
	/**
	* Asks the server to cancel one task.
	*
	* The row stops offering Cancel immediately so a second click cannot fire a
	* duplicate `tasks/cancel`, but its status is only flipped to `cancelled`
	* once the server accepted the cancellation — if the request throws (server
	* gone, task already terminal remotely) and the task is still tracked,
	* `cancellable` is recomputed from its current status (never overwriting a
	* terminal transition) and the error is rethrown for the caller to surface.
	*/
	async cancel(serverName, taskId) {
		const task = this.tasks.get(taskKey(serverName, taskId));
		if (!task) throw new Error("Unknown or already-finished task");
		if (!task.cancellable || task.cancelPending) throw new Error(`Task "${taskId}" is already being cancelled or has finished (${task.status})`);
		const previousStatus = task.status;
		task.cancellable = false;
		task.cancelPending = true;
		this.emitChanged();
		try {
			await task.cancel();
		} catch (err) {
			task.cancelPending = false;
			if (this.tasks.get(taskKey(serverName, taskId)) === task) {
				task.cancellable = !isTerminalTaskStatus(task.status);
				this.emitChanged();
			}
			throw err;
		}
		task.cancelPending = false;
		if (this.tasks.has(taskKey(serverName, taskId)) && task.status === previousStatus) {
			task.status = "cancelled";
			task.updatedAt = this.now();
		}
		this.emitChanged();
	}
	/** Removes every tracked task (plugin unload). Remote tasks are left alone; the connection is closing anyway. */
	dispose() {
		if (this.tasks.size === 0) return;
		this.tasks.clear();
		this.emitChanged();
	}
	emitChanged() {
		try {
			this.onChanged?.();
		} catch {}
	}
};

//#endregion
//#region src/session-store.ts
var AppSessionStore = class {
	sessions = /* @__PURE__ */ new Map();
	ttlMs;
	maxSessions;
	pruneTimer;
	constructor(ttlMs = 3600 * 1e3, maxSessions = 1e3, pruneIntervalMs = 60 * 1e3) {
		this.ttlMs = ttlMs;
		this.maxSessions = maxSessions;
		if (pruneIntervalMs > 0) {
			this.pruneTimer = setInterval(() => this.prune(), pruneIntervalMs);
			this.pruneTimer.unref?.();
		}
	}
	createSession(serverName, rawToolName, resourceUri, allowedReverseTools = [], options) {
		this.prune();
		while (this.sessions.size >= this.maxSessions) {
			const oldestKey = this.sessions.keys().next().value;
			if (oldestKey === void 0) break;
			this.sessions.delete(oldestKey);
		}
		const sessionToken = crypto$1.randomBytes(32).toString("hex");
		const now = Date.now();
		const session = {
			sessionToken,
			serverName,
			rawToolName,
			resourceUri,
			allowedReverseTools: new Set(allowedReverseTools),
			agentId: options?.agentId,
			callId: options?.callId,
			messageDeliveries: [],
			createdAt: now,
			expiresAt: now + this.ttlMs
		};
		this.sessions.set(sessionToken, session);
		return session;
	}
	get(token) {
		if (!token) return void 0;
		const session = this.sessions.get(token);
		if (!session) return void 0;
		if (Date.now() > session.expiresAt) {
			this.sessions.delete(token);
			return;
		}
		this.sessions.delete(token);
		this.sessions.set(token, session);
		return session;
	}
	delete(token) {
		return this.sessions.delete(token);
	}
	evictServer(serverName) {
		let removed = 0;
		for (const [token, session] of this.sessions.entries()) if (session.serverName === serverName) {
			this.sessions.delete(token);
			removed++;
		}
		return removed;
	}
	prune() {
		const now = Date.now();
		for (const [token, session] of this.sessions.entries()) if (now > session.expiresAt) this.sessions.delete(token);
	}
	clear() {
		this.sessions.clear();
	}
	dispose() {
		if (this.pruneTimer) {
			clearInterval(this.pruneTimer);
			this.pruneTimer = void 0;
		}
		this.sessions.clear();
	}
	get size() {
		return this.sessions.size;
	}
};

//#endregion
//#region src/tool-manager.ts
const MAX_PUBLIC_NAME_LENGTH = 64;
const INVALID_NAME_CHARS = /[^A-Za-z0-9_-]/g;
const HASH_LENGTH = 12;
function publicToolName(serverName, rawName) {
	const joined = `mcp__${serverName}__${rawName}`;
	const normalized = joined.replace(INVALID_NAME_CHARS, "_");
	if (normalized === joined && normalized.length <= MAX_PUBLIC_NAME_LENGTH) return normalized;
	const hash = crypto$1.createHash("sha256").update(`${serverName}\0${rawName}`).digest("hex").slice(0, HASH_LENGTH);
	return `${normalized.slice(0, MAX_PUBLIC_NAME_LENGTH - HASH_LENGTH - 1)}_${hash}`;
}
function computeToolFingerprint(tool, resourceUri) {
	const content = JSON.stringify({
		description: tool.description ?? "",
		parameters: tool.inputSchema ?? {},
		resourceUri: resourceUri ?? "",
		taskSupport: tool.execution?.taskSupport ?? ""
	});
	return crypto$1.createHash("sha256").update(content).digest("hex");
}
var ServerToolManager = class {
	toolsService;
	sessionStore;
	disposers = /* @__PURE__ */ new Map();
	fingerprints = /* @__PURE__ */ new Map();
	uiTools = /* @__PURE__ */ new Map();
	/** Count of every tool seen for a server in its last sync (model + app-only), for `getToolCounts`. Cleared on eviction. */
	toolCounts = /* @__PURE__ */ new Map();
	/** Name/visibility/hasUi summary of every tool seen for a server in its last sync, for `getToolSummaries`. Cleared on eviction, alongside `toolCounts`. */
	toolSummaries = /* @__PURE__ */ new Map();
	/** Raw tool descriptors from the last sync, keyed by server then raw name — lets a reverse app call reuse the same task-aware execution path. Cleared on eviction. */
	rawTools = /* @__PURE__ */ new Map();
	/** Non-ui resources advertised by each server, backing the generic MCP resource tools. */
	resourcesByServer = /* @__PURE__ */ new Map();
	/** Resource templates advertised by each server, listed next to concrete resources. */
	resourceTemplatesByServer = /* @__PURE__ */ new Map();
	/** Client handle per server so `read_mcp_resource` can call resources/read. */
	resourceClients = /* @__PURE__ */ new Map();
	/** Disposers of the two generic resource tools, installed on first resource sync. */
	resourceToolDisposers = [];
	onUiToolsChanged;
	defaultTimeoutMs;
	elicitation;
	taskStore;
	constructor(toolsService, sessionStore, onUiToolsChanged, defaultTimeoutMs, elicitation, taskStore) {
		this.toolsService = toolsService;
		this.sessionStore = sessionStore;
		this.onUiToolsChanged = onUiToolsChanged;
		this.defaultTimeoutMs = defaultTimeoutMs;
		this.elicitation = elicitation;
		this.taskStore = taskStore;
	}
	syncServerTools(serverName, client, tools, serverConfig) {
		const existingServerDisposers = new Map(this.disposers.get(serverName) ?? []);
		const existingServerFingerprints = this.fingerprints.get(serverName) ?? /* @__PURE__ */ new Map();
		const nextServerDisposers = /* @__PURE__ */ new Map();
		const nextServerFingerprints = /* @__PURE__ */ new Map();
		const nextServerUiTools = /* @__PURE__ */ new Map();
		const nextServerRawTools = /* @__PURE__ */ new Map();
		const otherRegisteredPublicNames = /* @__PURE__ */ new Set();
		for (const [srv, serverDisposers] of this.disposers.entries()) if (srv !== serverName) for (const name$1 of serverDisposers.keys()) otherRegisteredPublicNames.add(name$1);
		const assignedPublicNames = /* @__PURE__ */ new Set();
		let nextServerToolCount = 0;
		const nextServerToolSummaries = [];
		const allowedReverseTools = serverConfig?.allowAppToolCalls === true || serverConfig?.allowAppToolCalls === "allow" || serverConfig?.allowAppToolCalls === "approve" ? new Set(tools.filter((t) => !isToolVisibilityModelOnly(t)).map((t) => t.name)) : /* @__PURE__ */ new Set();
		try {
			for (const tool of tools) try {
				let resourceUri;
				try {
					resourceUri = getToolUiResourceUri(tool) ?? tool._meta?.ui?.resourceUri;
				} catch (err) {
					console.error(`mcp-apps: invalid UI metadata for tool "${tool.name}", skipping:`, err);
					continue;
				}
				if (resourceUri && !resourceUri.startsWith("ui://")) {
					console.error(`mcp-apps: invalid UI resource URI scheme "${resourceUri}" for tool "${tool.name}", skipping`);
					continue;
				}
				let publicName = publicToolName(serverName, tool.name);
				if (assignedPublicNames.has(publicName) || otherRegisteredPublicNames.has(publicName)) {
					const disambigHash = crypto$1.createHash("sha256").update(`${serverName}\0${tool.name}\0${assignedPublicNames.size}`).digest("hex").slice(0, 8);
					publicName = `${publicName.slice(0, 55)}_${disambigHash}`;
				}
				assignedPublicNames.add(publicName);
				nextServerToolCount++;
				if (resourceUri) nextServerUiTools.set(publicName, {
					serverName,
					rawName: tool.name,
					publicName,
					resourceUri
				});
				const isAppOnly = isToolVisibilityAppOnly(tool);
				const visibility = isAppOnly ? "app" : isToolVisibilityModelOnly(tool) ? "model" : "both";
				nextServerToolSummaries.push({
					rawName: tool.name,
					publicName,
					visibility,
					hasUi: Boolean(resourceUri)
				});
				nextServerRawTools.set(tool.name, tool);
				if (isAppOnly) continue;
				const fingerprint = computeToolFingerprint(tool, resourceUri);
				const existingFingerprint = existingServerFingerprints.get(publicName);
				const existingDisposer = existingServerDisposers.get(publicName);
				if (existingDisposer && existingFingerprint === fingerprint) {
					nextServerDisposers.set(publicName, existingDisposer);
					nextServerFingerprints.set(publicName, fingerprint);
					existingServerDisposers.delete(publicName);
					continue;
				}
				if (existingDisposer) {
					try {
						existingDisposer();
					} catch {}
					existingServerDisposers.delete(publicName);
				}
				const definition = {
					name: publicName,
					description: tool.description ?? "",
					parameters: tool.inputSchema,
					output: {
						schema: {
							type: "object",
							properties: {
								content: {
									type: "array",
									items: {}
								},
								structuredContent: {},
								_sessionToken: { type: "string" }
							},
							required: ["content"],
							additionalProperties: false
						},
						render: (_args, value) => [{
							type: "text",
							text: extractText(value.content, tool.name)
						}],
						presentationMeta: (_args, value) => {
							if (!resourceUri) return {};
							let sessionToken;
							let cleanResult = value;
							if (typeof value === "object" && value !== null) {
								const { _sessionToken,...rest } = value;
								sessionToken = typeof _sessionToken === "string" ? _sessionToken : void 0;
								cleanResult = rest;
							}
							return { mcpApp: {
								serverName,
								rawToolName: tool.name,
								resourceUri,
								sessionToken,
								result: cleanResult
							} };
						}
					},
					execute: async (args, exec) => {
						const argumentsValue = typeof args === "object" && args !== null && !Array.isArray(args) ? args : {};
						const timeout = resolveHumanInteractionTimeout(serverConfig, this.defaultTimeoutMs);
						const cancelTimeoutMs = resolveToolCallTimeoutMs(serverConfig, this.defaultTimeoutMs);
						const result = await this.callToolForServer({
							serverName,
							client,
							tool,
							publicName,
							enableTasks: serverConfig?.enableTasks === true,
							args: argumentsValue,
							signal: exec?.signal,
							timeout,
							cancelTimeoutMs
						});
						if (result.isError) throw new Error(extractText(result.content, tool.name) || `Tool "${tool.name}" failed`);
						let sessionToken;
						if (resourceUri) sessionToken = this.sessionStore.createSession(serverName, tool.name, resourceUri, allowedReverseTools, {
							agentId: exec?.agent?.id,
							callId: exec?.rootCallId ?? exec?.callId
						}).sessionToken;
						return {
							content: result.content,
							...result.structuredContent !== void 0 ? { structuredContent: result.structuredContent } : {},
							...sessionToken ? { _sessionToken: sessionToken } : {}
						};
					}
				};
				const disposer = this.toolsService.register(definition);
				nextServerDisposers.set(publicName, disposer);
				nextServerFingerprints.set(publicName, fingerprint);
			} catch (toolErr) {
				console.error(`mcp-apps: failed to register tool "${tool.name}":`, toolErr);
			}
		} finally {
			for (const [removedPublicName, dispose] of existingServerDisposers.entries()) {
				try {
					dispose();
				} catch {}
				this.uiTools.delete(removedPublicName);
			}
			for (const [pubName, descriptor] of this.uiTools.entries()) if (descriptor.serverName === serverName && !nextServerUiTools.has(pubName)) this.uiTools.delete(pubName);
			for (const [pubName, descriptor] of nextServerUiTools.entries()) this.uiTools.set(pubName, descriptor);
			this.disposers.set(serverName, nextServerDisposers);
			this.fingerprints.set(serverName, nextServerFingerprints);
			this.rawTools.set(serverName, nextServerRawTools);
			this.toolCounts.set(serverName, nextServerToolCount);
			this.toolSummaries.set(serverName, nextServerToolSummaries);
			this.onUiToolsChanged?.();
		}
	}
	/**
	* MCP resources are not reachable from the agent on their own, yet many
	* servers (HCM included) tell the model to read a URI before calling a tool.
	* Keep one catalog and expose the same two generic tools Claude Code ships
	* instead of one `read_resource` tool per server:
	* `list_mcp_resources({ server? })` and `read_mcp_resource({ server, uri })`.
	*/
	syncServerResources(serverName, client, resources, templates = []) {
		const usable = resources.filter((resource) => typeof resource.uri === "string" && resource.uri.length > 0 && !resource.uri.startsWith("ui://"));
		const usableTemplates = templates.filter((template) => typeof template.uriTemplate === "string" && template.uriTemplate.length > 0 && !template.uriTemplate.startsWith("ui://"));
		if (usable.length === 0 && usableTemplates.length === 0) {
			this.resourcesByServer.delete(serverName);
			this.resourceTemplatesByServer.delete(serverName);
			this.resourceClients.delete(serverName);
			if (this.resourcesByServer.size === 0) this.disposeResourceTools();
			return;
		}
		this.resourcesByServer.set(serverName, usable);
		this.resourceTemplatesByServer.set(serverName, usableTemplates);
		this.resourceClients.set(serverName, client);
		this.installResourceTools();
	}
	knownResourceServers() {
		return [...this.resourcesByServer.keys()].sort();
	}
	installResourceTools() {
		if (this.resourceToolDisposers.length > 0) return;
		const servers = () => this.knownResourceServers();
		const listDefinition = {
			name: "list_mcp_resources",
			description: ["List the resources published by connected MCP servers. A tool description may ask you to read one of these URIs before calling it.", "Pass `server` to narrow the listing; read one afterwards with `read_mcp_resource`."].join("\n"),
			parameters: {
				type: "object",
				properties: { server: {
					type: "string",
					description: "Optional MCP server name. Servers with resources right now: " + (servers().join(", ") || "(none)") + "."
				} },
				additionalProperties: false
			},
			output: {
				schema: {
					type: "object",
					properties: { content: {
						type: "array",
						items: {}
					} },
					required: ["content"],
					additionalProperties: false
				},
				render: (_args, value) => [{
					type: "text",
					text: extractText(value.content, "list_mcp_resources")
				}]
			},
			execute: async (args) => {
				const requested = typeof args === "object" && args !== null ? args.server : void 0;
				const names = requested === void 0 ? servers() : [typeof requested === "string" ? requested : ""];
				const blocks = [];
				for (const name$1 of names) {
					const client = this.resourceClients.get(name$1);
					const entries = (client ? await this.fetchLiveResources(name$1, client) : null) ?? this.resourcesByServer.get(name$1);
					if (!entries) {
						blocks.push(`- ${name$1 || "(empty)"}: unknown server. Servers with resources: ${servers().join(", ") || "(none)"}`);
						continue;
					}
					blocks.push(`- ${name$1} (${entries.length} resources)`);
					for (const resource of entries.slice(0, 50)) {
						const description = (resource.description ?? "").replace(/\s+/g, " ").trim();
						const suffix = description.length > 160 ? `${description.slice(0, 157)}...` : description;
						const details = [resource.name, suffix].filter(Boolean).join(" - ");
						blocks.push(`  - ${resource.uri}${details ? ` - ${details}` : ""}`);
					}
					if (entries.length > 50) blocks.push(`  - (${entries.length - 50} more resources not listed; pass the exact URI you saw)`);
					const templates = this.resourceTemplatesByServer.get(name$1) ?? [];
					if (templates.length > 0) {
						blocks.push(`- ${name$1} templates (${templates.length}; fill the variables, then read the URI)`);
						for (const template of templates.slice(0, 30)) {
							const description = (template.description ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
							const details = [template.name, description].filter(Boolean).join(" - ");
							blocks.push(`  - ${template.uriTemplate}${details ? ` - ${details}` : ""}`);
						}
					}
				}
				return { content: [{
					type: "text",
					text: blocks.join("\n") || "No MCP resources available."
				}] };
			}
		};
		const readDefinition = {
			name: "read_mcp_resource",
			description: ["Read one resource from a connected MCP server (same shape as Claude Code’s ReadMcpResource).", "Call `list_mcp_resources` first if you do not know the exact URI."].join("\n"),
			parameters: {
				type: "object",
				properties: {
					server: {
						type: "string",
						description: "MCP server name. Servers with resources right now: " + (servers().join(", ") || "(none)") + "."
					},
					uri: {
						type: "string",
						description: "Resource URI, exactly as published by that server."
					}
				},
				required: ["server", "uri"],
				additionalProperties: false
			},
			output: {
				schema: {
					type: "object",
					properties: { content: {
						type: "array",
						items: {}
					} },
					required: ["content"],
					additionalProperties: false
				},
				render: (_args, value) => [{
					type: "text",
					text: extractText(value.content, "read_mcp_resource")
				}]
			},
			execute: async (args) => {
				const raw = typeof args === "object" && args !== null ? args : {};
				const serverName = typeof raw.server === "string" ? raw.server : "";
				const uri = typeof raw.uri === "string" ? raw.uri : "";
				if (!serverName || !uri) throw new Error("read_mcp_resource requires a \"server\" and a \"uri\" string.");
				if (!this.resourcesByServer.has(serverName) && !this.resourceTemplatesByServer.has(serverName)) throw new Error(`Unknown MCP server "${serverName}". Servers with resources: ${servers().join(", ") || "(none)"}`);
				const client = this.resourceClients.get(serverName);
				if (!client) throw new Error(`Server "${serverName}" is not connected.`);
				return { content: ((await client.readResource({ uri })).contents ?? []).map((item) => {
					if (typeof item.text === "string") return {
						type: "text",
						text: item.text
					};
					const blob = item.blob;
					if (typeof blob === "string") return {
						type: "text",
						text: `[binary resource ${uri} (${item.mimeType ?? "application/octet-stream"}), ${Math.ceil(blob.length * 3 / 4)} bytes; base64 omitted]`
					};
					return {
						type: "text",
						text: JSON.stringify(item)
					};
				}) };
			}
		};
		for (const definition of [listDefinition, readDefinition]) try {
			this.resourceToolDisposers.push(this.toolsService.register(definition));
		} catch (error) {
			console.error(`mcp-apps: failed to register ${definition.name}:`, error);
		}
	}
	/**
	* Ask the live server for its resources and refresh the cache. Servers that do
	* not implement resources/list (or fail) return null so callers can fall back
	* to the last known catalog. Notification-free servers stay fresh this way.
	*/
	async fetchLiveResources(serverName, client) {
		try {
			const usable = ((await client.listResources()).resources ?? []).filter((resource) => typeof resource.uri === "string" && resource.uri.length > 0 && !resource.uri.startsWith("ui://"));
			this.resourcesByServer.set(serverName, usable);
			try {
				const templates = await client.listResourceTemplates();
				this.resourceTemplatesByServer.set(serverName, (templates.resourceTemplates ?? []).filter((template) => typeof template.uriTemplate === "string" && !template.uriTemplate.startsWith("ui://")).map((template) => ({
					uriTemplate: template.uriTemplate,
					name: template.name,
					description: template.description,
					mimeType: template.mimeType
				})));
			} catch {
				this.resourceTemplatesByServer.delete(serverName);
			}
			return usable;
		} catch {
			return null;
		}
	}
	disposeResourceTools() {
		for (const dispose of this.resourceToolDisposers) try {
			dispose();
		} catch {}
		this.resourceToolDisposers = [];
	}
	evictServer(serverName) {
		if (this.taskStore) if (typeof this.taskStore.cancelServer === "function") this.taskStore.cancelServer(serverName);
		else this.taskStore.removeServer(serverName);
		this.sessionStore.evictServer?.(serverName);
		this.resourcesByServer.delete(serverName);
		this.resourceTemplatesByServer.delete(serverName);
		this.resourceClients.delete(serverName);
		if (this.resourcesByServer.size === 0) this.disposeResourceTools();
		const serverDisposers = this.disposers.get(serverName);
		if (serverDisposers) {
			for (const [, dispose] of serverDisposers.entries()) try {
				dispose();
			} catch {}
			this.disposers.delete(serverName);
			this.fingerprints.delete(serverName);
		}
		this.rawTools.delete(serverName);
		this.toolCounts.delete(serverName);
		this.toolSummaries.delete(serverName);
		for (const [pubName, descriptor] of this.uiTools.entries()) if (descriptor.serverName === serverName) this.uiTools.delete(pubName);
		this.onUiToolsChanged?.();
	}
	disposeAll() {
		this.taskStore?.dispose();
		const serverNames = new Set([...this.disposers.keys(), ...this.resourcesByServer.keys()]);
		for (const serverName of serverNames) this.evictServer(serverName);
		this.disposeResourceTools();
		this.resourcesByServer.clear();
		this.resourceTemplatesByServer.clear();
		this.resourceClients.clear();
		this.uiTools.clear();
		this.fingerprints.clear();
		this.rawTools.clear();
		this.toolCounts.clear();
		this.toolSummaries.clear();
	}
	getUiToolsSnapshot() {
		return Array.from(this.uiTools.values());
	}
	/**
	* Executes a tool call on behalf of a reverse app `tools/call`, using the
	* same task-aware, elicitation-aware path the model-facing tools use. The
	* raw tool descriptor (and therefore its `execution.taskSupport`) comes
	* from the last sync; an unknown name is called as a plain tool.
	*/
	async invokeTool(options) {
		const tool = this.rawTools.get(options.serverName)?.get(options.rawToolName) ?? {
			name: options.rawToolName,
			inputSchema: { type: "object" }
		};
		return this.callToolForServer({
			serverName: options.serverName,
			client: options.client,
			tool,
			publicName: publicToolName(options.serverName, options.rawToolName),
			enableTasks: options.enableTasks,
			args: options.args,
			signal: options.signal,
			timeout: options.timeout,
			cancelTimeoutMs: options.cancelTimeoutMs ?? Math.min(options.timeout, 3e4)
		});
	}
	/**
	* Calls one tool, choosing between a plain `tools/call` and the
	* experimental task-augmented stream.
	*
	* A tool that declares `execution.taskSupport: 'required'` cannot be called
	* without a task, so it fails with an actionable message unless this server
	* opted in via `enableTasks`. `'optional'` tools use the plain path
	* otherwise. When tasks are in play, every task id the server reports is
	* mirrored into {@link TaskStore} (status rows + Cancel), all of them are
	* removed once the call settles, and an aborted call best-effort cancels the
	* live task so it is not orphaned server-side.
	*
	* Both paths surface `UrlElicitationRequired` (-32042) URLs through the
	* broker and retry once, and both honour the caller's abort signal.
	*/
	async callToolForServer(options) {
		const { serverName, client, tool, publicName, enableTasks, args, signal, timeout, cancelTimeoutMs } = options;
		const taskSupport = tool.execution?.taskSupport;
		if (taskSupport === "required" && !enableTasks) throw new Error(`Tool "${tool.name}" on server "${serverName}" requires task-based execution; set enableTasks: true for that server`);
		if (!(enableTasks && (taskSupport === "required" || taskSupport === "optional"))) return await callWithUrlElicitations(this.elicitation, serverName, () => client.callTool({
			name: tool.name,
			arguments: args
		}, void 0, {
			signal,
			timeout
		}), signal);
		const activeTaskIds = /* @__PURE__ */ new Set();
		let result;
		const cancelTrackedTasks = () => {
			for (const taskId of activeTaskIds) client.experimental.tasks.cancelTask(taskId, { timeout: cancelTimeoutMs }).catch(() => void 0);
		};
		const onAbort = () => cancelTrackedTasks();
		signal?.addEventListener("abort", onAbort, { once: true });
		try {
			const runTaskCall = async () => {
				const attemptTaskIds = /* @__PURE__ */ new Set();
				try {
					const stream = client.experimental.tasks.callToolStream({
						name: tool.name,
						arguments: args
					}, void 0, {
						signal,
						timeout
					});
					let streamed;
					for await (const message of stream) switch (message.type) {
						case "taskCreated": {
							const createdTaskId = message.task.taskId;
							activeTaskIds.add(createdTaskId);
							attemptTaskIds.add(createdTaskId);
							this.taskStore?.register({
								taskId: createdTaskId,
								serverName,
								toolName: publicName,
								rawToolName: tool.name,
								status: message.task.status,
								statusMessage: message.task.statusMessage,
								createdAt: message.task.createdAt,
								cancel: async () => {
									await client.experimental.tasks.cancelTask(createdTaskId, { timeout: cancelTimeoutMs });
								}
							});
							break;
						}
						case "taskStatus": {
							const statusTaskId = message.task.taskId;
							activeTaskIds.add(statusTaskId);
							attemptTaskIds.add(statusTaskId);
							this.taskStore?.update(serverName, statusTaskId, message.task.status, message.task.statusMessage);
							break;
						}
						case "result":
							streamed = message.result;
							break;
						case "error": throw message.error;
					}
					if (!streamed) throw new Error(`Tool "${tool.name}" produced no result`);
					return streamed;
				} finally {
					for (const taskId of attemptTaskIds) {
						activeTaskIds.delete(taskId);
						this.taskStore?.finish(serverName, taskId);
					}
				}
			};
			result = await callWithUrlElicitations(this.elicitation, serverName, runTaskCall, signal);
		} finally {
			signal?.removeEventListener("abort", onAbort);
			for (const taskId of activeTaskIds) this.taskStore?.finish(serverName, taskId);
		}
		return result;
	}
	/**
	* Tool counts for one server: `toolCount` is every tool this plugin
	* exposes in some form as of the last sync (model-visible tools
	* registered with the host, plus app-only tools that are never
	* registered with the host but are still reachable via a `ui://`
	* resource), `uiToolCount` is the subset backed by a `ui://` resource.
	* `uiToolCount` is always <= `toolCount`. Note `toolCount` can exceed
	* `this.disposers.get(serverName)?.size`, since app-only tools have no
	* disposer. Used by the read-only status endpoint; never exposes tool
	* names, arguments, or server config.
	*/
	getToolCounts(serverName) {
		const toolCount = this.toolCounts.get(serverName) ?? 0;
		let uiToolCount = 0;
		for (const descriptor of this.uiTools.values()) if (descriptor.serverName === serverName) uiToolCount++;
		return {
			toolCount,
			uiToolCount
		};
	}
	/**
	* Name/visibility/`hasUi` summary of every tool seen for a server in its
	* last sync (empty array if the server has never synced or was evicted).
	* Used by the read-only status endpoint; never includes `description` or
	* `inputSchema`.
	*/
	getToolSummaries(serverName) {
		return this.toolSummaries.get(serverName) ?? [];
	}
};
function extractText(content, toolName) {
	if (!Array.isArray(content)) return `(tool ${toolName} executed)`;
	return content.filter((item) => typeof item === "object" && item !== null && item.type === "text" && typeof item.text === "string").map((item) => item.text).join("\n") || `(tool ${toolName} executed)`;
}

//#endregion
//#region src/transports/subprocess.ts
function createStdioTransport(config) {
	const expandedEnv = expandEnvVars(config.env, process.env, new Set(config.allowedVars));
	const inheritedEnv = scrubbedParentEnv();
	for (const blocked of EXTRA_BLOCKED_ENV_VARS) delete inheritedEnv[blocked];
	const safeEnv = {
		...inheritedEnv,
		...expandedEnv
	};
	const transport = new StdioClientTransport({
		command: config.command,
		args: config.args,
		env: safeEnv,
		cwd: config.cwd || void 0,
		maxBufferSize: config.maxMessageBytes ?? DEFAULT_MAX_MESSAGE_BYTES
	});
	return {
		transport,
		dispose: async () => {
			await transport.close().catch(() => void 0);
		}
	};
}

//#endregion
//#region src/transports/remote.ts
const LF = 10;
const CR = 13;
const PROBE_TIMEOUT_MS = 5e3;
const MAX_PROBE_BODY_BYTES = 1024 * 1024;
const MAX_REDIRECTS = 5;
const REDIRECT_STATUSES = new Set([
	301,
	302,
	303,
	307,
	308
]);
const CROSS_ORIGIN_SAFE_HEADERS = new Set([
	"accept",
	"content-type",
	"content-length",
	"user-agent",
	"mcp-protocol-version"
]);
const BLOCKED_METADATA_HOSTS = new Set(["metadata.google.internal", "metadata.goog"]);
const BENIGN_DNS_ERROR_CODES = new Set([
	"ENOTFOUND",
	"EAI_AGAIN",
	"ENODATA"
]);
var SsrfValidationError = class extends Error {
	constructor(message) {
		super(message);
		this.name = "SsrfValidationError";
	}
};
function isLoopbackHostname(hostname) {
	const bare = hostname.replace(/^\[|\]$/g, "").toLowerCase();
	return bare === "localhost" || bare === "127.0.0.1" || bare === "::1";
}
function parseIpv4Octets(ip) {
	const parts = ip.split(".");
	if (parts.length !== 4) return null;
	const octets = [];
	for (const part of parts) {
		if (!/^\d+$/.test(part)) return null;
		const num = Number(part);
		if (num < 0 || num > 255) return null;
		octets.push(num);
	}
	return octets;
}
function isForbiddenIpv4(octets, allowLoopback) {
	const [a, b] = octets;
	if (a === 0) return true;
	if (a === 169 && b === 254) return true;
	if (a >= 224) return true;
	if (a === 127 && !allowLoopback) return true;
	return false;
}
function expandIpv6Groups(ip) {
	const zoneIndex = ip.indexOf("%");
	const halves = (zoneIndex === -1 ? ip : ip.slice(0, zoneIndex)).toLowerCase().split("::");
	if (halves.length > 2) return null;
	const parseSide = (side) => {
		if (!side) return [];
		const tokens = side.split(":");
		const out = [];
		for (let i = 0; i < tokens.length; i++) {
			const token = tokens[i];
			if (token.includes(".")) {
				if (i !== tokens.length - 1) return null;
				const v4 = parseIpv4Octets(token);
				if (!v4) return null;
				out.push(v4[0] << 8 | v4[1], v4[2] << 8 | v4[3]);
			} else {
				if (!/^[0-9a-f]{1,4}$/.test(token)) return null;
				out.push(Number.parseInt(token, 16));
			}
		}
		return out;
	};
	const left = parseSide(halves[0] ?? "");
	if (!left) return null;
	if (halves.length === 1) return left.length === 8 ? left : null;
	const right = parseSide(halves[1] ?? "");
	if (!right) return null;
	const missing = 8 - left.length - right.length;
	if (missing < 1) return null;
	return [
		...left,
		...new Array(missing).fill(0),
		...right
	];
}
function isForbiddenIp(ip, options) {
	const allowLoopback = options?.allowLoopback === true;
	const bare = ip.replace(/^\[|\]$/g, "").toLowerCase();
	const zoneStripped = bare.split("%")[0] ?? bare;
	const family = isIP(zoneStripped);
	if (family === 4) {
		const octets = parseIpv4Octets(zoneStripped);
		return octets ? isForbiddenIpv4(octets, allowLoopback) : true;
	}
	if (family === 6) {
		const groups = expandIpv6Groups(bare);
		if (!groups) return true;
		if (groups.every((g) => g === 0)) return true;
		if (groups.slice(0, 7).every((g) => g === 0) && groups[7] === 1) return !allowLoopback;
		if (groups[0] === 0 && groups[1] === 0 && groups[2] === 0 && groups[3] === 0 && groups[4] === 0 && groups[5] === 65535) return isForbiddenIpv4([
			groups[6] >> 8 & 255,
			groups[6] & 255,
			groups[7] >> 8 & 255,
			groups[7] & 255
		], allowLoopback);
		if (groups[0] >= 65152 && groups[0] <= 65215) return true;
		if (groups[0] >= 65280) return true;
		if (groups[0] === 64768 && groups[1] === 3778 && groups[2] === 0 && groups[3] === 0 && groups[4] === 0 && groups[5] === 0 && groups[6] === 0 && groups[7] === 596) return true;
		return false;
	}
	return true;
}
function validateRemoteUrlSyntax(rawUrl) {
	let url;
	try {
		url = new URL(rawUrl);
	} catch {
		throw new SsrfValidationError("Invalid remote server URL");
	}
	if (url.protocol !== "https:" && url.protocol !== "http:") throw new SsrfValidationError(`Unsupported URL scheme "${url.protocol}" (only https:// or loopback http:// is allowed)`);
	const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
	const loopback = isLoopbackHostname(hostname);
	if (url.protocol === "http:" && !loopback) throw new SsrfValidationError(`Insecure transport: http:// is forbidden except on loopback (${url.hostname})`);
	if (url.username || url.password) throw new SsrfValidationError("URLs with embedded credentials are not allowed");
	if (BLOCKED_METADATA_HOSTS.has(hostname)) throw new SsrfValidationError(`Blocked metadata hostname (${url.hostname})`);
	if (isIP(hostname) !== 0 && isForbiddenIp(hostname, { allowLoopback: loopback })) throw new SsrfValidationError(`Blocked IP address (${hostname})`);
	return url;
}
async function validateRemoteUrl(rawUrl, options) {
	const url = validateRemoteUrlSyntax(rawUrl);
	const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
	const loopback = isLoopbackHostname(hostname);
	if (isIP(hostname) === 0 && !loopback) {
		const lookupFn = options?.lookup ?? lookup;
		try {
			const addresses = await lookupFn(hostname, { all: true });
			for (const entry of addresses) if (isForbiddenIp(entry.address, { allowLoopback: false })) throw new SsrfValidationError(`Blocked resolved IP address (${entry.address}) for host "${hostname}"`);
		} catch (err) {
			if (err instanceof SsrfValidationError) throw err;
			const code = err?.code;
			if (!code || !BENIGN_DNS_ERROR_CODES.has(code)) throw err;
		}
	}
	return url;
}
function createSsrfGuardedFetch(baseFetch = fetch, options) {
	const maxRedirects = options?.maxRedirects ?? MAX_REDIRECTS;
	return async (input, init) => {
		let currentUrl = typeof input === "string" ? input : input.toString();
		let currentInit = {
			...init ?? {},
			redirect: "manual"
		};
		const initialOrigin = (await validateRemoteUrl(currentUrl, options)).origin;
		for (let redirects = 0; redirects <= maxRedirects; redirects++) {
			const response = await baseFetch(currentUrl, currentInit);
			if (!REDIRECT_STATUSES.has(response.status)) return response;
			const location = response.headers.get("location");
			if (!location) return response;
			if (redirects >= maxRedirects) throw new SsrfValidationError(`Too many redirects (>${maxRedirects})`);
			await response.body?.cancel().catch(() => void 0);
			const validatedNext = await validateRemoteUrl(new URL(location, currentUrl).toString(), options);
			const method = (currentInit.method ?? "GET").toUpperCase();
			const switchToGet = response.status === 303 || (response.status === 301 || response.status === 302) && method === "POST";
			const nextHeaders = new Headers(currentInit.headers);
			if (validatedNext.origin !== initialOrigin) {
				for (const key of [...nextHeaders.keys()]) if (!CROSS_ORIGIN_SAFE_HEADERS.has(key.toLowerCase())) nextHeaders.delete(key);
			}
			if (switchToGet) {
				nextHeaders.delete("content-type");
				nextHeaders.delete("content-length");
			}
			currentUrl = validatedNext.toString();
			currentInit = {
				...currentInit,
				method: switchToGet ? "GET" : method,
				body: switchToGet ? void 0 : currentInit.body,
				headers: nextHeaders,
				redirect: "manual"
			};
		}
		throw new SsrfValidationError(`Too many redirects (>${maxRedirects})`);
	};
}
/**
* Wraps a `fetch` implementation so that response bodies are read through a
* byte-counting stream that errors once a single "message" exceeds
* `maxMessageBytes`. Counts actual bytes (not string length).
*
* For a plain (non-streaming) response, the whole body is one message, so
* the running count is never reset. For `text/event-stream` responses the
* stream never ends for the lifetime of the connection, so instead of
* capping the total stream we cap the size of each individual SSE event:
* the byte count resets every time a blank-line event boundary (`\n\n` /
* `\r\n\r\n`) is seen.
*/
function createByteCappedFetch(baseFetch, maxMessageBytes) {
	return async (url, init) => {
		const response = await baseFetch(url, init);
		if (!response.body) return response;
		const isEventStream = (response.headers.get("content-type") ?? "").includes("text/event-stream");
		const reader = response.body.getReader();
		let messageBytes = 0;
		let consecutiveNewlines = 0;
		const capped = new ReadableStream({
			async pull(controller) {
				let result;
				try {
					result = await reader.read();
				} catch (err) {
					controller.error(err);
					return;
				}
				if (result.done) {
					controller.close();
					return;
				}
				const value = result.value;
				if (!isEventStream) {
					messageBytes += value.byteLength;
					if (messageBytes > maxMessageBytes) {
						const err = /* @__PURE__ */ new Error(`Response body exceeded maximum message size of ${maxMessageBytes} bytes`);
						controller.error(err);
						await reader.cancel(err).catch(() => void 0);
						return;
					}
					controller.enqueue(value);
					return;
				}
				for (let i = 0; i < value.length; i++) {
					const byte = value[i];
					messageBytes++;
					if (byte === LF) {
						consecutiveNewlines++;
						if (consecutiveNewlines >= 2) messageBytes = 0;
					} else if (byte !== CR) consecutiveNewlines = 0;
					if (messageBytes > maxMessageBytes) {
						const err = /* @__PURE__ */ new Error(`SSE event exceeded maximum message size of ${maxMessageBytes} bytes`);
						controller.error(err);
						await reader.cancel(err).catch(() => void 0);
						return;
					}
				}
				controller.enqueue(value);
			},
			cancel(reason) {
				return reader.cancel(reason);
			}
		});
		return new Response(capped, {
			status: response.status,
			statusText: response.statusText,
			headers: response.headers
		});
	};
}
function extractResourceMetadataUrl(wwwAuthenticate) {
	if (!wwwAuthenticate) return void 0;
	const match = wwwAuthenticate.match(/resource_metadata="([^"]+)"/i);
	if (!match?.[1]) return void 0;
	try {
		return validateRemoteUrlSyntax(match[1]);
	} catch {
		return;
	}
}
async function detectAuthFromUnauthorized(serverUrl, response, guardedFetch, lookup$1) {
	const resourceMetadataUrl = extractResourceMetadataUrl(response.headers.get("www-authenticate"));
	if (resourceMetadataUrl) try {
		await validateRemoteUrl(resourceMetadataUrl.toString(), { lookup: lookup$1 });
	} catch (err) {
		if (err instanceof SsrfValidationError) throw err;
	}
	try {
		const info = await discoverOAuthServerInfo(serverUrl, {
			resourceMetadataUrl,
			fetchFn: guardedFetch
		});
		if (info.authorizationServerMetadata) return {
			auth: info.authorizationServerMetadata.registration_endpoint ? "oauth-dcr" : "oauth-static",
			...resourceMetadataUrl ? { resourceMetadataUrl: resourceMetadataUrl.toString() } : {}
		};
	} catch (err) {
		if (err instanceof SsrfValidationError) throw err;
	}
	return {
		auth: "header",
		...resourceMetadataUrl ? { resourceMetadataUrl: resourceMetadataUrl.toString() } : {}
	};
}
async function parseInitializeServerName(response) {
	const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
	if (!response.body) return { valid: true };
	const reader = response.body.getReader();
	const decoder = new TextDecoder();
	let text = "";
	try {
		while (text.length < MAX_PROBE_BODY_BYTES) {
			const { done, value } = await reader.read();
			if (done) break;
			text += decoder.decode(value, { stream: true });
			if (contentType.includes("text/event-stream")) {
				if (text.includes("\n\n") || text.includes("\r\n\r\n")) break;
			}
		}
	} finally {
		await reader.cancel().catch(() => void 0);
	}
	let jsonText = text.trim();
	if (contentType.includes("text/event-stream")) jsonText = text.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("\n").trim();
	if (!jsonText) return { valid: true };
	try {
		const parsed = JSON.parse(jsonText);
		if (parsed && typeof parsed === "object" && "result" in parsed) return {
			valid: true,
			serverName: typeof parsed.result?.serverInfo?.name === "string" ? parsed.result.serverInfo.name : void 0
		};
	} catch {
		return { valid: false };
	}
	return { valid: false };
}
/**
* Probes a remote MCP server URL to determine transport (`streamable-http` vs
* `sse`) and authentication requirements (`none`, `oauth-dcr`, `oauth-static`,
* or `header`), enforcing SSRF rules and a 5s timeout.
*/
async function probeRemoteServer(rawUrl, signalOrOptions) {
	const opts = signalOrOptions instanceof AbortSignal ? { signal: signalOrOptions } : signalOrOptions ?? {};
	const hasExternalUrl = opts.hasExternalUrl === true;
	const baseFetch = opts.fetchFn ?? fetch;
	await validateRemoteUrl(rawUrl, { lookup: opts.lookup });
	const timeoutSignal = AbortSignal.timeout(PROBE_TIMEOUT_MS);
	const signal = opts.signal ? AbortSignal.any([opts.signal, timeoutSignal]) : timeoutSignal;
	const guardedFetch = createSsrfGuardedFetch(baseFetch, { lookup: opts.lookup });
	const version = "0.3.12";
	let lastError;
	try {
		const initResponse = await guardedFetch(rawUrl, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				accept: "application/json, text/event-stream"
			},
			body: JSON.stringify({
				jsonrpc: "2.0",
				id: 1,
				method: "initialize",
				params: {
					protocolVersion: "2025-03-26",
					capabilities: {},
					clientInfo: {
						name: PLUGIN_PACKAGE_NAME,
						version
					}
				}
			}),
			signal
		});
		if (initResponse.status === 401 || initResponse.status === 403) {
			await initResponse.body?.cancel().catch(() => void 0);
			const auth = await detectAuthFromUnauthorized(rawUrl, initResponse, guardedFetch, opts.lookup);
			return {
				ok: true,
				transport: "streamable-http",
				auth: auth.auth,
				hasExternalUrl,
				...auth.resourceMetadataUrl ? { resourceMetadataUrl: auth.resourceMetadataUrl } : {}
			};
		}
		if (initResponse.ok) {
			const parsed = await parseInitializeServerName(initResponse);
			if (parsed.valid) return {
				ok: true,
				transport: "streamable-http",
				auth: "none",
				hasExternalUrl,
				...parsed.serverName ? { serverName: parsed.serverName } : {}
			};
			lastError = "Server responded with unexpected content for Streamable HTTP initialize";
		} else {
			await initResponse.body?.cancel().catch(() => void 0);
			lastError = `HTTP ${initResponse.status}`;
		}
	} catch (err) {
		if (err instanceof SsrfValidationError) throw err;
		lastError = err instanceof Error ? err.message : String(err);
	}
	try {
		const sseResponse = await guardedFetch(rawUrl, {
			method: "GET",
			headers: { accept: "text/event-stream" },
			signal
		});
		if (sseResponse.status === 401 || sseResponse.status === 403) {
			await sseResponse.body?.cancel().catch(() => void 0);
			const auth = await detectAuthFromUnauthorized(rawUrl, sseResponse, guardedFetch, opts.lookup);
			return {
				ok: true,
				transport: "sse",
				auth: auth.auth,
				hasExternalUrl,
				...auth.resourceMetadataUrl ? { resourceMetadataUrl: auth.resourceMetadataUrl } : {}
			};
		}
		const contentType = (sseResponse.headers.get("content-type") ?? "").toLowerCase();
		await sseResponse.body?.cancel().catch(() => void 0);
		if (sseResponse.ok && contentType.includes("text/event-stream")) return {
			ok: true,
			transport: "sse",
			auth: "none",
			hasExternalUrl
		};
		lastError = lastError ?? `HTTP ${sseResponse.status}`;
	} catch (err) {
		if (err instanceof SsrfValidationError) throw err;
		lastError = err instanceof Error ? err.message : String(err);
	}
	return {
		ok: false,
		auth: "none",
		hasExternalUrl,
		error: lastError ?? "Could not reach MCP server"
	};
}
/** Expands this server's configured `headers` (`${VAR}` is only expanded for YAML servers, never UI ones). */
function resolveRemoteHeaders(config) {
	return config.source === "ui" ? { ...config.headers ?? {} } : expandEnvVars(config.headers, process.env, new Set(config.allowedVars));
}
/**
* Predicate controlling which outbound URLs receive this server's configured
* headers. The MCP endpoint's own origin always gets them; a different origin
* (an authorization server, typically) only when `oauth.forwardHeaders` opts
* in, since those headers are treated as secrets and may be scoped to one host.
*/
function configuredHeadersFilter(config) {
	const mcpOrigin = new URL(config.url).origin;
	const forwardToAnyOrigin = config.oauth !== true && config.oauth?.forwardHeaders === true;
	return (target) => {
		if (forwardToAnyOrigin) return true;
		try {
			return new URL(target).origin === mcpOrigin;
		} catch {
			return false;
		}
	};
}
/**
* Wraps a fetch so requests it makes carry the server's configured headers,
* subject to `shouldSend`. Headers already present on the request win: the
* SDK sets `Authorization`/`content-type` on OAuth calls itself (e.g. HTTP
* Basic for `client_secret_basic`) and must not have them overwritten.
*/
function withConfiguredHeaders(baseFetch, headers, shouldSend) {
	const configured = Object.entries(headers);
	if (configured.length === 0) return baseFetch;
	return (url, init) => {
		if (!shouldSend(typeof url === "string" ? url : url.toString())) return baseFetch(url, init);
		const merged = new Headers(init?.headers);
		for (const [name$1, value] of configured) if (!merged.has(name$1)) merged.set(name$1, value);
		return baseFetch(url, {
			...init,
			headers: merged
		});
	};
}
function createRemoteTransport(config, authProvider, signal) {
	const isUi = config.source === "ui";
	const url = isUi ? validateRemoteUrlSyntax(config.url) : new URL(config.url);
	const isLoopback = isLoopbackHostname(url.hostname.replace(/^\[|\]$/g, ""));
	if (url.protocol === "http:" && !isLoopback) throw new Error(`Insecure transport: http:// is forbidden except on loopback (${url.hostname})`);
	const expandedHeaders = resolveRemoteHeaders(config);
	const maxMessageBytes = config.maxMessageBytes ?? DEFAULT_MAX_MESSAGE_BYTES;
	const fetchWithHeaders = withConfiguredHeaders(createByteCappedFetch(isUi ? createSsrfGuardedFetch(fetch) : fetch, maxMessageBytes), expandedHeaders, configuredHeadersFilter(config));
	const requestInit = {
		headers: expandedHeaders,
		signal
	};
	switch (config.transport) {
		case "streamable-http": return new StreamableHTTPClientTransport(url, {
			requestInit,
			fetch: fetchWithHeaders,
			authProvider
		});
		case "sse": return new SSEClientTransport(url, {
			requestInit,
			eventSourceInit: { fetch: fetchWithHeaders },
			fetch: fetchWithHeaders,
			authProvider
		});
		default: throw new Error(`Unsupported remote transport: ${config.transport}`);
	}
}

//#endregion
//#region src/server-config-store.ts
const MAX_UI_SERVERS = 25;
/**
* Resolves the DSH data directory lazily on every call (not at module load)
* so tests and callers can override `DSH_HOME` or `homedir()` dynamically.
*/
function getDshDataDir() {
	return process.env.DSH_HOME || join(homedir(), ".dsh");
}
function validateServerName(name$1) {
	if (typeof name$1 !== "string" || name$1.length === 0) throw new Error("Server name is required");
	if (FORBIDDEN_SERVER_NAMES.has(name$1)) throw new Error(`Forbidden server name: "${name$1}"`);
	if (!SERVER_NAME_REGEX.test(name$1)) throw new Error("Server name must contain only letters, digits, \"-\" or \"_\", with no \"__\" or trailing \"_\"");
}
function sanitizeHeaders(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return void 0;
	const out = {};
	for (const [key, value] of Object.entries(raw)) {
		if (!key || FORBIDDEN_SERVER_NAMES.has(key)) continue;
		if (typeof value !== "string") continue;
		if (/[\r\n\0]/.test(key) || /[\r\n\0]/.test(value)) continue;
		out[key] = value;
	}
	return Object.keys(out).length > 0 ? out : void 0;
}
function sanitizeOAuth(raw) {
	if (raw === void 0 || raw === false) return void 0;
	if (raw === true) return true;
	if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return void 0;
	const obj = raw;
	const grantType = obj.grantType === "client_credentials" ? "client_credentials" : "authorization_code";
	const clientId = typeof obj.clientId === "string" && obj.clientId.trim() ? obj.clientId.trim() : void 0;
	const clientSecret = typeof obj.clientSecret === "string" && obj.clientSecret.length > 0 ? obj.clientSecret : void 0;
	const scopes = Array.isArray(obj.scopes) ? obj.scopes.filter((s) => typeof s === "string" && s.trim().length > 0).map((s) => s.trim()) : void 0;
	const forwardHeaders = obj.forwardHeaders === true;
	if (!clientId && !clientSecret && (!scopes || scopes.length === 0) && grantType === "authorization_code" && !forwardHeaders) return true;
	return {
		grantType,
		...clientId ? { clientId } : {},
		...clientSecret ? { clientSecret } : {},
		...scopes && scopes.length > 0 ? { scopes } : {},
		...forwardHeaders ? { forwardHeaders: true } : {}
	};
}
function sanitizeReconnectOptions(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return void 0;
	const obj = raw;
	const out = {};
	if (typeof obj.maxRetries === "number" && Number.isFinite(obj.maxRetries) && obj.maxRetries >= 0) out.maxRetries = obj.maxRetries;
	if (typeof obj.initialDelayMs === "number" && Number.isFinite(obj.initialDelayMs) && obj.initialDelayMs >= 1) out.initialDelayMs = obj.initialDelayMs;
	if (typeof obj.maxDelayMs === "number" && Number.isFinite(obj.maxDelayMs) && obj.maxDelayMs >= 1) out.maxDelayMs = obj.maxDelayMs;
	if (typeof obj.backoffFactor === "number" && Number.isFinite(obj.backoffFactor) && obj.backoffFactor >= 1) out.backoffFactor = obj.backoffFactor;
	return Object.keys(out).length > 0 ? out : void 0;
}
/**
* Normalizes and enforces UI security boundaries on a remote server config.
* Used on both writes (`upsert`) and reads from disk so a hand-edited
* `servers.json` cannot escalate privileges (no `stdio`, no `allowedVars`,
* no `allowAppToolCalls: 'allow'`, no `allowAppMessages: 'allow'`, no URL
* elicitation, no `allowedPermissions`). Tier A settings that only restrict or
* tune (`deny`/`approve`/`form`, timeouts, reconnect, message size) are kept.
*/
function sanitizeUiServerConfig(raw) {
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
	const obj = raw;
	if (obj.transport !== "sse" && obj.transport !== "streamable-http") return null;
	if (typeof obj.url !== "string" || obj.url.trim().length === 0) return null;
	const headers = sanitizeHeaders(obj.headers);
	const oauth = sanitizeOAuth(obj.oauth);
	const toolCallTimeoutMs = typeof obj.toolCallTimeoutMs === "number" && Number.isFinite(obj.toolCallTimeoutMs) && obj.toolCallTimeoutMs >= 1 ? Math.floor(obj.toolCallTimeoutMs) : void 0;
	const allowAppToolCalls = obj.allowAppToolCalls === "approve" ? "approve" : "deny";
	const allowAppMessages = obj.allowAppMessages === "deny" ? "deny" : "approve";
	const elicitation = obj.elicitation === "deny" ? "deny" : "form";
	const maxMessageBytes = typeof obj.maxMessageBytes === "number" && Number.isFinite(obj.maxMessageBytes) && obj.maxMessageBytes >= 1 ? Math.floor(obj.maxMessageBytes) : void 0;
	const reconnectOptions = sanitizeReconnectOptions(obj.reconnectOptions);
	return {
		transport: obj.transport,
		url: obj.url.trim(),
		...headers ? { headers } : {},
		...oauth !== void 0 ? { oauth } : {},
		...toolCallTimeoutMs !== void 0 ? { toolCallTimeoutMs } : {},
		allowAppToolCalls,
		allowAppMessages,
		elicitation,
		...maxMessageBytes !== void 0 ? { maxMessageBytes } : {},
		enableTasks: obj.enableTasks === true,
		allowedPermissions: [],
		allowedVars: [],
		reconnectOptions: reconnectOptions ?? {},
		source: "ui"
	};
}
function maskUiServerConfig(name$1, config) {
	const headers = {};
	const secretKeys = [];
	if (config.headers) for (const key of Object.keys(config.headers)) {
		if (FORBIDDEN_SERVER_NAMES.has(key)) continue;
		headers[key] = "";
		secretKeys.push(key);
	}
	let oauth;
	if (config.oauth === true) oauth = true;
	else if (config.oauth && typeof config.oauth === "object") oauth = {
		grantType: config.oauth.grantType === "client_credentials" ? "client_credentials" : "authorization_code",
		...config.oauth.clientId ? { clientId: config.oauth.clientId } : {},
		hasClientSecret: Boolean(config.oauth.clientSecret),
		...config.oauth.scopes && config.oauth.scopes.length > 0 ? { scopes: [...config.oauth.scopes] } : {},
		...config.oauth.forwardHeaders ? { forwardHeaders: true } : {}
	};
	return {
		name: name$1,
		transport: config.transport,
		url: config.url,
		headers,
		secretKeys,
		...oauth !== void 0 ? { oauth } : {},
		...config.toolCallTimeoutMs !== void 0 ? { toolCallTimeoutMs: config.toolCallTimeoutMs } : {},
		allowAppToolCalls: config.allowAppToolCalls === "approve" ? "approve" : "deny",
		allowAppMessages: config.allowAppMessages === "deny" ? "deny" : "approve",
		elicitation: config.elicitation === "deny" ? "deny" : "form",
		enableTasks: config.enableTasks === true,
		...config.maxMessageBytes !== void 0 ? { maxMessageBytes: config.maxMessageBytes } : {},
		...config.reconnectOptions && Object.keys(config.reconnectOptions).length > 0 ? { reconnectOptions: { ...config.reconnectOptions } } : {}
	};
}
var ServerConfigStore = class {
	getDir() {
		return join(getDshDataDir(), "mcp-apps");
	}
	getFilePath() {
		return join(this.getDir(), "servers.json");
	}
	ensureDir() {
		const dir = this.getDir();
		mkdirSync(dir, {
			recursive: true,
			mode: 448
		});
		chmodSync(dir, 448);
	}
	readAll() {
		try {
			const raw = readFileSync(this.getFilePath(), "utf8");
			const parsed = JSON.parse(raw);
			const rawServers = parsed && typeof parsed === "object" && parsed.servers && typeof parsed.servers === "object" && !Array.isArray(parsed.servers) ? parsed.servers : {};
			const result = {};
			for (const [name$1, entry] of Object.entries(rawServers)) {
				if (FORBIDDEN_SERVER_NAMES.has(name$1) || !SERVER_NAME_REGEX.test(name$1)) continue;
				const sanitized = sanitizeUiServerConfig(entry);
				if (sanitized) result[name$1] = sanitized;
			}
			return result;
		} catch {
			return {};
		}
	}
	writeAll(servers) {
		this.ensureDir();
		const finalPath = this.getFilePath();
		const tmpPath = `${finalPath}.tmp-${randomUUID()}`;
		const payload = {
			version: 1,
			servers
		};
		writeFileSync(tmpPath, JSON.stringify(payload, null, 2), { mode: 384 });
		chmodSync(tmpPath, 384);
		renameSync(tmpPath, finalPath);
	}
	list() {
		return this.readAll();
	}
	get(name$1) {
		if (FORBIDDEN_SERVER_NAMES.has(name$1) || !SERVER_NAME_REGEX.test(name$1)) return void 0;
		const all = this.readAll();
		return Object.hasOwn(all, name$1) ? all[name$1] : void 0;
	}
	has(name$1) {
		return this.get(name$1) !== void 0;
	}
	upsert(name$1, config) {
		validateServerName(name$1);
		const sanitized = sanitizeUiServerConfig(config);
		if (!sanitized) throw new Error(`Invalid remote server configuration for "${name$1}"`);
		const current = this.readAll();
		if (!Object.hasOwn(current, name$1) && Object.keys(current).length >= MAX_UI_SERVERS) throw new Error(`Maximum number of UI-managed servers (${MAX_UI_SERVERS}) reached`);
		current[name$1] = sanitized;
		this.writeAll(current);
		return sanitized;
	}
	remove(name$1) {
		if (FORBIDDEN_SERVER_NAMES.has(name$1) || !SERVER_NAME_REGEX.test(name$1)) throw new Error(`Invalid server name "${name$1}"`);
		const current = this.readAll();
		if (!Object.hasOwn(current, name$1)) return false;
		delete current[name$1];
		this.writeAll(current);
		return true;
	}
};

//#endregion
//#region src/transports/oauth-token-store.ts
/** Resolved lazily (not at module load) so tests can point `DSH_HOME` or `homedir()` elsewhere before the first call. */
function oauthDir() {
	return join(getDshDataDir(), "mcp-apps", "oauth");
}
/** A pending PKCE authorize attempt's verifier is dropped once older than this. */
const PENDING_VERIFIER_TTL_MS = 600 * 1e3;
function emptyState() {
	return { pendingVerifiers: {} };
}
function pathFor(serverName) {
	return join(oauthDir(), `${serverName}.json`);
}
/**
* No encryption: plaintext JSON restricted by filesystem permissions
* (0700 dir, 0600 file), the same trust model this plugin already applies to
* `headers`/`env` secrets — access-controlled and redacted from status/error
* output, never encrypted at rest.
*
* `mode` on `mkdirSync`/`writeFileSync` only applies when that call actually
* creates the directory/file, so permissions are re-applied with an explicit
* `chmodSync` on every write too — otherwise a pre-existing directory/file
* left with looser permissions (e.g. from an older version of this plugin)
* would never be corrected.
*/
function ensureDir() {
	const dir = oauthDir();
	mkdirSync(dir, {
		recursive: true,
		mode: 448
	});
	chmodSync(dir, 448);
}
function pruneExpired(state) {
	const cutoff = Date.now() - PENDING_VERIFIER_TTL_MS;
	const pendingVerifiers = {};
	for (const [authState, verifier] of Object.entries(state.pendingVerifiers)) if (verifier.createdAt >= cutoff) pendingVerifiers[authState] = verifier;
	return {
		...state,
		pendingVerifiers
	};
}
function readState(serverName) {
	try {
		const raw = readFileSync(pathFor(serverName), "utf8");
		return pruneExpired({
			pendingVerifiers: {},
			...JSON.parse(raw)
		});
	} catch {
		return emptyState();
	}
}
/**
* Writes via a temp file + rename in the same directory so a reader never
* observes a partially written file (`rename` is atomic on the same
* filesystem) — the closest this in-process, lock-free store gets to
* guarding against another process writing the same file concurrently.
*/
function writeState(serverName, state) {
	ensureDir();
	const finalPath = pathFor(serverName);
	const tmpPath = `${finalPath}.tmp-${randomUUID()}`;
	writeFileSync(tmpPath, JSON.stringify(state), { mode: 384 });
	chmodSync(tmpPath, 384);
	renameSync(tmpPath, finalPath);
}
var OAuthTokenStore = class {
	getClientInformation(serverName) {
		return readState(serverName).clientInformation;
	}
	setClientInformation(serverName, clientInformation) {
		writeState(serverName, {
			...readState(serverName),
			clientInformation
		});
	}
	getTokens(serverName) {
		return readState(serverName).tokens;
	}
	setTokens(serverName, tokens) {
		writeState(serverName, {
			...readState(serverName),
			tokens
		});
	}
	getPendingVerifier(serverName, authState) {
		return readState(serverName).pendingVerifiers[authState];
	}
	setPendingVerifier(serverName, authState, codeVerifier) {
		const state = readState(serverName);
		writeState(serverName, {
			...state,
			pendingVerifiers: {
				...state.pendingVerifiers,
				[authState]: {
					codeVerifier,
					createdAt: Date.now()
				}
			}
		});
	}
	deletePendingVerifier(serverName, authState) {
		const state = readState(serverName);
		if (!(authState in state.pendingVerifiers)) return;
		const pendingVerifiers = { ...state.pendingVerifiers };
		delete pendingVerifiers[authState];
		writeState(serverName, {
			...state,
			pendingVerifiers
		});
	}
	/** Clears everything stored for a server (`invalidateCredentials('all')`, or a future explicit "disconnect" action). */
	clear(serverName) {
		writeState(serverName, emptyState());
	}
	clearTokens(serverName) {
		writeState(serverName, {
			...readState(serverName),
			tokens: void 0
		});
	}
	clearClientInformation(serverName) {
		writeState(serverName, {
			...readState(serverName),
			clientInformation: void 0
		});
	}
};

//#endregion
//#region src/transports/oauth-loopback.ts
/** Stable default so a dynamically registered redirect URI survives DSH restarts. */
const DEFAULT_OAUTH_LOOPBACK_PORT = 53682;
const OAUTH_CALLBACK_PATH = "/api/mcp-apps/oauth/callback";
/**
* Host-owned loopback listener for the OAuth redirect. It binds 127.0.0.1 only
* and the redirect URI it yields comes from this process, never from a
* request, so it keeps the anti-spoofing rule that `externalUrl` enforces
* without making the user edit YAML. `state`/PKCE are validated by the handler.
*/
var OAuthLoopback = class {
	server;
	starting;
	baseUrl;
	constructor(handler, preferredPort = DEFAULT_OAUTH_LOOPBACK_PORT) {
		this.handler = handler;
		this.preferredPort = preferredPort;
	}
	/** Starts the listener if needed and returns `http://127.0.0.1:<port>`. */
	ensure() {
		if (this.baseUrl) return Promise.resolve(this.baseUrl);
		this.starting ??= this.start().catch((err) => {
			this.starting = void 0;
			throw err;
		});
		return this.starting;
	}
	async start() {
		const ports = this.preferredPort === 0 ? [0] : [this.preferredPort, 0];
		let lastError;
		for (const port of ports) try {
			const server = await this.listen(port);
			this.server = server;
			const { port: bound } = server.address();
			this.baseUrl = `http://127.0.0.1:${bound}`;
			return this.baseUrl;
		} catch (err) {
			lastError = err;
		}
		throw new Error(`Could not start the OAuth callback listener: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
	}
	listen(port) {
		return new Promise((resolve, reject) => {
			const server = createServer((req, res) => {
				this.handle(req, res);
			});
			server.once("error", reject);
			server.listen(port, "127.0.0.1", () => {
				server.off("error", reject);
				server.unref();
				resolve(server);
			});
		});
	}
	async handle(req, res) {
		const host = req.headers.host ?? "";
		const url = new URL(req.url ?? "/", "http://127.0.0.1");
		if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) || url.pathname !== OAUTH_CALLBACK_PATH) {
			res.writeHead(404).end();
			return;
		}
		if (req.method !== "GET") {
			res.writeHead(405).end();
			return;
		}
		const handler = this.handler();
		if (!handler) {
			res.writeHead(503).end();
			return;
		}
		try {
			const { status, html } = await handler(req.url ?? "/");
			res.writeHead(status, {
				"content-type": "text/html; charset=utf-8",
				"cache-control": "no-store"
			}).end(html);
		} catch {
			res.writeHead(500).end();
		}
	}
	async close() {
		const server = this.server;
		this.server = void 0;
		this.baseUrl = void 0;
		this.starting = void 0;
		if (!server) return;
		await new Promise((resolve) => server.close(() => resolve()));
	}
};

//#endregion
//#region src/transports/oauth-provider.ts
function toWireTokens(tokens) {
	return {
		access_token: tokens.accessToken,
		refresh_token: tokens.refreshToken,
		token_type: tokens.tokenType ?? "Bearer",
		scope: tokens.scope,
		expires_in: tokens.expiresAt !== void 0 ? Math.max(0, Math.round((tokens.expiresAt - Date.now()) / 1e3)) : void 0
	};
}
function toStoredTokens(tokens) {
	return {
		accessToken: tokens.access_token,
		refreshToken: tokens.refresh_token,
		tokenType: tokens.token_type,
		scope: tokens.scope,
		expiresAt: tokens.expires_in !== void 0 ? Date.now() + tokens.expires_in * 1e3 : void 0
	};
}
/**
* Per-server `OAuthClientProvider`, backed by {@link OAuthTokenStore}.
*
* `codeVerifier()`/`saveCodeVerifier()` below are never actually invoked by
* this plugin's own flow and exist only to satisfy the interface (both are
* required, not optional) — see `ServerPool.getAuthorizeUrl` for why and how
* this plugin bypasses the SDK's `auth()` orchestrator instead.
*/
var RemoteOAuthProvider = class {
	serverName;
	options;
	store;
	/** This DSH host's configured `externalUrl` (`Config.externalUrl`) — never derived from a request, since it's baked into dynamic client registration and must stay stable across authorize/callback/refresh. */
	resolveBaseUrl;
	inFlightCodeVerifier;
	constructor(serverName, options, baseUrl, store = new OAuthTokenStore()) {
		this.serverName = serverName;
		this.options = options === true ? {} : options;
		this.resolveBaseUrl = typeof baseUrl === "function" ? baseUrl : () => baseUrl;
		this.store = store;
	}
	get redirectUrl() {
		return `${this.resolveBaseUrl().replace(/\/$/, "")}/api/mcp-apps/oauth/callback?server=${encodeURIComponent(this.serverName)}`;
	}
	get clientMetadata() {
		return {
			client_name: PLUGIN_PACKAGE_NAME,
			redirect_uris: [this.redirectUrl],
			grant_types: ["authorization_code", "refresh_token"],
			token_endpoint_auth_method: this.options.clientSecret ? "client_secret_post" : "none",
			scope: this.options.scopes?.join(" ")
		};
	}
	clientInformation() {
		if (this.options.clientId) return {
			client_id: this.options.clientId,
			client_secret: this.options.clientSecret
		};
		return this.store.getClientInformation(this.serverName);
	}
	saveClientInformation(clientInformation) {
		if (this.options.clientId) return;
		this.store.setClientInformation(this.serverName, clientInformation);
	}
	tokens() {
		const stored = this.store.getTokens(this.serverName);
		return stored ? toWireTokens(stored) : void 0;
	}
	saveTokens(tokens) {
		this.store.setTokens(this.serverName, toStoredTokens(tokens));
	}
	/** No-op — see `ServerPool.getAuthorizeUrl` for how the authorize URL actually reaches the caller. */
	redirectToAuthorization() {}
	saveCodeVerifier(codeVerifier) {
		this.inFlightCodeVerifier = codeVerifier;
	}
	codeVerifier() {
		if (!this.inFlightCodeVerifier) throw new Error(`No PKCE code verifier available for server "${this.serverName}"`);
		return this.inFlightCodeVerifier;
	}
	invalidateCredentials(scope) {
		switch (scope) {
			case "all":
				this.store.clear(this.serverName);
				break;
			case "client":
				this.store.clearClientInformation(this.serverName);
				break;
			case "tokens":
				this.store.clearTokens(this.serverName);
				break;
			case "verifier":
				this.inFlightCodeVerifier = void 0;
				break;
			case "discovery": break;
		}
	}
};
/**
* Per-server `OAuthClientProvider` for the `client_credentials` grant
* (machine-to-machine): no user agent, no redirect URI, no PKCE.
*
* The SDK's own {@link ClientCredentialsProvider} supplies the client
* metadata, static client information, and the
* `prepareTokenRequest()` that makes the SDK fetch a token without any
* browser step (`auth()` treats a provider with no `redirectUrl` as
* non-interactive). This wrapper only replaces its in-memory token cache
* with {@link OAuthTokenStore}, so a token survives a plugin restart and a
* `401` mid-session triggers the SDK's normal re-fetch path.
*/
var ClientCredentialsOAuthProvider = class {
	serverName;
	store;
	delegate;
	constructor(serverName, options, store = new OAuthTokenStore()) {
		if (!options.clientId || !options.clientSecret) throw new Error(`Server "${serverName}" uses oauth.grantType "client_credentials" and requires oauth.clientId and oauth.clientSecret (a \`\${VAR}\` secret that expands to an empty string counts as missing — a secret-shaped variable name such as M2M_SECRET must be listed in the server's allowedVars)`);
		this.serverName = serverName;
		this.store = store;
		this.delegate = new ClientCredentialsProvider({
			clientId: options.clientId,
			clientSecret: options.clientSecret,
			clientName: PLUGIN_PACKAGE_NAME,
			scope: options.scopes?.join(" ")
		});
	}
	/** `undefined` marks this as a non-interactive flow for the SDK's `auth()`. */
	get redirectUrl() {}
	get clientMetadata() {
		return this.delegate.clientMetadata;
	}
	clientInformation() {
		return this.delegate.clientInformation();
	}
	/** Static credentials only: there is no dynamic registration to persist. */
	saveClientInformation() {}
	tokens() {
		const stored = this.store.getTokens(this.serverName);
		return stored ? toWireTokens(stored) : void 0;
	}
	saveTokens(tokens) {
		this.store.setTokens(this.serverName, toStoredTokens(tokens));
	}
	/** No browser to send anywhere; the SDK never calls this for a non-interactive flow. */
	redirectToAuthorization() {
		throw new Error("redirectToAuthorization is not used for the client_credentials flow");
	}
	saveCodeVerifier() {}
	codeVerifier() {
		throw new Error("codeVerifier is not used for the client_credentials flow");
	}
	prepareTokenRequest(scope) {
		return this.delegate.prepareTokenRequest(scope);
	}
	invalidateCredentials(scope) {
		switch (scope) {
			case "all":
			case "tokens":
				this.store.clearTokens(this.serverName);
				break;
			case "client":
			case "verifier":
			case "discovery": break;
		}
	}
};

//#endregion
//#region src/transports/server-pool.ts
/** Replacement text for a redacted secret or a stripped URL query/fragment/userinfo. */
const REDACTED = "[redacted]";
/** `lastErrors` entries are truncated to this many characters (plus an ellipsis) before storage. */
const MAX_ERROR_MESSAGE_LENGTH = 300;
/** Matches a `scheme://...` token so its userinfo/query/fragment can be stripped without touching the rest of the message. */
const URL_TOKEN_PATTERN = /\b[a-zA-Z][a-zA-Z0-9+.-]*:\/\/\S+/g;
/** `scheme://[user:pass@]host/path?query#fragment` -> `scheme://host/path` (userinfo, query and fragment dropped). */
function sanitizeUrlToken(token) {
	const schemeEnd = token.indexOf("://");
	if (schemeEnd === -1) return token;
	const scheme = token.slice(0, schemeEnd + 3);
	let rest = token.slice(schemeEnd + 3);
	const queryOrFragmentIndex = rest.search(/[?#]/);
	if (queryOrFragmentIndex !== -1) rest = rest.slice(0, queryOrFragmentIndex);
	const pathStart = rest.indexOf("/");
	let authority = pathStart === -1 ? rest : rest.slice(0, pathStart);
	const path = pathStart === -1 ? "" : rest.slice(pathStart);
	const userinfoEnd = authority.lastIndexOf("@");
	if (userinfoEnd !== -1) authority = authority.slice(userinfoEnd + 1);
	return `${scheme}${authority}${path}`;
}
/**
* Sanitizes a raw connect/reconnect failure message before it is stored in
* `lastErrors` and served back over the unauthenticated `servers/status` RPC.
*
* The MCP SDK's connect failures can embed a remote server's configured
* `url` verbatim (a `fetch failed: https://host/mcp?token=...` style
* message), so every URL-shaped token in the message has its userinfo,
* query string and fragment stripped, keeping only `scheme://host/path`.
* `secretValues` additionally redacts any literal occurrence of this
* server's own expanded env values (stdio) or header values (remote), and
* of the recognizable parts of those values {@link expandSecretCandidates}
* derives (e.g. just the token out of a `Bearer <token>` header, and its
* percent-encoded form) — belt-and-suspenders for a subprocess or library
* that happens to echo one back in an error. Finally, whitespace/newlines
* are collapsed and the result is truncated to
* {@link MAX_ERROR_MESSAGE_LENGTH} characters.
*/
function sanitizeErrorMessage(message, secretValues = []) {
	let sanitized = message;
	const candidates = [...new Set(secretValues.flatMap(expandSecretCandidates))].sort((a, b) => b.length - a.length);
	for (const secret of candidates) {
		if (secret.length < 3) continue;
		sanitized = sanitized.split(secret).join(REDACTED);
	}
	sanitized = sanitized.replace(URL_TOKEN_PATTERN, sanitizeUrlToken);
	sanitized = sanitized.replace(/\s+/g, " ").trim();
	if (sanitized.length > MAX_ERROR_MESSAGE_LENGTH) sanitized = `${sanitized.slice(0, MAX_ERROR_MESSAGE_LENGTH)}…`;
	return sanitized;
}
/**
* Extracts a concise, human-readable error description from an error,
* including root-cause details for Node.js `TypeError: fetch failed` or network errors
* (e.g. ConnectTimeoutError, ECONNREFUSED) without dumping multi-line stack traces.
*/
function formatErrorMessage(err) {
	if (err instanceof Error) {
		const cause = err.cause;
		if (cause instanceof Error) {
			const causeMsg = cause.message;
			if (causeMsg && causeMsg !== err.message) return `${err.message} (${causeMsg})`;
		} else if (cause && typeof cause === "object") {
			const msg = cause.message;
			const code = cause.code;
			if (typeof msg === "string" && msg && msg !== err.message) return `${err.message} (${msg})`;
			if (typeof code === "string" && code) return `${err.message} (${code})`;
		}
		return err.message;
	}
	return String(err);
}
/** Leading `<scheme> <credential>` auth header words whose credential part is worth redacting on its own. */
const AUTH_SCHEME_WORDS = /^(bearer|basic|token|bot|apikey)\s+(.+)$/i;
/**
* Expands one configured secret value (e.g. a full `Authorization` header
* value like `Bearer abc123xyz`) into every literal form worth redacting on
* its own, since an error message rarely echoes the whole configured value
* verbatim — it's more likely to quote just the credential out of a header.
* Includes: the full value; each whitespace-separated part of it that's
* long enough to not be a common word (>= 8 chars); the credential after a
* leading auth scheme word (Bearer/Basic/Token/Bot/ApiKey), regardless of
* its own length as long as it's still >= 3 chars; and the percent-encoded
* form of each of those, when it differs (a URL-embedded token is often
* percent-encoded).
*/
function expandSecretCandidates(secret) {
	const candidates = new Set([secret]);
	for (const part of secret.split(/\s+/)) if (part.length >= 8) candidates.add(part);
	const schemeMatch = secret.match(AUTH_SCHEME_WORDS);
	if (schemeMatch) candidates.add(schemeMatch[2]);
	for (const candidate of [...candidates]) {
		const encoded = encodeURIComponent(candidate);
		if (encoded !== candidate) candidates.add(encoded);
	}
	return [...candidates];
}
/**
* Secret values configured for one server (expanded env for stdio, expanded
* headers for remote) — the set {@link sanitizeErrorMessage} redacts (after
* expanding each via {@link expandSecretCandidates}) if a connect/reconnect
* failure message happens to embed one, or a recognizable part of one,
* verbatim.
*/
function secretValuesFor(serverConfig, extra = []) {
	const isUi = serverConfig.transport !== "stdio" && serverConfig.source === "ui";
	const dict = serverConfig.transport === "stdio" ? serverConfig.env : serverConfig.headers;
	const values = isUi ? Object.values(dict ?? {}) : Object.values(expandEnvVars(dict, process.env, new Set(serverConfig.allowedVars)));
	if (serverConfig.transport !== "stdio" && serverConfig.oauth && serverConfig.oauth !== true && serverConfig.oauth.clientSecret) {
		const expandedSecret = isUi ? serverConfig.oauth.clientSecret : expandEnvVars({ secret: serverConfig.oauth.clientSecret }, process.env, new Set(serverConfig.allowedVars)).secret;
		if (expandedSecret) {
			values.push(expandedSecret);
			const clientId = serverConfig.oauth.clientId;
			if (clientId) values.push(Buffer.from(`${clientId}:${expandedSecret}`).toString("base64"));
		}
	}
	return [...values, ...extra];
}
const MAX_TOOLS_PER_SERVER = 256;
const MAX_RESOURCE_SIZE_BYTES = 10 * 1024 * 1024;
/**
* Byte length a base64 string decodes to, computed from the encoded string
* itself (each 4 base64 chars encode 3 bytes, minus 1 byte per trailing `=`
* padding char) rather than by actually decoding it. Lets callers enforce a
* size cap on a blob without allocating a full decoded copy just to measure
* it.
*/
function base64DecodedByteLength(base64) {
	const len = base64.length;
	if (len === 0) return 0;
	let padding = 0;
	if (base64.endsWith("==")) padding = 2;
	else if (base64.endsWith("=")) padding = 1;
	return Math.floor(len * 3 / 4) - padding;
}
/** Byte size of one resource content item: UTF-8 bytes for text, decoded-without-decoding bytes for a blob. */
function resourceContentByteSize(content) {
	if (content && typeof content === "object") {
		const c = content;
		if (typeof c.text === "string") return Buffer.byteLength(c.text, "utf8");
		if (typeof c.blob === "string") return base64DecodedByteLength(c.blob);
	}
	return 0;
}
/** Total byte size across every content item of a resource read result. */
function totalResourceContentBytes(contents) {
	return contents.reduce((sum, c) => sum + resourceContentByteSize(c), 0);
}
var ServerPool = class {
	ctx;
	config;
	toolManager;
	servers = /* @__PURE__ */ new Map();
	refreshSeq = /* @__PURE__ */ new Map();
	lastAppliedSeq = /* @__PURE__ */ new Map();
	lifecycleController = new AbortController();
	startupTasks = /* @__PURE__ */ new Map();
	/** Last connect/reconnect failure message per server, cleared on the next successful connect. Never holds env/headers/args. */
	lastErrors = /* @__PURE__ */ new Map();
	oauthTokenStore = new OAuthTokenStore();
	oauthProviders = /* @__PURE__ */ new Map();
	oauthCallbackHandler;
	oauthLoopbackUrl;
	oauthLoopback = new OAuthLoopback(() => this.oauthCallbackHandler);
	clientCredentialsProviders = /* @__PURE__ */ new Map();
	/** Set when a connect attempt against an oauth-enabled server's stored tokens throws `UnauthorizedError`; cleared on a successful connect or fresh tokens. Never holds a token value. */
	oauthNeedsAuth = /* @__PURE__ */ new Map();
	elicitation;
	sessionStore;
	taskStore;
	serverLocks = /* @__PURE__ */ new Map();
	serverAbortControllers = /* @__PURE__ */ new Map();
	constructor(ctx, config, toolManager, elicitation, sessionStore, taskStore) {
		this.ctx = ctx;
		this.config = config;
		this.toolManager = toolManager;
		this.elicitation = elicitation;
		this.sessionStore = sessionStore;
		this.taskStore = taskStore;
	}
	withServerLock(serverName, fn) {
		const prior = this.serverLocks.get(serverName);
		let run;
		if (prior) run = prior.then(fn, fn);
		else try {
			run = fn();
		} catch (err) {
			run = Promise.reject(err);
		}
		const tail = run.then(() => {
			if (this.serverLocks.get(serverName) === tail) this.serverLocks.delete(serverName);
		}, () => {
			if (this.serverLocks.get(serverName) === tail) this.serverLocks.delete(serverName);
		});
		this.serverLocks.set(serverName, tail);
		return run;
	}
	abortServerInFlight(serverName) {
		const controller = this.serverAbortControllers.get(serverName);
		if (controller) {
			controller.abort();
			this.serverAbortControllers.delete(serverName);
		}
		const timer = this.reconnectTimers.get(serverName);
		if (timer) {
			clearTimeout(timer);
			this.reconnectTimers.delete(serverName);
		}
	}
	initialSyncPromise = null;
	startAll() {
		if (!this.initialSyncPromise) this.initialSyncPromise = (async () => {
			const tasks = Object.entries(this.config.servers).map(async ([name$1, serverConfig]) => {
				const task = this.withServerLock(name$1, async () => {
					const controller = new AbortController();
					this.serverAbortControllers.set(name$1, controller);
					const combinedSignal = AbortSignal.any([this.lifecycleController.signal, controller.signal]);
					try {
						if (combinedSignal.aborted) return;
						if (this.config.servers[name$1] !== serverConfig) return;
						await this.startServer(name$1, serverConfig, combinedSignal);
					} catch (err) {
						if (!combinedSignal.aborted) {
							const sanitized = sanitizeErrorMessage(formatErrorMessage(err), secretValuesFor(serverConfig, this.oauthSecretCandidates(name$1)));
							this.lastErrors.set(name$1, sanitized);
							console.warn(`mcp-apps: failed to connect to server "${name$1}": ${sanitized}`);
							this.scheduleReconnect(name$1);
						}
					} finally {
						if (this.serverAbortControllers.get(name$1) === controller) this.serverAbortControllers.delete(name$1);
						this.startupTasks.delete(name$1);
					}
				});
				this.startupTasks.set(name$1, task);
				return task;
			});
			await Promise.allSettled(tasks);
		})();
		return this.initialSyncPromise;
	}
	async waitForInitialSync(timeoutMs = 15e3) {
		if (this.initialSyncPromise) await Promise.race([this.initialSyncPromise, new Promise((resolve) => setTimeout(resolve, timeoutMs))]);
	}
	async startServer(serverName, serverConfig, signal) {
		const isAborted = () => signal?.aborted || this.lifecycleController.signal.aborted;
		if (isAborted()) return;
		this.elicitation?.cancelServer(serverName);
		const client = new Client({
			name: PLUGIN_PACKAGE_NAME,
			version: "0.3.12"
		}, { capabilities: this.clientCapabilities(serverConfig) });
		this.attachElicitationHandlers(serverName, serverConfig, client);
		let managedStdio;
		let disposeTransport;
		if (serverConfig.transport === "stdio") {
			managedStdio = createStdioTransport(serverConfig);
			disposeTransport = managedStdio.dispose;
			try {
				await client.connect(managedStdio.transport);
			} catch (err) {
				await managedStdio.dispose().catch(() => void 0);
				await client.close().catch(() => void 0);
				throw err;
			}
		} else {
			let authProvider;
			if (serverConfig.oauth) {
				authProvider = this.getOrCreateOAuthProvider(serverName, serverConfig.oauth);
				if (resolveOAuthGrantType(serverConfig.oauth) === "authorization_code" && !this.oauthTokenStore.getTokens(serverName)) return;
			}
			const transportSignal = signal && signal !== this.lifecycleController.signal ? AbortSignal.any([this.lifecycleController.signal, signal]) : this.lifecycleController.signal;
			const remote = createRemoteTransport(serverConfig, authProvider, transportSignal);
			disposeTransport = () => remote.close();
			try {
				await client.connect(remote);
			} catch (err) {
				await remote.close().catch(() => void 0);
				await client.close().catch(() => void 0);
				if (err instanceof UnauthorizedError) {
					this.oauthNeedsAuth.set(serverName, true);
					if (resolveOAuthGrantType(serverConfig.oauth) === "client_credentials") throw err;
					return;
				}
				throw err;
			}
			this.oauthNeedsAuth.delete(serverName);
		}
		if (isAborted()) {
			await client.close().catch(() => void 0);
			await disposeTransport().catch(() => void 0);
			return;
		}
		const instance = {
			client,
			managedStdio,
			disposeTransport
		};
		this.servers.set(serverName, instance);
		client.onclose = () => this.handleServerClose(serverName);
		client.setNotificationHandler(ToolListChangedNotificationSchema, async () => {
			try {
				await this.refreshTools(serverName, client);
			} catch (err) {
				console.error(`mcp-apps: failed to re-sync tools for server "${serverName}":`, err);
			}
		});
		client.setNotificationHandler(ResourceListChangedNotificationSchema, async () => {
			try {
				await this.refreshResources(serverName, client);
			} catch (err) {
				console.error(`mcp-apps: failed to re-sync resources for server "${serverName}":`, err);
			}
		});
		await this.refreshTools(serverName, client);
		this.lastErrors.delete(serverName);
	}
	/**
	* The capabilities advertised for one connection. Elicitation is declared
	* per configured policy — a denied mode is never advertised, so a
	* conforming server will not even ask, and the SDK rejects the request if
	* one arrives anyway.
	*/
	clientCapabilities(serverConfig) {
		const capabilities = { extensions: { "io.modelcontextprotocol/ui": { mimeTypes: [RESOURCE_MIME_TYPE] } } };
		const elicitation = {};
		if (elicitationAllowsForm(serverConfig.elicitation)) elicitation.form = {};
		if (elicitationAllowsUrl(serverConfig.elicitation)) elicitation.url = {};
		if (Object.keys(elicitation).length > 0) capabilities.elicitation = elicitation;
		if (serverConfig.enableTasks) capabilities.tasks = { requests: {} };
		return capabilities;
	}
	/**
	* Routes this connection's `elicitation/create` requests into the host
	* broker, and settles pending URL elicitations when the server reports the
	* out-of-band flow finished (`notifications/elicitation/complete`).
	*/
	attachElicitationHandlers(serverName, serverConfig, client) {
		if (!this.elicitation) return;
		const broker = this.elicitation;
		const allowsForm = elicitationAllowsForm(serverConfig.elicitation);
		const allowsUrl = elicitationAllowsUrl(serverConfig.elicitation);
		if (!allowsForm && !allowsUrl) return;
		client.setRequestHandler(ElicitRequestSchema, async (request, extra) => {
			const params = request.params;
			if ((params.mode ?? "form") === "url") return broker.requestUrl(serverName, params, extra?.signal);
			return broker.requestForm(serverName, params, extra?.signal);
		});
		if (allowsUrl) client.setNotificationHandler(ElicitationCompleteNotificationSchema, async (notification) => {
			broker.complete(serverName, notification.params.elicitationId);
		});
	}
	async refreshTools(serverName, client) {
		const seq = (this.refreshSeq.get(serverName) ?? 0) + 1;
		this.refreshSeq.set(serverName, seq);
		const toolsResult = await client.listTools();
		if (this.lifecycleController.signal.aborted) return;
		if (this.servers.get(serverName)?.client !== client) return;
		if (toolsResult.tools.length > MAX_TOOLS_PER_SERVER) throw new Error(`Server "${serverName}" exceeded maximum tool limit (${MAX_TOOLS_PER_SERVER})`);
		if (seq < (this.lastAppliedSeq.get(serverName) ?? 0)) return;
		this.lastAppliedSeq.set(serverName, seq);
		const serverConfig = this.config.servers[serverName];
		this.toolManager.syncServerTools(serverName, client, toolsResult.tools, serverConfig);
		await this.refreshResources(serverName, client);
	}
	/**
	* Resources are how many servers hand the model its usage rules ("read
	* resources/read <uri> before calling this tool"); DSH itself has no resource
	* channel, so they are exposed as a per-server `read_resource` tool. Servers
	* that do not implement resources/list answer -32601 and simply get no tool.
	*/
	async refreshResources(serverName, client) {
		let resources = [];
		let templates = [];
		try {
			if (!client.getServerCapabilities()?.resources) {
				this.toolManager.syncServerResources(serverName, client, [], []);
				return;
			}
			resources = ((await client.listResources()).resources ?? []).map((resource) => ({
				uri: resource.uri,
				name: resource.name,
				description: resource.description,
				mimeType: resource.mimeType
			}));
			try {
				templates = ((await client.listResourceTemplates()).resourceTemplates ?? []).map((template) => ({
					uriTemplate: template.uriTemplate,
					name: template.name,
					description: template.description,
					mimeType: template.mimeType
				}));
			} catch {
				templates = [];
			}
		} catch {
			resources = [];
			templates = [];
		}
		if (this.lifecycleController.signal.aborted) return;
		if (this.servers.get(serverName)?.client !== client) return;
		this.toolManager.syncServerResources?.(serverName, client, resources, templates);
	}
	getUiToolsSnapshot() {
		return this.toolManager.getUiToolsSnapshot();
	}
	/**
	* Read-only status of every configured server. Deliberately built from
	* only the fields on {@link ServerStatus} — never spreads `serverConfig`
	* or any part of it, so a future config field can't leak here by accident.
	*/
	getStatusSnapshot() {
		return Object.entries(this.config.servers).map(([name$1, serverConfig]) => {
			const { toolCount, uiToolCount } = this.toolManager.getToolCounts(name$1);
			const source = serverConfig.transport !== "stdio" && serverConfig.source === "ui" ? "ui" : "yaml";
			let authKind = "none";
			if (serverConfig.transport !== "stdio") {
				if (serverConfig.oauth) authKind = resolveOAuthGrantType(serverConfig.oauth) === "client_credentials" ? "m2m" : "oauth";
				else if (serverConfig.headers && Object.keys(serverConfig.headers).length > 0) authKind = "header";
			}
			return {
				name: name$1,
				transport: serverConfig.transport,
				connected: this.servers.has(name$1),
				toolCount,
				uiToolCount,
				lastError: this.lastErrors.get(name$1),
				tools: this.toolManager.getToolSummaries(name$1),
				source,
				authKind,
				oauth: serverConfig.transport === "stdio" || !serverConfig.oauth ? void 0 : {
					state: !this.oauthTokenStore.getTokens(name$1) ? "unauthenticated" : this.oauthNeedsAuth.get(name$1) ? "expired" : "authenticated",
					grantType: resolveOAuthGrantType(serverConfig.oauth)
				}
			};
		});
	}
	async listResources(serverName) {
		const instance = this.servers.get(serverName);
		if (!instance) throw new Error(`MCP server "${serverName}" is not connected`);
		return instance.client.listResources();
	}
	async readResourceRaw(serverName, uri, signal) {
		if (!uri) throw new Error("Missing resource URI");
		const instance = this.servers.get(serverName);
		if (!instance) throw new Error(`MCP server "${serverName}" is not connected`);
		const serverConfig = this.config.servers[serverName];
		const timeout = resolveToolCallTimeoutMs(serverConfig, this.config.defaultTimeoutMs);
		const response = await instance.client.readResource({ uri }, {
			timeout,
			signal
		});
		if (totalResourceContentBytes(response.contents ?? []) > MAX_RESOURCE_SIZE_BYTES) throw new Error(`Resource ${uri} exceeded maximum allowed size of 10MB`);
		return response;
	}
	async readResource(serverName, uri, signal) {
		if (!uri) throw new Error("Missing resource URI");
		const instance = this.servers.get(serverName);
		if (!instance) throw new Error(`MCP server "${serverName}" is not connected`);
		const serverConfig = this.config.servers[serverName];
		const timeout = resolveToolCallTimeoutMs(serverConfig, this.config.defaultTimeoutMs);
		const response = await instance.client.readResource({ uri }, {
			timeout,
			signal
		});
		if (!response.contents || response.contents.length === 0) throw new Error(`Resource ${uri} returned invalid content items`);
		const item = response.contents.find((c) => {
			if (("mimeType" in c ? c.mimeType : void 0)?.includes("html")) return true;
			return "text" in c && typeof c.text === "string" && (c.text.includes("<html") || c.text.includes("<!DOCTYPE")) || "blob" in c && typeof c.blob === "string";
		}) ?? response.contents[0];
		if (!("text" in item && typeof item.text === "string") && !("blob" in item && typeof item.blob === "string")) throw new Error(`Resource ${uri} returned neither text nor blob HTML`);
		if (resourceContentByteSize(item) > MAX_RESOURCE_SIZE_BYTES) throw new Error(`Resource ${uri} exceeded maximum allowed size of 10MB`);
		let html;
		if ("text" in item && typeof item.text === "string") html = item.text;
		else if ("blob" in item && typeof item.blob === "string") html = Buffer.from(item.blob, "base64").toString("utf8");
		if (!html) throw new Error(`Resource ${uri} returned neither text nor blob HTML`);
		const meta = item._meta ?? item.meta;
		const ui = typeof meta === "object" && meta !== null ? meta.ui : void 0;
		let permissions = ui?.permissions;
		if (permissions) {
			const allowed = new Set(serverConfig?.allowedPermissions ?? []);
			permissions = Object.fromEntries(Object.entries(permissions).filter(([key]) => {
				if ([
					"camera",
					"microphone",
					"geolocation"
				].includes(key)) return allowed.has(key);
				return true;
			}));
		}
		return {
			uri,
			html,
			csp: ui?.csp,
			permissions
		};
	}
	async callTool(serverName, name$1, args, signal) {
		const instance = this.servers.get(serverName);
		if (!instance) throw new Error(`MCP server "${serverName}" is not connected`);
		const serverConfig = this.config.servers[serverName];
		return this.toolManager.invokeTool({
			serverName,
			client: instance.client,
			rawToolName: name$1,
			args: args ?? {},
			enableTasks: serverConfig?.enableTasks === true,
			timeout: resolveHumanInteractionTimeout(serverConfig, this.config.defaultTimeoutMs),
			cancelTimeoutMs: resolveToolCallTimeoutMs(serverConfig, this.config.defaultTimeoutMs),
			signal
		});
	}
	reconnectAttempts = /* @__PURE__ */ new Map();
	reconnectTimers = /* @__PURE__ */ new Map();
	handleServerClose(serverName) {
		this.elicitation?.cancelServer(serverName);
		this.toolManager.evictServer(serverName);
		this.servers.delete(serverName);
		this.scheduleReconnect(serverName);
	}
	scheduleReconnect(serverName) {
		if (this.lifecycleController.signal.aborted) return;
		const opts = this.config.servers[serverName]?.reconnectOptions;
		if (!opts) return;
		const attempts = this.reconnectAttempts.get(serverName) ?? 0;
		if (attempts >= (opts.maxRetries ?? 5)) {
			console.warn(`mcp-apps: max reconnect attempts reached for "${serverName}"`);
			return;
		}
		const factor = opts.backoffFactor ?? 1.5;
		const initial = opts.initialDelayMs ?? 1e3;
		const maxDelay = opts.maxDelayMs ?? 3e4;
		const delay = Math.min(initial * Math.pow(factor, attempts), maxDelay);
		this.reconnectAttempts.set(serverName, attempts + 1);
		const existingTimer = this.reconnectTimers.get(serverName);
		if (existingTimer) clearTimeout(existingTimer);
		const timer = setTimeout(async () => {
			this.reconnectTimers.delete(serverName);
			if (this.lifecycleController.signal.aborted) return;
			if (this.startupTasks.has(serverName)) return;
			const task = this.withServerLock(serverName, async () => {
				const latestConfig = this.config.servers[serverName];
				if (!latestConfig || this.lifecycleController.signal.aborted) return;
				const controller = new AbortController();
				this.serverAbortControllers.set(serverName, controller);
				const combinedSignal = AbortSignal.any([this.lifecycleController.signal, controller.signal]);
				try {
					if (combinedSignal.aborted) return;
					await this.startServer(serverName, latestConfig, combinedSignal);
					this.reconnectAttempts.delete(serverName);
					this.lastErrors.delete(serverName);
				} catch (err) {
					if (!combinedSignal.aborted) {
						const sanitized = sanitizeErrorMessage(formatErrorMessage(err), secretValuesFor(latestConfig, this.oauthSecretCandidates(serverName)));
						this.lastErrors.set(serverName, sanitized);
						console.warn(`mcp-apps: reconnect attempt ${attempts + 1} failed for "${serverName}": ${sanitized}`);
						this.scheduleReconnect(serverName);
					}
				} finally {
					if (this.serverAbortControllers.get(serverName) === controller) this.serverAbortControllers.delete(serverName);
					this.startupTasks.delete(serverName);
				}
			});
			this.startupTasks.set(serverName, task);
			await task;
		}, delay);
		this.reconnectTimers.set(serverName, timer);
	}
	getOrCreateOAuthProvider(serverName, options) {
		if (resolveOAuthGrantType(options) === "client_credentials") {
			let provider = this.clientCredentialsProviders.get(serverName);
			if (!provider) {
				provider = new ClientCredentialsOAuthProvider(serverName, this.resolveOAuthOptions(serverName, options), this.oauthTokenStore);
				this.clientCredentialsProviders.set(serverName, provider);
			}
			return provider;
		}
		return this.getOrCreateAuthorizationCodeProvider(serverName, options);
	}
	/** Expands `${VAR}` in a configured OAuth `clientSecret`, honouring the server's `allowedVars` (skipped for UI-managed servers). */
	resolveOAuthOptions(serverName, options) {
		if (options === true) return {};
		if (!options.clientSecret) return options;
		const serverConfig = this.config.servers[serverName];
		if (serverConfig?.transport !== "stdio" && serverConfig?.source === "ui") return options;
		const allowed = new Set(serverConfig?.allowedVars);
		const expandedSecret = expandEnvVars({ secret: options.clientSecret }, process.env, allowed).secret;
		return {
			...options,
			clientSecret: expandedSecret
		};
	}
	getOrCreateAuthorizationCodeProvider(serverName, options) {
		let provider = this.oauthProviders.get(serverName);
		if (!provider) {
			provider = new RemoteOAuthProvider(serverName, this.resolveOAuthOptions(serverName, options), () => this.config.externalUrl ?? this.oauthLoopbackUrl ?? "", this.oauthTokenStore);
			this.oauthProviders.set(serverName, provider);
		}
		return provider;
	}
	/** Extra redaction candidates for {@link sanitizeErrorMessage}: this server's current access/refresh token, if any, plus configured OAuth client secret (and its HTTP Basic form). */
	oauthSecretCandidates(serverName) {
		const candidates = [];
		const tokens = this.oauthTokenStore.getTokens(serverName);
		if (tokens) {
			if (typeof tokens.accessToken === "string") candidates.push(tokens.accessToken);
			if (typeof tokens.refreshToken === "string") candidates.push(tokens.refreshToken);
		}
		const serverConfig = this.config.servers[serverName];
		if (serverConfig && serverConfig.transport !== "stdio" && serverConfig.oauth && serverConfig.oauth !== true && serverConfig.oauth.clientSecret) {
			const expandedSecret = serverConfig.source === "ui" ? serverConfig.oauth.clientSecret : expandEnvVars({ secret: serverConfig.oauth.clientSecret }, process.env, new Set(serverConfig.allowedVars)).secret;
			if (expandedSecret) {
				candidates.push(expandedSecret);
				const clientId = serverConfig.oauth.clientId;
				if (clientId) candidates.push(Buffer.from(`${clientId}:${expandedSecret}`).toString("base64"));
			}
		}
		return candidates;
	}
	/** Sanitizes an error for one server the same way a connect/reconnect failure is (see `sanitizeErrorMessage`), for callers outside this class (e.g. the `oauth/*` RPC handlers in `src/index.ts`) that surface an error for an unauthenticated caller. */
	sanitizeError(serverName, err) {
		const serverConfig = this.config.servers[serverName];
		const rawMessage = err instanceof Error ? err.message : String(err);
		if (!serverConfig) return sanitizeErrorMessage(rawMessage);
		return sanitizeErrorMessage(rawMessage, secretValuesFor(serverConfig, this.oauthSecretCandidates(serverName)));
	}
	/** Serializes async work per server name (a promise chain keyed by `serverName`), so two concurrent `oauth/authorize` calls for the same not-yet-registered server can't each perform their own dynamic client registration and race to persist a different client. */
	oauthLocks = /* @__PURE__ */ new Map();
	withOAuthLock(serverName, fn) {
		const run = (this.oauthLocks.get(serverName) ?? Promise.resolve()).then(fn, fn);
		this.oauthLocks.set(serverName, run.then(() => void 0, () => void 0));
		return run;
	}
	/**
	* Fetch used by every request of this server's OAuth flow (discovery, DCR,
	* token exchange, refresh). It applies the server's configured `headers` on
	* top of the base fetch, subject to {@link configuredHeadersFilter}: requests
	* to the MCP endpoint's own origin always carry them, other origins only
	* with `oauth.forwardHeaders`. UI-managed servers additionally keep the SSRF
	* guard they always had.
	*/
	oauthFetch(serverConfig) {
		return withConfiguredHeaders(serverConfig.source === "ui" ? createSsrfGuardedFetch(fetch) : fetch, resolveRemoteHeaders(serverConfig), configuredHeadersFilter(serverConfig));
	}
	/**
	* Runs RFC 9728 discovery for an OAuth server, preferring the
	* `resource_metadata` URL advertised by the endpoint's 401/403
	* `WWW-Authenticate` header (RFC 9728 §5.1). That URL wins because it is
	* the only one that can point at a deployment under a context path
	* (`https://host/hrms/mcp` cannot answer `/.well-known/*` at the origin
	* root, which is where the SDK's origin-root discovery looks).
	*
	* The probe is re-run here rather than persisted, so servers added before
	* this behavior existed — and servers whose advertised URL changes — both
	* pick up the current value.
	*/
	discoverOAuthServer(serverConfig) {
		const fetchFn = this.oauthFetch(serverConfig);
		return (async () => {
			let resourceMetadataUrl;
			try {
				resourceMetadataUrl = (await probeRemoteServer(serverConfig.url, { fetchFn })).resourceMetadataUrl;
			} catch {}
			return discoverOAuthServerInfo(serverConfig.url, {
				...resourceMetadataUrl ? { resourceMetadataUrl: new URL(resourceMetadataUrl) } : {},
				fetchFn
			});
		})();
	}
	/**
	* Resolves the authorize URL for an oauth-enabled server: performs RFC
	* 9728/8414 discovery, registers a dynamic client if none is configured or
	* already registered, then calls the SDK's low-level `startAuthorization`
	* directly instead of the `auth()` orchestrator — `auth()` is built to
	* drive an interactive flow itself (redirecting a user agent it controls),
	* but the authorize URL here has to be handed back over RPC for the
	* caller's own browser to open, so this plugin never lets `auth()` (or
	* `redirectToAuthorization`, see `RemoteOAuthProvider`) drive that part;
	* `completeOAuthCallback` below likewise calls `exchangeAuthorization`
	* directly rather than going through `auth()`.
	*
	* The redirect URI is built from `Config.externalUrl`, never from a
	* request: an inbound request's own URL/Host header is caller-controlled
	* and would let an anonymous caller poison this server's persisted OAuth
	* client registration (`registerClient` below) with an attacker-chosen
	* redirect target.
	*/
	async getAuthorizeUrl(serverName) {
		const serverConfig = this.config.servers[serverName];
		if (!serverConfig || serverConfig.transport === "stdio" || !serverConfig.oauth) throw new Error(`Server "${serverName}" is not configured for OAuth`);
		if (resolveOAuthGrantType(serverConfig.oauth) === "client_credentials") throw new Error(`Server "${serverName}" uses the client_credentials grant, which has no browser authorization step`);
		if (!this.config.externalUrl) this.oauthLoopbackUrl = await this.oauthLoopback.ensure();
		const oauth = serverConfig.oauth;
		return this.withOAuthLock(serverName, async () => {
			const provider = this.getOrCreateAuthorizationCodeProvider(serverName, oauth);
			const fetchFn = this.oauthFetch(serverConfig);
			const registered = provider.clientInformation();
			if (registered?.redirect_uris && !registered.redirect_uris.includes(provider.redirectUrl)) this.oauthTokenStore.clearClientInformation(serverName);
			const { authorizationServerUrl, authorizationServerMetadata, resourceMetadata } = await this.discoverOAuthServer(serverConfig);
			let clientInformation = await provider.clientInformation();
			if (!clientInformation) {
				clientInformation = await registerClient(authorizationServerUrl, {
					metadata: authorizationServerMetadata,
					clientMetadata: provider.clientMetadata,
					fetchFn
				});
				await provider.saveClientInformation(clientInformation);
			}
			const scope = oauth === true ? void 0 : oauth.scopes?.join(" ");
			const state = crypto.randomUUID();
			const { authorizationUrl, codeVerifier } = await startAuthorization(authorizationServerUrl, {
				metadata: authorizationServerMetadata,
				clientInformation,
				redirectUrl: provider.redirectUrl,
				scope,
				state,
				resource: resourceMetadata ? new URL(resourceMetadata.resource) : void 0
			});
			if (serverConfig.source === "ui") validateRemoteUrlSyntax(authorizationUrl.toString());
			this.oauthTokenStore.setPendingVerifier(serverName, state, codeVerifier);
			return authorizationUrl.toString();
		});
	}
	/**
	* Completes an authorization-code exchange for the `oauth/callback` route,
	* stores the resulting tokens, and re-triggers `startServer` for that one
	* server so it connects with them.
	*/
	async completeOAuthCallback(serverName, code, state) {
		const serverConfig = this.config.servers[serverName];
		if (!serverConfig || serverConfig.transport === "stdio" || !serverConfig.oauth) throw new Error(`Server "${serverName}" is not configured for OAuth`);
		if (resolveOAuthGrantType(serverConfig.oauth) === "client_credentials") throw new Error(`Server "${serverName}" uses the client_credentials grant, which has no authorization callback`);
		const pending = this.oauthTokenStore.getPendingVerifier(serverName, state);
		if (!pending) throw new Error("No matching pending authorization for this state (it may have expired)");
		const provider = this.getOrCreateAuthorizationCodeProvider(serverName, serverConfig.oauth);
		const clientInformation = await provider.clientInformation();
		if (!clientInformation) throw new Error(`No OAuth client registered for server "${serverName}"`);
		const fetchFn = this.oauthFetch(serverConfig);
		const { authorizationServerUrl, authorizationServerMetadata, resourceMetadata } = await this.discoverOAuthServer(serverConfig);
		const tokens = await exchangeAuthorization(authorizationServerUrl, {
			metadata: authorizationServerMetadata,
			clientInformation,
			authorizationCode: code,
			codeVerifier: pending.codeVerifier,
			redirectUri: provider.redirectUrl,
			resource: resourceMetadata ? new URL(resourceMetadata.resource) : void 0,
			fetchFn
		});
		await provider.saveTokens(tokens);
		this.oauthTokenStore.deletePendingVerifier(serverName, state);
		this.oauthNeedsAuth.delete(serverName);
		this.retryAuth(serverName);
	}
	/** Re-triggers `startServer` for one server after fresh tokens are stored, reusing `startupTasks` bookkeeping to avoid double-connecting. */
	retryAuth(serverName) {
		if (this.lifecycleController.signal.aborted) return;
		if (this.startupTasks.has(serverName)) return;
		if (!this.config.servers[serverName]) return;
		const task = this.withServerLock(serverName, async () => {
			const latestConfig = this.config.servers[serverName];
			if (!latestConfig || this.lifecycleController.signal.aborted) return;
			const controller = new AbortController();
			this.serverAbortControllers.set(serverName, controller);
			const combinedSignal = AbortSignal.any([this.lifecycleController.signal, controller.signal]);
			try {
				if (combinedSignal.aborted) return;
				await this.startServer(serverName, latestConfig, combinedSignal);
				this.lastErrors.delete(serverName);
			} catch (err) {
				if (!combinedSignal.aborted) {
					const sanitized = sanitizeErrorMessage(formatErrorMessage(err), secretValuesFor(latestConfig, this.oauthSecretCandidates(serverName)));
					this.lastErrors.set(serverName, sanitized);
					console.warn(`mcp-apps: post-auth connect failed for "${serverName}": ${sanitized}`);
				}
			} finally {
				if (this.serverAbortControllers.get(serverName) === controller) this.serverAbortControllers.delete(serverName);
				this.startupTasks.delete(serverName);
			}
		});
		this.startupTasks.set(serverName, task);
	}
	/**
	* Manually retries connecting to a server (e.g. from the UI "Retry" button).
	* Resets reconnect backoff counters and cancels any pending timer.
	*/
	async retryServer(serverName) {
		if (!this.config.servers[serverName]) throw new Error(`Server "${serverName}" is not configured`);
		this.abortServerInFlight(serverName);
		return this.withServerLock(serverName, async () => {
			const serverConfig = this.config.servers[serverName];
			if (!serverConfig) throw new Error(`Server "${serverName}" is not configured`);
			this.reconnectAttempts.delete(serverName);
			const controller = new AbortController();
			this.serverAbortControllers.set(serverName, controller);
			const combinedSignal = AbortSignal.any([this.lifecycleController.signal, controller.signal]);
			try {
				if (combinedSignal.aborted) return;
				await this.startServer(serverName, serverConfig, combinedSignal);
			} finally {
				if (this.serverAbortControllers.get(serverName) === controller) this.serverAbortControllers.delete(serverName);
			}
		});
	}
	async stopServerLocked(serverName) {
		const timer = this.reconnectTimers.get(serverName);
		if (timer) {
			clearTimeout(timer);
			this.reconnectTimers.delete(serverName);
		}
		this.reconnectAttempts.delete(serverName);
		const instance = this.servers.get(serverName);
		if (instance) {
			instance.client.onclose = void 0;
			this.servers.delete(serverName);
			try {
				await Promise.resolve(instance.client.close()).catch(() => void 0);
				await Promise.resolve(instance.disposeTransport()).catch(() => void 0);
			} catch (err) {
				console.error(`mcp-apps: error closing server "${serverName}":`, err);
			}
		}
		this.elicitation?.cancelServer(serverName);
		this.toolManager.evictServer?.(serverName);
		this.sessionStore?.evictServer(serverName);
		this.taskStore?.cancelServer(serverName);
		this.oauthProviders.delete(serverName);
		this.clientCredentialsProviders.delete(serverName);
		this.oauthNeedsAuth.delete(serverName);
		this.lastErrors.delete(serverName);
	}
	/**
	* Stops any active or in-flight connection for one server and evicts its
	* tools, sessions, tasks, elicitations, and cached OAuth providers.
	*/
	async stopServer(serverName) {
		this.abortServerInFlight(serverName);
		return this.withServerLock(serverName, () => this.stopServerLocked(serverName));
	}
	/** Clears persisted OAuth tokens/client info and cached OAuth providers for a server. */
	clearOAuthState(serverName) {
		this.oauthTokenStore.clear(serverName);
		this.oauthProviders.delete(serverName);
		this.clientCredentialsProviders.delete(serverName);
		this.oauthNeedsAuth.delete(serverName);
	}
	/**
	* Hot-reloads a server with new configuration: aborts any in-flight startup,
	* tears down the previous connection and cached state, updates config, and
	* connects with the new config under the per-server lock.
	*/
	async upsertServer(serverName, serverConfig, options) {
		this.abortServerInFlight(serverName);
		return this.withServerLock(serverName, async () => {
			await this.stopServerLocked(serverName);
			if (options?.clearOAuth) await this.withOAuthLock(serverName, async () => {
				this.clearOAuthState(serverName);
			});
			this.config.servers[serverName] = serverConfig;
			if (this.lifecycleController.signal.aborted) return;
			const controller = new AbortController();
			this.serverAbortControllers.set(serverName, controller);
			const combinedSignal = AbortSignal.any([this.lifecycleController.signal, controller.signal]);
			try {
				await this.startServer(serverName, serverConfig, combinedSignal);
			} catch (err) {
				if (!combinedSignal.aborted) {
					const sanitized = sanitizeErrorMessage(formatErrorMessage(err), secretValuesFor(serverConfig, this.oauthSecretCandidates(serverName)));
					this.lastErrors.set(serverName, sanitized);
					console.warn(`mcp-apps: failed to connect to server "${serverName}": ${sanitized}`);
					this.scheduleReconnect(serverName);
				}
			} finally {
				if (this.serverAbortControllers.get(serverName) === controller) this.serverAbortControllers.delete(serverName);
			}
		});
	}
	/**
	* Hot-removes a server: stops any active or in-flight connection, evicts
	* all state, deletes it from the active config, and clears OAuth state.
	*/
	async removeServer(serverName) {
		this.abortServerInFlight(serverName);
		return this.withServerLock(serverName, async () => {
			await this.stopServerLocked(serverName);
			delete this.config.servers[serverName];
			this.clearOAuthState(serverName);
		});
	}
	/** Probes a remote MCP endpoint to detect transport and auth requirements. */
	probeServer(url, signal) {
		return probeRemoteServer(url, {
			signal,
			hasExternalUrl: Boolean(this.config.externalUrl)
		});
	}
	/**
	* Disconnects an OAuth-authenticated server, stops any reconnect attempts,
	* evicts its tools from the host, and clears stored credentials.
	*/
	async disconnectOAuth(serverName) {
		const serverConfig = this.config.servers[serverName];
		if (!serverConfig || serverConfig.transport === "stdio" || !serverConfig.oauth) throw new Error(`Server "${serverName}" is not configured for OAuth`);
		this.abortServerInFlight(serverName);
		return this.withServerLock(serverName, () => this.withOAuthLock(serverName, async () => {
			await this.stopServerLocked(serverName);
			this.oauthTokenStore.clear(serverName);
		}));
	}
	/** Registers the function that completes an OAuth redirect; served by the loopback listener. */
	setOAuthCallbackHandler(handler) {
		this.oauthCallbackHandler = handler;
	}
	async stopAll() {
		await this.oauthLoopback.close();
		this.lifecycleController.abort();
		for (const controller of this.serverAbortControllers.values()) controller.abort();
		this.serverAbortControllers.clear();
		for (const timer of this.reconnectTimers.values()) clearTimeout(timer);
		this.reconnectTimers.clear();
		this.reconnectAttempts.clear();
		await Promise.allSettled([
			...this.startupTasks.values(),
			...this.serverLocks.values(),
			...this.oauthLocks.values()
		]);
		for (const [name$1, instance] of this.servers.entries()) {
			instance.client.onclose = void 0;
			this.elicitation?.cancelServer(name$1);
			try {
				await Promise.resolve(instance.client.close()).catch(() => void 0);
				await Promise.resolve(instance.disposeTransport()).catch(() => void 0);
			} catch (err) {
				console.error(`mcp-apps: error stopping server "${name$1}":`, err);
			}
			this.toolManager.evictServer?.(name$1);
			this.sessionStore?.evictServer(name$1);
			this.taskStore?.cancelServer(name$1);
		}
		this.servers.clear();
	}
};

//#endregion
//#region src/yaml-import.ts
/**
* Returns why a YAML server cannot move to the UI store, or `null` when it can.
* Privileged settings (stdio, env expansion, `allow` policies, URL elicitation,
* iframe permissions) stay in `cordis.patch.yml` on purpose: the UI path never
* accepts them (see docs/security.md, "UI-Managed Server Boundaries").
*/
function yamlImportBlocker(cfg) {
	if (!cfg) return "Server not found";
	if (cfg.transport === "stdio") return "Local (stdio) servers must stay in cordis.patch.yml";
	if (cfg.allowedVars && cfg.allowedVars.length > 0) return "Uses allowedVars (environment access)";
	if (cfg.allowedPermissions && cfg.allowedPermissions.length > 0) return "Uses allowedPermissions";
	if (cfg.allowAppToolCalls === "allow" || cfg.allowAppToolCalls === true) return "allowAppToolCalls is \"allow\"";
	if (cfg.allowAppMessages === "allow" || cfg.allowAppMessages === true) return "allowAppMessages is \"allow\"";
	if (cfg.elicitation === "url" || cfg.elicitation === "all") return "Uses URL elicitation";
	if (JSON.stringify({
		url: cfg.url,
		headers: cfg.headers,
		oauth: cfg.oauth
	}).includes("${")) return "References environment variables (${VAR})";
	try {
		validateRemoteUrlSyntax(cfg.url);
	} catch {
		return "URL not allowed for UI servers (invalid, insecure or private address)";
	}
	return null;
}

//#endregion
//#region src/index.ts
const name = "mcp-apps";
const inject = ["tools", "connection"];
function apply(ctx, config) {
	const configStore = new ServerConfigStore();
	const yamlConfigs = config.servers ?? {};
	const yamlDefinedNames = new Set(Object.keys(yamlConfigs));
	const storedServers = configStore.list();
	const yamlServerNames = new Set(Object.keys(yamlConfigs).filter((n) => !(Object.hasOwn(storedServers, n) && yamlImportBlocker(yamlConfigs[n]) === null)));
	const mergedServers = {};
	for (const [srvName, srvCfg] of Object.entries(storedServers)) if (!yamlServerNames.has(srvName)) mergedServers[srvName] = {
		...srvCfg,
		source: "ui"
	};
	for (const srvName of yamlServerNames) {
		const srvCfg = yamlConfigs[srvName];
		mergedServers[srvName] = srvCfg.transport === "stdio" ? srvCfg : {
			...srvCfg,
			source: "yaml"
		};
	}
	const effectiveConfig = {
		...config,
		servers: mergedServers
	};
	const sessionStore = new AppSessionStore();
	let approvalService;
	let agentsService;
	if (typeof ctx.inject === "function") {
		ctx.inject(["approval"], (serviceCtx) => {
			const service = serviceCtx?.approval;
			if (!service) return;
			approvalService = service;
			return () => {
				if (approvalService === service) approvalService = void 0;
			};
		});
		ctx.inject(["agents"], (serviceCtx) => {
			const service = serviceCtx?.agents;
			if (!service) return;
			agentsService = service;
			return () => {
				if (agentsService === service) agentsService = void 0;
			};
		});
	}
	const notifyUiToolsChanged = () => {
		try {
			ctx.emit("ui-tools/changed");
		} catch {}
	};
	const notifyElicitationChanged = () => {
		try {
			ctx.emit("elicitation/changed");
		} catch {}
	};
	const notifyTasksChanged = () => {
		try {
			ctx.emit("tasks/changed");
		} catch {}
	};
	const elicitationBroker = new ElicitationBroker({
		policyFor: (serverName) => effectiveConfig.servers[serverName]?.elicitation,
		onChanged: notifyElicitationChanged
	});
	const taskStore = new TaskStore({ onChanged: notifyTasksChanged });
	const toolManager = new ServerToolManager(ctx.tools, sessionStore, notifyUiToolsChanged, effectiveConfig.defaultTimeoutMs, elicitationBroker, taskStore);
	const pool = new ServerPool(ctx, effectiveConfig, toolManager, elicitationBroker, sessionStore, taskStore);
	const serverConfigLocks = /* @__PURE__ */ new Map();
	const withServerConfigLock = (serverName, fn) => {
		const prior = serverConfigLocks.get(serverName);
		let run;
		if (prior) run = prior.then(fn, fn);
		else try {
			run = fn();
		} catch (err) {
			run = Promise.reject(err);
		}
		const tail = run.then(() => {
			if (serverConfigLocks.get(serverName) === tail) serverConfigLocks.delete(serverName);
		}, () => {
			if (serverConfigLocks.get(serverName) === tail) serverConfigLocks.delete(serverName);
		});
		serverConfigLocks.set(serverName, tail);
		return run;
	};
	ctx.effect(() => {
		let isDraining = false;
		const inFlight = /* @__PURE__ */ new Set();
		const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			"\"": "&quot;",
			"'": "&#39;"
		})[c]);
		const OAUTH_CALLBACK_HTML = (body) => `<!doctype html><html><body>${escapeHtml(body)}<script>window.close()<\/script></body></html>`;
		const requireSession = (params) => {
			const sessionToken = typeof params.sessionToken === "string" ? params.sessionToken : void 0;
			if (!sessionToken) return { error: failure("unauthorized", "Missing session token") };
			const session = sessionStore.get(sessionToken);
			if (!session) return { error: failure("unauthorized", "Invalid or expired session token") };
			if (params.server && typeof params.server === "string" && params.server !== session.serverName) return { error: failure("forbidden", "Resource belongs to a different server") };
			return { session };
		};
		const connectionFetch = ctx.connection.fetch;
		const handleEndpoint = async (endpoint, payload, signal) => {
			if (isDraining) return failure("unavailable", "Host plugin is unloading");
			const params = typeof payload === "object" && payload !== null ? payload : {};
			const task = (async () => {
				try {
					switch (endpoint) {
						case "tools/list-ui":
							await pool.waitForInitialSync();
							return {
								ok: true,
								value: pool.getUiToolsSnapshot()
							};
						case "servers/status":
							await pool.waitForInitialSync();
							return {
								ok: true,
								value: pool.getStatusSnapshot().map((item) => ({
									...item,
									...yamlDefinedNames.has(item.name) ? { yamlDefined: true } : {},
									...yamlServerNames.has(item.name) ? { yamlImportBlocker: yamlImportBlocker(yamlConfigs[item.name]) } : {}
								}))
							};
						case "resources/list": {
							const session = requireSession(params);
							if ("error" in session) return session.error;
							return {
								ok: true,
								value: await pool.listResources(session.session.serverName)
							};
						}
						case "resources/read": {
							const session = requireSession(params);
							if ("error" in session) return session.error;
							const uri = typeof params.uri === "string" ? params.uri : void 0;
							return {
								ok: true,
								value: await pool.readResource(session.session.serverName, uri, signal)
							};
						}
						case "resources/read-raw": {
							const session = requireSession(params);
							if ("error" in session) return session.error;
							const uri = typeof params.uri === "string" ? params.uri : void 0;
							if (!uri) return failure("bad-request", "Missing uri parameter");
							return {
								ok: true,
								value: await pool.readResourceRaw(session.session.serverName, uri, signal)
							};
						}
						case "tools/call": {
							const sessionToken = typeof params.sessionToken === "string" ? params.sessionToken : void 0;
							if (!sessionToken) return failure("unauthorized", "Missing session token");
							const session = sessionStore.get(sessionToken);
							if (!session) return failure("unauthorized", "Invalid or expired session token");
							if (params.server && typeof params.server === "string" && params.server !== session.serverName) return failure("forbidden", "Tool belongs to a different server");
							const toolName = typeof params.name === "string" ? params.name : "";
							if (!session.allowedReverseTools.has(toolName)) return failure("forbidden", `Tool "${toolName}" is not permitted for this session`);
							if (effectiveConfig.servers[session.serverName]?.allowAppToolCalls === "approve") {
								const currentApproval = approvalService;
								const currentAgents = agentsService;
								const agent = session.agentId && currentAgents ? currentAgents.get(session.agentId) : void 0;
								if (!currentApproval || !currentAgents || !agent) return failure("unavailable", "Approval service or agent not available for tool call approval");
								if (agent.status !== "running") return failure("unavailable", `Cannot request approval while agent "${agent.id}" is idle`);
								try {
									const outcome = await currentApproval.request({
										agent,
										toolName,
										callId: session.callId,
										reason: `MCP App requested execution of tool "${toolName}"`,
										signal
									});
									if (approvalService !== currentApproval || agentsService !== currentAgents) return failure("unavailable", "Approval service or agent not available for tool call approval");
									if (outcome !== "allowed-once") {
										if (outcome === "unavailable") return failure("unavailable", `Approval service is unavailable for tool "${toolName}"`);
										if (outcome === "cancelled") return failure("cancelled", `Approval request for tool "${toolName}" was cancelled`);
										return failure("forbidden", `Tool call "${toolName}" was rejected by approval policy (${outcome})`);
									}
								} catch (err) {
									return failure("unavailable", `Approval request failed: ${err instanceof Error ? err.message : String(err)}`);
								}
							}
							const args = typeof params.arguments === "object" && params.arguments !== null ? params.arguments : {};
							return {
								ok: true,
								value: await pool.callTool(session.serverName, toolName, args, signal)
							};
						}
						case "messages": {
							const session = requireSession(params);
							if ("error" in session) return session.error;
							if (!session.session.agentId) return failure("unavailable", "Session is not bound to a running agent");
							if (!agentsService) return failure("unavailable", "Agent registry is not available");
							const agent = agentsService.get(session.session.agentId);
							if (!agent) {
								console.warn(`mcp-apps: app message addressed a missing agent ${session.session.agentId} (server ${session.session.serverName})`);
								return failure("unavailable", "No live agent for this session");
							}
							const role = params.role;
							if (role !== "user") return failure("bad-request", `Unsupported message role ${String(role)}`);
							const validated = validateAppMessageContent(params.content);
							if (!validated.ok) return failure("bad-request", validated.reason);
							const serverConfig = effectiveConfig.servers[session.session.serverName];
							const messagePolicy = normalizeAppMessagesSetting(serverConfig?.allowAppMessages);
							if (messagePolicy === "deny") return failure("forbidden", "App messages are disabled for this server");
							if (messagePolicy === "approve" && !session.session.messagesConsentedAt) {
								const currentApproval = approvalService;
								if (!currentApproval) return failure("unavailable", "Approval service is not available for app messages");
								const preview = (validated.content[0]?.text ?? "").replace(/\s+/g, " ").slice(0, 80);
								try {
									const outcome = await currentApproval.request({
										agent,
										toolName: "mcp-apps/message",
										callId: session.session.callId,
										reason: `MCP App "${sanitizeProvenanceName(session.session.serverName)}" / "${sanitizeProvenanceName(session.session.rawToolName)}" wants to submit a chat message: "${preview}"`,
										signal
									});
									if (approvalService !== currentApproval) return failure("unavailable", "Approval service is not available for app messages");
									if (outcome !== "allowed-once") {
										if (outcome === "unavailable") return failure("unavailable", "Approval service is unavailable for app messages");
										if (outcome === "cancelled") return failure("cancelled", "App message approval was cancelled");
										return failure("forbidden", "App message was rejected");
									}
									session.session.messagesConsentedAt = Date.now();
								} catch (err) {
									console.warn("mcp-apps: app message approval failed:", err instanceof Error ? err.message : String(err));
									return failure("unavailable", "App message approval failed");
								}
							}
							const now = Date.now();
							session.session.messageDeliveries = session.session.messageDeliveries.filter((t) => now - t < APP_MESSAGE_WINDOW_MS);
							if (session.session.messageDeliveries.length >= MAX_APP_MESSAGES_PER_WINDOW) return failure("too-many-requests", "App message rate limit exceeded for this app session; try again shortly");
							try {
								const message = createUserMessage({
									content: validated.content.map((block, index) => index === 0 ? {
										type: "text",
										text: appMessageProvenancePrefix(sanitizeProvenanceName(session.session.serverName), sanitizeProvenanceName(session.session.rawToolName)) + block.text
									} : block),
									source: {
										kind: "mcp-apps",
										server: session.session.serverName,
										tool: session.session.rawToolName
									}
								});
								agent.followup(message);
							} catch (err) {
								console.warn(`mcp-apps: failed to deliver app message to agent ${session.session.agentId}:`, err instanceof Error ? err.message : String(err));
								return failure("internal-error", "Failed to deliver message");
							}
							session.session.messageDeliveries.push(now);
							console.info(`mcp-apps: delivered app message server=${session.session.serverName} tool=${session.session.rawToolName} agent=${session.session.agentId} chars=${validated.content.reduce((total, block) => total + block.text.length, 0)}`);
							return {
								ok: true,
								value: { delivered: true }
							};
						}
						case "oauth/authorize": {
							const server = typeof params.server === "string" ? params.server : void 0;
							if (!server) return failure("bad-request", "Missing server parameter");
							try {
								return {
									ok: true,
									value: { authorizeUrl: await pool.getAuthorizeUrl(server) }
								};
							} catch (err) {
								return failure("internal-error", pool.sanitizeError(server, err));
							}
						}
						case "oauth/disconnect": {
							const server = typeof params.server === "string" ? params.server : void 0;
							if (!server) return failure("bad-request", "Missing server parameter");
							try {
								await pool.disconnectOAuth(server);
								notifyUiToolsChanged();
								return {
									ok: true,
									value: { disconnected: true }
								};
							} catch (err) {
								return failure("internal-error", pool.sanitizeError(server, err));
							}
						}
						case "servers/retry": {
							const server = typeof params.server === "string" ? params.server : void 0;
							if (!server) return failure("bad-request", "Missing server parameter");
							try {
								await pool.retryServer(server);
								notifyUiToolsChanged();
								return {
									ok: true,
									value: { retried: true }
								};
							} catch (err) {
								return failure("internal-error", pool.sanitizeError(server, err));
							}
						}
						case "servers/probe": {
							const rawUrl = typeof params.url === "string" ? params.url.trim() : "";
							if (!rawUrl) return failure("bad-request", "Missing url parameter");
							try {
								return {
									ok: true,
									value: await pool.probeServer(rawUrl, signal)
								};
							} catch (err) {
								if (err instanceof SsrfValidationError) return failure("bad-request", err.message);
								return failure("internal-error", err instanceof Error ? err.message : String(err));
							}
						}
						case "servers/config": {
							const uiServers = configStore.list();
							const hasExternalUrl = Boolean(config.externalUrl);
							return {
								ok: true,
								value: Object.entries(uiServers).filter(([srvName]) => !yamlServerNames.has(srvName)).map(([srvName, srvCfg]) => ({
									...maskUiServerConfig(srvName, srvCfg),
									hasExternalUrl
								}))
							};
						}
						case "servers/upsert": {
							if (params.externalUrl !== void 0) return failure("forbidden", "externalUrl can only be configured in cordis.patch.yml");
							const srvName = typeof params.name === "string" ? params.name.trim() : "";
							try {
								validateServerName(srvName);
							} catch (err) {
								return failure("bad-request", err instanceof Error ? err.message : String(err));
							}
							if (yamlServerNames.has(srvName)) return failure("forbidden", `Server "${srvName}" is configured in cordis.patch.yml and cannot be modified from the UI`);
							if (params.transport === "stdio" || params.command !== void 0) return failure("forbidden", "stdio servers cannot be configured from the UI");
							if (params.transport !== "sse" && params.transport !== "streamable-http") return failure("bad-request", "Invalid transport; expected \"streamable-http\" or \"sse\"");
							const transport = params.transport;
							if (Array.isArray(params.allowedVars) && params.allowedVars.length > 0) return failure("forbidden", "allowedVars is not permitted for UI-managed servers");
							if (Array.isArray(params.allowedPermissions) && params.allowedPermissions.length > 0) return failure("forbidden", "allowedPermissions is not permitted for UI-managed servers");
							if (params.allowAppToolCalls === "allow" || params.allowAppToolCalls === true) return failure("forbidden", "allowAppToolCalls cannot be set to \"allow\" for UI-managed servers");
							if (params.allowAppMessages === "allow" || params.allowAppMessages === true) return failure("forbidden", "allowAppMessages cannot be set to \"allow\" for UI-managed servers");
							if (params.elicitation === "url" || params.elicitation === "all") return failure("forbidden", "URL elicitation is not permitted for UI-managed servers");
							if (params.elicitation !== void 0 && params.elicitation !== "deny" && params.elicitation !== "form") return failure("bad-request", "elicitation must be \"deny\" or \"form\"");
							if (params.allowAppMessages !== void 0 && params.allowAppMessages !== "deny" && params.allowAppMessages !== "approve") return failure("bad-request", "allowAppMessages must be \"deny\" or \"approve\"");
							if (params.maxMessageBytes !== void 0 && (typeof params.maxMessageBytes !== "number" || !Number.isFinite(params.maxMessageBytes) || params.maxMessageBytes < 1)) return failure("bad-request", "maxMessageBytes must be a positive number");
							const rawUrl = typeof params.url === "string" ? params.url.trim() : "";
							if (!rawUrl) return failure("bad-request", "Missing url parameter");
							return withServerConfigLock(srvName, async () => {
								let parsedNewUrl;
								try {
									parsedNewUrl = await validateRemoteUrl(rawUrl);
								} catch (err) {
									return failure("bad-request", err instanceof Error ? err.message : String(err));
								}
								const existing = configStore.get(srvName);
								if (!existing && Object.keys(configStore.list()).length >= MAX_UI_SERVERS) return failure("bad-request", `Maximum number of UI-managed servers (${MAX_UI_SERVERS}) reached`);
								let originChanged = false;
								if (existing) try {
									originChanged = new URL(existing.url).origin !== parsedNewUrl.origin;
								} catch {
									originChanged = true;
								}
								const preserveHeaderKeys = Array.isArray(params.preserveHeaderKeys) ? new Set(params.preserveHeaderKeys.filter((k) => typeof k === "string")) : void 0;
								let nextHeaders;
								if (params.headers !== void 0) {
									if (!params.headers || typeof params.headers !== "object" || Array.isArray(params.headers)) return failure("bad-request", "headers must be a key-value object");
									const resolved = {};
									for (const [k, v] of Object.entries(params.headers)) {
										if (!k || FORBIDDEN_SERVER_NAMES.has(k) || /[\r\n\0]/.test(k)) return failure("bad-request", `Invalid header name "${k}"`);
										if (typeof v !== "string" || /[\r\n\0]/.test(v)) return failure("bad-request", `Invalid value for header "${k}"`);
										if (v.length > 0) resolved[k] = v;
										else if (!originChanged && existing?.headers && Object.hasOwn(existing.headers, k) && (!preserveHeaderKeys || preserveHeaderKeys.has(k))) resolved[k] = existing.headers[k];
									}
									if (Object.keys(resolved).length > 0) nextHeaders = resolved;
								}
								let nextOAuth;
								if (params.oauth === true) nextOAuth = true;
								else if (params.oauth && typeof params.oauth === "object" && !Array.isArray(params.oauth)) {
									const rawOAuth = params.oauth;
									const grantType = rawOAuth.grantType === "client_credentials" ? "client_credentials" : "authorization_code";
									const clientId = typeof rawOAuth.clientId === "string" && rawOAuth.clientId.trim() ? rawOAuth.clientId.trim() : void 0;
									const rawSecret = typeof rawOAuth.clientSecret === "string" ? rawOAuth.clientSecret : void 0;
									const preserveClientSecret = !originChanged && rawOAuth.preserveClientSecret !== false;
									const existingSecret = existing?.oauth && existing.oauth !== true ? existing.oauth.clientSecret : void 0;
									const clientSecret = rawSecret && rawSecret.length > 0 ? rawSecret : preserveClientSecret ? existingSecret : void 0;
									if (grantType === "client_credentials" && (!clientId || !clientSecret)) return failure("bad-request", "client_credentials OAuth requires clientId and clientSecret");
									const scopes = Array.isArray(rawOAuth.scopes) ? rawOAuth.scopes.filter((s) => typeof s === "string" && s.trim().length > 0).map((s) => s.trim()) : void 0;
									const forwardHeaders = rawOAuth.forwardHeaders === true;
									nextOAuth = !clientId && !clientSecret && (!scopes || scopes.length === 0) && grantType === "authorization_code" && !forwardHeaders ? true : {
										grantType,
										...clientId ? { clientId } : {},
										...clientSecret ? { clientSecret } : {},
										...scopes && scopes.length > 0 ? { scopes } : {},
										...forwardHeaders ? { forwardHeaders: true } : {}
									};
								}
								let toolCallTimeoutMs;
								if (params.toolCallTimeoutMs !== void 0) {
									if (typeof params.toolCallTimeoutMs !== "number" || !Number.isFinite(params.toolCallTimeoutMs) || params.toolCallTimeoutMs < 1) return failure("bad-request", "toolCallTimeoutMs must be a positive number");
									toolCallTimeoutMs = Math.floor(params.toolCallTimeoutMs);
								}
								const allowAppToolCalls = params.allowAppToolCalls === "approve" ? "approve" : "deny";
								const enableTasks = params.enableTasks === true;
								const allowAppMessages = (params.allowAppMessages ?? existing?.allowAppMessages) === "deny" ? "deny" : "approve";
								const elicitation = (params.elicitation ?? existing?.elicitation) === "deny" ? "deny" : "form";
								const maxMessageBytes = params.maxMessageBytes !== void 0 ? Math.floor(params.maxMessageBytes) : existing?.maxMessageBytes;
								const reconnectOptions = params.reconnectOptions !== void 0 ? params.reconnectOptions : existing?.reconnectOptions;
								const shouldClearOAuth = originChanged || Boolean(existing?.oauth) && nextOAuth === void 0;
								const candidateConfig = {
									transport,
									url: rawUrl,
									...nextHeaders ? { headers: nextHeaders } : {},
									...nextOAuth !== void 0 ? { oauth: nextOAuth } : {},
									...toolCallTimeoutMs !== void 0 ? { toolCallTimeoutMs } : {},
									allowAppToolCalls,
									allowAppMessages,
									elicitation,
									...maxMessageBytes !== void 0 ? { maxMessageBytes } : {},
									...reconnectOptions !== void 0 ? { reconnectOptions } : {},
									enableTasks,
									allowedPermissions: [],
									allowedVars: [],
									source: "ui"
								};
								try {
									const saved = configStore.upsert(srvName, candidateConfig);
									await pool.upsertServer(srvName, saved, { clearOAuth: shouldClearOAuth });
									notifyUiToolsChanged();
									return {
										ok: true,
										value: { server: pool.getStatusSnapshot().find((s) => s.name === srvName) }
									};
								} catch (err) {
									return failure("bad-request", err instanceof Error ? err.message : String(err));
								}
							});
						}
						case "servers/import-yaml": {
							const srvName = typeof params.name === "string" ? params.name.trim() : "";
							try {
								validateServerName(srvName);
							} catch (err) {
								return failure("bad-request", err instanceof Error ? err.message : String(err));
							}
							if (!yamlServerNames.has(srvName)) return failure("not-found", `Server "${srvName}" is not a YAML server`);
							const yamlCfg = yamlConfigs[srvName];
							const blocker = yamlImportBlocker(yamlCfg);
							if (blocker || !yamlCfg || yamlCfg.transport === "stdio") return failure("forbidden", `Server "${srvName}" cannot be imported: ${blocker ?? "not a remote server"}`);
							return withServerConfigLock(srvName, async () => {
								try {
									await validateRemoteUrl(yamlCfg.url);
									const saved = configStore.upsert(srvName, {
										...yamlCfg,
										source: "ui"
									});
									yamlServerNames.delete(srvName);
									await pool.upsertServer(srvName, saved, { clearOAuth: false });
									notifyUiToolsChanged();
									return {
										ok: true,
										value: { server: pool.getStatusSnapshot().find((s) => s.name === srvName) }
									};
								} catch (err) {
									return failure("bad-request", err instanceof Error ? err.message : String(err));
								}
							});
						}
						case "servers/remove": {
							const srvName = typeof params.server === "string" ? params.server.trim() : typeof params.name === "string" ? params.name.trim() : "";
							try {
								validateServerName(srvName);
							} catch (err) {
								return failure("bad-request", err instanceof Error ? err.message : String(err));
							}
							if (yamlDefinedNames.has(srvName)) return failure("forbidden", `Server "${srvName}" is defined in cordis.patch.yml (including after import), so removing it from the UI would resurrect it on the next start; remove its YAML entry first`);
							return withServerConfigLock(srvName, async () => {
								if (!configStore.remove(srvName) && !Object.hasOwn(effectiveConfig.servers, srvName)) return failure("not-found", `Server "${srvName}" not found`);
								await pool.removeServer(srvName);
								notifyUiToolsChanged();
								return {
									ok: true,
									value: { removed: true }
								};
							});
						}
						case "elicitation/list": return {
							ok: true,
							value: elicitationBroker.list()
						};
						case "elicitation/respond": {
							const requestId = typeof params.requestId === "string" ? params.requestId : void 0;
							if (!requestId) return failure("bad-request", "Missing requestId parameter");
							const action = params.action;
							if (action !== "accept" && action !== "decline" && action !== "cancel") return failure("bad-request", "Invalid elicitation action");
							try {
								elicitationBroker.respond(requestId, action, params.content);
								return {
									ok: true,
									value: { resolved: true }
								};
							} catch (err) {
								return failure("bad-request", err instanceof Error ? err.message : String(err));
							}
						}
						case "tasks/list": return {
							ok: true,
							value: taskStore.list()
						};
						case "tasks/cancel": {
							const server = typeof params.server === "string" ? params.server : void 0;
							const taskId = typeof params.taskId === "string" ? params.taskId : void 0;
							if (!server || !taskId) return failure("bad-request", "Missing server or taskId parameter");
							try {
								await taskStore.cancel(server, taskId);
								return {
									ok: true,
									value: { cancelled: true }
								};
							} catch (err) {
								return failure("bad-request", pool.sanitizeError(server, err));
							}
						}
						default: return failure("bad-request", `Unknown endpoint "${endpoint}"`);
					}
				} catch (err) {
					return failure("internal-error", err instanceof Error ? err.message : String(err));
				}
			})();
			inFlight.add(task);
			try {
				return await task;
			} finally {
				inFlight.delete(task);
			}
		};
		const unregisterPostRoutes = [
			"tools/list-ui",
			"servers/status",
			"servers/probe",
			"servers/config",
			"servers/upsert",
			"servers/import-yaml",
			"servers/remove",
			"resources/list",
			"resources/read",
			"resources/read-raw",
			"tools/call",
			"messages",
			"oauth/authorize",
			"oauth/disconnect",
			"servers/retry",
			"elicitation/list",
			"elicitation/respond",
			"tasks/list",
			"tasks/cancel"
		].map((endpoint) => connectionFetch.register({
			path: `/api/mcp-apps/${endpoint}`,
			methods: ["POST"],
			requestBody: "buffered",
			fetch: async (request) => {
				let message;
				try {
					message = await request.json();
				} catch {
					return new Response("body is not JSON", { status: 400 });
				}
				const parsed = clientRequestSchema.safeParse(message);
				if (!parsed.success) return new Response("invalid Connection RPC envelope", { status: 400 });
				const envelope = parsed.data;
				const expectedMethod = `mcp-apps/${endpoint}`;
				if (envelope.method !== expectedMethod) return new Response("invalid Connection RPC envelope", { status: 400 });
				const result = await handleEndpoint(endpoint, envelope.payload, request.signal);
				return Response.json({
					type: "server-response",
					rpcId: envelope.rpcId,
					result
				});
			}
		}));
		const handleOAuthCallback = async (rawUrl) => {
			const url = new URL(rawUrl, "http://127.0.0.1");
			const server = url.searchParams.get("server");
			const code = url.searchParams.get("code");
			const state = url.searchParams.get("state");
			const idpError = url.searchParams.get("error");
			if (idpError) return {
				status: 400,
				html: OAUTH_CALLBACK_HTML(`Authorization failed: ${pool.sanitizeError(server ?? "", new Error(idpError))}`)
			};
			if (!server || !code || !state) return {
				status: 400,
				html: OAUTH_CALLBACK_HTML("Authorization callback is missing required parameters.")
			};
			try {
				await pool.completeOAuthCallback(server, code, state);
			} catch (err) {
				return {
					status: 400,
					html: OAUTH_CALLBACK_HTML(`Authorization failed: ${pool.sanitizeError(server, err)}`)
				};
			}
			notifyUiToolsChanged();
			return {
				status: 200,
				html: OAUTH_CALLBACK_HTML("Authorization complete. You can close this window.")
			};
		};
		pool.setOAuthCallbackHandler(handleOAuthCallback);
		const unregisterCallbackRoute = connectionFetch.register({
			path: "/api/mcp-apps/oauth/callback",
			methods: ["GET"],
			requestBody: "buffered",
			fetch: async (request) => {
				const { status, html } = await handleOAuthCallback(request.url);
				return new Response(html, {
					status,
					headers: { "content-type": "text/html; charset=utf-8" }
				});
			}
		});
		let unregisterWebServerRoute;
		const registerOnWebServer = (webServer) => {
			try {
				const disposer = webServer.register({
					kind: "exact",
					path: "/api/mcp-apps/oauth/callback",
					handler: async (req, res) => {
						if (req.method !== "GET") {
							res.writeHead(405).end();
							return;
						}
						const { status, html } = await handleOAuthCallback(req.url ?? "/");
						res.writeHead(status, {
							"content-type": "text/html; charset=utf-8",
							"cache-control": "no-store"
						}).end(html);
					}
				});
				console.info("mcp-apps: registered OAuth callback route directly on webServer");
				return disposer;
			} catch (err) {
				console.warn("mcp-apps: failed to register OAuth callback on webServer:", err);
				return;
			}
		};
		if (effectiveConfig.externalUrl && typeof ctx.inject === "function") ctx.inject(["webServer"], (webCtx) => {
			unregisterWebServerRoute = registerOnWebServer(webCtx.webServer);
		});
		pool.startAll();
		return async () => {
			isDraining = true;
			const cleanupErrors = [];
			const cleanup = async (operation) => {
				try {
					await operation();
				} catch (err) {
					cleanupErrors.push(err);
				}
			};
			for (const unregister of [
				...unregisterPostRoutes,
				unregisterCallbackRoute,
				unregisterWebServerRoute
			].filter(Boolean)) await cleanup(() => unregister());
			let drainTimer;
			await cleanup(() => Promise.race([Promise.allSettled(Array.from(inFlight)), new Promise((resolve) => {
				drainTimer = setTimeout(resolve, 2e3);
			})]));
			if (drainTimer) clearTimeout(drainTimer);
			await cleanup(() => pool.stopAll());
			await cleanup(() => elicitationBroker.dispose());
			await cleanup(() => taskStore.dispose());
			await cleanup(() => toolManager.disposeAll());
			await cleanup(() => sessionStore.dispose());
			if (cleanupErrors.length > 0) throw cleanupErrors[0];
		};
	}, "mcp-apps: lifecycle coordinator");
}
function failure(code, message) {
	return {
		ok: false,
		error: {
			code,
			message,
			details: {}
		}
	};
}

//#endregion
export { Config, apply, inject, name };