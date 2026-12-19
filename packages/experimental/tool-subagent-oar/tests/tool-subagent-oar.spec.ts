import { executeToolFixture } from '@turbo-agent/turbo-tool-testkit'
import { randomUUID } from 'node:crypto'
import { Context } from '@deepseek-ai/cordis'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import { mountAgentLoopTestDependencies, mountAgentLoopTestHarness } from '@turbo-agent/turbo-agent-loop-testkit'
import { brandString } from '@turbo-agent/turbo-brand'
import type { ToolCallId } from '@turbo-agent/turbo-llm'
import type { SessionId } from '@turbo-agent/turbo-session'
import SubagentRuntime, { NO_START_CAPABILITIES } from '@turbo-agent/turbo-subagent'
import type { ResolvedSubagentStartRequest } from '@turbo-agent/turbo-subagent'
import { expect, it } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ToolStep } from '@turbo-agent/turbo-tools/pipeline'
import * as JsonlSessionPersistence from '@turbo-agent/turbo-session-persistence-jsonl'
import SessionQueryEngine from '@turbo-agent/turbo-session-query'
import TeamService from '../../../team/agent-team/src/index.ts'
import { mountWorkingDirectoryFixture } from '../../../subagent/subagent/tests/working-directory-fixture.ts'
import * as externalTool from '../src/index.ts'

async function setup() {
  const ctx = new Context()
  await mountAgentLoopTestDependencies(ctx, { workingDirectory: true })
  const harness = await mountAgentLoopTestHarness(ctx)
  await mountWorkingDirectoryFixture(ctx)
  await ctx.plugin(SubagentRuntime)
  const calls: { provider: string; request: ResolvedSubagentStartRequest }[] = []
  for (const name of ['codex-provider', 'claude-provider', 'future-provider']) {
    ctx.subagents.registerProvider({
      name, capabilities: NO_START_CAPABILITIES, inheritsParentContext: false,
      start: async (request) => {
        calls.push({ provider: name, request })
        return {
          id: brandString<SessionId>(randomUUID()),
          result: Promise.resolve({ output: [{ type: 'text' as const, text: 'child result' }], stopReason: 'completed' as const }),
          dispose: () => Promise.resolve(),
        }
      },
    })
  }
  const parent = await harness.create(brandString<SessionId>(randomUUID()), {}, { cwd: process.cwd() })
  return { ctx, parent, calls }
}

it('selects one configured provider per call and exposes only task inputs', async (test) => {
  const { ctx, parent, calls } = await setup()
  test.onTestFinished(() => ctx.fiber.dispose())
  const fiber = await ctx.plugin(externalTool, {
    providers: { codex: 'codex-provider', claude: 'claude-provider', future: 'future-provider' },
  })
  const schema = ctx.tools.getAll().find(tool => tool.name === 'subagent_oar')
  expect(schema?.parameters.required).toEqual(['runtime', 'description', 'prompt'])
  expect(Object.keys(schema?.parameters.properties as Record<string, unknown>).sort()).toEqual(['description', 'name', 'prompt', 'runtime'])
  expect(schema?.parameters.properties).toMatchObject({ runtime: { enum: ['codex', 'claude', 'future'] } })
  for (const [runtime, name, expected] of [['codex', undefined, 'agent-1'], ['claude', 'reviewer', 'reviewer'], ['future', undefined, 'agent-2']] as const) {
    const result = await executeToolFixture(ctx, {
      agent: parent, name: 'subagent_oar', signal: test.signal,
      callId: brandString<ToolCallId>(randomUUID()),
      arguments: { runtime, description: `Use ${runtime}`, prompt: 'independent task', ...name === undefined ? {} : { name } },
    })
    expect(result.isError, JSON.stringify(result.content)).toBe(false)
    expect(result.content).toEqual([{ type: 'text', text: `started subagent ${expected}` }])
    if (!result.isError) {
      expect(result.value).toEqual({ kind: 'activation', name: expected })
      expect(ctx.tools.get('subagent_oar')?.output.presentationMeta?.({}, result.value))
        .toEqual({ kind: 'activation', name: expected })
    }
  }
  expect(calls.map(call => call.provider)).toEqual(['codex-provider', 'claude-provider', 'future-provider'])
  expect(calls[0]?.request.prompt).toEqual([{ type: 'text', text: 'independent task' }])
  expect(calls[0]?.request.parent).toBe(parent)
  expect(calls[0]?.request.cwd).toBe(process.cwd())
  expect(ctx.tools.get('subagent_oar')?.isConcurrencySafe?.({
    runtime: 'codex', description: 'task', prompt: 'task',
  })).toBe(true)
  await fiber.dispose()
  expect(ctx.tools.getAll().some(tool => tool.name === 'subagent_oar')).toBe(false)
})

