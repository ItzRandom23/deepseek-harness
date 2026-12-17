# Turbo Agent known issues

Issues found in this fork that are not fixed here, with evidence. Anything fixed during a phase is committed with that phase instead of landing here.

English | [中文](known-issues.zh.md)

### Full coverage lane is red on this Windows machine for environment reasons (Phase 5)

- **Symptom:** `pnpm run test:coverage` under Node 24.22.3 on this Windows machine finishes with hundreds of failures concentrated in `packages/experimental/client-ui-forge`, `packages/experimental/worktree`, `packages/boot/plugin-market` (repository-cache), and several desktop suites, even though the same suites pass individually or in smaller batches.
- **Evidence:** The same suites pass when run alone or in smaller targeted batches (`session-telemetry-otel`, `migrate-sessions-to-v4`, deprecated-API inventory, app-boot suites). The residual failures are `EBUSY: resource busy or locked` on temp-directory removal, 5s test timeouts on git/worktree operations, and `upload-with-credentials` requiring PowerShell 7 (`pwsh`), which is not installed on this machine (only Windows PowerShell 5.1). `scripts/release/pack.spec.ts` refusals also depend on whether a local build has staged `apps/cli/docs`, so they flip with local build state.
- **Why not fixed here:** These are host-environment limits (Windows file locking, missing `pwsh`, disk speed under parallel workers), not fork regressions; CI owns the POSIX lanes for this gate. Fixing them would mean weakening upstream test synchronization, which is out of rebrand scope.
- **Full-suite classification (2026-12-16, Node 26 on this machine):** `pnpm run test` reports 767 failed / 68,314 passed. By signature: 505 test timeouts, 87 `EBUSY` lock failures, 16 `pwsh`-related, plus `ENOTEMPTY`/`ENOENT` cleanup races — the environment class above. The remaining assertion failures were load cascades that pass standalone (workflow-shape specs, pack specs), plus stale expectations fixed in that pass (typert banner snapshots, pack fixture scope name, python-sdk dry-run quoting). Nothing in the run implicated the fork's feature work.
- **App-icons exception (resolved):** real logo assets landed in `assets/branding-source/` (master `logo-1024.png`); the desktop tile SVG now embeds the raster master behind the shadow/artwork groups the render pipeline crops, and `apps/web/tests/app-icons.spec.ts` passes. A vector redraw of the mark remains future work if a scalable source is ever commissioned.

### Bilingual pairing records are stale repo-wide since the rebrand

- **Symptom:** The corpus-wide `verify-translation-pairing` check (run by `doc-sync`) reports 459 stale pair files with 8,278 out-of-sync sections (measured 2026-12-15): record section keys still carry pre-rebrand heading paths (from the old `@deepseek-ai/dsh-*` package titles), while the documents themselves are already renamed. Pairs a fork commit touches get re-recorded in that commit (Phase B re-recorded the pairs it edited), so the staged pre-commit hook stays green.
- **Why not fixed here:** Re-recording every pair corpus-wide is a mechanical sweep unrelated to any single phase; done blindly it would also bless any EN/ZH content drift accumulated since. It should land as its own reviewed change that first brings the Chinese mirrors in line, then re-records.
- **What would fix it:** For each stale pair, align the Chinese mirror with the current English (most pairs only need the re-recorded hashes), then run `pnpm run verify-translation-pairing --write` corpus-wide in one dedicated commit. Cost/risk estimate (2026-12-15): 459 sidecar files and 8,278 sections to review; a blind `--write` would bless any EN/ZH drift accumulated since the rebrand without aligning the Chinese mirrors, and the resulting diff buries future blame across the corpus. It needs explicit owner approval before anyone runs it.

### Remaining upstream PR-governance workflows cannot pass on this fork yet (Phase A/B CI)

- **Evidence (draft PR #1, 2026-12-15):** The `Policy` and weighted-approval workflows end in `startup_failure` because the base-branch definitions call the upstream-internal `deepseek-harness-check@master` action, which returns 404 from this fork. `Issue lifecycle` fails with "The 'client-id' input must be set" because this fork has no GitHub App credentials configured. The serial CI lanes (`node 24 / static`, build, coverage) target the self-hosted runner label `dsh-ubuntu-24-04-16core`, which no runner on this fork carries.
- **Why not fixed here:** These failures need owner-side GitHub configuration — app credentials, a registered self-hosted runner or hosted-failover repository variables, or a decision to replace the upstream-internal actions. The runner decision is deferred to the Phase G re-audit.

### Subagent snapshot scenarios need a POSIX re-record after the agent teamwork gate (2026-12-17)

- **Symptom:** `pnpm run test:snapshot -t subagent-spawn-in-process` fails for the SDK and headless scenarios: the replayed Session now carries the `team/mode` record and the `team:policy` prompt section that the scenario's team fixture adds, so the committed fixture no longer matches the replayed Session.
- **Evidence:** The scenario runtimes (`snapshots/sdk/subagent-spawn-in-process/runtime.cordis.yml`, `snapshots/session/subagent-spawn-in-process/runtime.cordis.yml`) now mount `packages/team/agent-team/tests/enable-team-fixture.ts`, because delegation is withheld while agent teamwork is off. Replaying the committed fixtures reports one extra Session record (14 → 15) and a changed request header.
- **Why not fixed here:** Recording needs `DEEPSEEK_API_KEY`, and refreshing on this Windows machine rewrites the fixtures with machine-specific temporary paths (`C:\Users\...\Temp\dsh-log-snap-...`) that the corpus policy forbids. The fixture re-record belongs on a clean POSIX checkout.

### Client catalog verification fails corpus-wide off CI (pre-existing)

- **Symptom:** `pnpm run verify-client-catalog` (and its generator) report 461 contract violations of one class — registrations targeting slots no SlotMap merge declares — across packages this fork has not touched, including `settings.section` itself.
- **Evidence:** Identical 461-violation output on 2026-12-16 with all provider-gate/brand changes stashed (HEAD before them) and with them applied; the brand registrations appear only in the same generic class as hundreds of untouched packages.
- **Why not fixed here:** The scan appears to need a contracts build state this Windows checkout does not produce the same way CI does, or it has a corpus-wide blind spot. Either way it is not caused by recent feature work; tracked for a dedicated tooling investigation before anyone treats the gate as a merge signal locally.
