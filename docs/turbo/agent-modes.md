# Turbo Agent modes audit

English only while the release process is being stabilised. This is an implementation audit, not a promise that every requirement is complete.

## Shipped agent presets

The default Web and Desktop profile sets `standard` as the first preset. Hidden presets exist in the package roster but are not shown in the picker.

| Preset id | Display name | Purpose | Tool and permission behaviour |
|---|---|---|---|
| `standard` | Forge mode | Everyday workspace agent | Full filesystem and shell, web, skills, planning, subagents, workflow, goals, plugin management. Default session permission is `workspace-write` with approval `ask`. Default reasoning effort is `low`; active plan mode raises it to `high`. |
| `chat` | Converse mode | Lightweight conversation and lookup | Web, read-only filesystem configuration with image reading, persistent shell; it can run commands, so it is not side-effect-free. No extra reasoning-effort default is configured for this trivial-helper mode. |
| `ptc` | Batch mode | Programmatic bulk tool use | Forge capabilities through typed programs rather than one call per model turn; same write and shell exposure as Forge; default reasoning effort `low`, plan mode `high`. |
| `code-review` | Code Review mode | Review code and report findings | The preset sets `readOnly: true` on plan-mode. A tool-execution guard denies every tool not explicitly marked `readOnly`; shell, delegation, network mutation, package installation, and unmarked plugin/MCP tools cannot execute even if they remain in the catalog. |
| `docs-writer` | Docs Writer mode | Edit documentation | Filesystem edits and shell capabilities are available; approval is inherited from the session permission state; default reasoning effort `low`, plan mode `high`. |
| `log-analyst` | Log Analyst mode | Aggregate and analyse logs | Programmatic tools and filesystem access; approval is inherited from the session permission state; default reasoning effort `high` (hard debugging), plan mode `high`. |
| `minimal` | hidden | Minimal smoke or embedded composition | Narrow tool set; not listed in the picker; no extra reasoning-effort default. |
| `cordis` | hidden | Cordis/plugin-oriented composition | Internal composition; default reasoning effort `low`, plan mode `high`. |

Preset definitions live under [packages/bundle/web-app/presets](../../packages/bundle/web-app/presets). Selectable labels and descriptions are owned by the [agent preset UI locales](../../packages/client/ui-agent-preset/src/client/locales.ts).

## Defaults and persistence

- The base profile's `agent-default-model` row preselects no provider or model. Users choose a configured provider/model in Settings.
- The first-run sandbox policy is workspace-write with approval policy `ask`; Read Only, Full access, and explicit permission changes remain available from the permission picker. Workspace-write is the safest useful default because it gates mutations while still allowing normal repository work.
- The selected preset is logged as `agent-preset/selected`. A blank Session can change preset; a Session whose turn has started is locked. A saved default setting affects later Sessions.
- Each coding preset's `plan-mode` row owns an optional `reasoningEffort` default. The shipped values are `low` for Forge, Batch, Docs Writer, and Cordis; `high` for Code Review and Log Analyst (hard debugging); and no configured value for the trivial `chat` and `minimal` helpers. A missing value leaves the provider default in place. While plan mode is selected or committed, the controller uses `planReasoningEffort` (default `high`) and restores the preset default after leaving plan mode.
- The controller applies an effort only while the Session has a provider/model and the recorded effort is unset or was set by this controller. An explicit user effort always wins. Effort names are adapter-owned: exact id/name matches win, known aliases such as `max` (high) and `minimal` (low) are recognized, numeric scales use the adapters' documented least-to-greatest order, and unknown names or missing metadata fall back to the provider default instead of failing the turn. `resolveModelInfo()` supplies the exact route metadata; a lookup failure is logged without blocking the turn.

## Plan mode

The `/plan` command and `exit_plan_mode` tool live in [packages/plan/plan-mode](../../packages/plan/plan-mode). While plan mode is selected or committed, a `ctx.tools.guard` checks every execution and denies tools whose definition is not marked `readOnly: true`. Tools marked read-only include file reads, image reads, glob/grep, web fetch/search, questions, skill loading, and read-only MCP resource calls. File writes/edits/deletes, shell (`bash`/`pwsh`), terminal mutation, package installation, git mutation, subagent/workflow delegation, and unmarked plugin/MCP tools are denied. Shell is blocked entirely rather than allow-listed because arbitrary shell commands cannot be classified reliably. `run_code` remains available as a dispatcher, but its nested tool calls return through the same guard; a shell or write call from a PTC program is denied. `exit_plan_mode` stays admitted to submit a plan.

The guard is an execution check, not prompt text or catalog filtering: the model can still see the tool catalog for prompt-cache stability, but direct calls through Native and PTC execution fail. A preset can set `readOnly: true` on the plan-mode row (Code Review does) to enforce this guard continuously, whether or not `/plan` is active. The state is read from the session projection, so resume, fork, and reload re-apply the restriction; leaving the mode removes only that guard. The guard also checks a pending `/plan` selection before the next step is accepted.

## Required fixes before a production-grade mode claim

1. Run the per-mode reasoning effort configuration through a full shipped-profile Web/Desktop integration test (the controller, alias, numeric-scale, and plan raise/restore tests pass).
2. Re-check switching after a turn starts, Session persistence on reload, and that a previous mode's permissions cannot leak into the next mode.

The current release audit therefore records the mode requirement as incomplete rather than claiming the prompt text provides enforcement.