it('rejects unconfigured runtime names before starting any child', async (test) => {
  const { ctx, parent, calls } = await setup()
  test.onTestFinished(() => ctx.fiber.dispose())
  await ctx.plugin(externalTool, { providers: { codex: 'codex-provider' } })
  const result = await executeToolFixture(ctx, {
    agent: parent, name: 'subagent_oar', signal: test.signal,
    callId: brandString<ToolCallId>(randomUUID()),
    arguments: { runtime: 'unconfigured', description: 'task', prompt: 'task' },
  })
  expect(result.isError).toBe(true)
  expect(calls).toEqual([])
})

it('fails visibly when the selected provider disappears', async (test) => {
  const { ctx, parent, calls } = await setup()
  test.onTestFinished(() => ctx.fiber.dispose())
  await ctx.plugin(externalTool, { providers: { missing: 'missing-provider' } })
  const result = await executeToolFixture(ctx, {
    agent: parent, name: 'subagent_oar', signal: test.signal,
    callId: brandString<ToolCallId>(randomUUID()),
    arguments: { runtime: 'missing', description: 'task', prompt: 'task' },
  })
  expect(result.isError).toBe(true)
  expect(result.isError && result.error.info).toEqual({ name: 'SubagentError', code: 'NO_PROVIDER' })
  expect(calls).toEqual([])
})

it('rejects empty runtime maps and keeps Loader metadata', async (test) => {
  const { ctx } = await setup()
  test.onTestFinished(() => ctx.fiber.dispose())
  expect('default' in externalTool).toBe(false)
  const loader = Object.create(Loader.prototype) as Loader
  expect(loader.unwrapExports(externalTool)).toBe(externalTool)
  await expect(ctx.plugin(externalTool, { providers: {} })).rejects.toThrow('at least one')
  await expect(ctx.plugin(externalTool, { providers: { ' ': 'codex-provider' } })).rejects.toThrow('non-empty')
})

it('requires a caller and independently scoped one-shot providers', async (test) => {
  const { ctx, parent } = await setup()
  test.onTestFinished(() => ctx.fiber.dispose())
  ctx.subagents.registerProvider({
    name: 'inherited', capabilities: NO_START_CAPABILITIES, inheritsParentContext: true,
    start: async () => { throw new Error('must not run') },
  })
  await ctx.plugin(externalTool, { providers: { inherited: 'inherited' } })
  const args = { runtime: 'inherited', description: 'task', prompt: 'task' }
  const noParent = await executeToolFixture(ctx, {
    name: 'subagent_oar', arguments: args, callId: brandString<ToolCallId>(randomUUID()), signal: test.signal,
  })
  expect(noParent.isError).toBe(true)
  expect(noParent.isError && noParent.error.info).toEqual({ name: 'ToolContextUnavailableError', code: 'TOOL_CONTEXT_UNAVAILABLE' })
  const inherited = await executeToolFixture(ctx, {
    agent: parent, name: 'subagent_oar', arguments: args, callId: brandString<ToolCallId>(randomUUID()), signal: test.signal,
  })
  expect(inherited.isError).toBe(true)
  expect(inherited.isError && inherited.error.info).toEqual({ name: 'SubagentError', code: 'UNSUPPORTED_CAPABILITY' })
  expect(JSON.stringify(inherited.content)).toContain('independent conversation')
})

it('starts the child in the parent directory and presents the task description', async (test) => {
  const { ctx, parent, calls } = await setup()
  test.onTestFinished(() => ctx.fiber.dispose())
  await ctx.plugin(externalTool, { providers: { codex: 'codex-provider' } })
  const args = { runtime: 'codex', description: 'Inspect child', prompt: 'task' }
  expect(ctx.tools.get('subagent_oar')?.presentCall?.(args)).toEqual({
    card: 'generic', title: 'Inspect child', rawInput: args,
  })
  const result = await executeToolFixture(ctx, {
    agent: parent, name: 'subagent_oar', arguments: args, callId: brandString<ToolCallId>(randomUUID()), signal: test.signal,
  })
  expect(result.isError).toBe(false)
  expect(calls[0]?.request.cwd).toBe(process.cwd())
})

