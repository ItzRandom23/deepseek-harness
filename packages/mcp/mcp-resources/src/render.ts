/**
 * Resource-result projection keeps binary payloads out of model history.
 *
 * @module @turbo-agent/turbo-mcp-resources
 */

import type { ContentBlock } from '@turbo-agent/turbo-llm'
import type { JsonValue } from '@turbo-agent/turbo-util-values'

/**
 * Render resource JSON while retaining raw binary data only for programmatic callers.
 * @param server - configured server attribution.
 * @param value - canonical resource result.
 * @returns attributed text with binary payload descriptions.
 */
export function renderResourceResult(server: string, value: JsonValue): ContentBlock[] {
  const rendered = JSON.stringify(value, (key, item: unknown) => {
    if (key === 'blob' && typeof item === 'string') {
      return `[binary resource: ${item.length} base64 characters; available to programmatic callers]`
    }
    return item
  })
  return [{ type: 'text', text: `MCP server: ${server}\n${rendered}` }]
}
