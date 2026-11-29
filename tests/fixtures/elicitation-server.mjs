// Minimal MCP server used by tests/elicitation-integration.spec.ts. It speaks
// MCP over stdio, so it has to be plain ESM JavaScript (no TypeScript loader).
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { UrlElicitationRequiredError } from '@modelcontextprotocol/sdk/types.js'

const server = new McpServer({ name: 'elicitation-fixture', version: '1.0.0' })
let oobAuthorized = false

function describeResult(result) {
  const name = result?.content && typeof result.content === 'object' ? result.content.name : undefined
  return `action=${result?.action} name=${String(name ?? '')}`
}

server.registerTool('ask_profile', {
  description: 'Ask the human for profile details in form mode',
  inputSchema: {},
}, async () => {
  try {
    const result = await server.server.elicitInput({
      message: 'Tell us about yourself',
      requestedSchema: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', title: 'Name' },
          seats: { type: 'integer', title: 'Seats', default: 1 },
        },
      },
    })
    return { content: [{ type: 'text', text: describeResult(result) }] }
  } catch (err) {
    return { content: [{ type: 'text', text: `elicit-error: ${err?.message ?? String(err)}` }] }
  }
})

server.registerTool('ask_url', {
  description: 'Ask the human to open a URL',
  inputSchema: {},
}, async () => {
  try {
    const result = await server.server.elicitInput({
      mode: 'url',
      message: 'Sign in to the fixture',
      elicitationId: 'fixture-url-1',
      url: 'https://example.com/auth',
    })
    return { content: [{ type: 'text', text: `action=${result.action}` }] }
  } catch (err) {
    return { content: [{ type: 'text', text: `elicit-error: ${err?.message ?? String(err)}` }] }
  }
})

server.registerTool('needs_url_call', {
  description: 'Fails with UrlElicitationRequired until authorize is called',
  inputSchema: {},
}, async () => {
  if (!oobAuthorized) {
    throw new UrlElicitationRequiredError([{
      mode: 'url',
      message: 'Authorize the fixture first',
      elicitationId: 'fixture-oob',
      url: 'https://example.com/oob',
    }])
  }
  return { content: [{ type: 'text', text: 'authorized' }] }
})

server.registerTool('authorize', {
  description: 'Simulates the out-of-band completion of the URL flow',
  inputSchema: {},
}, async () => {
  oobAuthorized = true
  return { content: [{ type: 'text', text: 'authorized' }] }
})

await server.connect(new StdioServerTransport())
