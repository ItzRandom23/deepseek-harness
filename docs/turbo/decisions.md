# Turbo Agent release decisions

English only for Turbo Agent-owned documents. The inherited upstream documentation keeps its existing bilingual tree; new Turbo Agent documents are not translated until multilingual support is revisited.

## Decisions

| Area | Decision | Why |
|---|---|---|
| CI runners | Default Linux pull-request jobs to `ubuntu-24.04` and Windows jobs to `windows-2025`; allow `DSH_CI_LINUX_RUNNER` and `DSH_CI_WINDOWS_RUNNER` overrides. | The fork has no upstream self-hosted pools and must not depend on paid larger runners. |
| CI failures | Fix the reproducible gate failures on this fork; compare a failure with the upstream base commit in a separate worktree before calling it pre-existing. | Same evidence standard as upstream; no blanket exclusions. |
| Fork-only governance workflows | Disable `Issue policy`, all three `Policy` workflows, `weighted-approval`, and `weighted-approval-machine` in the fork's Actions settings (`disabled_manually`). Leave the workflow files upstream-compatible and never add these runs to branch-protection required checks. Re-enable only in the upstream repository with its private check action, App secrets, and project configuration. | They fail on this fork because they read trusted default-branch files or call the inaccessible private `deepseek-harness-check` action; no ticket or code change here can make them authoritative on the fork. |
| Sign-in and DeepSeek | Disable the shipped `deepseek-account`, `deepseek-auth`, DeepSeek account model route, account UI, account notifications, and chat import in the default profiles. Keep their packages for optional, explicit re-enabling. | The default app needs no account; optional provider support remains possible without deleting compatibility code. |
| Default provider | Disable the DeepSeek API-key model route and DeepSeek web search defaults in the base bundle. Leave the generic provider adapter and user-owned provider setup available. | No provider endpoint or model is preselected, so a clean profile makes no model request until the user configures one. |
| Telemetry | Keep session telemetry and session-log upload disabled by default; set desktop product analytics to disabled in the shipped web bundle. | Opt-in only, no default outbound reporting. |
| Dependency audit | Add a Security workflow that reports `pnpm audit` findings without making the known transitive backlog block unrelated CI; keep the report visible and track remediation as a release blocker. | The current lockfile has 70 production and 124 total advisories; silently failing or silently ignoring them would both be misleading. |
| Secret scan | Allowlist only known synthetic test fixtures, generated build output, translation hashing records, and the reviewed false-positive locale file. | Full-history gitleaks initially reported false positives from fixtures; no production credential is allowlisted. |
| Product values | Keep feedback URL, support email, privacy URL, and Store identity in one root `turbo.config.json`. Unresolved `<...>` values are release-audit failures. | One obvious edit point for the owner; placeholders cannot silently become release evidence. |
| Feedback | The About settings row opens the configured HTTPS form directly in an external browser/new tab. Remove the legacy in-app feedback surfaces from the default web bundle. | No diagnostics, prompts, or files are attached automatically; no in-app webview. |
| Live benchmark | Skip the live A/B while no provider key is configured. Keep shaping and dedupe opt-in until measured. | The product goal requires success parity; keyless fixture numbers are not live evidence. |
| Rollback | Rollback is not applicable to the first release. Gate the first stable promotion on a rollback drill in the beta channel. | There is no earlier published version to install before the first release. |
| Store route | Use an MSIX/Store package build prepared from the repository and submitted manually through Partner Center. | The Store owns updates; the owner must complete identity reservation, signatures, certification, and submission. |
| Release actions | Never publish packages, tags, GitHub releases, or Partner Center submissions without explicit owner confirmation. | Hard limit in the request. |
