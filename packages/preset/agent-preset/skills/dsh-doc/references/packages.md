# Loadable Harness plugin packages

This file is GENERATED from workspace manifests (`scripts/gen-plugin-packages.ts`) and verified fresh by `pnpm run verify-plugin-packages` (part of `doc-sync`); do not edit it by hand.

Every package below exports a Cordis plugin that a bundle patch can name in a Loader row. `Config` marks packages whose row accepts a `config` mapping; read the mounted schema from `Config.listConfigs` through `cordis_inspect` (filter by `name`, then query the `entry` id) when available, otherwise from the package README. Packages under `experimental` are pre-stable.

## account

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-deepseek-account` | yes | Sign in to DeepSeek and manage account credentials and notifications |
| `@turbo-agent/turbo-deepseek-auth` | no | DeepSeek request authentication (ctx.deepseekAuth): choose between the API key and the account sign-in for one DeepSeek API request and release its headers |
| `@turbo-agent/turbo-deepseek-chat-import` | yes | Import DeepSeek chat exports as stored Sessions in a chosen Workspace |

## acp

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-acp` | yes | Automation-only Agent Client Protocol server for driving Turbo Agent agents over JSON-RPC stdio |

## api

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-api-gateway` | yes | Typert Remote Host dispatcher and Client API endpoint |
| `@turbo-agent/turbo-api-job-controller` | yes | Job Remote observation stream and the reference-counted client job-output service |
| `@turbo-agent/turbo-api-remote-access` | no | Method-level Remote access control for non-owner Peers and the per-Peer access snapshot |
| `@turbo-agent/turbo-api-remotes` | no | Remote BFF assembly for application-selected Host capabilities |
| `@turbo-agent/turbo-api-session-controller` | yes | Session Remote commands, cold reads, and live control transport |
| `@turbo-agent/turbo-api-settings-controller` | yes | Remote owner for the configuration surfaces over the settings-domain seams |
| `@turbo-agent/turbo-api-terminal-controller` | yes | Session-owned interactive terminals with shell discovery, screen recovery and typed Remote control |
| `@turbo-agent/turbo-api-workspace-controller` | yes | Workspace Remote commands and reconnect-safe state transport |
| `@turbo-agent/turbo-api-workspace-files` | yes | Workspace file service and Client resource provider: bounded reads, directory listing, and live metadata over the workspaceFiles Remote namespace, plus verified native desktop opening over desktopFiles |

## attachment

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-attachment-local` | yes | Private content-addressed DSH_HOME attachment storage |

## boot

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-config-editor` | no | Persist plugin configuration through profile patches and Loader reconciliation |
| `@turbo-agent/turbo-hmr` | yes | Coordinated module and profile configuration hot reload |
| `@turbo-agent/turbo-plugin-manager` | yes | Current-profile plugin and bundle management shared by dsh CLI, Web and agent tools |
| `@turbo-agent/turbo-plugin-market` | yes | Configured plugin market indexes for the Web Discover page and the plugin_market agent tool |
| `@turbo-agent/turbo-remote-config` | yes | Periodic remote configuration retrieval with persistent validated snapshots |

## browser-use

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-browser-use` | no | Exclusive named browser-use provider registration |

