/**
 * Narrow view of the host's MCP resource service (`@deepseek-ai/dsh-mcp-resources`).
 *
 * DSH already ships the model-facing `list_mcp_resources`,
 * `list_mcp_resource_templates` and `read_mcp_resource` tools. A connection
 * plugin only contributes the per-server provider; the host registers one
 * provider per server, per agent scope, and removes the tools when the last
 * provider goes away.
 */

import type { Client } from '@modelcontextprotocol/sdk/client/index.js'

/** One supported resource operation, with server-owned cursors and URIs. */
export type McpResourceRequest =
  | { method: 'resources/list' | 'resources/templates/list'; cursor?: string }
  | { method: 'resources/read'; uri: string }

/** One configured server's resource access, implemented by the owning connection. */
export interface McpResourceProvider {
  /**
   * Run one operation against the live connection generation.
   * @param request - MCP resource method and parameters.
   * @returns the protocol result as lossless JSON.
   */
  request(request: McpResourceRequest): Promise<unknown>
}

/** The host service a connection plugin registers its providers with. */
export interface McpResourceHost {
  /**
   * Register one server's provider in the caller's scope.
   * @param server - configured server name, unique in this scope.
   * @param provider - connection-owned resource operations.
   * @returns the effect disposer for this exact registration.
   */
  register(server: string, provider: McpResourceProvider): () => void
}

/**
 * Cordis resolves services through `inject`: reading `ctx.mcpResources`
 * directly throws `cannot get property "mcpResources" without inject`, so every
 * registration goes through this callback and owns a fiber of its own.
 */
interface InjectingContext {
  inject(
    deps: string[],
    callback: (inner: { mcpResources?: Partial<McpResourceHost> }) => unknown
  ): { dispose?: () => Promise<void> } | undefined
}

/**
 * Register one server's provider with the host's resource service.
 *
 * The injection callback only runs once the service exists, so a host without
 * `@deepseek-ai/dsh-mcp-resources` simply never registers instead of failing to
 * connect. The returned disposer unloads that fiber, which unregisters the
 * provider and lets the host drop its resource tools again.
 *
 * @param ctx - connection plugin's context, owning the registration fiber.
 * @param server - configured server name, unique in this scope.
 * @param provider - connection-owned resource operations.
 * @returns disposer for this registration; safe to call more than once.
 */
export function registerResourceProvider(
  ctx: unknown,
  server: string,
  provider: McpResourceProvider
): () => void {
  try {
    const fiber = (ctx as InjectingContext).inject(['mcpResources'], (inner) => {
      const host = inner.mcpResources
      if (typeof host?.register !== 'function') return
      return host.register(server, provider)
    })
    let disposed = false
    return () => {
      if (disposed) return
      disposed = true
      void fiber?.dispose?.()
    }
  } catch (error) {
    console.warn(`mcp-apps: cannot register resources for "${server}":`, error)
    return () => undefined
  }
}

/**
 * Build the provider for one server. The client is resolved per request, so a
 * reconnect swaps the connection underneath without re-registering.
 * @param serverName - configured server name, used in error messages.
 * @param current - reader of the connection that is live right now.
 * @returns provider backed by that connection.
 */
export function createResourceProvider(
  serverName: string,
  current: () => Client | undefined
): McpResourceProvider {
  return {
    request: async (request: McpResourceRequest) => {
      const client = current()
      if (!client) {
        throw new Error(`MCP server "${serverName}" is not connected.`)
      }
      switch (request.method) {
        case 'resources/list':
          return await client.listResources(request.cursor === undefined ? undefined : { cursor: request.cursor })
        case 'resources/templates/list':
          return await client.listResourceTemplates(request.cursor === undefined ? undefined : { cursor: request.cursor })
        case 'resources/read':
          return await client.readResource({ uri: request.uri })
      }
    },
  }
}
