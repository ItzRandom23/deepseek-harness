import { executeToolFixture } from '@turbo-agent/turbo-tool-testkit'
import * as NativeToolRegistry from '@turbo-agent/turbo-tool-registry-native'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createDetachedSession, unsupportedModel, provideWorkingDirectoryFixture, unsupportedInbox } from '@turbo-agent/turbo-agent-loop-testkit'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import Include from '@deepseek-ai/cordis-plugin-include'
import { brandString } from '@turbo-agent/turbo-brand'
import type { ToolCallId } from '@turbo-agent/turbo-llm'
import { type SessionId } from '@turbo-agent/turbo-session'
import AgentRegistry from '@turbo-agent/turbo-agent'
import type { Agent } from '@turbo-agent/turbo-agent'
import SystemPrompt from '@turbo-agent/turbo-system-prompt'
import ToolRuntime from '@turbo-agent/turbo-tools'
import TerminalSessionService from '@turbo-agent/turbo-terminal'
import SandboxProvider from '@turbo-agent/turbo-sandbox'
import type { ConfinedArgv, SandboxPolicy } from '@turbo-agent/turbo-sandbox'
import SandboxPolicyService from '@turbo-agent/turbo-sandbox-policy'
import PersistedSessionDataService from '@turbo-agent/turbo-session-data-persisted'
import SessionProjectionRegistry from '@turbo-agent/turbo-session-projection'
import LocalSubprocessRuntime from '@turbo-agent/turbo-subprocess-local'
import * as TerminalLocal from '@turbo-agent/turbo-terminal-bash'
import * as ToolPty from '@turbo-agent/turbo-tool-terminal'

let root: string | undefined
let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
})

class PassthroughSandbox extends SandboxProvider {
  async confine(argv: readonly string[], _policy: SandboxPolicy): Promise<ConfinedArgv> {
    return { argv: [...argv], enforcement: 'full', denialSignatures: [], runnerFailureRules: [] }
  }
}

async function agent(ctx: Context): Promise<Agent> {
  const scope = ctx.plugin(() => {})
  const id = brandString<SessionId>('pty-loader-agent')
  const session = await createDetachedSession(ctx, { id })
  const value: Agent = {
    id, options: {}, session, model: unsupportedModel(),
    inbox: unsupportedInbox(),
    status: 'idle',
    ctx: scope.ctx,
    send: () => {},
    followup: () => {}, steer: () => {}, inject: () => {}, cancel() {},
    runMaintenance: job => job(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await ctx.agents.register(value)
  return value
}

function resultText(result: { content: { type: string; text?: string }[] }): string {
  return result.content.filter(block => block.type === 'text').map(block => block.text).join('')
}

const suite = process.platform === 'linux' || process.platform === 'darwin' ? describe : describe.skip

suite('terminal real Loader composition through cordis.yml', () => {
  it('boots cordis.yml and preserves shell state across real tool calls', async () => {
    root = await mkdtemp(join(tmpdir(), 'dsh-pty-loader-'))
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, [
      "- name: '@turbo-agent/turbo-agent'",
      "- name: '@turbo-agent/turbo-system-prompt'",
      "- name: '@turbo-agent/turbo-tools'",
      "- name: '@turbo-agent/turbo-tool-registry-native'",
      "- name: '@turbo-agent/turbo-terminal'",
      "- name: '@turbo-agent/turbo-test-sandbox'",
      "- name: '@turbo-agent/turbo-session-data-persisted'",
      "- name: '@turbo-agent/turbo-session-projection'",
      "- name: '@turbo-agent/turbo-sandbox-policy'",
      '  config:',
      '    mode: danger-full-access',
      `    workspaceRoot: ${JSON.stringify(root)}`,
      "- name: '@turbo-agent/turbo-subprocess-local'",
      "- name: '@turbo-agent/turbo-terminal-bash'",
      '  config:',
      '    pollIntervalMs: 10',
      '    exactProbeAfterMs: 20',
      '    idleSilenceMs: 250',
      '    handoffGraceMs: 250',
      '    timeoutMs: 2000',
      '    disposeGraceMs: 500',
      "- name: '@turbo-agent/turbo-tool-terminal'",
      '',
    ].join('\n'))

    context = new Context()

    provideWorkingDirectoryFixture(context)
    context.baseUrl = pathToFileURL(root).href + '/'
    await context.plugin(Loader)
    context.loader.builtins.include = Include
    const modules = new Map<string, unknown>([
      ['@turbo-agent/turbo-agent', AgentRegistry],
      ['@turbo-agent/turbo-system-prompt', SystemPrompt],
      ['@turbo-agent/turbo-tools', ToolRuntime],
      ['@turbo-agent/turbo-tool-registry-native', NativeToolRegistry],
      ['@turbo-agent/turbo-terminal', TerminalSessionService],
      ['@turbo-agent/turbo-test-sandbox', PassthroughSandbox],
      ['@turbo-agent/turbo-session-data-persisted', PersistedSessionDataService],
      ['@turbo-agent/turbo-session-projection', SessionProjectionRegistry],
      ['@turbo-agent/turbo-sandbox-policy', SandboxPolicyService],
      ['@turbo-agent/turbo-subprocess-local', LocalSubprocessRuntime],
      ['@turbo-agent/turbo-terminal-bash', TerminalLocal],
      ['@turbo-agent/turbo-tool-terminal', ToolPty],
    ])
    context.loader.internal = {
      version: 'v2',
      async import(specifier: string) {
        if (!modules.has(specifier)) throw new Error(`unexpected Loader import: ${specifier}`)
        return modules.get(specifier)
      },
    } as unknown as NonNullable<typeof context.loader.internal>
    await context.loader.create({ name: 'cordis:include', config: { path: pathToFileURL(configPath).href } })
    await context.loader.await()

    const owner = await agent(context)
    const signal = new AbortController().signal
    const spawn = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('spawn'), name: 'terminal_open', arguments: { type: 'shell', name: 'main', cwd: root }, agent: owner,
    })
    expect(resultText(spawn)).toContain('started terminal session pty-1 (main)')

    await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('state'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'export KEEP=loader; cd /' }, agent: owner,
    })
    const read = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('read'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'printf "cwd=%s keep=%s\\n" "$PWD" "$KEEP"' }, agent: owner,
    })
    expect(resultText(read)).toContain('cwd=/ keep=loader')
    expect(context.terminals.list(owner)).toHaveLength(1)
  }, 15_000)
})
