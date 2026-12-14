import { describe, expect, it } from 'vitest'
import { REDACTED, redactSecrets } from '../src/redact.ts'

describe('redactSecrets', () => {
  it('scrubs known key prefixes and JWTs', () => {
    expect(redactSecrets('key sk-proj-abcdefgh12345678 end')).toBe(`key ${REDACTED} end`)
    expect(redactSecrets('token ghp_1234567890abcdefghij done')).toBe(`token ${REDACTED} done`)
    expect(redactSecrets('aws AKIAIOSFODNN7EXAMPLE here')).toBe(`aws ${REDACTED} here`)
    expect(redactSecrets('jwt eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.signaturepart ok')).toBe(`jwt ${REDACTED} ok`)
  })

  it('scrubs URL passwords, authorization values, and bearer tokens', () => {
    expect(redactSecrets('postgres://user:hunter2@db.internal/app')).toBe('postgres://user:[REDACTED]@db.internal/app')
    expect(redactSecrets('Authorization: Bearer abc.def.ghi')).toBe('Authorization: [REDACTED]')
    expect(redactSecrets('Authorization=Basic dXNlcjpwYXNz next')).toBe('Authorization=[REDACTED] next')
    expect(redactSecrets('header Bearer abcDEF123456-_')).toBe('header Bearer [REDACTED]')
  })

  it('scrubs assignments while preserving quoting so JSON stays parseable', () => {
    const json = '{"apiKey":"sk-secretseeded1","nested":{"password":"hunter2"}}'
    const redacted = redactSecrets(json)
    expect(JSON.parse(redacted)).toEqual({ apiKey: REDACTED, nested: { password: REDACTED } })
    expect(redactSecrets('DEEPSEEK_API_KEY=abc123456789 x')).toBe(`DEEPSEEK_API_KEY=${REDACTED} x`)
    expect(redactSecrets("api_key: 'single-quoted-secret'")).toBe(`api_key: '${REDACTED}'`)
  })

  it('leaves ordinary text unchanged', () => {
    const benign = 'pnpm test\nsecret files are gitignored\nthe password policy requires rotation\nshort sk-abc token'
    expect(redactSecrets(benign)).toBe(benign)
  })
})
