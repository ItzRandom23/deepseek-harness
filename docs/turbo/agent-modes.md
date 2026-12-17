# Turbo Agent modes audit

English only while the release process is being stabilised. This is an implementation audit, not a promise that every requirement is complete.

## Shipped agent presets

The default Web and Desktop profile sets `standard` as the first preset. Hidden presets exist in the package roster but are not shown in the picker.

| Preset id | Display name | Purpose | Tool and permission behaviour |
|---|---|---|---|
| `standard` | Forge mode | Everyday workspace agent | Full filesystem and shell, web, skills, planning, subagents, workflow, goals, plugin management. Default session permission is `workspace-write` with approval `ask`. |
| `chat` | Converse mode | Lightweight conversation and lookup | Web, read-only filesystem configuration with image reading, persistent shell; it can run commands, so it is not side-effect-free. |
| `ptc` | Batch mode | Programmatic bulk tool use | Forge capabilities through typed programs rather than one call per model turn; same write and shell exposure as Forge. |
| `code-review` | Code Review mode | Review code and report findings | Filesystem writes and edits are disabled in configuration, but shell tools and delegation remain enabled. The read-only label is therefore not enforced for shell side effects. |
| `docs-writer` | Docs Writer mode | Edit documentation | Filesystem edits and shell capabilities are available; approval is inherited from the session permission state. |
| `log-analyst` | Log Analyst mode | Aggregate and analyse logs | Programmatic tools and filesystem access; approval is inherited from the session permission state. |
| `minimal` | hidden | Minimal smoke or embedded composition | Narrow tool set; not listed in the picker. |
| `cordis` | hidden | Cordis/plugin-oriented composition | Internal composition; not listed in the picker. |

Preset definitions live under [packages/bundle/web-app/presets](../../packages/bundle/web-app/presets). Selectable labels and descriptions are owned by the [agent preset UI locales](../../packages/client/ui-agent-preset/src/client/locales.ts).

## Defaults and persistence

- The base profile's `agent-default-model` row preselects no provider or model. Users choose a configured provider/model in Settings.
- The base sandbox policy is workspace-write and approval policy is `ask`; a user can change the permission preset. A preset does not independently reset those session-level permissions.
- The selected preset is logged as `agent-preset/selected`. A blank Session can change preset; a Session whose turn has started is locked. A saved default setting affects later Sessions.
- No preset currently supplies its own reasoning-effort default. The model selection inherits the provider default unless the user or deployment configures an effort. This is a gap against the per-mode reasoning-effort requirement.

## Plan mode

The `/plan` command and `exit_plan_mode` tool live in [packages/plan/plan-mode](../../packages/plan/plan-mode). They add guidance and an approval flow, but they do not themselves change sandbox or approval policy. The base permission state remains whatever the Session selected. Therefore plan mode is **not enforced read-only** today. A reliable fix needs to restrict write/shell tools and network-writing paths at execution, not add more prompt text.

## Required fixes before a production-grade mode claim

1. Enforce a real read-only capability set for plan mode and Code Review mode, including direct tool calls and delegated children.
2. Define per-mode reasoning effort in configuration and document its defaults.
3. Add per-mode tests proving allowed and denied file, shell, network, and permission paths.
4. Re-check switching after a turn starts, Session persistence on reload, and that a previous mode's permissions cannot leak into the next mode.

The current release audit therefore records the mode requirement as incomplete rather than claiming the prompt text provides enforcement.
