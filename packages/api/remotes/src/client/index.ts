/** Platform-neutral assembly of generated Host Remote contributions. */

import type { Context } from '@deepseek-ai/cordis'
import productAnalyticsRemote from '@turbo-agent/turbo-client-product-analytics/remote'
export type {} from '@turbo-agent/turbo-client-product-analytics/remote'
import agentPresetsRemote from '@turbo-agent/turbo-agent-preset-registry/remote'
import userQuestionsRemote from '@turbo-agent/turbo-user-questions/remote'
import commandsRemote from '@turbo-agent/turbo-commands/remote'
import agentTeamsRemote from '@turbo-agent/turbo-agent-team/remote'
export type {} from '@turbo-agent/turbo-agent-team/remote'
import accountRemote from '@turbo-agent/turbo-deepseek-account/remote'
import settingsControllerRemote from '@turbo-agent/turbo-api-settings-controller/remote'
import officeKitRemote from '@turbo-agent/turbo-office-kit/remote'
import goalsRemote from '@turbo-agent/turbo-goal/remote'
import scheduleRemote from '@turbo-agent/turbo-schedule/remote'
import llmRemote from '@turbo-agent/turbo-llm/remote'
import dynamicRemote from '@turbo-agent/turbo-cordis-host-runner/remote'
import pluginManagerRemote from '@turbo-agent/turbo-plugin-manager/remote'
import mcpManagerRemote from '@turbo-agent/turbo-mcp-manager/remote'
import toolResultsRemote from '@turbo-agent/turbo-client-ui-trajectory/remote'
import pluginRegistryProbeRemote from '@turbo-agent/turbo-client-ui-plugin-manager/remote'
import connectorAccountsRemote from '@turbo-agent/turbo-client-ui-connector-account/remote'
import pluginMarketRemote from '@turbo-agent/turbo-plugin-market/remote'
import actionCardsRemote from '@turbo-agent/turbo-action-cards/remote'
import pluginRecommendationsRemote from '@turbo-agent/turbo-plugin-recommendations/remote'
import pluginInventoryRemote from '@turbo-agent/turbo-host-plugin-inventory/remote'
import messageFeedbackRemote from '@turbo-agent/turbo-message-feedback/remote'
import permissionPresetsRemote from '@turbo-agent/turbo-permission-presets/remote'
import sessionFeedbackRemote from '@turbo-agent/turbo-command-feedback/remote'
import fileUploadsRemote from '@turbo-agent/turbo-client-file-upload/remote'
import fileReferencesRemote from '@turbo-agent/turbo-file-reference/remote'
import sessionReferencesRemote from '@turbo-agent/turbo-session-reference/remote'
import subagentsRemote from '@turbo-agent/turbo-subagent/remote'
import sessionStatusRemote from '@turbo-agent/turbo-client-ui-session-status/remote'
export type {} from '@turbo-agent/turbo-client-ui-session-status/remote'
import sessionRemote from '@turbo-agent/turbo-api-session-controller/remote'
import jobRemote from '@turbo-agent/turbo-api-job-controller/remote'
import workspaceRemote from '@turbo-agent/turbo-api-workspace-controller/remote'
import terminalRemote from '@turbo-agent/turbo-api-terminal-controller/remote'
import workspaceFilesRemote from '@turbo-agent/turbo-api-workspace-files/remote'
import webRemote from '@turbo-agent/turbo-web/remote'
import type { ClientRemote } from '@turbo-agent/turbo-api-gateway/client'