## bundle

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-acp-app` | no | The dsh ACP profile bundle: automation-only JSON-RPC stdio and process lifecycle over dsh-base |
| `@turbo-agent/turbo-headless` | yes | The dsh one-shot bundle: a direct core Agent/Session runner over dsh-base with no Host, HTTP, or browser layer |
| `@turbo-agent/turbo-sdk-app` | yes | The dsh SDK profile bundle: stdio JSON-RPC serving and process lifecycle over dsh-base |
| `@turbo-agent/turbo-web-app` | yes | The dsh browser-surface bundle: the web patch layer over dsh-base plus the runtime glue plugin (frontend dist serving, bash runtime variables, URL line) |

## client

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-client-config` | no | Types of browser-synced plugin configuration |
| `@turbo-agent/turbo-client-connection` | yes | Authenticated RPC transport and generation lifecycle |
| `@turbo-agent/turbo-client-file-upload` | no | Agent-scoped browser file upload, streaming intake, and staged receipt service |
| `@turbo-agent/turbo-client-hmr` | yes | Web client graph and rebuilt-bundle delivery over an authenticated Remote stream |
| `@turbo-agent/turbo-client-locale` | no | Locale plugin: Host-backed preference, extensible language catalog, browser fallback, and typed built-in dictionaries |
| `@turbo-agent/turbo-client-modules` | no | Client module system, dual-face: node half composes the __DSH_BOOT__ entry graph (incremental dsh.client scan, bundle route, index tap, webPlugins service); browser half is the lazy-CJS module table the vendored cordis Loader consumes as its internal seam |
| `@turbo-agent/turbo-client-product-analytics` | yes | Desktop product event collection and authenticated Host reporting |
| `@turbo-agent/turbo-client-remote-connection` | yes | QR login, private login links, and owner-approved browser pairing |
| `@turbo-agent/turbo-client-resources` | no | Unified client resource model: protocol-registered providers turn URL addresses into live values, consumed through the useResource global standard hook |
| `@turbo-agent/turbo-client-script-realm` | no | Direct-reference script environments and Cordis-owned provider registration |
| `@turbo-agent/turbo-client-script-realm-iframe` | no | Optional iframe ScriptRealm provider |
| `@turbo-agent/turbo-client-shortcuts` | yes | Application keyboard command registry and physical-key routing |
| `@turbo-agent/turbo-client-ui-account-notifications` | yes | Display account notifications and refresh localized content |
| `@turbo-agent/turbo-client-ui-action-cards` | no | Action cards below completed answers: the shared card frame, kind bodies and the layer that hides the answer blocks offering them |
| `@turbo-agent/turbo-client-ui-agent-preset` | no | Agent-preset surfaces: the default for later sessions, this session's seat, and the composition editor |
| `@turbo-agent/turbo-client-ui-agent-team` | no | Web shared task board for a subagent tree |
| `@turbo-agent/turbo-client-ui-approval` | no | Approval composer takeover over the scoped Remote Event waterfall |
| `@turbo-agent/turbo-client-ui-attachment` | no | Dynamic attachment presentation plugin for conversation input, message-image, and trajectory image slots |
| `@turbo-agent/turbo-client-ui-brand-official` | no | Official Turbo Agent brand artwork and click-triggered home background |
| `@turbo-agent/turbo-client-ui-chat` | no | Chat Conversation target, node definitions, renderers, and details surface |
| `@turbo-agent/turbo-client-ui-commands` | no | Client command surface: global directory cache, '/' source, three command UI kinds, popupSelect registry |
| `@turbo-agent/turbo-client-ui-connector-account` | no | Connector account surfaces: the Host registry CLI app plugins and MCP connectors register their accounts with, and the Plugins page section, title tag, activation prompt, and notices it serves over one Remote |
| `@turbo-agent/turbo-client-ui-context-menu` | yes | Typed, plugin-extensible context menus with captured targets and shared Web presentation |
| `@turbo-agent/turbo-client-ui-conversation` | no | Target-neutral Conversation assembly, shell, composer, queue, and view navigation |
| `@turbo-agent/turbo-client-ui-creation-recommendations` | no | Body of the personalized page card: location choice, creation progress, Undo and Restore |
| `@turbo-agent/turbo-client-ui-deliverables` | no | Changed-files card with per-file comparison tabs, delivery cards, and clickable final-response file references for Web |
| `@turbo-agent/turbo-client-ui-device-info` | no | On-demand browser device information from User-Agent and browser APIs |
| `@turbo-agent/turbo-client-ui-directory-picker-browse` | no | In-app directory browsing surface: provider of the `directory.browser.web` Component Factory, rendering the host's listing and creation primitives |
| `@turbo-agent/turbo-client-ui-directory-picker-native` | no | Native directory-picker surface: provider of the `directory.browser.native` Component Factory, a renderless driver of the local Desktop or Host OS chooser |
| `@turbo-agent/turbo-client-ui-dockkit` | no | Docking layout kit: split-tree engine with invertible operations, and the React components that render and drive it (zero cordis) |
| `@turbo-agent/turbo-client-ui-entry-customization` | no | Customize plugin entries in the left sidebar, conversation views, and right sidebar, and quickly create new plugins. |
| `@turbo-agent/turbo-client-ui-file-actions` | no | Original-file saving and image clipboard actions for Web and Desktop |
| `@turbo-agent/turbo-client-ui-file-drag` | no | Application-owned file drag transfers and localized failure feedback |
| `@turbo-agent/turbo-client-ui-goal` | no | Session goal surface: GoalBar docked above the composer, read from the goal session projection |
| `@turbo-agent/turbo-client-ui-input-trigger` | no | Input trigger pipeline: '/' and '@' detection, candidate menu, pick routing to registered sources |
| `@turbo-agent/turbo-client-ui-jobs` | no | Session panel background-job list with on-demand streaming record panels |
| `@turbo-agent/turbo-client-ui-layout` | no | Shell plugin: three-column AppFrame with drag handles, ctx.layout viewing-state service (navigation + panels) |
| `@turbo-agent/turbo-client-ui-message-feedback` | no | The Web feedback surface: per-message Like/Dislike in the assistant-message action strip and the feedback dialog behind both ratings and /feedback, backed by the messageFeedback and sessionFeedback Host Remotes |
| `@turbo-agent/turbo-client-ui-model-selection` | no | Model selection over the shared model catalog, Session projection, and session.selectModel |
| `@turbo-agent/turbo-client-ui-open-in-app` | no | Session application submenus and native opening controls for directories and previewed files |
| `@turbo-agent/turbo-client-ui-permission-presets` | no | Permission surfaces: a new-session default in General settings and a current-session /permission popup over the permissions projection |
| `@turbo-agent/turbo-client-ui-plan` | no | Plan mode controls, persistent transcript plan cards, and sidebar Markdown previews |
| `@turbo-agent/turbo-client-ui-plugin-manager` | yes | Plugin management for the dsh web client: the sidebar Plugins panel installs, enables, disables, retries, and composes installed plugin packages |
| `@turbo-agent/turbo-client-ui-plugin-market` | no | Discover tab of the dsh web Plugins page: browse configured plugin market indexes and install their bundles |
| `@turbo-agent/turbo-client-ui-plugin-recommendations` | no | Official plugin card body with catalog text and enabling |
| `@turbo-agent/turbo-client-ui-primitives` | no | Pure React atoms for the dsh web UI: controls, icons, markdown, and JSON inspectors (zero cordis) |
| `@turbo-agent/turbo-client-ui-react` | no | React, React DOM, and TanStack Virtual, provided to the browser module table by one replaceable row |
| `@turbo-agent/turbo-client-ui-reference` | no | Unified Web @file and @session reference source |
| `@turbo-agent/turbo-client-ui-renderer` | no | Browser UI renderer: React slot bindings, ctx.uiRenderer, and the assembled application root |
| `@turbo-agent/turbo-client-ui-responsive` | no | Window media-query answers and mobile-device detection for every Web Client Slot component |
| `@turbo-agent/turbo-client-ui-schedule` | no | Host task management page and Session reminder catalog |
| `@turbo-agent/turbo-client-ui-secret-mask` | no | Web display masking for recognized credentials in sent user text |
| `@turbo-agent/turbo-client-ui-session` | no | Session Controller adapter for React and session-scoped slots |
| `@turbo-agent/turbo-client-ui-session-panel` | no | Floating Session panel opened from the Session header, composed of sections that plugins register |
| `@turbo-agent/turbo-client-ui-session-status` | no | Client Session status table over Host reading records: running state, the effective pending interaction, and read or unread reminders shared by clients of one Host |
| `@turbo-agent/turbo-client-ui-settings` | no | Settings domain base plugin: shared configuration forms and the canonical settings slot-type contract |
| `@turbo-agent/turbo-client-ui-settings-account` | yes | Manage DeepSeek login and open Platform billing pages |
| `@turbo-agent/turbo-client-ui-settings-agent-loop` | no | Settings page of the agent loop on the dsh web client's Plugins page: the parallel tool-call cap of the agent-loop namespace |
| `@turbo-agent/turbo-client-ui-settings-general` | no | Settings ownerless-copy and product onboarding plugin: the General section, shell trigger/header chrome content, settings dictionaries, and the versioned welcome notice |
| `@turbo-agent/turbo-client-ui-settings-models` | yes | Models settings and shared product-onboarding dialogs over existing settings and credential joins |
| `@turbo-agent/turbo-client-ui-settings-session-log` | no | General settings control for Session-log upload with DeepSeek API requests |
| `@turbo-agent/turbo-client-ui-settings-shell` | no | Settings page of the shell executor on the dsh web client's Plugins page: the command timeout and the per-stream output cap of the shell namespace |
| `@turbo-agent/turbo-client-ui-settings-subagent` | no | Settings page of Subagent delegation on the dsh web client's Plugins page: recursion depth, parallel capacity, the default Subagent model, and the models agents may choose for subagents |
| `@turbo-agent/turbo-client-ui-settings-web-search` | no | Settings page for web search and fetch on the dsh web client's Plugins page: the Search and Fetch provider menus, the DeepSeek Search API result count, DeepSeek Search and Fetch API billing, and legacy Messages search settings |
| `@turbo-agent/turbo-client-ui-shortcuts` | no | Keyboard shortcut reference, recording, and local preference editing |
| `@turbo-agent/turbo-client-ui-sidebar` | no | Sidebar plugin: session multi-level tree, search, grouping, state dots |
| `@turbo-agent/turbo-client-ui-sidebar-browser` | no | Sandboxed Web browser tabs for the right Sidebar |
| `@turbo-agent/turbo-client-ui-sidebar-documentpreview` | yes | Extensible Sidebar previews for Office documents, spreadsheets, Markdown, code, images, PDF, HTML, and plain text |
| `@turbo-agent/turbo-client-ui-sidebar-files` | no | The workspace files page and one workspace directory tree per pane beside docked and floating file previews, listed lazily over the workspaceFiles Remote namespace |
| `@turbo-agent/turbo-client-ui-sidebar-right` | no | Right Sidebar: the docking surface's session-bound state, its panel and header expand control, and the navigation service over it |
| `@turbo-agent/turbo-client-ui-sidebar-terminal` | no | Interactive shell tabs for the right Sidebar |
| `@turbo-agent/turbo-client-ui-skill` | no | Web skill references and the dedicated skill tool row |
| `@turbo-agent/turbo-client-ui-slots` | no | Slot registry pure core: typed ordinary Slots and reusable Component Factories, derived props, Store seats, and renderer installation |
| `@turbo-agent/turbo-client-ui-subagent` | no | Subagent conversation catalog, continuation routing UI, and '@' reference source |
| `@turbo-agent/turbo-client-ui-theme` | yes | Theme plugin: Host bootstrap for the pre-plugin palette; ThemeRuntime for light/dark/system state and icon replacements; --dsw-* token styles and Appearance settings row |
| `@turbo-agent/turbo-client-ui-tool` | no | Client Tool call-tree renderer and keyed per-tool presentation slot |
| `@turbo-agent/turbo-client-ui-trajectory` | yes | Trajectory event ledger and timing overview with live tool-result inspection |
| `@turbo-agent/turbo-client-ui-user-questions` | no | Web ask_user_question composer takeover and plan-review presentation UI |
| `@turbo-agent/turbo-client-ui-workflow-run` | no | Durable workflow-run Conversation Node and nested member disclosure for dsh web |
| `@turbo-agent/turbo-client-ui-workspace` | no | Workspace picker plugin: one WorkspacePicker registered into the sidebar and empty-state workspace slots |

