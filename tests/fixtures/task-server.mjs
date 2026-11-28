// Minimal MCP server exposing task-augmented tools, used by
// tests/task-integration.spec.ts. Plain ESM JavaScript because it is spawned
// as a child process over stdio.
import { z } from 'zod'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import {
  InMemoryTaskMessageQueue,
  InMemoryTaskStore,
} from '@modelcontextprotocol/sdk/experimental/tasks/stores/in-memory.js'

const taskStore = new InMemoryTaskStore()
const server = new McpServer(
  { name: 'task-fixture', version: '1.0.0' },
  {
    // The server must advertise task-augmented tool calls; the client only
    // enters the task path when it sees this capability.
    capabilities: {
      tools: { listChanged: true },
      tasks: { requests: { tools: { call: {} } } },
    },
    taskStore,
    taskMessageQueue: new InMemoryTaskMessageQueue(),
  },
)

server.experimental.tasks.registerToolTask('slow_task', {
  description: 'Long-running task that completes after delayMs',
  inputSchema: {
    label: z.string().optional(),
    delayMs: z.number().optional(),
  },
  execution: { taskSupport: 'required' },
}, {
  createTask: async (args, extra) => {
    const task = await extra.taskStore.createTask({ ttl: 60_000 })
    await extra.taskStore.updateTaskStatus(task.taskId, 'working', 'processing')

    const delayMs = typeof args.delayMs === 'number' ? args.delayMs : 150
    setTimeout(async () => {
      const current = await taskStore.getTask(task.taskId).catch(() => null)
      // A cancelled (or already finished) task must not be completed.
      if (!current || current.status !== 'working') return
      try {
        await extra.taskStore.storeTaskResult(task.taskId, 'completed', {
          content: [{ type: 'text', text: `done:${args.label ?? ''}` }],
        })
      } catch {
        // Ignore: the task may have been cancelled while completing.
      }
    }, delayMs)

    return { task }
  },
  getTask: async (_args, extra) => extra.taskStore.getTask(extra.taskId),
  getTaskResult: async (_args, extra) => extra.taskStore.getTaskResult(extra.taskId),
})

server.experimental.tasks.registerToolTask('optional_task', {
  description: 'Task-optional tool that completes after a short delay',
  inputSchema: { label: z.string().optional() },
  execution: { taskSupport: 'optional' },
}, {
  createTask: async (args, extra) => {
    const task = await extra.taskStore.createTask({ ttl: 60_000 })
    setTimeout(async () => {
      const current = await taskStore.getTask(task.taskId).catch(() => null)
      if (!current || current.status !== 'working') return
      try {
        await extra.taskStore.storeTaskResult(task.taskId, 'completed', {
          content: [{ type: 'text', text: `optional:${args.label ?? ''}` }],
        })
      } catch {
        // Ignore.
      }
    }, 100)
    return { task }
  },
  getTask: async (_args, extra) => extra.taskStore.getTask(extra.taskId),
  getTaskResult: async (_args, extra) => extra.taskStore.getTaskResult(extra.taskId),
})

server.registerTool('plain_tool', {
  description: 'Plain synchronous tool',
  inputSchema: {},
}, async () => ({ content: [{ type: 'text', text: 'plain' }] }))

await server.connect(new StdioServerTransport())
