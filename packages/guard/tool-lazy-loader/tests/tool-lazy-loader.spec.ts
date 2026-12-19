import { executeToolFixture, defineContentToolFixture } from '@turbo-agent/turbo-tool-testkit'
import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { brandString } from '@turbo-agent/turbo-brand'
import { createUserMessage } from '@turbo-agent/turbo-llm'
import type { ToolCallId } from '@turbo-agent/turbo-llm/types'
import type { SessionId } from '@turbo-agent/turbo-session'
import type { Agent } from '@turbo-agent/turbo-agent'
import type { ToolExecution, ToolExecutionResult } from '@turbo-agent/turbo-tools'
import AgentLoop from '@turbo-agent/turbo-agent-loop'
import { mountAgentLoopTestDependencies } from '@turbo-agent/turbo-agent-loop-testkit'
import * as LazyLoader from '@turbo-agent/turbo-tool-lazy-loader'
import type { Config } from '@turbo-agent/turbo-tool-lazy-loader'
import { MockAdapter, textResponse, toolCallResponse } from '../../../core/agent-loop/tests/mock-adapter.ts'

const testToolSignal = new AbortController().signal

/** Boot the core spine plus the lazy loader; caller registers fixture tools. */
async function harness(config: Config = { defer: ['probe'] }): Promise<{ ctx: Context; fiber: Awaited<ReturnType<Context['plugin']>> }> {
  const ctx = new Context()
  await mountAgentLoopTestDependencies(ctx)
  await ctx.plugin(AgentLoop, {})
  const fiber = await ctx.plugin(LazyLoader, config)
  ctx.tools.register(defineContentToolFixture({
    name: 'probe',
    description: 'Probe the thing.\nA second line that search summaries must drop.',
    parameters: {},
    async execute() { return [{ type: 'text', text: 'probe ok' }] },
  }))
  ctx.tools.register(defineContentToolFixture({
    name: 'other',
    description: 'Always available.',
    parameters: {},
    async execute() { return [{ type: 'text', text: 'other ok' }] },
  }))
  return { ctx, fiber }
}

function execFor(name: string, args: unknown, agent?: Agent): ToolExecution {
  return {
    callId: brandString<ToolCallId>(`call-${name}`),
    name,
    arguments: args,
    ...(agent === undefined ? {} : { agent }),
    signal: testToolSignal,
  } as ToolExecution
}

function resultText(result: ToolExecutionResult): string {
  return result.content.flatMap(block => block.type === 'text' ? [block.text] : []).join('')
}

function visibleNames(ctx: Context, agent: Agent): string[] {
  return ctx.tools.getAll(agent).map(tool => tool.name)
}

async function createAgent(ctx: Context, id: string): Promise<Agent> {
  return ctx.agentLoop.create(brandString<SessionId>(id), { provider: 'mock', model: 'mock' })
}

function waitForIdle(ctx: Context, agent: Agent): Promise<void> {
  return new Promise((resolve) => { const d = ctx.on('agent/status', ({ agent: s, status }) => { if (s === agent && status === 'idle') { d(); resolve() } }) })
}