## compaction

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-command-compact` | no | Human-facing slash command for explicit session compaction |
| `@turbo-agent/turbo-compaction-basic` | yes | Token-meter-driven compaction policy and LLM summarization backend for the Turbo Agent |
| `@turbo-agent/turbo-compaction-image-offload` | no | Durable image offload for image-capable routes: replace over-budget request images with placeholders and retry |
| `@turbo-agent/turbo-compaction-tool-result-pruner` | yes | Replay-safe model-free head/middle/tail pruning for tool-result surface nodes |

## computer-use

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-computer-use` | no | Exclusive named computer-use provider registration |

## connector

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-cli-account` | yes | Host Service of CLI app plugins: each plugin registers its third-party CLI and account, and the Service gives the model the CLI's absolute path, runs one account operation at a time, and shows the account on the Plugins page |
| `@turbo-agent/turbo-dingtalk` | yes | DingTalk plugin: the official dws CLI with its skills, and sign-in from the Plugins page |
| `@turbo-agent/turbo-feishu` | yes | Feishu plugin: the official lark-cli with its embedded skills, and account connection from the Plugins page |
| `@turbo-agent/turbo-linear` | yes | Linear plugin: Linear's hosted MCP server, authorized through the shared MCP manager |
| `@turbo-agent/turbo-notion` | yes | Notion plugin: Notion's hosted MCP server, authorized through the shared MCP manager |
| `@turbo-agent/turbo-tencent-docs` | yes | Tencent Docs plugin: Tencent Docs' hosted MCP server, authorized through the shared MCP manager |
| `@turbo-agent/turbo-tencent-meeting` | yes | Tencent Meeting plugin: the official tmeet with its skill, and account connection from the Plugins page |
| `@turbo-agent/turbo-upstream-skills` | yes | Host Service of CLI app plugins: each plugin registers its entry skill and a pinned directory of the vendor's GitHub repository, and the Service downloads that directory into the DSH cache and lists the entry skill over it |
| `@turbo-agent/turbo-wecom` | yes | WeCom plugin: the official wecom-cli with its skills, and authorization from the Plugins page |

## context

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-agent-instructions` | yes | Workspace context loader for AGENTS.md/CLAUDE.md instruction files |
| `@turbo-agent/turbo-file-reference-local` | yes | Local-filesystem ctx.fileReferences provider with bounded fuzzy indexes |
| `@turbo-agent/turbo-harness-dev-context` | no | Model context naming the Turbo Agent checkout and Web GUI URL without letting either change the system prompt |
| `@turbo-agent/turbo-latest-reminder` | yes | Durable per-turn user metadata in the DeepSeek chat application's reminder format |
| `@turbo-agent/turbo-session-reference` | yes | Cross-session snapshot references and durable untrusted model context (ctx.sessionReferenceResolver) |
| `@turbo-agent/turbo-time-context` | yes | Durable per-step context with the current time and elapsed time |
| `@turbo-agent/turbo-tmux-context` | yes | Opt-in durable per-step context with this agent's tmux pane and window location |
| `@turbo-agent/turbo-working-directory-context` | no | Required runtime context naming the Session's current working directory |

