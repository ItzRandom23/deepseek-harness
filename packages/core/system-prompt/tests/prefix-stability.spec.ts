import PersistedSessionDataService from '@turbo-agent/turbo-session-data-persisted'
import SessionProjectionRegistry from '@turbo-agent/turbo-session-projection'
import { describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import SystemPrompt from '@turbo-agent/turbo-system-prompt'
import type { ToolSchema } from '@turbo-agent/turbo-llm'

function tool(name: string): ToolSchema {
  return {
    name,
    description: `${name} description`,
    parameters: { type: 'object', properties: { [name]: { type: 'string' } }, required: [name] },
  }
}

async function mount(): Promise<Context> {
  const ctx = new Context()
  await ctx.plugin(PersistedSessionDataService)
  await ctx.plugin(SessionProjectionRegistry)
  await ctx.plugin(SystemPrompt)
  return ctx
}

describe('prompt prefix stability for provider KV caching', () => {
  it('keeps sections and tool schemas byte-identical across assemblies while runtime context changes', async () => {
    const ctx = await mount()
    let cwd = '/workspace/one'
    let flipped = false
    ctx.systemPrompt.section({
      name: 'tool:bash',
      order: ctx.systemPrompt.getSectionOrder('TOOL_BASH'),
      text: 'Prefer the bash tool for shell operations.',
    })
    ctx.systemPrompt.context({
      name: 'working-directory:current',
      order: ctx.systemPrompt.getContextOrder('WORKING_DIRECTORY'),
      required: true,
      interpolate: false,
      text: () => `Current working directory: ${cwd}.`,
    })
    // Alternate the provider's return order on every evaluation; assembly
    // must canonicalize it so the model-visible declaration list is stable.
    ctx.systemPrompt.tools(() => {
      flipped = !flipped
      const schemas = [tool('zulu'), tool('alpha'), tool('middle')]
      return { schemas: flipped ? schemas : [...schemas].reverse() }
    })

    const first = await ctx.systemPrompt.assemble()
    cwd = '/workspace/two'
    const second = await ctx.systemPrompt.assemble()

    // Volatile runtime context really did change between the assemblies...
    expect(first.contexts.map(context => context.text)).not.toEqual(second.contexts.map(context => context.text))
    // ...while the cached prefix (system sections, variables, tool schemas)
    // is byte-identical, so a prefix-caching provider can reuse it.
    expect(JSON.stringify(second.sections)).toBe(JSON.stringify(first.sections))
    expect(JSON.stringify(second.variables)).toBe(JSON.stringify(first.variables))
    expect(JSON.stringify(second.tools)).toBe(JSON.stringify(first.tools))
  })

  it('produces identical prefix bytes regardless of tool provider registration order', async () => {
    const forward = await mount()
    forward.systemPrompt.tools(() => ({ schemas: [tool('alpha'), tool('zulu')] }))
    forward.systemPrompt.tools(() => ({ schemas: [tool('middle')] }))
    const backward = await mount()
    backward.systemPrompt.tools(() => ({ schemas: [tool('middle')] }))
    backward.systemPrompt.tools(() => ({ schemas: [tool('zulu'), tool('alpha')] }))

    const forwardAssembly = await forward.systemPrompt.assemble()
    const backwardAssembly = await backward.systemPrompt.assemble()
    expect(JSON.stringify(backwardAssembly.tools)).toBe(JSON.stringify(forwardAssembly.tools))
    expect(JSON.stringify(backwardAssembly.sections)).toBe(JSON.stringify(forwardAssembly.sections))
  })
})
