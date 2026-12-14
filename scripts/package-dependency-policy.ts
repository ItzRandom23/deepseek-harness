/** Explicit exceptions and Host packages for the published dependency policy. */

/** Packages treated as Client/Host packages without declaring `dsh.client`. */
const CLIENT_FACE_INCLUDE: readonly string[] = []

/** Packages exempted from automatic Client/Host treatment despite declaring `dsh.client`. */
const CLIENT_FACE_EXCLUDE: readonly string[] = [
  '@turbo-agent/turbo-api-session-controller',
  '@turbo-agent/turbo-api-workspace-controller',
]

/** Host-only packages whose peer relays are deliberately flattened. */
const HOST_DEPENDENCY_PACKAGES: readonly string[] = [
  '@turbo-agent/turbo-llm',
  '@turbo-agent/turbo-session',
  '@turbo-agent/turbo-session-store',
]

/** Required peers whose Host imports are type-only: Cordis services, and packages whose types a published declaration exposes. */
const REQUIRED_SERVICE_PEERS = {
  '@turbo-agent/turbo-api-terminal-controller': ['@turbo-agent/turbo-subprocess'],
  // Not a service: the published Session event types are built from dsh-llm message types, which must resolve
  // wherever dsh-session is installed.
  '@turbo-agent/turbo-session': ['@turbo-agent/turbo-llm'],
  // The published Session construction signatures name Session data types, which must resolve wherever
  // session-store is installed.
  '@turbo-agent/turbo-session-store': ['@turbo-agent/turbo-session-data'],
} as const satisfies Readonly<Record<string, readonly string[]>>

/** Development-only package relationships not represented by source imports. */
const CONFIGURATION_ONLY_DEV_DEPENDENCIES = {
  '@turbo-agent/turbo-client-locale': ['@turbo-agent/turbo-api-remotes'],
  '@turbo-agent/turbo-client-ui-conversation': [
    '@turbo-agent/turbo-api-remotes',
    '@turbo-agent/turbo-client-ui-workspace',
  ],
  '@turbo-agent/turbo-client-ui-model-selection': ['@turbo-agent/turbo-client-ui-input-trigger'],
  '@turbo-agent/turbo-client-ui-sidebar': ['@turbo-agent/turbo-client-ui-workspace'],
  '@turbo-agent/turbo-client-ui-subagent': ['@turbo-agent/turbo-client-ui-input-trigger'],
  '@turbo-agent/turbo-client-ui-theme': ['@turbo-agent/turbo-api-remotes'],
  '@turbo-agent/turbo-client-ui-tool': ['@turbo-agent/turbo-api-remotes'],
} as const satisfies Readonly<Record<string, readonly string[]>>

/**
 * Host imports each package's build inlines into its published library. Neither npm consumers nor the
 * Python runtime deploy resolve them from node_modules, so they stay in devDependencies; an entry
 * presumes the package's tsdown configuration keeps inlining it.
 */
const BUNDLED_HOST_IMPORTS = {
  '@turbo-agent/turbo-experimental-liveshare': [
    'mdast-util-from-markdown',
    'mdast-util-gfm',
    'mdast-util-math',
    'micromark-extension-gfm',
    'micromark-extension-math',
  ],
} as const satisfies Readonly<Record<string, readonly string[]>>

/** Workspace packages whose complete runtime surface is safe across duplicate installations. */
const DUPLICATE_SAFE_PACKAGES: readonly string[] = [
  '@turbo-agent/turbo-brand',
  '@turbo-agent/turbo-lazy-require',
  '@turbo-agent/turbo-typert-protocol',
  '@turbo-agent/turbo-util-code-language',
  '@turbo-agent/turbo-util-crypto',
  '@turbo-agent/turbo-util-text-search',
  '@turbo-agent/turbo-util-values',
]

/**
 * Runtime exports whose values remain valid when npm installs another package copy.
 * New entries are forbidden by default. Automated agents must not add an
 * exception; every addition requires explicit human review and a dedicated,
 * prominent heading in the pull request description.
 */
