/** Shared gate that withholds model-facing delegation tools while agent teamwork is off. */

import type { Context } from '@deepseek-ai/cordis'
import type { Agent } from '@turbo-agent/turbo-agent'
import type {} from '@turbo-agent/turbo-tools'
import { SubagentError } from '@turbo-agent/turbo-subagent'

/** One model-facing delegation tool gated by the caller's tree mode. */
export interface TeamworkToolGate {
  /**
   * Whether the caller's tree may start new agents.
   * @param agent - exact live calling Agent.
   * @returns whether delegation may start for the agent's tree.
   */
  isEnabled(agent: Agent): boolean
  /**
   * Refuse a delegation that the caller's tree may not start.
   * @param agent - exact live calling Agent.
   * @throws SubagentError with code `TEAMWORK_REQUIRED` while agent teamwork is off.
   */
  assertEnabled(agent: Agent): void
}

/**
 * Withhold one model-facing delegation tool from the Agents whose tree has agent teamwork off.
 *
 * The tool stays invisible to the model for those Agents, its delegation guidance is dropped,
 * and the executor refuses a direct call, so a saved off selection stops new agents in every
 * entry path. Agents that already run stay reachable through the control tools. Without the
 * `agentTeams` service the tool is standalone delegation and stays available.
 * @param ctx - context that owns the delegation tool and the Team service.
 * @param toolName - model-visible name of the gated delegation tool.
 * @returns the gate the tool consults before it starts an agent.
 */
export function applyTeamworkToolGate(ctx: Context, toolName: string): TeamworkToolGate {
  const isEnabled = (agent: Agent): boolean => {
    const teams = ctx.get('agentTeams')
    if (teams === undefined) return true
    try {
      return teams.isEnabled(agent)
    } catch (error: unknown) {
      if (!(error instanceof SubagentError) || error.code !== 'UNAUTHORIZED') throw error
      // An independently resumed child has no live root to supply Team mode.
      return false
    }
  }
  const restrictions = new Map<Agent, () => void>()
  const sync = (agent: Agent): void => {
    if (isEnabled(agent)) {
      restrictions.get(agent)?.()
      restrictions.delete(agent)
      return
    }
    if (!restrictions.has(agent)) restrictions.set(agent, agent.ctx.tools.restrict({ deny: [toolName] }))
  }
  const syncAll = (): void => {
    for (const agent of ctx.get('agents')?.list() ?? []) sync(agent)
  }
  ctx.effect(() => () => {
    for (const dispose of restrictions.values()) dispose()
    restrictions.clear()
  }, 'teamwork-gate.restrictions()')
  ctx.on('agent/created', ({ agent }) => { sync(agent) })
  ctx.on('subagent/start', ({ id }) => {
    const child = ctx.get('agents')?.get(id)
    if (child !== undefined) sync(child)
  })
  ctx.on('session/event', (_session, event) => { if (event.type === 'team/mode') syncAll() }, { global: true })
  ctx.on('agent/disposed', ({ agent }) => {
    restrictions.get(agent)?.()
    restrictions.delete(agent)
  })
  syncAll()
  return {
    isEnabled,
    assertEnabled: (agent) => {
      if (isEnabled(agent)) return
      throw new SubagentError(
        `agent teamwork is off for this session, so \`${toolName}\` cannot start agents; carry out the work directly (existing subagents can still be messaged)`,
        'TEAMWORK_REQUIRED',
      )
    },
  }
}