## core

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-agent` | no | Agent interface, registry, initiator scope, and event vocabulary for the Turbo Agent |
| `@turbo-agent/turbo-agent-default-model` | yes | Default model selection shared by Agent entry points |
| `@turbo-agent/turbo-agent-loop` | yes | The concrete agent loop plugin for the Turbo Agent |
| `@turbo-agent/turbo-agent-tool-presentation` | yes | Deprecated tool presentation selector; use dsh-tool-registry-native or dsh-tool-registry-ptc directly |
| `@turbo-agent/turbo-session-store` | no | Event-sourced session store for the Turbo Agent: the plugin that provides ctx.sessions |
| `@turbo-agent/turbo-system-prompt` | yes | System prompt assembly registry for the Turbo Agent |
| `@turbo-agent/turbo-tool-registry-native` | no | Native tool registry plugin |
| `@turbo-agent/turbo-tool-registry-ptc` | yes | PTC program execution, tool bindings, and generated SDK prompts |
| `@turbo-agent/turbo-tools` | no | Tool registry and execution pipeline for the Turbo Agent |

## credentials

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-authorization` | no | Authorization seam (ctx.authorization): plugin-owned flows that obtain a credential through a conversation with the human |
| `@turbo-agent/turbo-credentials-local` | yes | File-backed credentials provider ($DSH_HOME/.env under the live process environment) for the Turbo Agent |

## deliverables

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-deliverable-file-references` | no | Shared model guidance for file links and deliverables across Turbo Agent hosts |
| `@turbo-agent/turbo-tool-present` | yes | Explicit workspace file delivery declarations for the Turbo Agent |
| `@turbo-agent/turbo-workspace-changes` | yes | Per-turn workspace file changes recorded from git working-tree snapshots and whole-file captures, with per-file comparisons, for the Turbo Agent |

## document

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-office-kit` | yes | Shared Office rendering, conversion, and recalculation with bounded queues and caching |
| `@turbo-agent/turbo-tool-document` | yes | Model-facing Office tools for rendering, converting, and recalculating documents |

