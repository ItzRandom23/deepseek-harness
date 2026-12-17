/**
 * On-demand loading for heavyweight tools. Tools named in `defer` are denied
 * to each new agent at creation, so their schemas never enter the request;
 * the model can discover them with `search_tools` and make them available
 * with `load_tools`, which lifts that agent's denial for the named tools
 * from the next step. Configuration and semantics live in the package
 * README.
 * @module @turbo-agent/turbo-tool-lazy-loader
 */

import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import type { Agent } from '@turbo-agent/turbo-agent'
import { defineTool, ToolArgsError, ToolContextUnavailableError } from '@turbo-agent/turbo-tools'

export const name = 'tool-lazy-loader'

/** The agent registry owns creation/disposal events; the tool registry owns visibility. */
export const inject = ['agents', 'tools']

/**
 * Plugin configuration. Misconfiguration fails loud at load: a duplicated or
 * empty `defer` entry, deferring the loader tools themselves, or a
 * `catalogDescriptionMaxLength` below 4 throws at plugin load rather than
 * silently degrading to eager loading.
 */
export interface Config {
  /** Tool names hidden from new agents until loaded on demand. Empty (default) disables the plugin. */
  defer?: string[]
  /** Maximum characters of each tool description shown by `search_tools` (default 160). */
  catalogDescriptionMaxLength?: number
}

export const Config: z<Config> = z.object({
  defer: z.array(z.string()).default([]),
  catalogDescriptionMaxLength: z.number().default(160),
})

/** Model-facing discovery tool this plugin registers when `defer` is non-empty. */
const SEARCH_TOOL = 'search_tools'
/** Model-facing loading tool this plugin registers when `defer` is non-empty. */
const LOAD_TOOL = 'load_tools'

/** One agent's lazy-loading state: what it loaded, and the restriction currently denying the rest. */
interface LazyState {
  readonly loaded: Set<string>
  restrict: (() => void) | undefined
}

/**
 * Render one catalog summary line: the description's first line, capped.
 * @param description - the deferred tool's full description.
 * @param cap - maximum characters kept.
 * @returns the one-line summary.
 */
function catalogLine(description: string, cap: number): string {
  const firstLine = (description.split('\n')[0] ?? '').trim()
  return firstLine.length <= cap ? firstLine : `${firstLine.slice(0, cap)}…`
}

/**
 * Validate `defer` and the catalog cap per the fail-loud contract.
 * @param defer - configured deferred tool names.
 * @param cap - configured catalog description cap.
 * @returns the validated cap.
 */
function validateConfig(defer: readonly string[], cap: number): number {
  if (!Number.isInteger(cap) || cap < 4) {
    throw /* plain-error: Plugin configuration is validated once at load; no caller can recover. */ new Error(`tool-lazy-loader: invalid catalogDescriptionMaxLength ${cap} — must be an integer >= 4`)
  }
  if (defer.some(entry => entry.length === 0)) {
    throw /* plain-error: Plugin configuration is validated once at load; no caller can recover. */ new Error('tool-lazy-loader: `defer` entries must be non-empty tool names')
  }
  if (new Set(defer).size !== defer.length) {
    throw /* plain-error: Plugin configuration is validated once at load; no caller can recover. */ new Error('tool-lazy-loader: `defer` must not contain duplicates')
  }
  for (const loader of [SEARCH_TOOL, LOAD_TOOL]) {
    if (defer.includes(loader)) {
      throw /* plain-error: Plugin configuration is validated once at load; no caller can recover. */ new Error(`tool-lazy-loader: \`${loader}\` is this plugin's own tool and cannot be deferred`)
    }
  }
  return cap
}

/**
 * Install lazy tool loading: per-agent denial of the configured tools plus
 * the `search_tools`/`load_tools` model tools that lift it.
 * @param ctx - plugin context; registrations are effects scoped to it.
 * @param config - validated {@link Config}; values are re-checked fail-loud here.
 */
