# Security policy

## Reporting a vulnerability

Do not open a public issue. Use the repository's private **Security → Advisories → Report a vulnerability** flow at <https://github.com/ItzRandom23/deepseek-harness/security/advisories>. Include the affected version, reproduction steps, impact, and any suggested fix. Never include API keys, tokens, or private user data in a report.

The maintainer aims to acknowledge reports within three business days and to give a severity triage within seven business days. This is a target, not a service-level guarantee. Please allow time for a fix and a patched release before public disclosure.

## Severity and response targets

| Severity | Examples | Fix target after triage |
|---|---|---|
| Critical | Unauthenticated remote code execution, credential exfiltration at scale | 7 days |
| High | Local privilege boundary bypass, protected data disclosure, compromised release | 14 days |
| Medium | Limited disclosure, denial of service, security control bypass | 30 days |
| Low | Hardening and defence-in-depth findings | Next scheduled release |

## Supported versions

Only the latest published release and the current `turbo-agent-work` branch are maintained. Before the first public release, reports against the current branch are welcome.

## Scope

In scope: the Turbo Agent CLI, Web UI, desktop application, shipped bundles, and release packaging in this repository. The upstream DeepSeek Harness project is not the maintainer of this fork; report fork-specific issues here.

Out of scope: third-party model providers, MCP servers, connectors, or plugins supplied by someone else. Report those to their maintainers; a vulnerability in the adapter or isolation code owned by this repository is still in scope.

Turbo Agent is an independent MIT-licensed fork of DeepSeek Harness and is not affiliated with, sponsored by, or endorsed by DeepSeek.
