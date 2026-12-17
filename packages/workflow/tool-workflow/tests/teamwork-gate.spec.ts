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
import TeamService from '@turbo-agent/turbo-agent-team'
import { WorkflowEngine } from '@turbo-agent/turbo-workflow'
import type { WorkflowResult, WorkflowRun, WorkflowStartRequest } from '@turbo-agent/turbo-workflow'
import type { WorkflowRunId } from '@turbo-agent/turbo-workflow/types'
import { mountWorkingDirectoryFixture } from '../../../subagent/subagent/tests/working-directory-fixture.ts'
import { MockAdapter } from '../../../core/agent-loop/tests/mock-adapter.ts'
import * as toolWorkflow from '../src/index.ts'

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

/** A controllable engine standing in behind ctx.workflowEngine (the tool's only seam). */
class StubEngine extends WorkflowEngine {
  readonly requests: WorkflowStartRequest[] = []
  private settleRun!: (result: WorkflowResult) => void

  start(request: WorkflowStartRequest): WorkflowRun {
    this.requests.push(request)
    const id = brandString<WorkflowRunId>(`run-${this.requests.length}`)
    const result = new Promise<WorkflowResult>((resolve) => { this.settleRun = resolve })
    request.signal?.addEventListener('abort', () => {
      this.settleRun({ value: null, stopReason: 'cancelled', error: 'signal', agentsStarted: 0 })
    }, { once: true })
    return {
      id,
      meta: request.meta,
      result,
      cancel: () => { this.settleRun({ value: null, stopReason: 'cancelled', agentsStarted: 0 }) },
      dispose: () => Promise.resolve(),
    }
  }

  settle(result: WorkflowResult): void {
    this.settleRun(result)
  }
}

/** Mount the real workflow tool beside the Team service, still in its default off mode. */
async function setup() {
  const ctx = new Context()
  contexts.add(ctx)
  await mountAgentLoopTestDependencies(ctx)
  await mountWorkingDirectoryFixture(ctx)
  const storageRoot = mkdtempSync(join(tmpdir(), 'dsh-tool-workflow-teamwork-'))
  roots.push(storageRoot)
  await ctx.plugin(JsonlSessionPersistence, { root: storageRoot })
  await ctx.plugin(TestSessionQuery)
  await ctx.plugin(AgentLoop, {})
  await ctx.plugin(SubagentService)
  await ctx.plugin(StubEngine)
  await ctx.plugin(TeamService)
  await ctx.plugin(toolWorkflow, {})
  ctx.llm.registerAdapter(['mock'], new MockAdapter(['hang', 'hang', 'hang', 'hang']))
  const lead = await ctx.agentLoop.create(
    brandString<SessionId>(`workflow-teamwork-lead-${++counter}`),
    { provider: 'mock', model: 'mock' },
  )
  return { ctx, lead, engine: ctx.workflowEngine as StubEngine }
}

/** Tool names a model step for this Agent would declare right now. */
function visibleTools(ctx: Context, agent: Agent): string[] {
  return ToolStep.capture(ctx.tools, agent).declarations.map(definition => definition.name)
}

/** Read the workflow usage section text for this Agent, if present. */
async function workflowGuidance(ctx: Context, agent: Agent): Promise<string[]> {
  const assembly = await ctx.systemPrompt.assemble(assembleContextFor(agent))
  return assembly.sections.map(section => section.text).filter(text => text.startsWith('Use the workflow tool ONLY'))
}

describe('dsh-tool-workflow teamwork gate', () => {
  it('hides the tool and its guidance while teamwork is off and restores them when enabled', async () => {
    const { ctx, lead } = await setup()
    expect(ctx.agentTeams.isEnabled(lead)).toBe(false)
    expect(visibleTools(ctx, lead)).not.toContain('workflow')
    expect(await workflowGuidance(ctx, lead)).toEqual([])

    await ctx.agentTeams.setEnabled(lead, true)
    expect(visibleTools(ctx, lead)).toContain('workflow')
    expect(await workflowGuidance(ctx, lead)).toHaveLength(1)

    await ctx.agentTeams.setEnabled(lead, false)
    expect(visibleTools(ctx, lead)).not.toContain('workflow')
    expect(await workflowGuidance(ctx, lead)).toEqual([])
  })

  it('rejects runs at execution while teamwork is off', async () => {
    const { ctx } = await setup()
    const engine = ctx.workflowEngine as StubEngine
    const handle = await ctx.agents.create({
      sessionId: brandString<SessionId>(`workflow-teamwork-caller-${++counter}`),
      agentOptions: {},
      setup: async (agentCtx) => {
        // The tool enters this Agent's own scope, so the executor still sees the
        // call while the scope-wide denial keeps it out of the model's list.
        const fiber = agentCtx.inject(['tools', 'systemPrompt'], (runtimeCtx) => {
          toolWorkflow.apply(runtimeCtx, { toolName: 'workflow', maxResultChars: 50_000, enableRunInBackground: true })
        })
        await fiber.await()
      },
    })
    const result = await executeToolFixture(ctx, {
      signal: new AbortController().signal,
      callId: brandString<ToolCallId>(`workflow-teamwork-call-${++counter}`),
      name: 'workflow',
      arguments: { script: 'return 1', meta: { name: 'audit', description: 'd' } },
      agent: handle.agent,
    })
    expect(result.isError).toBe(true)
    if (result.isError) {
      expect(result.error.info).toEqual({ name: 'SubagentError', code: 'TEAMWORK_REQUIRED' })
      expect(result.error.message).toContain('agent teamwork is off')
    }
    expect(engine.requests).toEqual([])
  })

  it('runs workflows again once teamwork is enabled', async () => {
    const { ctx, lead, engine } = await setup()
    await ctx.agentTeams.setEnabled(lead, true)
    const pending = executeToolFixture(ctx, {
      signal: new AbortController().signal,
      callId: brandString<ToolCallId>(`workflow-teamwork-call-${++counter}`),
      name: 'workflow',
      arguments: { script: 'return 1', meta: { name: 'audit', description: 'd' } },
      agent: lead,
      toolStep: ToolStep.capture(ctx.tools, lead),
    })
    await vi.waitFor(() => { expect(engine.requests).toHaveLength(1) })
    engine.settle({ value: 1, stopReason: 'completed', agentsStarted: 2 })
    const result = await pending
    expect(result.isError).toBe(false)
  })
})
