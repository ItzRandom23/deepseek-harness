# Turbo Agent: zero-to-production playbook (repository-corrected copy)
+
+English only. The original playbook remains a general checklist; the following corrections are authoritative for this fork.
+
+## Corrections
+
+- **Node:** the repository supports `^24.22.3 || >=26.13.1` (`package.json`). Run a Node 24.22.3 lane and a Node 26 lane. `.nvmrc` and `.node-version` both pin 24.22.3 for the primary lane.
+- **Coverage:** the real gate is `pnpm run test:coverage` with per-file coverage on `packages/*/*/src`, not `pnpm test`.
+- **CI runners:** pull-request jobs default to GitHub-hosted `ubuntu-24.04` and `windows-2025`; set repository variables `DSH_CI_LINUX_RUNNER` and `DSH_CI_WINDOWS_RUNNER` only when a deployment provides other runners. The fork has no upstream self-hosted pools. Use that capability only for failure scrutiny, not for unattended commands against a private repository.
+- **GitHub CLI:** pass `-R ItzRandom23/deepseek-harness` to every `gh` command so calls target the fork, not the upstream remote.
+- **Environment names:** source uses `TURBO_HOME` and `TURBO_AGENTS_HOME`, with retained `DSH_*` compatibility names. There is no `TURBO_AGENT_*` prefix; do not invent one.
+- **No sign-in / no default provider:** the shipped Web and Desktop app is account-free. `deepseek-account`, `deepseek-auth`, the DeepSeek account/API-key model routes, account UI, account notifications, chat import, DeepSeek web-search defaults, and the legacy feedback surfaces are disabled by default. DeepSeek is an optional provider that a user must add or enable explicitly with their own credential. The generic pi-ai/custom-provider path remains available and the first-run Models page supports OpenAI-compatible, Anthropic-style, local, and custom endpoints.
+- **Feedback:** the only default feedback link is the About row that opens `feedbackFormUrl` from root `turbo.config.json` in an external browser/new tab. It attaches no diagnostics, prompts, files, or device details. Unresolved `<...>` values fail the release audit.
+- **Telemetry:** session telemetry, session-log upload, and desktop product analytics are off by default; no vendor telemetry endpoint is configured.
+- **Live A/B:** a missing provider key means skip the live run. Keep output shaping and compaction dedupe opt-in in the shipped base bundle until paired live results show equal-or-better task success and a meaningful token or cost reduction. Report keyless fixture measurements only as heuristics.
+- **Rollback:** rollback is not applicable to the first release. Gate the first stable promotion on a rollback drill in the beta channel.
+- **Language:** Turbo Agent-owned documentation is English only. The inherited upstream bilingual tree remains; Turbo docs no longer carry Chinese mirrors.
+
+## Release gates
+
+The release candidate is not ready while any of these is open: unresolved product-config placeholders, a failed required CI lane, an unverified security finding, missing signed/profiled release artifacts, an unverified Store package, or an unperformed live benchmark. See [release-audit.md](release-audit.md) for the current evidence and owner steps.
+
+The MIT attribution and the "not affiliated with, sponsored by, or endorsed by DeepSeek" notice stay in the license and About surfaces. Never publish, push a tag, create a GitHub release, or submit to Partner Center without the explicit owner decision.
*** Update File: C:\Users\pulki\Documents\Harness\docs\security\threat-model.md
@@
-| Malicious or hijacked release artifact | Compromised CI, dependency, or account | Lockfile, dependency review, SHA-pinned Actions, protected release branch, provenance/SBOM, signed artifacts. |
+| Malicious or hijacked release artifact | Compromised CI, dependency, or account | Lockfile, dependency review, SHA-pinned Actions, protected release branch, build attestations and SBOM, signed artifacts. |
*** End Patch
