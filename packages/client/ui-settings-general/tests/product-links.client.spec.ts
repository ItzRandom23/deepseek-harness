import { describe, expect, it } from 'vitest'
import { httpsProductLink } from '../src/client/product-links.ts'

describe('product links', () => {
  it('accepts one absolute HTTPS destination and rejects placeholders or other schemes', () => {
    expect(httpsProductLink('https://forms.example/feedback')).toBe('https://forms.example/feedback')
    expect(httpsProductLink('<FEEDBACK_FORM_URL>')).toBeUndefined()
    expect(httpsProductLink('http://forms.example/feedback')).toBeUndefined()
    expect(httpsProductLink('javascript:alert(1)')).toBeUndefined()
    expect(httpsProductLink('')).toBeUndefined()
  })
})