## experimental

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-app-cast` | yes | Experimental Agent application casting through Desktop shared textures |
| `@turbo-agent/turbo-client-ui-connectors` | no | Plugins page tab that lists, installs, and opens the official connectors and manages custom MCP servers |
| `@turbo-agent/turbo-client-ui-exec-host` | no | New Session option that chooses the execution host and directory the Session's tool calls run on |
| `@turbo-agent/turbo-client-ui-im-connector` | no | IM bots page in the sidebar: add Feishu/Lark or QQ bots by QR code or credentials in a dialog, edit access and dispatch, check readiness |
| `@turbo-agent/turbo-client-ui-office-frame-forwarding` | yes | Experimental Desktop Office native read-only preview |
| `@turbo-agent/turbo-client-ui-read-aloud` | no | Read assistant replies aloud from the message action row |
| `@turbo-agent/turbo-client-ui-sidechat` | no | Branch the conversation at its current point into a side conversation that opens in the right Sidebar |
| `@turbo-agent/turbo-client-ui-slot-inspector` | no | Experimental Slot and Factory tree inspector tab in the Developer tools bottom panel |
| `@turbo-agent/turbo-cua` | yes | Shared Computer Use application objects, authorization, and logged tool execution |
| `@turbo-agent/turbo-cua-animations` | yes | Experimental border and pointer animations on the windows that Computer Use operates |
| `@turbo-agent/turbo-cua-macos` | yes | macOS native provider for shared Computer Use application and window objects |
| `@turbo-agent/turbo-cua-mcp` | yes | Computer Use as an MCP stdio server: a dsh profile bundle that exposes cua_run_code to external agent harnesses |
| `@turbo-agent/turbo-cua-windows` | yes | Windows C# computer use through shared application and window objects |
| `@turbo-agent/turbo-exec-host` | yes | Runs tool-owned functions in provider-managed execution processes, with calls back to host handlers |
| `@turbo-agent/turbo-exec-host-local` | yes | Local execution host provider using a managed Node process |
| `@turbo-agent/turbo-exec-host-ssh` | yes | OpenSSH transport for the execution host, with strict host-key checking |
| `@turbo-agent/turbo-exec-host-ssh-config` | yes | Execution hosts contributed from OpenSSH configuration aliases |
| `@turbo-agent/turbo-experimental-api-speech-to-text` | yes | Authenticated experimental speech transcription for browser clients |
| `@turbo-agent/turbo-experimental-auto-review` | no | Per-tool LLM authorization review for the Turbo Agent Auto permission preset |
| `@turbo-agent/turbo-experimental-browser-use-chrome-devtools-mcp` | yes | Experimental per-Session Chromium browser tools through chrome-devtools-mcp |
| `@turbo-agent/turbo-experimental-browser-use-playwright-mcp` | yes | Experimental per-Session Chromium browser tools through @playwright/mcp |
| `@turbo-agent/turbo-experimental-browser-use-stagehand-native` | yes | Experimental Stagehand browser tools with separately configured native models |
| `@turbo-agent/turbo-experimental-claude-code-mods` | yes | Experimental bridge: load Claude Code mods (hooks modules) and run their hook chains on Turbo Agent extension points |
| `@turbo-agent/turbo-experimental-client-ui-claude-code-mods` | no | Web band above the prompt for Claude Code mods: draws each session's mod tree and sends button presses back to the bridge |
| `@turbo-agent/turbo-experimental-client-ui-cot-translation` | yes | Optional machine translation of expanded reasoning, preserving original Session text |
| `@turbo-agent/turbo-experimental-client-ui-forge` | yes | Session panel entries for a Session's change requests, with a worktree option for new Sessions and its Host Remote |
| `@turbo-agent/turbo-experimental-client-ui-stats` | no | Per-turn and per-step context, timing, cache, and tool-cost table contributed as an experimental conversation View |
| `@turbo-agent/turbo-experimental-client-ui-voice-input` | no | Record speech and insert editable text into the conversation draft |
| `@turbo-agent/turbo-experimental-computer-use-cua-driver-mcp` | yes | Experimental computer use through an installed Cua Driver MCP executable |
| `@turbo-agent/turbo-experimental-computer-use-cua-driver-native` | no | Experimental computer-use provider embedding the Cua Driver native npm SDK |
| `@turbo-agent/turbo-experimental-forge` | yes | Provider-neutral change request registry with shared status polling |
| `@turbo-agent/turbo-experimental-forge-github` | yes | GitHub provider for the experimental forge registry, read through the GitHub CLI on the host |
| `@turbo-agent/turbo-experimental-forge-session` | yes | Binds change requests to the Session that created, pushed, or tracked them |
| `@turbo-agent/turbo-experimental-inspector` | yes | Experimental cross-realm CDP hub for Host debugging and Client Runtime inspection |
| `@turbo-agent/turbo-experimental-session-inspector` | no | Experimental virtualized Session log and live Chat group/node inspectors |
| `@turbo-agent/turbo-experimental-speech-to-text` | yes | Experimental speech recognition with independently selectable providers |
| `@turbo-agent/turbo-experimental-speech-to-text-sensevoice` | yes | Local SenseVoice ONNX transcription with a managed sherpa-onnx process |
| `@turbo-agent/turbo-experimental-subagent-oar` | yes | Experimental one-shot subagents through OAR runtimes |
| `@turbo-agent/turbo-experimental-tool-subagent-oar` | yes | Delegate standalone tasks to configured external subagent providers |
| `@turbo-agent/turbo-experimental-tool-worktree` | no | Model tool that creates and enters a new Git worktree |
| `@turbo-agent/turbo-experimental-translator` | yes | Machine translation with reusable Session results |
| `@turbo-agent/turbo-experimental-worktree` | yes | Creates a named Git worktree and changes the calling Session working directory |
| `@turbo-agent/turbo-forge-gitlab` | yes | GitLab provider for the experimental forge registry, read and written through the GitLab CLI on the host |
| `@turbo-agent/turbo-frame-forwarding` | yes | Experimental native frame forwarding: transferable channels whose producer processes present frames through Desktop shared textures |
| `@turbo-agent/turbo-hooks-claude-code` | yes | Bridge plugin: run a Claude Code hooks.json / settings hook config on the Turbo Agent interception seams |
| `@turbo-agent/turbo-hooks-codex` | yes | Bridge plugin: run a Codex hooks.json hook config on the Turbo Agent interception seams |
| `@turbo-agent/turbo-im` | yes | Platform-neutral IM host: intake, message store, im/message waterfall, hosted sessions, send funnel and output renderers |
| `@turbo-agent/turbo-im-connector` | no | IM bots created at run time: platform registration, bot records and secrets, adapter lifecycle and admission rules |
| `@turbo-agent/turbo-im-connector-lark` | no | Feishu / Lark bots for the IM connector: the lark platform, QR-code app registration and readiness checks |
| `@turbo-agent/turbo-im-connector-qq` | no | QQ official bots for the IM connector: the qq platform, QR-code bot binding and credential checks |
| `@turbo-agent/turbo-im-session-commands` | yes | Slash-command handling at the head of the dsh-im message waterfall |
| `@turbo-agent/turbo-im-telegram-store` | no | Durable session storage of the Telegram IM adapter: authorization keys as credential records, update cursors and caches in a storage domain |
| `@turbo-agent/turbo-llm-mock` | yes | Keyless mock model route that answers every call with fixed text |
| `@turbo-agent/turbo-read-aloud` | yes | Experimental paced read-aloud of assistant replies for browser clients |
| `@turbo-agent/turbo-sandbox-policy-git` | no | Grants a Session that works in a linked Git worktree write access to its repository's Git directory |
| `@turbo-agent/turbo-session-auto-resume` | yes | Resume the Sessions a Host restart interrupted, asking first when the previous Host process stopped soon after starting |
| `@turbo-agent/turbo-session-title-all-prompts-llm` | yes | All-user-messages LLM provider plugin for Turbo Agent session titles |
| `@turbo-agent/turbo-skill-badge` | no | Bundled dsh badge skill provider for Turbo Agent |
| `@turbo-agent/turbo-speech-to-text-deepseek` | yes | DeepSeek speech recognition through the /v1/tools/asr API, authenticated by the DeepSeek account or API key |
| `@turbo-agent/turbo-terminal-panel` | yes | Persistent Agent terminals shown in the Web sidebar, plus read-only access to the user's terminals |
| `@turbo-agent/turbo-text-to-speech` | yes | Experimental speech synthesis with independently registered providers |
| `@turbo-agent/turbo-text-to-speech-deepseek` | yes | DeepSeek speech synthesis through the /v1/tools/tts API, authenticated by the DeepSeek account or API key |
| `@turbo-agent/turbo-timeline` | yes | Replace Todo in long-running sessions with task trees, a live progress bar, and timed reports |
| `@turbo-agent/turbo-tool-exec-host` | yes | Lets the model switch the host that tool calls run on among registered execution hosts |
| `@turbo-agent/turbo-tool-ralph` | yes | Model-facing fresh-agent Ralph loop over the workflow and subagent seams |
| `@turbo-agent/turbo-tool-session-query` | yes | Workspace-authorized model-facing session history search, trace, and event read tools |
| `@turbo-agent/turbo-tool-terminal` | yes | Six model-facing persistent PTY tools with owner isolation and generic background-job integration |
| `@turbo-agent/turbo-webhook` | no | Fire-and-forget webhook rule runtime that creates Workspace-backed Turbo Agent Sessions |
| `@turbo-agent/turbo-webhook-github` | yes | Signed GitHub HTTP webhook adapter for the Turbo Agent webhook runtime |

## extensions

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-client-ui-cordis` | no | Cordis dynamic-plugin definition card: the keyed cordis_define tool row with its run/stop switch |
| `@turbo-agent/turbo-cordis-client-runner` | no | Browser half of dynamic dual-half plugin packages: event subscription, closure evaluation, guard facade, and loader entries |
| `@turbo-agent/turbo-cordis-host-runner` | yes | Dynamic package definition registry, host-half sandbox lifecycle, and invoke handler table for model-mounted dual-half packages |
| `@turbo-agent/turbo-creation-recommendations` | no | Create persistent removable interface plugins from explicit conversation needs |
| `@turbo-agent/turbo-plugin-recommendations` | no | Official plugin suggestions with explicit user activation and persistent conversation decisions |
| `@turbo-agent/turbo-tool-cordis` | no | Read-only runtime API inspection for Harness plugin development |