it('supports direct composition with the declared optional defaults', async (test) => {
  const { ctx } = await setup()
  test.onTestFinished(() => ctx.fiber.dispose())
  externalTool.apply(ctx, { providers: { codex: 'codex-provider' } })
  expect(ctx.tools.getAll().some(tool => tool.name === 'subagent_oar')).toBe(true)
})

/** Session query implementation whose search faces are outside these tests. */
class TestSessionQuery extends SessionQueryEngine {
  override searchSessions(): Promise<never> {
    return Promise.reject(new Error('session search is not configured in this test'))
  }

  override searchEvents(): Promise<never> {
    return Promise.reject(new Error('session search is not configured in this test'))
  }
}

it('hides the tool while teamwork is off and restores it when enabled', async (test) => {
  const ctx = new Context()
  const storageRoot = mkdtempSync(join(tmpdir(), 'dsh-tool-subagent-oar-teamwork-'))
  test.onTestFinished(async () => {
    await ctx.fiber.dispose()
    rmSync(storageRoot, { recursive: true, force: true })
  })
  await mountAgentLoopTestDependencies(ctx, { workingDirectory: true })
  const harness = await mountAgentLoopTestHarness(ctx)
  await mountWorkingDirectoryFixture(ctx)
  await ctx.plugin(JsonlSessionPersistence, { root: storageRoot })
  await ctx.plugin(TestSessionQuery)
  await ctx.plugin(SubagentRuntime)
  await ctx.plugin(TeamService)
  const calls: string[] = []
  ctx.subagents.registerProvider({
    name: 'codex-provider', capabilities: NO_START_CAPABILITIES, inheritsParentContext: false,
    start: async () => {
      calls.push('codex')
      return {
        id: brandString<SessionId>(randomUUID()),
        result: Promise.resolve({ output: [{ type: 'text' as const, text: 'child result' }], stopReason: 'completed' as const }),
        dispose: () => Promise.resolve(),
      }
    },
  })
  const parent = await harness.create(brandString<SessionId>(randomUUID()), {}, { cwd: process.cwd() })
  await ctx.plugin(externalTool, { providers: { codex: 'codex-provider' } })
  const args = { runtime: 'codex', description: 'task', prompt: 'do it' }
  const visible = () => ToolStep.capture(ctx.tools, parent).declarations.map(definition => definition.name)

  expect(ctx.agentTeams.isEnabled(parent)).toBe(false)
  expect(visible()).not.toContain('subagent_oar')
  const denied = await executeToolFixture(ctx, {
    agent: parent, name: 'subagent_oar', arguments: args, callId: brandString<ToolCallId>(randomUUID()), signal: test.signal,
    toolStep: ToolStep.capture(ctx.tools, parent),
  })
  expect(denied.isError).toBe(true)
  expect(calls).toEqual([])

  await ctx.agentTeams.setEnabled(parent, true)
  expect(visible()).toContain('subagent_oar')
  const allowed = await executeToolFixture(ctx, {
    agent: parent, name: 'subagent_oar', arguments: args, callId: brandString<ToolCallId>(randomUUID()), signal: test.signal,
  })
  expect(allowed.isError).toBe(false)
  expect(calls).toEqual(['codex'])
})

it('rejects delegation at execution while teamwork is off', async (test) => {
  const { ctx, calls } = await setup()
  test.onTestFinished(() => ctx.fiber.dispose())
  const storageRoot = mkdtempSync(join(tmpdir(), 'dsh-tool-subagent-oar-teamwork-'))
  test.onTestFinished(() => { rmSync(storageRoot, { recursive: true, force: true }) })
  await ctx.plugin(JsonlSessionPersistence, { root: storageRoot })
  await ctx.plugin(TestSessionQuery)
  await ctx.plugin(TeamService)
  const handle = await ctx.agents.create({
    sessionId: brandString<SessionId>(randomUUID()),
    agentOptions: {},
    setup: async (agentCtx) => {
      const fiber = agentCtx.inject(externalTool.inject, (runtimeCtx) => {
        externalTool.apply(runtimeCtx, { providers: { codex: 'codex-provider' } })
      })
      await fiber.await()
    },
  })
  const result = await executeToolFixture(ctx, {
    agent: handle.agent, name: 'subagent_oar',
    arguments: { runtime: 'codex', description: 'task', prompt: 'do it' },
    callId: brandString<ToolCallId>(randomUUID()), signal: test.signal,
  })
  expect(result.isError).toBe(true)
  if (result.isError) {
    expect(result.error.info).toEqual({ name: 'SubagentError', code: 'TEAMWORK_REQUIRED' })
    expect(result.error.message).toContain('agent teamwork is off')
  }
  expect(calls).toEqual([])
})
