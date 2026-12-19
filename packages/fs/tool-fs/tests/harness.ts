import { Context } from '@deepseek-ai/cordis'
import WorkingDirectory from '@turbo-agent/turbo-working-directory'
import type { Agent } from '@turbo-agent/turbo-agent'
import AgentLoop from '@turbo-agent/turbo-agent-loop'
import { mountAgentLoopTestDependencies } from '@turbo-agent/turbo-agent-loop-testkit'
import LocalFileSystem from '@turbo-agent/turbo-fs-local'
import * as FsPolicy from '@turbo-agent/turbo-fs-observation-policy'
import * as ToolFs from '@turbo-agent/turbo-tool-fs'
import * as LlmDeepSeek from '@turbo-agent/turbo-llm-deepseek-api-key'
import DeepSeekAuth from '@turbo-agent/turbo-deepseek-auth'

/**
 * Build the real fs-tool stack for with-key e2e tests. Agents have no session
 * cwd, so `fsCwd` is their workspace; `persona` configures the deployment prompt.
 * This helper lives outside the e2e glob so imports do not register tests.
 */
export async function fsHarness(fsCwd: string, persona = ''): Promise<Context> {
  const ctx = new Context()
  await mountAgentLoopTestDependencies(ctx, { systemPrompt: { personaPrefix: persona } })
  await ctx.plugin(AgentLoop, {})
  await ctx.plugin(DeepSeekAuth)
  await ctx.plugin(LlmDeepSeek)
  await ctx.plugin(LocalFileSystem, { cwd: fsCwd })
  await ctx.plugin(WorkingDirectory, { defaultDirectory: fsCwd })
  await ctx.plugin(FsPolicy)
  await ctx.plugin(ToolFs)
  return ctx
}

export function waitForIdle(ctx: Context, agent: Agent): Promise<void> {
  return new Promise((resolve) => {
    const dispose = ctx.on('agent/status', ({ agent: subject, status }) => {
      if (subject === agent && status === 'idle') {
        dispose()
        resolve()
      }
    })
  })
}