export function apply(ctx: Context, config: Config): void {
  // schemastery's .default() guarantees the fields are set after validation.
  const defer = config.defer as string[]
  const cap = validateConfig(defer, config.catalogDescriptionMaxLength as number)
  if (defer.length === 0) return

  const deferred = new Set(defer)
  const states = new Map<Agent, LazyState>()

  /** Replace one agent's restriction with a denial of its not-yet-loaded deferred tools. */
  function applyRestriction(agent: Agent, state: LazyState): void {
    state.restrict?.()
    const remaining = [...deferred].filter(toolName => !state.loaded.has(toolName))
    state.restrict = remaining.length > 0 ? agent.ctx.tools.restrict({ deny: remaining }) : undefined
  }

  /** Return the agent's lazy state, creating it (and its denial) on first sight. */
  function stateFor(agent: Agent): LazyState {
    let state = states.get(agent)
    if (state === undefined) {
      state = { loaded: new Set(), restrict: undefined }
      states.set(agent, state)
      applyRestriction(agent, state)
    }
    return state
  }

  /** The deferred tools other plugins have actually registered, in registry order. */
  function registeredDeferred(): { name: string; description: string }[] {
    return ctx.tools.getAll().filter(tool => deferred.has(tool.name))
  }

  ctx.on('agent/created', ({ agent }) => {
    stateFor(agent)
  })

  ctx.on('agent/disposed', ({ agent }) => {
    const state = states.get(agent)
    if (state !== undefined) {
      state.restrict?.()
      states.delete(agent)
    }
  })

  // Unloading the plugin must not strand agents behind a denial whose
  // loading tools are gone.
  ctx.effect(() => () => {
    for (const state of states.values()) state.restrict?.()
    states.clear()
  })

  const guidance = {
    section: 'tool:lazy-loader',
    order: 'MCP_SERVERS' as const,
    text: 'Some tools are not in your tool list until loaded. Use search_tools to find deferred tools by keyword, then load_tools with their exact names to make them available from the next step.',
  }
  const textOutput = (): {
    schema: {
      type: 'object'
      additionalProperties: false
      properties: { text: { type: 'string'; required: true } }
    }
    render: (_args: unknown, value: { text: string }) => [{ type: 'text'; text: string }]
  } => ({
    schema: {
      type: 'object',
      additionalProperties: false,
      properties: { text: { type: 'string', required: true } },
    },
    render: (_args, value) => [{ type: 'text', text: value.text }],
  })

  ctx.tools.register(defineTool({
    name: SEARCH_TOOL,
    guidance,
    host: 'independent',
    isConcurrencySafe: () => true,
    description: 'Search the deferred tools that are not currently in your tool list, by keyword in their names or descriptions. Returns matching tool names with one-line summaries; call load_tools with exact names to use them.',
    parameters: {
      query: { type: 'string', required: true, description: 'Keyword to match against deferred tool names and descriptions. Empty lists every deferred tool not yet loaded.' },
    },
    output: textOutput(),
    // oxlint-disable-next-line typescript/require-await -- the tool contract is promise-returning; the lookup is synchronous
    async execute(args, exec) {
      if (exec.agent === undefined) throw new ToolContextUnavailableError('search_tools requires an agent context')
      const state = stateFor(exec.agent)
      const query = args.query.toLowerCase()
      const matches = registeredDeferred().filter(tool => !state.loaded.has(tool.name)
        && (query.length === 0 || `${tool.name} ${tool.description}`.toLowerCase().includes(query)))
      const text = matches.length === 0
        ? 'No deferred tools match. Deferred tools are loaded with load_tools by exact name.'
        : matches.map(tool => `- ${tool.name}: ${catalogLine(tool.description, cap)}`).join('\n')
      return { text }
    },
  }))

  ctx.tools.register(defineTool({
    name: LOAD_TOOL,
    guidance,
    host: 'independent',
    description: 'Load deferred tools by exact name so they become available in your tool list from the next step. Loading is per agent and idempotent.',
    parameters: {
      names: { type: 'array', items: { type: 'string' }, required: true, description: 'Exact deferred tool names to load, as returned by search_tools.' },
    },
    output: textOutput(),
    // oxlint-disable-next-line typescript/require-await -- the tool contract is promise-returning; the update is synchronous
    async execute(args, exec) {
      if (exec.agent === undefined) throw new ToolContextUnavailableError('load_tools requires an agent context')
      const state = stateFor(exec.agent)
      const registered = new Set(registeredDeferred().map(tool => tool.name))
      const requested = [...new Set(args.names)]
      const unknown = requested.filter(toolName => !registered.has(toolName))
      if (unknown.length > 0) {
        throw new ToolArgsError([
          `load_tools: unknown deferred tool${unknown.length > 1 ? 's' : ''} ${unknown.map(toolName => `"${toolName}"`).join(', ')}; `
          + `deferred tools are: ${[...registered].sort().join(', ') || '(none registered)'}`,
        ])
      }
      const newlyLoaded = requested.filter(toolName => !state.loaded.has(toolName))
      for (const toolName of newlyLoaded) state.loaded.add(toolName)
      applyRestriction(exec.agent, state)
      const text = newlyLoaded.length > 0
        ? `Loaded: ${newlyLoaded.join(', ')}. Available from the next step.`
        : `Already loaded: ${requested.join(', ')}.`
      return { text }
    },
  }))
}