## feedback

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-command-feedback` | no | Log-only session feedback: the record event, the sessionFeedback Host Remote, and the human-facing slash command |
| `@turbo-agent/turbo-message-feedback` | yes | Canonical Session-log ratings and notes for finalized assistant messages |

## fs

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-fs-local` | yes | Local-filesystem implementation of the Turbo Agent filesystem seam (ctx.fs) |
| `@turbo-agent/turbo-fs-observation-policy` | no | File-context policy plugin for the Turbo Agent — observed-state, read-before-edit, and version-guarded write/edit added over the ctx.fs provider seam through the fs/* event gate (no service API) |
| `@turbo-agent/turbo-fs-sandbox` | yes | Sandbox-enforcing implementation of the Turbo Agent filesystem seam: fences write/edit by the per-call sandbox mode (read-only denies mutation, workspace-write contains it to the workspace + temp roots) while reads pass through |
| `@turbo-agent/turbo-tool-fs` | yes | Model-facing filesystem tools (read, write, edit) over the Turbo Agent filesystem seam (ctx.fs) |
| `@turbo-agent/turbo-tool-fs-search` | yes | Model-facing filesystem discovery tools (glob, grep) backed by the packaged ripgrep binary (@vscode/ripgrep) |
| `@turbo-agent/turbo-tool-str-replace-editor` | yes | Model-facing view, create, literal replace, and line insert tool over the Harness filesystem service |

## goal

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-command-goal` | no | Human-facing slash command for persisted same-session goals |
| `@turbo-agent/turbo-goal` | yes | Event-sourced same-session goal state and lifecycle service for the Turbo Agent |
| `@turbo-agent/turbo-goal-round-driver` | no | Race-fenced same-session goal-round driver |
| `@turbo-agent/turbo-tool-goal` | yes | Model-facing same-session goal tools with execution-time authority checks |

## guard

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-repeat-tool-reminder` | yes | Repeat-tool-call guard plugin: advisory reminders when an agent loops on identical tool calls |
| `@turbo-agent/turbo-tool-call-timeout-policy` | no | Tool-call timeout policy: a tools/execute wrapper that arms a per-tool deadline on exec.signal and returns TOOL_TIMEOUT when it wins |
| `@turbo-agent/turbo-tool-lazy-loader` | yes | Lazy tool loading plugin: deferred tools stay out of agent tool lists until the model searches for and loads them |

## host

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-device-hub` | yes | Host device identities, authenticated presence, and the device directory |
| `@turbo-agent/turbo-host-authentication-desktop` | yes | Desktop private-channel authentication provider |
| `@turbo-agent/turbo-host-authentication-token` | yes | Default token authentication provider and HTTP cookie exchange |
| `@turbo-agent/turbo-host-directory-picker-auto` | no | Adaptive directory picker: resolves the host situation at boot, mounts the native or browse backend, and advertises that choice to its browser half, which fills ui-workspace's directory flows with the matching surface Factory |
| `@turbo-agent/turbo-host-directory-picker-browse` | yes | In-app browsing backend of the directory-picker seam (listing/creation primitives over the host filesystem) |
| `@turbo-agent/turbo-host-directory-picker-native` | no | Native-OS-chooser backend of the directory-picker seam for the Turbo Agent web GUI host |
| `@turbo-agent/turbo-host-frontend-static` | yes | SPA dist server for the Web shell: owns the webserver fallback seat, serving explicit index entries and static assets with traversal rejection and 404 misses |
| `@turbo-agent/turbo-host-open-in-app` | yes | Host half of open-in-app: resolved application catalog, icons, and the launch endpoint as three webServer routes |
| `@turbo-agent/turbo-host-plugin-inventory` | no | Read-only Remote projection of current Cordis Loader plugin state |
| `@turbo-agent/turbo-host-product-telemetry-otel` | yes | Explicit product usage events exported through OpenTelemetry HTTP logs |
| `@turbo-agent/turbo-host-webserver` | yes | Web route-registration plugin: HTTP and upgrade routes, per-Peer index transform taps, and static dist fallback |

## interaction

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-action-cards` | yes | Optional action cards below answers: card state, user actions and status notices |
| `@turbo-agent/turbo-commands` | no | Plugin-owned human command registry for Turbo Agent UIs |
| `@turbo-agent/turbo-permission-presets` | yes | User-facing permission presets (ctx.permissionPresets) for the Turbo Agent: one product-level Permissions select bundling the sandbox-mode and approval-policy knobs, written through to their own session events |
| `@turbo-agent/turbo-tool-ask-user` | yes | Model-facing ask_user_question tool over the ctx.userQuestions seam |
| `@turbo-agent/turbo-user-approval` | yes | User-approval seam (ctx.approval) for the Turbo Agent: one-shot permission decisions dispatched to composed answerers over the approval/request waterfall, fail-closed by default |
| `@turbo-agent/turbo-user-questions` | no | Abstract user-questions seam (ctx.userQuestions) for asking the human during agent runs |

## jobs

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-jobs-local` | yes | Process-local implementation of the Turbo Agent background job registry seam |
| `@turbo-agent/turbo-tool-jobs` | yes | Model-facing background job control tools (job_output, job_list, job_kill) over the ctx.jobs registry |

## llm

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-deepseek-llm-api-extensions` | no | Additive request-field registry for the official DeepSeek LLM API adapter |
| `@turbo-agent/turbo-llm` | no | Provider-neutral LLM service interface for the Turbo Agent |
| `@turbo-agent/turbo-llm-deepseek-account` | yes | DeepSeek account provider authentication and discovery |
| `@turbo-agent/turbo-llm-deepseek-api-key` | yes | DeepSeek api-key provider authentication and discovery |
| `@turbo-agent/turbo-llm-pi-ai` | yes | pi-ai-backed DeepSeek adapter for the Turbo Agent LLM seam (design-verification twin of dsh-llm-deepseek) |
| `@turbo-agent/turbo-llm-retry` | yes | Provider-routed LLM request retry policy for the Turbo Agent |
| `@turbo-agent/turbo-plugin-package-inventory-deepseek` | yes | Active Loader-backed plugin package inventory for official DeepSeek LLM API requests |
| `@turbo-agent/turbo-token-meter` | yes | Replay-aware token measurement service (ctx.tokenMeter) for the Turbo Agent |

## lsp

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-lsp` | no | Abstract LSP capability seam (ctx.lsp) for the Turbo Agent — language-server provider registry keyed by branded id and extension mapping, order-independent per-query selection, normalized definition/references/implementation/hover requests and results, and the LspError taxonomy |
| `@turbo-agent/turbo-lsp-stdio` | yes | Generic stdio language-server provider for the Turbo Agent LSP capability seam (ctx.lsp) — spawns configured servers, translates JSON-RPC, and serves transient-open goToDefinition/findReferences/goToImplementation/hover queries in the host filesystem namespace |
| `@turbo-agent/turbo-tool-lsp` | yes | Model-facing lsp tool over the Turbo Agent LSP capability seam (ctx.lsp) — one read-only tool with goToDefinition/findReferences/goToImplementation/hover operations, one-based UTF-16 cursor coordinates, bounded location rendering, and hover normalization |

## mcp

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-mcp-account` | no | MCP connector accounts on the Plugins page: each connector's OAuth server in the connector account registry, authorized through the MCP manager |
| `@turbo-agent/turbo-mcp-client` | yes | MCP client bridge: connects to MCP servers and registers their tools on ctx.tools |
| `@turbo-agent/turbo-mcp-manager` | yes | MCP server manager: a settings-driven fleet of mcp-client instances with runtime status, restart, and probe |
| `@turbo-agent/turbo-mcp-resources` | no | Scoped MCP resource discovery and reading through shared model tools |

## plan

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-plan-mode` | yes | Logged per-agent plan mode with deployment guidance, a direct slash command, and a user-reviewed exit |

## preset

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-agent-preset` | yes | Declare an Agent capability composition in Cordis YAML |
| `@turbo-agent/turbo-agent-preset-registry` | yes | Declarative Agent preset registry and profile-backed editing |
| `@turbo-agent/turbo-persona` | yes | Composition-authored deployment persona section for the Turbo Agent |

## ptc-runtime

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-ptc-runtime-node` | yes | Node PTC execution with async function, REPL, scoped REPL and VM Script evaluators and optional retained state |

## sandbox

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-sandbox-local` | yes | Local process-sandbox backends for the Turbo Agent sandbox seam: bwrap, the npm-distributed landlock-run launcher, macOS Seatbelt, or the Windows ACL restricted-token runner — functionally probed, fail-closed |
| `@turbo-agent/turbo-sandbox-policy` | yes | Per-call sandbox policy resolver and current model context: deployment fallbacks plus each session's mode and workspace root, shared by every enforcing capability family |

## schedule

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-schedule` | yes | Host-wide durable reminders with shared management and delivery to existing or new Sessions |
| `@turbo-agent/turbo-tool-schedule` | no | Model-facing scheduled task tools (schedule_create, schedule_list, schedule_view, schedule_edit) over the Host ctx.schedule service |

## sdk

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-sdk-jsonrpc-server` | yes | Stdio JSON-RPC server plugin for out-of-process Turbo Agent SDK clients |

## session

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-message-quotes` | no | Selected-text quotation and Markdown blockquote presentation |
| `@turbo-agent/turbo-session-checkpoint-policy` | no | Semantic session durability checkpoints before model requests and tool side effects |
| `@turbo-agent/turbo-session-data-persisted` | no | Persisted SessionData service (ctx.sessionData): in-memory Session logs stored through the mounted session persistence backend |
| `@turbo-agent/turbo-session-log-deepseek` | yes | Incremental lossless session-log request extension for the official DeepSeek LLM API |
| `@turbo-agent/turbo-session-persistence-jsonl` | yes | JSONL durable session persistence backend for the Turbo Agent |
| `@turbo-agent/turbo-session-persistence-sqlite` | yes | SQLite Session event storage backend for the Turbo Agent |
| `@turbo-agent/turbo-session-projection` | no | Session-projection seam: the merge-extensible projection type table, the provider contract, and the ctx.sessionProjections registry serving whole current values of log-derived per-session state |
| `@turbo-agent/turbo-session-projection-cache` | yes | Persisted projection cache (ctx.sessionProjectionCache): durable per-session checkpoint records on the session_projcache storage domain (per-record layout), throttled write-behind, and the cached listing read |
| `@turbo-agent/turbo-session-stats` | no | Whole-log conversation counts and wall times projection (sessionStats) for the Turbo Agent |
| `@turbo-agent/turbo-session-telemetry-otel` | yes | Feedback-authorized Session logs over byte-bounded OpenTelemetry HTTP requests |
| `@turbo-agent/turbo-session-title` | yes | Log-backed session title service and provider registry for the Turbo Agent |
| `@turbo-agent/turbo-session-title-first-prompt-llm` | yes | First-message LLM provider plugin for Turbo Agent session titles |
| `@turbo-agent/turbo-session-turn-outline` | no | Whole-log turn outline projection (turnOutline) for the Turbo Agent |
| `@turbo-agent/turbo-tool-session-control` | no | Send model-authored messages to ordinary Web Sessions with acceptance receipts |
| `@turbo-agent/turbo-working-directory` | yes | Session working directories with durable changes and change notices |

## session-query

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-session-log-export` | yes | Web Session-log ZIP export and Session Markdown copy |
| `@turbo-agent/turbo-session-query-sqlite` | yes | Concrete ctx.sessionQuery backend with SQLite FTS5 search |
| `@turbo-agent/turbo-tool-session-list` | no | Read-only paginated Workspace and Session metadata tools |

## settings

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-settings` | no | Abstract user-settings seam (ctx.settings) for the Turbo Agent |

## shared-texture

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-shared-texture` | no | Host and Client shared-texture Cordis services (ctx.sharedTexture) and renderer bridge types |

## shell

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-bash-local` | yes | Local-subprocess implementation of the Turbo Agent bash executor seam |
| `@turbo-agent/turbo-bash-sandbox` | yes | Sandbox-consuming implementation of the Turbo Agent bash executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@turbo-agent/turbo-pwsh-local` | yes | Local PowerShell implementation of the Turbo Agent bash executor seam |
| `@turbo-agent/turbo-pwsh-sandbox` | yes | Sandbox-consuming implementation of the Turbo Agent PowerShell executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@turbo-agent/turbo-shell-env` | yes | Tool-independent managed DSH_* shell environment registry |
| `@turbo-agent/turbo-tool-bash` | yes | Model-facing bash tool with optional generic background-job and sandbox-escalation support |
| `@turbo-agent/turbo-tool-bash-persistent` | yes | Model-facing owner-scoped persistent Bash tool backed by the Harness PTY service |
| `@turbo-agent/turbo-tool-pwsh` | yes | Model-facing pwsh tool over the bash executor seam |
| `@turbo-agent/turbo-tool-pwsh-persistent` | yes | Model-facing owner-scoped persistent PowerShell tool backed by the Harness PTY service |

## skill

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-skill` | yes | Agent skill provider registry for the Turbo Agent |
| `@turbo-agent/turbo-skill-filesystem` | yes | Local filesystem skill provider for the Turbo Agent |
| `@turbo-agent/turbo-skill-office` | yes | Bundled Word, PowerPoint, and Excel workflows and Office operation guidance |
| `@turbo-agent/turbo-tool-skill` | yes | Model-facing skill loading tool for the Turbo Agent |
| `@turbo-agent/turbo-tool-workspace-dependencies` | yes | The load_workspace_dependencies tool: absolute paths into a bundled Python, Node.js, and pnpm payload |

## spill

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-spill-local` | yes | Local-filesystem implementation of the Turbo Agent spill storage seam (private session-scoped files) |
| `@turbo-agent/turbo-spill-policy` | yes | Token-budgeted tool-result retention with recoverable text and image paths |

## ssh

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-fs-ssh` | no | Filesystem provider over the shared POSIX SSH helper |
| `@turbo-agent/turbo-sandbox-ssh` | no | Remote POSIX sandbox argv provider over the shared SSH helper |
| `@turbo-agent/turbo-ssh` | yes | Shared OpenSSH connection and versioned POSIX remote helper |
| `@turbo-agent/turbo-subprocess-ssh` | no | Subprocess and terminal provider over the shared POSIX SSH helper |

## storage

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-storage` | no | Storage hub (ctx.storage): named backend registry plus mounted data-form facilities for the Turbo Agent |
| `@turbo-agent/turbo-storage-domain` | yes | Domain data form (ctx.storage.domain): schema-validated, event-emitting KV domains over storage backends for the Turbo Agent |
| `@turbo-agent/turbo-storage-json` | yes | JSON file KV storage backend for the Turbo Agent storage hub |
| `@turbo-agent/turbo-storage-sqlite` | yes | SQLite storage backend (kv facet) for the Turbo Agent storage hub |

## subagent

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-subagent` | yes | Abstract subagent seam (ctx.subagents): named-provider registry for delegating to child agents |
| `@turbo-agent/turbo-subagent-acp` | yes | Out-of-process ACP subagent backend: drives a child agent in a spawned subprocess over the Agent Client Protocol |
| `@turbo-agent/turbo-subagent-claude-code` | yes | One-shot Claude Code subagent provider over the official Agent SDK |
| `@turbo-agent/turbo-subagent-codex` | yes | One-shot Codex subagent provider over the official app-server protocol |
| `@turbo-agent/turbo-subagent-dsh-sdk` | yes | Out-of-process SDK subagent backend: drives a child Turbo Agent runtime subprocess over stdio JSON-RPC through the TypeScript SDK client |
| `@turbo-agent/turbo-subagent-fork-in-process` | yes | In-process fork subagent backend: runs a child agent seeded with a prefix of the parent's log |
| `@turbo-agent/turbo-subagent-spawn-in-process` | yes | In-process spawn subagent backend: runs a fresh child agent on ctx.agents |
| `@turbo-agent/turbo-tool-subagent` | yes | Model-facing subagent delegation tool over the ctx.subagents seam |
| `@turbo-agent/turbo-tool-subagent-control` | yes | Shared messaging, interruption, and child discovery tools for subagents |

## subprocess

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-subprocess-local` | no | Local-subprocess implementation of the Turbo Agent subprocess seam |

## team

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-agent-team` | yes | Shared task DAG and change waits for subagent trees |
| `@turbo-agent/turbo-tool-agent-team` | yes | Scoped model-facing Agent Teams tools over ctx.agentTeams |

## telemetry

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-otel` | yes | Cordis service for independent ordinary-event and byte-bounded Session-log OTLP channels |

## terminal

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-terminal` | no | Persistent PTY session seam for the Turbo Agent — owner-scoped ids, backend registry, interactive sends, reads, signals, and awaited cleanup |
| `@turbo-agent/turbo-terminal-bash` | yes | Persistent shell PTY backend over the Turbo Agent subprocess terminal primitive |

## test-support

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-llm-replay` | yes | Replay LLM plugin: short-circuits llm/stream with model chunks reconstructed from a recorded session JSONL (keyless snapshot tests) |

## todo

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-tool-todo` | yes | Model-facing todo_write tool over the Turbo Agent event-sourced session log |

## typert

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-typert-loader` | yes | Loader integration for generated Typert package contributions |

## web

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-tool-web` | yes | Model-facing web tools (web_search, web_fetch) over the Turbo Agent web capability seam (ctx.web) |
| `@turbo-agent/turbo-web` | yes | Abstract web access capability seam (ctx.web) for the Turbo Agent — search/fetch provider registry, registration-order-independent selection, request/result vocabulary, and the WebError taxonomy |
| `@turbo-agent/turbo-web-deepseek-api` | yes | DeepSeek Search and Fetch API providers for the Turbo Agent web capability seam (ctx.web) |
| `@turbo-agent/turbo-web-fetch-http` | yes | Anonymous HTTP(S) fetch provider for the Turbo Agent web capability seam (ctx.web) |
| `@turbo-agent/turbo-web-search-deepseek` | yes | DeepSeek-backed search provider (native web_search via the Anthropic-compatible API) for the Turbo Agent web capability seam (ctx.web) |

## workflow

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-tool-workflow` | yes | Model-facing workflow tool: run a JavaScript orchestration script over ctx.workflowEngine |
| `@turbo-agent/turbo-workflow-ptc` | yes | Workflow orchestration in the shared sandboxed Node PTC runtime |

## workspace

| Package | Config | Description |
|---|---|---|
| `@turbo-agent/turbo-workspace` | yes | Workspace entity registry (ctx.workspaceRegistry): durable workspace records with validated session attachment over the domain data form for the Turbo Agent |
