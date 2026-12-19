/**
 * Test-only client roster of the assembled viewer page.
 *
 * A served viewer page is the owner's own Web shell with the owner's client plugins; this roster is the
 * subset the viewer page specs need: the wire plugin, the Gateway, remote access, the Session/Workspace controllers,
 * Session status, the menu service, presentation plugins, and the Liveshare `./client` face, which mounts the viewer
 * surfaces when the carrier names a share. Every row is the package's own `/client` face registered as a module-table
 * factory. It must be imported only after {@link prepareViewerRemoteFaces} answered the generated
 * `/remote` faces these plugins import.
 *
 * @module @turbo-agent/turbo-experimental-liveshare/tests/viewer-page-roster
 */

import * as apiGateway from '@turbo-agent/turbo-api-gateway/client'
import * as apiRemoteAccess from '@turbo-agent/turbo-api-remote-access/client'
import * as apiRemotes from '@turbo-agent/turbo-api-remotes/client'
import * as apiSessionController from '@turbo-agent/turbo-api-session-controller/client'
import * as apiWorkspaceController from '@turbo-agent/turbo-api-workspace-controller/client'
import * as clientConnection from '@turbo-agent/turbo-client-connection/client'
import * as clientFileUpload from '@turbo-agent/turbo-client-file-upload/client'
import * as clientLocale from '@turbo-agent/turbo-client-locale/client'
import * as clientModules from '@turbo-agent/turbo-client-modules/client'
import * as clientResources from '@turbo-agent/turbo-client-resources/client'
import * as clientShortcuts from '@turbo-agent/turbo-client-shortcuts/client'
import * as uiAttachment from '@turbo-agent/turbo-client-ui-attachment/client'
import * as uiChat from '@turbo-agent/turbo-client-ui-chat/client'
import * as uiContextMenu from '@turbo-agent/turbo-client-ui-context-menu/client'
import * as uiConversation from '@turbo-agent/turbo-client-ui-conversation/client'
import * as uiDeliverables from '@turbo-agent/turbo-client-ui-deliverables/client'
import * as uiFileDrag from '@turbo-agent/turbo-client-ui-file-drag/client'
import * as uiLayout from '@turbo-agent/turbo-client-ui-layout/client'
import * as uiRenderer from '@turbo-agent/turbo-client-ui-renderer/client'
import * as uiResponsive from '@turbo-agent/turbo-client-ui-responsive/client'
import * as uiSession from '@turbo-agent/turbo-client-ui-session/client'
import * as uiSessionStatus from '@turbo-agent/turbo-client-ui-session-status/client'
import * as uiSettings from '@turbo-agent/turbo-client-ui-settings/client'
import * as uiSidebar from '@turbo-agent/turbo-client-ui-sidebar/client'
import * as uiSidebarRight from '@turbo-agent/turbo-client-ui-sidebar-right/client'
import * as uiTheme from '@turbo-agent/turbo-client-ui-theme/client'
import * as uiTool from '@turbo-agent/turbo-client-ui-tool/client'
import * as uiTrajectory from '@turbo-agent/turbo-client-ui-trajectory/client'
import * as uiWorkspace from '@turbo-agent/turbo-client-ui-workspace/client'
import * as typertRegistry from '@turbo-agent/turbo-typert-registry/client'
import * as liveshare from '../src/client/index.ts'

/** One module-table row: the entry id the Loader creates, and that plugin's client exports. */
export interface ViewerPageRosterRow {
  readonly id: string
  readonly exports: Readonly<Record<string, unknown>>
}

/** Entry id of the module-system bootstrap whose exports the facade hands to the module system. */
export const VIEWER_PAGE_BOOTSTRAP_ID = '@turbo-agent/turbo-client-modules'

/** The viewer page roster; Cordis composes these entries by service injection, so order is irrelevant. */
export const VIEWER_PAGE_ROSTER: readonly ViewerPageRosterRow[] = [
  { id: '@turbo-agent/turbo-typert-registry', exports: typertRegistry },
  { id: '@turbo-agent/turbo-experimental-liveshare', exports: liveshare },
  { id: VIEWER_PAGE_BOOTSTRAP_ID, exports: clientModules },
  { id: '@turbo-agent/turbo-client-connection', exports: clientConnection },
  { id: '@turbo-agent/turbo-api-gateway', exports: apiGateway },
  { id: '@turbo-agent/turbo-api-remote-access', exports: apiRemoteAccess },
  { id: '@turbo-agent/turbo-api-remotes', exports: apiRemotes },
  { id: '@turbo-agent/turbo-api-session-controller', exports: apiSessionController },
  { id: '@turbo-agent/turbo-api-workspace-controller', exports: apiWorkspaceController },
  { id: '@turbo-agent/turbo-client-file-upload', exports: clientFileUpload },
  { id: '@turbo-agent/turbo-client-locale', exports: clientLocale },
  { id: '@turbo-agent/turbo-client-resources', exports: clientResources },
  { id: '@turbo-agent/turbo-client-shortcuts', exports: clientShortcuts },
  { id: '@turbo-agent/turbo-client-ui-renderer', exports: uiRenderer },
  { id: '@turbo-agent/turbo-client-ui-theme', exports: uiTheme },
  { id: '@turbo-agent/turbo-client-ui-settings', exports: uiSettings },
  { id: '@turbo-agent/turbo-client-ui-layout', exports: uiLayout },
  { id: '@turbo-agent/turbo-client-ui-responsive', exports: uiResponsive },
  { id: '@turbo-agent/turbo-client-ui-session', exports: uiSession },
  { id: '@turbo-agent/turbo-client-ui-session-status', exports: uiSessionStatus },
  { id: '@turbo-agent/turbo-client-ui-sidebar', exports: uiSidebar },
  { id: '@turbo-agent/turbo-client-ui-conversation', exports: uiConversation },
  { id: '@turbo-agent/turbo-client-ui-chat', exports: uiChat },
  { id: '@turbo-agent/turbo-client-ui-context-menu', exports: uiContextMenu },
  { id: '@turbo-agent/turbo-client-ui-tool', exports: uiTool },
  { id: '@turbo-agent/turbo-client-ui-attachment', exports: uiAttachment },
  { id: '@turbo-agent/turbo-client-ui-file-drag', exports: uiFileDrag },
  { id: '@turbo-agent/turbo-client-ui-sidebar-right', exports: uiSidebarRight },
  { id: '@turbo-agent/turbo-client-ui-trajectory', exports: uiTrajectory },
  { id: '@turbo-agent/turbo-client-ui-deliverables', exports: uiDeliverables },
  { id: '@turbo-agent/turbo-client-ui-workspace', exports: uiWorkspace },
]
