/** Chat-owned approval detail resolving a correlated Tool call's command. */
import { Tag } from '@turbo-agent/turbo-client-ui-primitives/client'
import type { PropsLocale, PropsRuntime } from '@turbo-agent/turbo-client-ui-slots/client'
import type {} from '@turbo-agent/turbo-client-ui-approval/client'
import type { ChatNode } from '../contract/chat-nodes.ts'
import type { en } from '../locale.ts'
import css from './ApprovalCommand.module.css'

interface ApprovalToolCall {
  readonly callId: string
  readonly name: string
  readonly argsRaw: string
}

/**
 * Extract the command line from a correlated Tool call: a shell `command`, or the text `terminal_send` types into a terminal.
 * @param call - Tool call name and arguments, when a correlated call exists.
 * @returns command text, or undefined for absent, empty, malformed, or unrelated arguments.
 */
export function commandOf(call: ApprovalToolCall | undefined): string | undefined {
  if (call === undefined) return undefined
  try {
    const args = JSON.parse(call.argsRaw) as Record<string, unknown>
    const command = call.name === 'terminal_send' ? args.text : args.command
    return typeof command === 'string' && command.length > 0 ? command : undefined
  } catch {
    return undefined
  }
}

/**
 * Extract the requested working directory from a correlated shell Tool call.
 * @param call - Tool call name and arguments, when a correlated call exists.
 * @returns the `workdir` argument, or undefined when the call names none.
 */
export function workdirOf(call: ApprovalToolCall | undefined): string | undefined {
  if (call === undefined) return undefined
  try {
    const args = JSON.parse(call.argsRaw) as Record<string, unknown>
    return typeof args.workdir === 'string' && args.workdir.length > 0 ? args.workdir : undefined
  } catch {
    return undefined
  }
}

/** Conservative presentation-only risk categories a command preview can carry. */
export type CommandRiskHint = 'destructive' | 'networkPipe' | 'privilege'

const DESTRUCTIVE = new RegExp([
  '\\b(?:rm|rmdir|rd|del|erase|remove-item)\\b[^\\n]*(?:-[a-z]*[rf][a-z]*\\b|\\/s\\b|\\/q\\b|-recurse\\b|-force\\b)',
  '\\b(?:format|mkfs(?:\\.\\w+)?|dd\\s+if=|shutdown|reboot|halt|poweroff|diskpart)\\b',
  '>\\s*\\/dev\\/(?:sd|nvme|disk)',
].join('|'), 'i')
const NETWORK_PIPE = new RegExp([
  '\\b(?:curl|wget|invoke-webrequest|invoke-restmethod|irm|iwr)\\b[^\\n]*\\|\\s*(?:sudo\\s+)?(?:sh|bash|zsh|pwsh|powershell|python3?|node|iex|invoke-expression)\\b',
  '\\b(?:iex|invoke-expression)\\b[^\\n]*(?:downloadstring|irm|iwr|curl|wget|https?:)',
].join('|'), 'i')
const PRIVILEGE = /\b(?:sudo|runas)\b|-verb\s+runas\b|\bchmod\s+(?:-r\s+)?777\b|\bicacls\b[^\n]*\/grant[^\n]*(?:everyone|users)/i

/**
 * Classify a command preview into presentation-only risk hints. Hints never
 * decide permission; they only tell the reader what to look at twice.
 * @param command - the command text being approved.
 * @returns matched categories in fixed destructive, network, privilege order.
 */
export function commandRiskHints(command: string): readonly CommandRiskHint[] {
  return [
    ...(DESTRUCTIVE.test(command) ? ['destructive' as const] : []),
    ...(NETWORK_PIPE.test(command) ? ['networkPipe' as const] : []),
    ...(PRIVILEGE.test(command) ? ['privilege' as const] : []),
  ]
}

const HINT_KEYS: Record<CommandRiskHint, keyof typeof en> = {
  destructive: 'approval.risk.destructive',
  networkPipe: 'approval.risk.networkPipe',
  privilege: 'approval.risk.privilege',
}

/**
 * Render the command of the Chat Tool node correlated with an approval, with
 * its working directory and risk hints when the call carries any.
 * @param props - Approval identity, Session-standard Chat selector hook, and copy.
 * @returns the structured command preview, or plain command text when it carries no extra facts.
 */
export function ApprovalCommand({ callId, useChat, t }: PropsRuntime<'conversation.approval.detail'> & PropsLocale<'chat'>) {
  const command = useChat((snapshot) => {
    for (const node of snapshot.nodes.values()) {
      const root = node.kind === 'tool-call' ? (node as ChatNode<'tool-call'>).data.root : undefined
      if (root !== undefined && root.callId === callId && !('kind' in root) && root.phase === 'start') return commandOf(root)
    }
    return undefined
  })
  const workdir = useChat((snapshot) => {
    for (const node of snapshot.nodes.values()) {
      const root = node.kind === 'tool-call' ? (node as ChatNode<'tool-call'>).data.root : undefined
      if (root !== undefined && root.callId === callId && !('kind' in root) && root.phase === 'start') return workdirOf(root)
    }
    return undefined
  })
  if (command === undefined) return null
  const hints = commandRiskHints(command)
  if (hints.length === 0 && workdir === undefined) return command
  return (
    <div className={css.root}>
      <code className={css.command}>{command}</code>
      {workdir !== undefined && <div className={css.workdir}>{`${t('approval.command.workdir')}: ${workdir}`}</div>}
      {hints.length > 0 && (
        <ul className={css.hints} aria-label={t('approval.risk.label')}>
          {hints.map(hint => <li key={hint}><Tag tone="warning">{t(HINT_KEYS[hint])}</Tag></li>)}
        </ul>
      )}
    </div>
  )
}
