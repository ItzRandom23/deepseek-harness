import { describe, expect, it } from 'vitest'
import { looksLikeBulkTask } from '../src/client/bulk-task.ts'

describe('looksLikeBulkTask', () => {
  it('flags quantified collections, globs, and per-item phrasing', () => {
    expect(looksLikeBulkTask('Check all JSON files in configs/ and list problems')).toBe(true)
    expect(looksLikeBulkTask('Summarize every log file from last week')).toBe(true)
    expect(looksLikeBulkTask('Rename **/*.ts exports to camelCase please')).toBe(true)
    expect(looksLikeBulkTask('Update per file header with the new year')).toBe(true)
  })

  it('leaves ordinary requests and short drafts alone', () => {
    expect(looksLikeBulkTask('Fix the failing test in login')).toBe(false)
    expect(looksLikeBulkTask('Explain how the login flow works end to end')).toBe(false)
    expect(looksLikeBulkTask('all files')).toBe(false)
    expect(looksLikeBulkTask('')).toBe(false)
  })
})
