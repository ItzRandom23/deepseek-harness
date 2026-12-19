/**
 * Token-budgeted tool content with recoverable text and image addresses.
 * Post-execute policies settle before retention; canonical program values
 * remain intact. Missing recovery storage or image pricing keeps the original
 * content and reports the reason through the logger.
 * @module @turbo-agent/turbo-spill-policy
 */
import type {} from '@turbo-agent/turbo-tool-registry-ptc'
import type { Context } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'
import { createUserMessage, resolveImageAttachmentAccess } from '@turbo-agent/turbo-llm'
import type { ContentBlock, ImageBlock, LlmImageRequestPrice, ToolCallId } from '@turbo-agent/turbo-llm'
import { estimateContent } from '@turbo-agent/turbo-token-meter/estimate'
import type { SpillRef } from '@turbo-agent/turbo-spill'
import type { PostToolDecision, ToolExecution } from '@turbo-agent/turbo-tools'
import type {} from '@turbo-agent/turbo-attachment'
import type {} from '@turbo-agent/turbo-fs'
import type { SpillPolicyExec } from './types.ts'
import { formatSpillNotice } from './notice.ts'
import { retainContent } from './retention.ts'
import type { RetainableBlock } from './retention.ts'
import { shapeContent } from './shaping.ts'
import type { ShapingOptions } from './shaping.ts'

export type { SpillPolicyExec } from './types.ts'

/** Optional result-retention budget. */
export interface Config {
  /** Estimated-token cap for retained results, notices included. Omitted disables retention and shaping. */
  maxInlineTokens?: number
  /** Strip ANSI escape sequences and carriage-return progress updates from text results. Defaults to true. */
  stripAnsi?: boolean
  /** Collapse runs of identical consecutive short non-empty lines behind an omission marker. Defaults to true. */
  collapseDuplicateLines?: boolean
  /** Longest line length eligible for duplicate collapsing; longer repeated lines stay intact for retention. Defaults to 60. */
  collapseDuplicateLineMaxLength?: number
}

/** Cordis plugin identity. */
export const name = 'spill-policy'
/** Tools own both model-facing results and PTC dispatch logs. */
export const inject = ['tools']
export const Config: z<Config> = z.object({
  maxInlineTokens: z.number(),
  stripAnsi: z.boolean().default(true),
  collapseDuplicateLines: z.boolean().default(true),
  collapseDuplicateLineMaxLength: z.number().default(60),
})

/** Narrow the model's ordered content without rewriting unsupported blocks. */
function retainable(content: readonly ContentBlock[]): content is RetainableBlock[] {
  return content.every(block => block.type === 'text' || block.type === 'image')
}

const GAP = { type: 'text', text: '\n\n[...]\n\n' } as const

/**
 * Mount token retention for accepted tool results and PTC log copies.
 * @param ctx - tool registry and optional pricing, filesystem, attachment, and spill services.
 * @param config - maximum estimated result tokens; omission disables the plugin.
 */
