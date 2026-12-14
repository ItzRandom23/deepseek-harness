import { Context } from '@deepseek-ai/cordis'
import { ConnectionAuthentication, HostConnectionService } from '@turbo-agent/turbo-client-connection'
import { SESSION_FORMAT_VERSION } from '@turbo-agent/turbo-session'
import type { SessionHeader, SessionId } from '@turbo-agent/turbo-session'
import type { SessionHandle } from '@turbo-agent/turbo-session-persistence'
import { strFromU8, unzipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import {
  Config,
  SESSION_LOG_FILENAME,
  SESSION_LOG_EXPORT_PATH,
  apply,
  inject,
} from '../src/index.ts'

const sid = (value: string): SessionId => value as SessionId

function readHandle(id: string, events: readonly unknown[] = []): SessionHandle {
  const header: SessionHeader = {
    version: SESSION_FORMAT_VERSION,
    id: sid(id),
    createdAt: 1,
    isSeeded: false,
    cwd: '/workspace',
    delegationDepth: 0,
  }
  return {
    id: header.id,
    header,
    access: 'read',
    read: async () => ({ eventState: 'detached', events }),
    close: async () => {},
  } as unknown as SessionHandle
}

async function mounted(withServices: boolean, events: readonly unknown[] = []): Promise<{
  readonly connection: HostConnectionService
  readonly dispose: () => Promise<void>
}> {
  const ctx = new Context()
  ctx.provide('commands', { register: () => () => {} } as never)
  if (withServices) {
    ctx.provide('sessionQuery', {
      traceSession: async () => ({ descendants: [] }),
    } as never)
    ctx.provide('sessionPersistence', {
      stat: async (id: SessionId) => ({ header: readHandle(String(id), events).header }),
      open: async (id: SessionId) => readHandle(String(id), events),
    } as never)
    ctx.provide('attachments', {
      readImage: async () => { throw new Error('fixture has no images') },
    } as never)
  }
  new ConnectionAuthentication(ctx)
  const connection = new HostConnectionService(ctx, [])
  const fiber = ctx.plugin({ inject: [...inject], apply })
  await fiber
  return { connection, dispose: () => fiber.dispose() }
}

describe('Session log export Fetch route', () => {
  it('registers one GET/HEAD route and removes it with the plugin fiber', async () => {
    const { connection, dispose } = await mounted(true)
    const shared = connection.createSharedFetchHandler('/api')

    const response = await shared.fetch(new Request(
      `http://host${SESSION_LOG_EXPORT_PATH}?sessionId=session-1`,
    ), connection.browserPeer)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('application/zip')
    const files = unzipSync(new Uint8Array(await response.arrayBuffer()))
    expect(strFromU8(files[SESSION_LOG_FILENAME] as Uint8Array)).toContain('"id":"session-1"')

    const head = await shared.fetch(new Request(
      `http://host${SESSION_LOG_EXPORT_PATH}?sessionId=session-1`, { method: 'HEAD' },
    ), connection.browserPeer)
    expect(head.status).toBe(200)
    expect(head.body).toBeNull()

    await dispose()
    expect((await shared.fetch(new Request(
      `http://host${SESSION_LOG_EXPORT_PATH}?sessionId=session-1`,
    ), connection.browserPeer)).status).toBe(404)
  })

  it('redacts secrets from the ZIP only when redact=true', async () => {
    const events = [{
      seq: 0, time: 1, type: 'user/message',
      data: { content: [{ type: 'text', text: 'my key is sk-secretseeded1 ok' }] },
    }]
    const { connection, dispose } = await mounted(true, events)
    try {
      const shared = connection.createSharedFetchHandler('/api')
      const plain = await shared.fetch(new Request(
        `http://host${SESSION_LOG_EXPORT_PATH}?sessionId=session-1`,
      ), connection.browserPeer)
      const plainFiles = unzipSync(new Uint8Array(await plain.arrayBuffer()))
      expect(strFromU8(plainFiles[SESSION_LOG_FILENAME] as Uint8Array)).toContain('sk-secretseeded1')

      const redacted = await shared.fetch(new Request(
        `http://host${SESSION_LOG_EXPORT_PATH}?sessionId=session-1&redact=true`,
      ), connection.browserPeer)
      const redactedFiles = unzipSync(new Uint8Array(await redacted.arrayBuffer()))
      const text = strFromU8(redactedFiles[SESSION_LOG_FILENAME] as Uint8Array)
      expect(text).not.toContain('sk-secretseeded1')
      expect(text).toContain('[REDACTED]')

      const invalid = await shared.fetch(new Request(
        `http://host${SESSION_LOG_EXPORT_PATH}?sessionId=session-1&redact=yes`,
      ), connection.browserPeer)
      expect(invalid.status).toBe(400)
    } finally {
      await dispose()
    }
  })

  it('validates the query before reporting missing export services', async () => {
    const { connection, dispose } = await mounted(false)
    const shared = connection.createSharedFetchHandler('/api')
    expect((await shared.fetch(new Request(`http://host${SESSION_LOG_EXPORT_PATH}`), connection.browserPeer)).status).toBe(400)
    expect((await shared.fetch(new Request(
      `http://host${SESSION_LOG_EXPORT_PATH}?sessionId=session-1&includeDescendants=1`,
    ), connection.browserPeer)).status).toBe(400)
    expect((await shared.fetch(new Request(
      `http://host${SESSION_LOG_EXPORT_PATH}?sessionId=session-1`,
    ), connection.browserPeer)).status).toBe(500)
    await dispose()
  })

  it('validates the compression level', () => {
    expect(Config({})).toEqual({ compressionLevel: 6 })
    expect(Config({ compressionLevel: 0 })).toEqual({ compressionLevel: 0 })
    expect(Config({ compressionLevel: 9 })).toEqual({ compressionLevel: 9 })
    for (const compressionLevel of [-1, 10, 1.5]) {
      expect(() => Config({ compressionLevel } as never)).toThrow()
    }
  })
})