export type { ClientRemote } from '@turbo-agent/turbo-api-gateway/client'
export type {
  BundleDetail, BundleInfo, BundleRowInfo, ChangeResult, IncompatiblePlugin, InspectOptions, InstallBundleOptions, InstallSpecKind,
  ManagementError, PackageResult,
  PluginChange, PluginEntryId, PluginInfo, PluginInspectProblem, PluginInstallCancellation, PluginInstallFailureKind,
  PluginInstallLogChunk, PluginInstallProgress, PluginInstallRequestId, PluginRegistries, PluginSpecInspection,
  PluginUpdateProgress, PluginUpdateResult, PluginUpdateStep, PluginVersion, PluginVersionList, RegistryAttempt,
  ReadOnlyReason, Registry, RestartReason,
} from '@turbo-agent/turbo-plugin-manager/types'
export type { McpManagedServerStatus, McpManagedServerView } from '@turbo-agent/turbo-mcp-manager/types'
export type {} from '@turbo-agent/turbo-plugin-manager/remote'
export type {} from '@turbo-agent/turbo-mcp-manager/remote'
export type {} from '@turbo-agent/turbo-client-ui-plugin-manager/remote'
export type {} from '@turbo-agent/turbo-client-ui-connector-account/remote'
export type {} from '@turbo-agent/turbo-client-ui-trajectory/remote'
export type {} from '@turbo-agent/turbo-plugin-market/remote'
export type {} from '@turbo-agent/turbo-action-cards/remote'
export type {} from '@turbo-agent/turbo-plugin-recommendations/remote'
export type {
  MarketCompatibility, MarketIndexSummary, MarketInstallation, MarketInstallationStatus, MarketListingEntry, MarketListingVersion,
  MarketQuery, MarketSearchResult, MarketSort, PluginDetail, PluginDetailDocumentId, PluginDetailOrigin,
} from '@turbo-agent/turbo-plugin-market/types'
export type { PluginInventorySnapshot } from '@turbo-agent/turbo-host-plugin-inventory/types'
export type {} from '@turbo-agent/turbo-agent-preset-registry/remote'
export type {} from '@turbo-agent/turbo-user-questions/remote'
export type {} from '@turbo-agent/turbo-commands/remote'
export type {} from '@turbo-agent/turbo-web/remote'
export type {} from '@turbo-agent/turbo-api-settings-controller/remote'
export type {} from '@turbo-agent/turbo-deepseek-account/remote'
export type {} from '@turbo-agent/turbo-goal/remote'
export type {} from '@turbo-agent/turbo-schedule/remote'
export type {} from '@turbo-agent/turbo-office-kit/remote'
export type {} from '@turbo-agent/turbo-llm/remote'
export type {} from '@turbo-agent/turbo-host-plugin-inventory/remote'
export type {} from '@turbo-agent/turbo-message-feedback/remote'
export type {} from '@turbo-agent/turbo-permission-presets/remote'
export type {} from '@turbo-agent/turbo-command-feedback/remote'
export type {} from '@turbo-agent/turbo-client-file-upload/remote'
export type {} from '@turbo-agent/turbo-file-reference/remote'
export type {} from '@turbo-agent/turbo-session-reference/remote'
export type {} from '@turbo-agent/turbo-subagent/remote'
export type * from '@turbo-agent/turbo-subagent/client'
export type {} from '@turbo-agent/turbo-api-session-controller/remote'
export type * from '@turbo-agent/turbo-api-session-controller/types'
export type {} from '@turbo-agent/turbo-api-job-controller/remote'
export type * from '@turbo-agent/turbo-api-job-controller/types'
export type {} from '@turbo-agent/turbo-api-workspace-controller/remote'
export type * from '@turbo-agent/turbo-api-workspace-controller/types'
export type {} from '@turbo-agent/turbo-api-workspace-files/remote'
export type * from '@turbo-agent/turbo-api-workspace-files/types'
export type {} from '@turbo-agent/turbo-api-terminal-controller/remote'
export type * from '@turbo-agent/turbo-api-terminal-controller/types'
// The forwarded-event allowlist's selection seat: without it in the consumer's
// compilation face `TypertRemoteEvent` is `never` and every `$on` call fails.
export type { ApiRemoteForwardedEvent } from '../types.ts'
// The owner packages' client-safe `./types` exports supply the `Events`
// signatures `$on` hands to a listener, so a consumer reads the very
// declaration the Host emits rather than a flattened restatement of it.
export type {} from '@turbo-agent/turbo-commands/types'
export type {} from '@turbo-agent/turbo-web/types'
export type {} from '@turbo-agent/turbo-cordis-host-runner/types'
export type {} from '@turbo-agent/turbo-credentials/types'
export type {} from '@turbo-agent/turbo-llm/types'
export type {} from '@turbo-agent/turbo-agent-preset-registry/types'
export type {} from '@turbo-agent/turbo-permission-presets/types'
export type {} from '@turbo-agent/turbo-settings/types'
export type {} from '@turbo-agent/turbo-user-approval/types'
export type {} from '@turbo-agent/turbo-user-questions/types'
export type {} from '@turbo-agent/turbo-api-session-controller/types'

/**
 * The carrier's Client-facing types, re-exported so a business package names one
 * assembly package instead of both this facade and the Connection plugin. Type-only:
 * the carrier's runtime values stay behind their own module edge.
 */
export type {
  ConnectionHandle, ConnectionSinks, ContentBlock,
  MessageId,
  RpcId, RpcRequest, RpcResponse, RpcResult, SessionId,
  StreamChunk,
} from '@turbo-agent/turbo-client-connection/client'
export type {} from '@turbo-agent/turbo-api-gateway/client'
export type {} from '@turbo-agent/turbo-cordis-host-runner/remote'

