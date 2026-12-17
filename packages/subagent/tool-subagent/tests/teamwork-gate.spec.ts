import { executeToolFixture } from '@turbo-agent/turbo-tool-testkit'
import { ToolStep } from '@turbo-agent/turbo-tools/pipeline'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { brandString } from '@turbo-agent/turbo-brand'
import type { ToolCallId } from '@turbo-agent/turbo-llm'
import { assembleContextFor } from '@turbo-agent/turbo-agent'
import type { Agent } from '@turbo-agent/turbo-agent'
import AgentLoop from '@turbo-agent/turbo-agent-loop'
import { mountAgentLoopTestDependencies } from '@turbo-agent/turbo-agent-loop-testkit'
import * as JsonlSessionPersistence from '@turbo-agent/turbo-session-persistence-jsonl'
import SessionQueryEngine from '@turbo-agent/turbo-session-query'
import type { SessionId } from '@turbo-agent/turbo-session'
import SubagentService from '@turbo-agent/turbo-subagent'
import * as SubagentSpawn from '@turbo-agent/turbo-subagent-spawn-in-process'
import TeamService from '@turbo-agent/turbo-agent-team'
import { mountWorkingDirectoryFixture } from '../../subagent/tests/working-directory-fixture.ts'
import { MockAdapter } from '../../../core/agent-loop/tests/mock-adapter.ts'
import * as tool from '../src/index.ts'

const contexts = new Set<Context>()
const roots: string[] = []
let counter = 0

afterEach(async () => {
  vi.restoreAllMocks()
  for (const ctx of contexts) await ctx.fiber.dispose()
  contexts.clear()
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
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

/** Mount the real delegation tool beside the Team service, still in its default off mode. */
async function setup() {
  const ctx = new Context()
  contexts.add(ctx)
  await mountAgentLoopTestDependencies(ctx)
  await mountWorkingDirectoryFixture(ctx)
  const storageRoot = mkdtempSync(join(tmpdir(), 'dsh-tool-subagent-teamwork-'))
  roots.push(storageRoot)
  await ctx.plugin(JsonlSessionPersistence, { root: storageRoot })
  await ctx.plugin(TestSessionQuery)
  await ctx.plugin(AgentLoop, {})
  await ctx.plugin(SubagentService)
  await ctx.plugin(SubagentSpawn, { providerName: 'spawn' })
  await ctx.plugin(TeamService)
  await ctx.plugin(tool, { provider: 'spawn' })
  ctx.llm.registerAdapter(['mock'], new MockAdapter(['hang', 'hang', 'hang', 'hang']))
  const lead = await ctx.agentLoop.create(
    brandString<SessionId>(`teamwork-gate-lead-${++counter}`),
    { provider: 'mock', model: 'mock' },
  )
  return { ctx, lead }
}

/** Tool names a model step for this Agent would declare right now. */
function visibleTools(ctx: Context, agent: Agent): string[] {
  return ToolStep.capture(ctx.tools, agent).declarations.map(definition => definition.name)
}

/** Read the model-visible delegation paragraphs, excluding empty sections. */
async function delegationGuidance(ctx: Context, agent: Agent): Promise<string[]> {
  const assembly = await ctx.systemPrompt.assemble(assembleContextFor(agent))
  return assembly.sections.map(section => section.text).filter(text => text.startsWith('Start independent delegations'))
}

describe('dsh-tool-subagent teamwork gate', () => {
  it('hides the tool and its guidance while teamwork is off and restores them when enabled', async () => {
    const { ctx, lead } = await setup()
    expect(ctx.agentTeams.isEnabled(lead)).toBe(false)
    expect(visibleTools(ctx, lead)).not.toContain('subagent')
    expect(await delegationGuidance(ctx, lead)).toEqual([])

    await ctx.agentTeams.setEnabled(lead, true)
    expect(visibleTools(ctx, lead)).toContain('subagent')
    expect((await delegationGuidance(ctx, lead))[0]).toContain('`subagent`')

    await ctx.agentTeams.setEnabled(lead, false)
    expect(visibleTools(ctx, lead)).not.toContain('subagent')
    expect(await delegationGuidance(ctx, lead)).toEqual([])
  })

  it('rejects delegation at execution while teamwork is off even when the tool is in the agent scope', async () => {
    const { ctx } = await setup()
    const handle = await ctx.agents.create({
      sessionId: brandString<SessionId>(`teamwork-gate-own-scope-${++counter}`),
      agentOptions: { provider: 'mock', model: 'mock' },
      setup: async (agentCtx) => {
        const fiber = agentCtx.inject(tool.inject, (runtimeCtx) => {
          tool.apply(runtimeCtx, { provider: 'spawn' })
        })
        await fiber.await()
      },
    })
    const agent = handle.agent
    expect(ctx.agentTeams.isEnabled(agent)).toBe(false)
    const started = vi.spyOn(ctx.subagents, 'startActivation')
    const result = await executeToolFixture(ctx, {
      signal: new AbortController().signal,
      callId: brandString<ToolCallId>(`teamwork-gate-call-${++counter}`),
      name: 'subagent',
      arguments: { description: 'do work', prompt: 'work' },
      agent,
    })
    expect(result.isError).toBe(true)
    if (result.isError) {
      expect(result.error.info).toEqual({ name: 'SubagentError', code: 'TEAMWORK_REQUIRED' })
      expect(result.error.message).toContain('agent teamwork is off')
    }
    expect(started).not.toHaveBeenCalled()
  })

  it('hides new spawns for existing children while teamwork is off without removing them', async () => {
    const { ctx, lead } = await setup()
    await ctx.agentTeams.setEnabled(lead, true)
    const started = await ctx.subagents.startActivation({
      provider: 'spawn',
      label: 'worker',
      prompt: [{ type: 'text', text: 'work' }],
      parent: lead,
      signal: new AbortController().signal,
      delivery: 'parent',
    })
    const child = ctx.agents.get(started.childId)
    expect(child).toBeDefined()
    expect(visibleTools(ctx, child!)).toContain('subagent')

    await ctx.agentTeams.setEnabled(lead, false)
    expect(visibleTools(ctx, child!)).not.toContain('subagent')
    expect(ctx.agents.get(started.childId)).toBe(child)

    // Programmatic host starts are not model delegation; the tool gate owns the model-facing decision.
    const hostStarted = await ctx.subagents.startActivation({
      provider: 'spawn',
      label: 'host worker',
      prompt: [{ type: 'text', text: 'host work' }],
      parent: lead,
      signal: new AbortController().signal,
      delivery: 'parent',
    })
    expect(ctx.agents.get(hostStarted.childId)).toBeDefined()
    expect(visibleTools(ctx, ctx.agents.get(hostStarted.childId)!)).not.toContain('subagent')
  })
})
