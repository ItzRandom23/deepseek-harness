/** Fail CI on any unreviewed high or critical production advisory. */

import { readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const accepted = JSON.parse(readFileSync('docs/security/accepted-advisories.json', 'utf8')).accepted ?? []
const allowed = new Set(accepted.map(entry => `${entry.package}\u0000${entry.advisory}`))
const command = process.platform === 'win32' ? 'pnpm.cmd' : 'pnpm'
const result = spawnSync(command, ['audit', '--prod', '--json'], {
  encoding: 'utf8',
  shell: process.platform === 'win32',
  maxBuffer: 64 * 1024 * 1024,
})
if (result.error !== undefined) throw result.error
const output = result.stdout || ''
const start = output.indexOf('{')
if (start < 0) {
  console.error('verify-production-advisories: pnpm audit produced no JSON report')
  process.exitCode = 1
} else {
  const report = JSON.parse(output.slice(start))
  const advisories = Object.values(report.advisories ?? {})
  const blocking = advisories.filter(item => ['high', 'critical'].includes(item.severity))
  const unaccepted = blocking.filter(item => !allowed.has(`${item.module_name}\u0000${item.github_advisory_id}`))
  if (unaccepted.length > 0) {
    console.error(`verify-production-advisories: ${String(unaccepted.length)} new high/critical production advisory(ies) are not accepted:`)
    for (const item of unaccepted) {
      console.error(`  - ${String(item.severity)} ${String(item.module_name)} ${String(item.github_advisory_id)} ${String(item.title)}`)
    }
    process.exitCode = 1
  } else {
    console.log(`verify-production-advisories: no unaccepted high/critical production advisories (${String(blocking.length)} blocking allowed)`)
  }
}
