import { afterEach, describe, expect, it } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { brandString } from '@turbo-agent/turbo-brand'
import type { SessionId } from '@turbo-agent/turbo-session'
import { mountAgentLoopTestDependencies } from '@turbo-agent/turbo-agent-loop-testkit'
import AgentLoop from '@turbo-agent/turbo-agent-loop'
import * as JsonlSessionPersistence from '@turbo-agent/turbo-session-persistence-jsonl'
import SessionQueryEngine from '@turbo-agent/turbo-session-query'
import SubagentService from '@turbo-agent/turbo-subagent'
import TeamService from '../src/index.ts'
import { applyTeamworkToolGate } from '../src/teamwork-gate.ts'
import { mountWorkingDirectoryFixture } from '../../../subagent/subagent/tests/working-directory-fixture.ts'

const contexts = new Set<Context>()
const roots: string[] = []
let counter = 0

afterEach(async () => {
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

/** Mount the Team service beside a root Agent whose tree starts with teamwork off. */
async function setup() {
  const ctx = new Context()
  contexts.add(ctx)
  await mountAgentLoopTestDependencies(ctx)
  await mountWorkingDirectoryFixture(ctx)
  const storageRoot = mkdtempSync(join(tmpdir(), 'dsh-agent-team-teamwork-'))
  roots.push(storageRoot)
  await ctx.plugin(JsonlSessionPersistence, { root: storageRoot })
  await ctx.plugin(TestSessionQuery)
  await ctx.plugin(AgentLoop, {})
  await ctx.plugin(SubagentService)
  await ctx.plugin(TeamService)
  const lead = await ctx.agentLoop.create(
    brandString<SessionId>(`agent-team-teamwork-lead-${++counter}`),
    { provider: 'mock', model: 'mock' },
  )
  return { ctx, lead }
}

describe('agent-team teamwork gate', () => {
  it('allows delegation when the Team service is not mounted', async () => {
    const ctx = new Context()
    contexts.add(ctx)
    await mountAgentLoopTestDependencies(ctx)
    await ctx.plugin(AgentLoop, {})
    const lead = await ctx.agentLoop.create(
      brandString<SessionId>(`agent-team-standalone-lead-${++counter}`),
      { provider: 'mock', model: 'mock' },
    )
    const gate = applyTeamworkToolGate(ctx, 'subagent')
    expect(gate.isEnabled(lead)).toBe(true)
    expect(() => { gate.assertEnabled(lead) }).not.toThrow()
  })

  it('refuses delegation while teamwork is off and allows it once the mode turns on', async () => {
    const { ctx, lead } = await setup()
    const gate = applyTeamworkToolGate(ctx, 'subagent')
    expect(gate.isEnabled(lead)).toBe(false)
    expect(() => { gate.assertEnabled(lead) }).toThrow(/agent teamwork is off/)
    try {
      gate.assertEnabled(lead)
    } catch (error: unknown) {
      expect((error as { code?: string }).code).toBe('TEAMWORK_REQUIRED')
    }

    await ctx.agentTeams.setEnabled(lead, true)
    expect(gate.isEnabled(lead)).toBe(true)
    expect(() => { gate.assertEnabled(lead) }).not.toThrow()
  })
})
