/**
 * Static host environment metadata helpers.
 * @module @turbo-agent/turbo-host-environment
 */

export { collectEnvironment, environmentTelemetryFields, type EnvironmentAttributes } from './environment.ts'
export { queryEnvironment, type MissingReason, type QueryOptions, type QueryResult } from './environment-query.ts'