const SAFE_HOST_DEPENDENCY_EXPORTS = {
  '@turbo-agent/turbo-atomic-write': ['withFileLock', 'writeFileAtomic'],
  '@turbo-agent/turbo-deque': ['Deque'],
  // Pure rendering of the caller's own value; no shared class identity or module state.
  '@turbo-agent/turbo-error': ['errorMessage'],
  // Each consumer defines its own file operations over its own registry instance; nothing shares identity.
  '@turbo-agent/turbo-fs-exec-host': ['ExecHostFiles'],
  // Builds a dispatcher from the resolved proxy policy; the caller owns and closes it.
  '@turbo-agent/turbo-http-proxy': ['createRouteDispatcher'],
  // Stateless host metadata reads over node:os and fixed system commands; each call owns its child processes.
  '@turbo-agent/turbo-host-environment': ['collectEnvironment'],
  // Only read the caller's Context or make structural calls on the caller's launch snapshot; the fallback creates a
  // plain object on the spot, and neither function checks class identity or keeps module state.
  '@turbo-agent/turbo-launch-environment': ['launchEnvironmentOf', 'launchedThroughSsh'],
  // The Liveshare wire codec and identity helpers are stateless functions over caller-owned values.
  '@turbo-agent/turbo-experimental-liveshare-protocol': [
    'LIVESHARE_CAPABILITIES', 'LIVESHARE_PROTOCOL_VERSION', 'parseRelayFrame', 'parseShareAccessState',
    'parseTunnelWorkerCommand', 'parseTunnelWorkerEvent', 'rawText', 'sendFrame', 'unsupportedFrameRefusal',
    'viewerRequestFields', 'identityFromKey', 'identityKeyOf',
  ],
  // The shipped profile templates are plain data; a consumer reads their bundle names only.
  '@turbo-agent/turbo-official-bundles': ['PROFILE_TEMPLATES'],
  // Messages and assembled blocks are plain data. Each caller owns its assembler.
  '@turbo-agent/turbo-llm': ['BlockAssembler', 'callConfigEquals', 'createUserMessage'],
  '@turbo-agent/turbo-session-format': ['sessionFormatLogFilename'],
  // A string constant: the error code a kernel read reports for an unregistered state key.
  '@turbo-agent/turbo-session-data': ['SESSION_STATE_UNREGISTERED'],
  '@turbo-agent/turbo-storage-domain': ['defineDomain'],
  '@turbo-agent/turbo-timeout': ['MAX_TIMER_DELAY_MS'],
  // Both operate only on the caller's subprocess service and handle; the module memoizes only the binary path.
  '@turbo-agent/turbo-util-ripgrep': ['readRipgrepLines', 'spawnRipgrep'],
  '@deepseek-ai/schemastery': ['default'],
} as const satisfies HostDependencyExports