export function apply(ctx: Context, config: Config): void {
  const cap = config.maxInlineTokens
  if (cap === undefined) return
  if (!Number.isSafeInteger(cap) || cap < 0) {
    throw new Error(`spill-policy: maxInlineTokens must be a non-negative integer (got ${cap})`)
  }
  const maxTokens = cap
  const collapseDuplicateLineMaxLength = config.collapseDuplicateLineMaxLength ?? 60
  if (!Number.isSafeInteger(collapseDuplicateLineMaxLength) || collapseDuplicateLineMaxLength < 1) {
    throw /* plain-error: Invalid plugin configuration is rejected once at load. */ new Error(`spill-policy: collapseDuplicateLineMaxLength must be a positive integer (got ${collapseDuplicateLineMaxLength})`)
  }
  const shaping: ShapingOptions = {
    stripAnsi: config.stripAnsi ?? true,
    collapseDuplicateLines: config.collapseDuplicateLines ?? true,
    collapseDuplicateLineMaxLength,
  }

  /** Price actual request images and their accompanying descriptor text. */
  function pricing(exec: ToolExecution, images: ImageBlock[]): (block: RetainableBlock) => number {
    const costs = new Map<ImageBlock, number>()
    if (images.length > 0) {
      const routed = exec.agent?.session.requestHeader()?.config
      const provider = routed?.provider ?? exec.agent?.options.provider
      const model = routed?.model ?? exec.agent?.options.model
      const calculator = provider === undefined || model === undefined
        ? undefined
        : ctx.get('llm')?.imageRequestPricing(provider, model)
      if (calculator === undefined) throw new Error('the current model has no image token calculator')
      const prices = calculator.priceImages(images)
      if (prices.length !== images.length) throw new Error('image token calculator returned an inconsistent occurrence count')
      for (const [index, image] of images.entries()) {
        const cost = prices[index] as LlmImageRequestPrice
        costs.set(image, cost.visualTokens + estimateContent([{ type: 'text', text: cost.text }]))
      }
    }
    return block => block.type === 'image' ? costs.get(block) as number : estimateContent([block])
  }

  /** Full ordered text with an execution-readable attachment path at each image position. */
  function fullText(content: RetainableBlock[]): string {
    return content.map((block) => {
      if (block.type === 'text') return block.text
      const attachments = ctx.get('attachments')
      const fs = ctx.get('fs')
      const access = attachments === undefined || fs === undefined ? undefined : resolveImageAttachmentAccess(
        attachments, path => fs.processPathFromHostPath(path), block.attachment)
      if (access === undefined) throw new Error(`image ${block.attachment.attachmentId} has no readable attachment path`)
      return `\n[Image: ${JSON.stringify(access.readonlyPath)}; ${block.attachment.mediaType}; ${block.attachment.width}x${block.attachment.height}. Use read_image to view it.]\n`
    }).join('')
  }

  /** Recoverably bound one display copy; failures leave successful tool content visible. */
  async function bound(
    exec: ToolExecution, content: ContentBlock[], toolName: string, callId: ToolCallId, label: 'result' | 'dispatch',
  ): Promise<ContentBlock[] | undefined> {
    // Shaping runs before pricing so decoration never spends the budget;
    // `read` results keep their exact file text. Non-retainable content
    // still receives shaped text blocks, but no retention.
    const shaped = toolName === 'read' ? content : shapeContent(content, shaping)
    if (!retainable(shaped)) return shaped === content ? undefined : shaped as ContentBlock[]
    try {
      const images = shaped.filter((block): block is ImageBlock => block.type === 'image')
      const price = pricing(exec, images)
      if (shaped.reduce((total, block) => total + price(block), 0) <= maxTokens) {
        return shaped === content ? undefined : shaped
      }
      const owner = (exec as SpillPolicyExec).agent?.session.header.id
      if (owner === undefined) throw new Error(`no session owner for ${toolName} ${label}`)
      const spillStore = ctx.get('spillStore')
      if (spillStore === undefined) throw new Error('no ctx.spillStore backend loaded')
      const ref: SpillRef = await spillStore.saveText({
        owner: { sessionId: owner }, source: { kind: 'tool', toolName, callId, label },
        suggestedName: `${toolName}.txt`, content: fullText(shaped),
      })
      const totalBytes = shaped.reduce((total, block) => total + (block.type === 'text' ? Buffer.byteLength(block.text, 'utf8') : 0), 0)
      const notice = (bytes: number, count: number): Extract<RetainableBlock, { type: 'text' }> => ({
        type: 'text', text: formatSpillNotice({ kind: 'exact', count: bytes }, ref, count),
      })
      const worstNotice = notice(totalBytes, images.length)
      const reserved = price(GAP) + price({ type: 'text', text: `\n\n${worstNotice.text}` })
      if (price(worstNotice) > maxTokens) throw new Error(`spill notice for ${toolName} exceeds maxInlineTokens`)
      const retained = retainContent(shaped, Math.max(0, maxTokens - reserved), price)
      const footer = notice(retained.omittedBytes, retained.omittedImages)
      const result = retained.head.length + retained.tail.length === 0
        ? [footer]
        : [...retained.head, GAP, ...retained.tail, { type: 'text' as const, text: `\n\n${footer.text}` }]
      // Adjacent text has one framing cost on the wire and in the spill preview.
      const merged: ContentBlock[] = []
      for (const block of result) {
        const previous = merged.at(-1)
        if (block.type === 'text' && previous?.type === 'text') previous.text += block.text
        else merged.push(block.type === 'text' ? { ...block } : block)
      }
      return merged
    } catch (error: unknown) {
      ctx.logger.warn(`spill-policy: ${String(error)}; keeping the inline content`)
      return undefined
    }
  }

  ctx.on('tools/post-execute', async (exec, result, next): Promise<PostToolDecision> => {
    const decision = await next()
    if (decision.kind !== 'accept' || Object.hasOwn(decision, 'value') || exec.name === 'read') return decision
    const content = decision.content ?? result.content
    const hasImages = content.some(block => block.type === 'image')
    // Text-only PTC bindings retain their asynchronous log-only spill path.
    if (exec.parent !== undefined && !hasImages) return decision
    const retained = await bound(exec, content, exec.name, exec.callId, exec.parent === undefined ? 'result' : 'dispatch')
    if (retained === undefined) return decision
    const additionalContexts = [...decision.additionalContexts ?? []]
    if (exec.parent !== undefined && !result.isError && hasImages && !retained.some(block => block.type === 'image')) {
      additionalContexts.push(createUserMessage({ content: retained, source: { kind: 'ptc-mode' } }))
    }
    return {
      kind: 'accept', content: retained,
      ...additionalContexts.length > 0 ? { additionalContexts } : {},
    }
  }, { prepend: true })

  ctx.on('tools/ptc-dispatch-log', async (dispatch, next): Promise<ContentBlock[]> => {
    const content = await next()
    return await bound(dispatch.exec, content, dispatch.name, dispatch.subCallId, 'dispatch') ?? content
  }, { prepend: true })
}
