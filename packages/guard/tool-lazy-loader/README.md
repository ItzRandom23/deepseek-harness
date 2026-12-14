---
description: "On-demand loading for heavyweight tools: deferred tools stay out of agent tool lists until the model searches for and loads them, for users and maintainers configuring a deployment's tool surface."
kind: "package-reference"
---

# @turbo-agent/turbo-tool-lazy-loader

English | [中文](README.zh.md)

## Summary

This package keeps configured heavyweight tools out of every new agent's tool list, so their schemas cost no tokens until the task needs them. The model discovers deferred tools with `search_tools` and loads them by exact name with `load_tools`; loaded tools join the agent's list from the next step. Loading is per agent: a subagent starts with the same deferred set as a fresh agent. The shipped base bundle mounts the plugin with an empty defer list, which leaves it inert; a deployment opts in by listing tool names in its profile patch.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Mount this plugin when a deployment's tool list carries tools that most tasks never call — their schemas are re-sent on every request, so deferring them removes a fixed per-request cost. Skip it when every tool is used by most tasks, or when the model already loads tools on demand (MCP servers configured with `toolLoading: on-demand` do this independently of this plugin).

### When to choose it

Choose it for large, stable tool surfaces with a long tail: expensive-schema tools that only some tasks need. Avoid it for tools used in nearly every session — the search/load round trip costs a step each time — and for tools a task needs in its first response, because a loaded tool is callable only from the next step.

### Configure the deferred tools

Replace the shipped row's config in your profile patch:

```yaml
- id: tool-lazy-loader
  name: '@turbo-agent/turbo-tool-lazy-loader'
  config:
    defer: ['tool_heavy_a', 'tool_heavy_b']
    catalogDescriptionMaxLength: 160
```

| Field | Default | Meaning |
|---|---|---|
| `defer` | `[]` | Tool names hidden from new agents until loaded. Empty disables the plugin entirely (no loader tools, no restrictions). |
| `catalogDescriptionMaxLength` | `160` | Maximum characters of each deferred tool's description shown by `search_tools`. |

Invalid configuration fails at startup: a duplicated or empty `defer` entry, deferring `search_tools` or `load_tools` themselves, or a catalog cap below 4. Naming a tool nothing registers is accepted at load (a deployment may register it later); searching and loading it then report that no such deferred tool is registered. The generated [configuration catalog](../../../docs/config-catalog.md#turbo-agentturbo-tool-lazy-loader) documents every accepted field.

### What you get

- **Deferred schemas never sent.** Each agent is created with a deny restriction over the deferred names, so neither their schemas nor their guidance sections appear in its requests.
- **Discovery on demand.** `search_tools` matches a keyword against deferred tools the agent has not loaded yet and returns one capped summary line per match. An empty query lists every unloaded deferred tool.
- **Loading by exact name.** `load_tools` lifts the named tools out of that agent's denial; they are callable from the next step, and loading an already-loaded tool is a no-op success. Unknown names fail the call with the registered deferred list.
- **Per-agent isolation.** Loading is agent-scoped and in memory only: another agent, a subagent, or a resumed session starts from the full deferred set again. Unloading the plugin or disposing the agent lifts every restriction it holds.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

### Design concept

The plugin is a restriction manager, not a registry fork. On `agent/created` it records per-agent lazy state and applies `agent.ctx.tools.restrict({ deny })` over the not-yet-loaded names; the registry's own composition then hides those tools (and their guidance) from that agent's steps while every other agent keeps its own set. `load_tools` moves names into the agent's loaded set and re-applies the restriction with the smaller denial, so the next `ToolStep` capture includes them and the loop logs the usual tool-addition for routes that support in-history tool changes. Deferred tools registered after the plugin mounts are denied the same way, because the denial names tools whether or not anything offers them yet.

### Source map

| File | Role |
|---|---|
| [`src/index.ts`](src/index.ts) | Plugin entry: `Config` schema, fail-loud validation, per-agent restrictions, `search_tools`/`load_tools` definitions |

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [Tools subsystem reference](../../../docs/subsystems/tools.md) — registries, `ToolStep`, restrictions, and the execution pipeline this plugin composes.
- [Generated configuration catalog](../../../docs/config-catalog.md#turbo-agentturbo-tool-lazy-loader) — every accepted config field and its source declaration.
- [guard group map](../README.md) — the sibling guard packages.

-----

<a id="model-experience"></a>
## Model Experience

### Deferred tool search

#### What the model sees

`search_tools` returns one line per matching deferred tool, with the description's first line capped. When nothing matches, the result says so and names `load_tools` as the loading mechanism; no deferred schema is exposed by searching:

##### Search result

```markdown
- <tool_name>: <one-line description>
```

#### Token effect

One small result per search; the deferred schemas themselves stay out of every request until loaded.

#### KV Cache effect

Append-only tool result in retained history; the request prefix is unchanged.

### Deferred tool loading

#### What the model sees

`load_tools` confirms the loaded names; the tools themselves become callable from the next step. Loading an already-loaded tool confirms that instead; an unknown name fails the call and lists the registered deferred tools:

##### Load confirmation

```markdown
Loaded: <tool_name>. Available from the next step.
```

#### Token effect

Each loaded tool's schema joins every later request for that agent; deferring tools no task loads saves their full schema cost per request.

#### KV Cache effect

The tool list changes at the next step: routes with in-history tool additions append a tool-addition and keep the cached prefix; other routes redeclare the list. Loading therefore trades one declaration change for the per-request schema saving.

## Known Limitations and Deferred Work

These limits define when the loader is a poor fit. They are current package constraints, not a task backlog.

- **Loaded state is per agent and in memory** — subagents and resumed sessions start fully deferred again, even when the parent or the pre-restart session had loaded a tool.
- **One-step delay** — a loaded tool is callable only from the next step; tasks that need a deferred tool immediately pay one extra round trip.
- **No automatic loading** — the model must search and load; a task whose model never searches never gains the deferred tools.
- **Denial is inherited-only** — a deferred tool an agent's own scope registers itself stays visible, by the registry's restriction semantics.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