/** Runtime exports that require every consumer to resolve the provider's shared peer instance. */
const PEER_REQUIRED_HOST_EXPORTS = {
  // Agent notifications must use the installed Agent and scope dispatch implementation; a side conversation's
  // setup installs model selection into the installed Agent scope.
  '@turbo-agent/turbo-agent': ['emitAgentEvent', 'installModelSelection'],
  // File queries and launches use the Host's installed desktop integration.
  '@turbo-agent/turbo-native-command': [
    'canOpenNativePath', 'nativeFileManager', 'nativeFileApplications', 'openNativeFileApplication',
    'openNativeAssociatedPath', 'revealNativePath',
  ],
  // Profile settings must match the installed Node provider's configuration schema.
  '@turbo-agent/turbo-ptc-runtime-node/configuration': ['resolvePersistentExecution'],
  // CUA mounts the installed provider and shares registry error classes with PTC.
  '@turbo-agent/turbo-ptc-runtime-node': ['default'],
  '@turbo-agent/turbo-tool-registry-ptc': ['PtcToolRegistry'],
  // CUA checks UserQuestionError and preserves AttachmentError from image admission; longEdgeDimensions is pure
  // arithmetic that rides the same peer.
  '@turbo-agent/turbo-attachment': ['admitEncodedImages', 'longEdgeDimensions'],
  '@turbo-agent/turbo-user-questions': ['UserQuestionError'],
  // The tool registry and every subclass rely on `instanceof` against one HarnessError class.
  '@turbo-agent/turbo-error': ['HarnessError'],
  // The Remote plugin uses the injected credential service; its key helper follows that peer.
  '@turbo-agent/turbo-credentials': ['credentialKey'],
  // The two login issuers share the directory's display fields and requested browser hints.
  '@turbo-agent/turbo-device-hub/identity': ['newDeviceId', 'readBrowserDeviceDetails', 'BROWSER_DEVICE_HINTS'],
  // `instanceof` checks need the translator's own class instance.
  '@turbo-agent/turbo-experimental-translator': ['TranslationError'],
  // Stateless; a safe classification would turn the forge panel's forge and worktree peers into dependencies.
  '@turbo-agent/turbo-experimental-forge': ['changeRequestKey'],
  '@turbo-agent/turbo-experimental-worktree': ['generatedWorktreeName', 'CREATED_RECORD', 'createdWorktreeSchema'],
  // Stateless; the injected WebServer remains a peer. The adaptive directory picker's boot resolution hands only a
  // scalar address text to isLoopbackHost, a pure predicate; it shares no WebServer instance through it.
  '@turbo-agent/turbo-host-webserver': ['isLoopbackHost', 'normalizeBindAddress'],
  // A server saved from the Connectors form must match the installed MCP manager's server row schema.
  '@turbo-agent/turbo-mcp-manager/server': ['Config'],
  // The IM bot page maps connector failures with `instanceof ImConnectorError`; Status is a stateless constant of the
  // IM core peer the connector already requires.
  '@turbo-agent/turbo-im-connector': ['ImConnectorError'],
  '@deepseek-ai/cordis-plugin-im-core': ['Status'],
  // The forge panel matches ctx.fs failures with `instanceof FsError`.
  '@turbo-agent/turbo-fs': ['FsError'],
  '@turbo-agent/turbo-scope': ['carrierKeyOf', 'createScope', 'scopeChainOf', 'scopeOf', 'scopeTarget'],
  // The DeepSeek chat importer writes its seed header with the installed Session format version.
  // The side conversation's fork seed and offsets follow the installed Session log's event validation.
  // The Session Store declares the definition package as a peer: it checks, folds, and forks logs with the installed copy.
  '@turbo-agent/turbo-session': [
    'SESSION_FORMAT_VERSION', 'SessionLogOffset', 'buildForkSeed',
    'MESSAGE_PROJECTION_EVENT_TYPES', 'SessionSeq', 'assertSourceEventReferences', 'checkSessionLog',
    'deriveEventMessage', 'needsInheritedSeedMarker', 'validateSessionEventData', 'validateSurfaceMetadata',
  ],
  // appendPluginRecord writes through the Session class's private log; pluginRecordOf is stateless.
  // The DeepSeek chat importer validates its seed with the installed Session log validation before storing it.
  '@turbo-agent/turbo-session-store': ['appendPluginRecord', 'pluginRecordOf', 'validateSessionLog'],
  '@turbo-agent/turbo-session-persistence': ['SessionPersistenceNotFoundError'],
  // The side conversation's fork matches a missing source with `instanceof` against the installed query's error class.
  '@turbo-agent/turbo-session-query': ['SessionQueryError'],
  // Imported titles follow the installed title service's normalization.
  '@turbo-agent/turbo-session-title': ['normalizeSessionTitle'],
  // Error classes have instance identity; CUA and Liveshare throw the registry's own copy so `instanceof` against it matches.
  '@turbo-agent/turbo-tools': ['defineTool', 'ToolArgsError', 'ToolContextUnavailableError', 'RUN_CODE_NAME'],
  // Readers recognize a deadline's TimeoutReason only by `instanceof` against their own copy.
  '@turbo-agent/turbo-timeout': ['deadline', 'timeoutOf'],
  // Imported web tool results must render exactly like the installed web tools' results and cards.
  '@turbo-agent/turbo-tool-web': ['fetchMetaFromValue', 'formatFetchOutput', 'formatSearchOutput', 'searchMetaFromValue'],
} as const satisfies HostDependencyExports

/** Exact import specifier to reviewed runtime exports. */
type HostDependencyExports = Readonly<Record<string, readonly string[]>>

/** Complete configurable input to package dependency classification. */
export interface PackageDependencyPolicy {
  readonly clientFaceInclude: readonly string[]
  readonly clientFaceExclude: readonly string[]
  readonly hostPackages: readonly string[]
  readonly requiredServicePeers?: Readonly<Record<string, readonly string[]>>
  readonly configurationOnlyDevDependencies: Readonly<Record<string, readonly string[]>>
  readonly bundledHostImports: Readonly<Record<string, readonly string[]>>
  readonly duplicateSafePackages?: readonly string[]
  readonly safeHostDependencyExports: HostDependencyExports
  readonly peerRequiredHostExports: HostDependencyExports
}

/** Repository dependency policy consumed by verification and benchmarking. */
export const PACKAGE_DEPENDENCY_POLICY: PackageDependencyPolicy = {
  clientFaceInclude: CLIENT_FACE_INCLUDE,
  clientFaceExclude: CLIENT_FACE_EXCLUDE,
  hostPackages: HOST_DEPENDENCY_PACKAGES,
  requiredServicePeers: REQUIRED_SERVICE_PEERS,
  configurationOnlyDevDependencies: CONFIGURATION_ONLY_DEV_DEPENDENCIES,
  bundledHostImports: BUNDLED_HOST_IMPORTS,
  duplicateSafePackages: DUPLICATE_SAFE_PACKAGES,
  safeHostDependencyExports: SAFE_HOST_DEPENDENCY_EXPORTS,
  peerRequiredHostExports: PEER_REQUIRED_HOST_EXPORTS,
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Whether a package manifest declares a dynamically loaded Client entry. */
export function hasClientDeclaration(dshField: unknown): boolean {
  return isRecord(dshField) && Object.hasOwn(dshField, 'client')
}
