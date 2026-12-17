# Turbo Agent threat model

English only while the release process is being stabilised. This is a working security document, not a certification or legal opinion.

## Assets

- Provider API keys, account grants, and other credentials in the environment or OS credential store.
- User source code, local files, shell history, session transcripts, and tool output.
- The integrity of the application binaries, updates, npm packages, plugins, and bundled skills.
- The user's local availability, filesystem, network, and existing running processes.

## Actors

- A user who installs the app and configures a model provider.
- A malicious or compromised repository, file, web page, MCP server, plugin, dependency, or release artifact.
- Another local process or user on the machine.
- A network attacker between the app and a configured model provider or update service.

## Primary threats and controls

| Threat | Who can trigger it | Required control |
|---|---|---|
| Prompt injection causes destructive or data-exfiltration tool calls | Untrusted model input from repository, web, tool, or MCP content | Treat model output as untrusted; default approval `ask`; workspace-write sandbox; explicit escalation; no automatic credential access. |
| Shell or filesystem escapes the workspace | Malicious repository, generated script, or model tool call | Sandbox policy resolution by the executor; canonical path checks; symlink escape tests; least-privilege mounts. |
| Secret leakage in prompts, logs, sessions, crash reports, or the external feedback form | Bugs, diagnostics, copied environment, or malicious input | Credentials only through managed references; redaction in exports and logging; no environment forwarding by default; no automatic attachments to feedback. |
| Default outbound traffic to a vendor endpoint | Default profile or telemetry row | No provider or telemetry endpoint is enabled by default; clean-profile network evidence. |
| Malicious plugin or MCP server executes with agent privileges | Third-party plugin installation | Explicit user action to install/enable; documented privilege; pinned versions where supplied; no auto-install from fetched content. |
| Malicious or hijacked release artifact | Compromised CI, dependency, or account | Lockfile, dependency review, SHA-pinned Actions, protected release branch, build attestations and SBOM, signed artifacts. |
| Local network access to the control server | Another host or local process | Loopback bind by default; authentication token for non-loopback; Host validation; strict CORS/CSRF and CSP. |
| Desktop renderer compromise | Malicious page or content in an embedded view | Context isolation, no Node integration, sandboxed renderer, validated IPC, restricted navigation and external links. |
| Deep-link abuse | Malicious website invoking `turbo-agent://` | Parse and validate every field; no automatic privileged action; confirmation for state-changing actions. |
| Denial of service or loop | Repeated tool calls or huge outputs | Output budgets/spill, turn/time limits, repeat guard, cancellation and disposal. |

## Current release controls and open work

The shipped base bundle defaults to workspace-write file access and approval mode `ask`. The provider, account, and telemetry rows are opt-in. The Windows release is not yet signed or submitted to the Store.

Open work is tracked in [the release audit](../turbo/release-audit.md): end-to-end clean-profile network monitoring, full-history secret scan, CodeQL/Semgrep and gitleaks CI, signing and Store packaging, and an independent security review before a public 1.0.

## Out of scope

The source model's training, the provider's server-side handling after a user sends a request, and the security of unrelated software on the machine. The [privacy policy](../../PRIVACY_POLICY.md) describes the data flow; this document describes adversarial risk.