describe('lazy tool loading', () => {
  it('hides deferred tools from new agents while keeping the loader tools visible', async () => {
    const { ctx } = await harness()
    const agent = await createAgent(ctx, 'lazy-hidden')
    expect(visibleNames(ctx, agent)).not.toContain('probe')
    expect(visibleNames(ctx, agent)).toContain('search_tools')
    expect(visibleNames(ctx, agent)).toContain('load_tools')
    expect(visibleNames(ctx, agent)).toContain('other')
    // The unscoped view still knows the deferred tool exists.
    expect(ctx.tools.getAll().map(tool => tool.name)).toContain('probe')
  })

  it('registers nothing when defer is empty', async () => {
    const { ctx } = await harness({})
    const agent = await createAgent(ctx, 'lazy-disabled')
    expect(ctx.tools.get('search_tools')).toBeUndefined()
    expect(visibleNames(ctx, agent)).toContain('probe')
  })

  it('searches deferred tools by keyword and summarizes one capped line', async () => {
    const { ctx } = await harness({ defer: ['probe'], catalogDescriptionMaxLength: 12 })
    const agent = await createAgent(ctx, 'lazy-search')
    const found = await executeToolFixture(ctx, execFor('search_tools', { query: 'prob' }, agent))
    expect(found.isError).toBe(false)
    expect(resultText(found)).toBe('- probe: Probe the th…')
    const all = await executeToolFixture(ctx, execFor('search_tools', { query: '' }, agent))
    expect(resultText(all)).toBe('- probe: Probe the th…')
    const none = await executeToolFixture(ctx, execFor('search_tools', { query: 'zzz' }, agent))
    expect(resultText(none)).toContain('No deferred tools match')
  })

  it('loads tools idempotently and rejects unknown names', async () => {
    const { ctx } = await harness()
    const agent = await createAgent(ctx, 'lazy-load')
    const loaded = await executeToolFixture(ctx, execFor('load_tools', { names: ['probe'] }, agent))
    expect(resultText(loaded)).toBe('Loaded: probe. Available from the next step.')
    expect(visibleNames(ctx, agent)).toContain('probe')
    const again = await executeToolFixture(ctx, execFor('load_tools', { names: ['probe'] }, agent))
    expect(resultText(again)).toBe('Already loaded: probe.')
    const unknown = await executeToolFixture(ctx, execFor('load_tools', { names: ['ghost'] }, agent))
    expect(unknown.isError).toBe(true)
    expect(resultText(unknown)).toContain('unknown deferred tool "ghost"')
    expect(resultText(unknown)).toContain('deferred tools are: probe')
  })

  it('fails both loader tools cleanly without an agent', async () => {
    const { ctx } = await harness()
    const search = await executeToolFixture(ctx, execFor('search_tools', { query: '' }))
    expect(search.isError).toBe(true)
    expect(resultText(search)).toContain('search_tools requires an agent context')
    const load = await executeToolFixture(ctx, execFor('load_tools', { names: ['probe'] }))
    expect(load.isError).toBe(true)
    expect(resultText(load)).toContain('load_tools requires an agent context')
  })

  it('serves the full search-load-use flow in one agent loop run', async () => {
    const { ctx } = await harness()
    const adapter = new MockAdapter([
      toolCallResponse('c1', 'load_tools', { names: ['probe'] }),
      toolCallResponse('c2', 'probe', {}),
      textResponse('done'),
    ])
    ctx.llm.registerAdapter(['mock'], adapter)
    const agent = await createAgent(ctx, 'lazy-flow')
    const idle = waitForIdle(ctx, agent)
    agent.followup(createUserMessage({ content: [{ type: 'text', text: 'go' }], source: { kind: 'user' } }))
    await idle
    const toolTexts = agent.session.snapshotEvents()
      .filter(event => event.type === 'tool/result')
      .map(event => event.data.message.content.flatMap(block => block.type === 'text' ? [block.text] : []).join(''))
    expect(toolTexts).toEqual(['Loaded: probe. Available from the next step.', 'probe ok'])
  })

  it('lifts the denial when the plugin unloads and when the agent is disposed', async () => {
    const { ctx, fiber } = await harness()
    const handle = await ctx.agents.create({
      sessionId: brandString<SessionId>('lazy-cleanup'),
      agentOptions: { provider: 'mock', model: 'mock' },
    })
    const agent = handle.agent
    expect(visibleNames(ctx, agent)).not.toContain('probe')
    await fiber.dispose()
    expect(visibleNames(ctx, agent)).toContain('probe')
    await handle.dispose()
  })

  it('reports deferred tools that were never registered', async () => {
    const { ctx } = await harness({ defer: ['ghost'] })
    const agent = await createAgent(ctx, 'lazy-unregistered')
    const search = await executeToolFixture(ctx, execFor('search_tools', { query: '' }, agent))
    expect(resultText(search)).toContain('No deferred tools match')
    const load = await executeToolFixture(ctx, execFor('load_tools', { names: ['ghost'] }, agent))
    expect(load.isError).toBe(true)
    expect(resultText(load)).toContain('(none registered)')
  })
})

describe('config validation fails loud', () => {
  async function spine(): Promise<Context> {
    const ctx = new Context()
    await mountAgentLoopTestDependencies(ctx)
    await ctx.plugin(AgentLoop, {})
    return ctx
  }

  it('rejects deferring the loader tools themselves', async () => {
    const ctx = await spine()
    await expect(ctx.plugin(LazyLoader, { defer: ['load_tools'] })).rejects.toThrow(/cannot be deferred/)
  })

  it('rejects duplicate and empty defer entries', async () => {
    const ctx = await spine()
    await expect(ctx.plugin(LazyLoader, { defer: ['probe', 'probe'] })).rejects.toThrow(/duplicates/)
    const ctx2 = await spine()
    await expect(ctx2.plugin(LazyLoader, { defer: [''] })).rejects.toThrow(/non-empty/)
  })

  it('rejects a catalog cap below 4', async () => {
    const ctx = await spine()
    await expect(ctx.plugin(LazyLoader, { defer: ['probe'], catalogDescriptionMaxLength: 3 }))
      .rejects.toThrow(/catalogDescriptionMaxLength/)
  })
})