// The payload vocabulary of the selected namespaces, re-exported so a Client
// contribution can name what it sends and receives without importing a Host
// package: this assembly is the one place both planes legitimately meet.
export type {
  ApprovalRequestId,
  CordisHalfState,
  CordisDynamicPackageId,
  CordisDynamicPluginId,
  CordisDynamicPluginRunId,
  CordisDynamicRunMode,
  CordisInspectMethodManifest,
  CordisInspectPlatform,
  CordisInspectProviderManifest,
  CordisInspectProviderView,
  CordisInspectQueryRequest,
  CordisInspectQueryResolution,
  CordisInspectQueryResolved,
  CordisInspectRequestId,
  CordisInspectResolveAck,
  CordisRunDiagnostic,
  CordisRunStatus,
  DynamicCordisClientSource,
  DynamicCordisHostHalfResult,
  DynamicCordisInventoryRow,
  DynamicCordisInvokeResult,
  DynamicCordisPackage,
  DynamicCordisRequestResolved,
  DynamicCordisResolveAck,
  DynamicCordisRetracted,
  DynamicCordisRunRequest,
  DynamicCordisRunResolution,
  DynamicCordisRunAttempt,
  DynamicCordisRunResponse,
  DynamicCordisStopResponse,
  DynamicCordisUndefineReceipt,
  RequestRunOutcome,
} from '@turbo-agent/turbo-cordis-host-runner/types'
// Credential state vocabulary for the credentials namespace (values never ride it).
export type { CredentialInfo } from '@turbo-agent/turbo-credentials/types'
// Redacted namespace vocabulary for the settings namespace (secrets never ride
// it). It travels with its seam, whose `./types` the Client face already reads.
export type {
  SettingsDescribeValue, SettingsNamespaceView, SettingsPathOpView, SettingsSecretView,
} from '@turbo-agent/turbo-settings/types'
// Provider registry and discovery vocabulary for the llm namespace.
export type {
  LlmConfigurableProvider, LlmDiscoveredModel,
  LlmModelDiscoveryRequest, LlmNativeAuth, LlmProviderInfo,
} from '@turbo-agent/turbo-llm/types'
// Reference-discovery result vocabulary for the fileReferences and
// sessionReferenceResolver namespaces.
export type { FileReferenceCandidate } from '@turbo-agent/turbo-file-reference/types'
export type { SessionReferenceMentionCandidate } from '@turbo-agent/turbo-session-reference/types'

// The Remote failure vocabulary, re-exported so business packages keep naming
// this assembly alone. Types only: a value export would make spec imports load
// this module's owner /remote artifacts; specs take RemoteError from
// dsh-client-test-runtime instead.
export type {
  RemoteErrorCode, RemoteErrorDetailsMap, RemoteFailure, RemoteResult,
} from '@turbo-agent/turbo-typert-protocol'
export type { RemoteHostFacts } from '@turbo-agent/turbo-api-gateway/client'

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** Generated Remote namespaces selected by this Client assembly. */
    remote: ClientRemote
  }
}

/** Required service: the typed Client Remote contribution mount. */
export const inject = ['remote']

/**
 * Mount the Host capabilities explicitly selected for this Client assembly.
 * @param ctx - Client Cordis root carrying the typed API service.
 * @returns disposer after every selected Remote namespace is ready.
 */
export async function apply(ctx: Context): Promise<() => Promise<void>> {
  const disposers: Array<() => Promise<void>> = []
  try {
    for (const contribution of [
      productAnalyticsRemote, agentPresetsRemote, commandsRemote, agentTeamsRemote, settingsControllerRemote, accountRemote,
      goalsRemote, llmRemote, dynamicRemote, scheduleRemote,
      pluginInventoryRemote, pluginManagerRemote, mcpManagerRemote, pluginMarketRemote, pluginRegistryProbeRemote,
      connectorAccountsRemote,
      toolResultsRemote,
      messageFeedbackRemote, sessionFeedbackRemote,
      fileUploadsRemote, fileReferencesRemote, sessionReferencesRemote,
      permissionPresetsRemote, subagentsRemote, sessionRemote, sessionStatusRemote, jobRemote,
      workspaceRemote, workspaceFilesRemote, terminalRemote,
      officeKitRemote, userQuestionsRemote, webRemote, actionCardsRemote, pluginRecommendationsRemote,
    ]) {
      disposers.push(await ctx.remote.$mount(contribution))
    }
  } catch (error) {
    for (const dispose of disposers.reverse()) await dispose()
    throw error
  }
  // Unwound in reverse mount order, so a namespace never outlives one mounted
  // after it.
  return async () => {
    for (const dispose of disposers.reverse()) await dispose()
  }
}
