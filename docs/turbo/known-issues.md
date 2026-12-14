# Turbo Agent known issues

Issues found in this fork that are not fixed here, with evidence. Anything fixed during a phase is committed with that phase instead of landing here.

English | [中文](known-issues.zh.md)

### `verify-cordis-config` fails on `apps/cli/tests/profiles/acp/cordis.yml` (Windows only, pre-existing)

- **Symptom:** `pnpm run verify-cordis-config` reports exactly one error, `apps\cli\tests\profiles\acp\cordis.yml: root must be a Loader entry array`, on Windows checkouts; the gate passes on POSIX.
- **Root cause:** That path is a git symlink (mode `120000`) to `snapshots/acp/escalation-approved/cordis.yml`. With `core.symlinks=false` (no Developer Mode/admin), git materializes it as a regular 59-byte file containing the literal target path. The gate (`scripts/verify-cordis-config.ts`) parses it as a YAML scalar string, not an array. On POSIX the symlink dereferences to the target's 12-entry Loader array and passes.
- **Upstream evidence:** At base commit `bb6cdc3826` the symlink blob, the discovery glob in `scripts/cordis-config-files.ts`, and the root-shape check are byte-identical to this branch; the fork's diff to `verify-cordis-config.ts` renames only chooser/tool-registry package constants. The snapshot package renames inside the symlink target change plugin names only, not the root shape, and cannot affect this error.
- **Why not fixed here:** It is an upstream Windows-checkout limitation in how the gate follows symlinks, not a rebrand regression. Fixing it means changing shared gate/discovery semantics, which belongs upstream; the fork's scope is the rename. Workaround locally: enable Windows symlinks (Developer Mode, `core.symlinks=true`) and re-checkout, or run this gate on POSIX/CI.
- **What would fix it upstream:** Make the gate symlink-aware — e.g. in `cordisConfigFiles`/the verify loop, detect a symlink (or a parse result that is a single relative path) and validate the resolved target in place of the stub — or replace the symlink with a real Loader include entry so the stub file itself is a valid entry array on every platform.

### Full coverage lane is red on this Windows machine for environment reasons (Phase 5)

- **Symptom:** `pnpm run test:coverage` under Node 24.22.3 on this Windows machine finishes with hundreds of failures concentrated in `packages/experimental/client-ui-forge`, `packages/experimental/worktree`, `packages/boot/plugin-market` (repository-cache), and several desktop suites, even though the same suites pass individually or in smaller batches.
- **Evidence:** The same suites pass when run alone or in smaller targeted batches (`session-telemetry-otel`, `migrate-sessions-to-v4`, deprecated-API inventory, app-boot suites). The residual failures are `EBUSY: resource busy or locked` on temp-directory removal, 5s test timeouts on git/worktree operations, and `upload-with-credentials` requiring PowerShell 7 (`pwsh`), which is not installed on this machine (only Windows PowerShell 5.1). `scripts/release/pack.spec.ts` refusals also depend on whether a local build has staged `apps/cli/docs`, so they flip with local build state.
- **Why not fixed here:** These are host-environment limits (Windows file locking, missing `pwsh`, disk speed under parallel workers), not fork regressions; CI owns the POSIX lanes for this gate. Fixing them would mean weakening upstream test synchronization, which is out of rebrand scope.
- **App-icons exception (resolved):** real logo assets landed in `assets/branding-source/` (master `logo-1024.png`); the desktop tile SVG now embeds the raster master behind the shadow/artwork groups the render pipeline crops, and `apps/web/tests/app-icons.spec.ts` passes. A vector redraw of the mark remains future work if a scalable source is ever commissioned.

### Bilingual pairing records are stale repo-wide since the rebrand

- **Symptom:** The corpus-wide `verify-translation-pairing` check (run by `doc-sync`) reports thousands of out-of-sync sections for pairs nobody has edited since the rebrand: record section keys still carry pre-rebrand heading paths (from the old `@deepseek-ai/dsh-*` package titles), while the documents themselves are already renamed. Pairs touched by a fork commit are re-recorded in that commit, so the staged pre-commit hook stays green.
- **Why not fixed here:** Re-recording every pair corpus-wide is a mechanical sweep unrelated to any single phase; done blindly it would also bless any EN/ZH content drift accumulated since. It should land as its own reviewed change that first brings the Chinese mirrors in line, then re-records.
- **What would fix it:** For each stale pair, align the Chinese mirror with the current English (most pairs only need the re-recorded hashes), then run `pnpm run verify-translation-pairing --write` corpus-wide in one dedicated commit.
