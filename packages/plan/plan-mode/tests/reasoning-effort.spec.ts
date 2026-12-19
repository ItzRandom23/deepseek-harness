import { describe, expect, it } from 'vitest'
import { brandString } from '@turbo-agent/turbo-brand'
import type { LlmModelReasoningInfo, ReasoningEffortId } from '@turbo-agent/turbo-llm'
import { selectReasoningEffort } from '../src/reasoning-effort.ts'

function reasoning(ids: readonly string[]): LlmModelReasoningInfo {
  return { efforts: ids.map(id => ({ id: brandString<ReasoningEffortId>(id), name: id })) }
}

describe('mode reasoning effort selection', () => {
  it('uses exact adapter ids for the canonical low, medium, and high levels', () => {
    const info = reasoning(['low', 'medium', 'high'])
    expect(selectReasoningEffort('low', info)).toBe('low')
    expect(selectReasoningEffort('medium', info)).toBe('medium')
    expect(selectReasoningEffort('high', info)).toBe('high')
  })

  it('maps provider-specific names and ordered numeric scales without failing', () => {
    expect(selectReasoningEffort('low', reasoning(['minimal', 'standard', 'deep']))).toBe('minimal')
    expect(selectReasoningEffort('high', reasoning(['minimal', 'standard', 'deep']))).toBe('deep')
    expect(selectReasoningEffort('medium', reasoning(['minimal', 'standard', 'deep']))).toBe('standard')
    expect(selectReasoningEffort('low', reasoning(['1', '3', '5', '10']))).toBe('1')
    expect(selectReasoningEffort('high', reasoning(['1', '3', '5', '10']))).toBe('10')
    expect(selectReasoningEffort('medium', reasoning(['1', '3', '5']))).toBe('3')
  })

  it('falls back by ordered position for unknown labels and leaves unknown levels alone', () => {
    expect(selectReasoningEffort('high', reasoning(['alpha', 'beta', 'gamma']))).toBe('gamma')
    expect(selectReasoningEffort('unknown', reasoning(['alpha', 'beta']))).toBeUndefined()
    expect(selectReasoningEffort('high', undefined)).toBeUndefined()
    expect(selectReasoningEffort('none', reasoning(['low', 'high']))).toBeUndefined()
  })

  it('honors an explicit off/none scale only for the trivial-task level', () => {
    expect(selectReasoningEffort('none', reasoning(['off', 'low', 'high']))).toBe('off')
  })
})
