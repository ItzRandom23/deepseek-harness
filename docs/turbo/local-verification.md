# Local verification record

Verified 18-19 December 2026 on Windows x64 with Node 26.15.0 and pnpm 11.28.5, and in Docker Desktop 29.9.2 using the official `node:24.22.3-bookworm` image (Node 24.22.3, pnpm 11.28.5, Linux x64). GitHub Actions is disabled by GitHub on the fork; no CI result is claimed.

The clean clone was created from the local repository at the original audited head and later fast-forwarded through the startup-cleanup fix head and the final generated-catalog head. It was never edited by hand. The Linux clone was first created on the Windows bind mount, then cloned again inside the container filesystem; the bind-mount run was stopped because a single compiler step took over ten minutes. Build and typecheck below ran at the original audited head; lint and coverage ran at the startup-cleanup fix head; frozen-lockfile install, tool-catalog verification, docs build, and docs-fragment verification ran at the final generated-catalog head. Changes after the build head were the startup-cleanup plugin and generated catalogs, the NuGet pins, one lint fix, one error annotation, and the node-tar manifest range; no product behavior outside those changes was edited after coverage started.

## Reproduced gates

| Command | Node | OS | Result |
|---|---|---|---|
| `pnpm install --frozen-lockfile` | 24.22.3 | Linux bookworm (container) | Passed; 1m9.5s in the container clone. A Windows bind-mount attempt passed earlier in 10m26.8s. |
| `pnpm run build` | 24.22.3 | Linux | Passed; 10/10 gates in 490.37s (including Host Typert, host/client compilers and aggregates, host/client bundles, Web build). |
| `pnpm run typecheck` | 24.22.3 | Linux | Passed; 5/5 gates in 21.61s. Same command also passed 5/5 on Windows Node 26.15.0 after the final code edits. |
| `pnpm run lint` | 24.22.3 | Linux | First run failed on `packages/plan/plan-mode/src/reasoning-effort.ts:53` (non-null assertion; caused by this branch). Fixed to optional chaining; rerun passed with 0 warnings and 0 errors in 239.6s. |
| `pnpm run lint` | 26.15.0 | Windows | Passed after the same fix: 0 warnings and 0 errors, 8796 files. |
| `pnpm run test:coverage` | 24.22.3 | Linux | **Failed on all four attempts.** First: 3,331 test files passed, 93 failed, 28 skipped; 71,292 tests passed, 255 failed, 1 expected fail, 291 skipped; 2,316.61s. 139 messages were 5-second timeouts, 14 reported `sandbox-unavailable`, and the run overlapped the verify sweep and Store packaging. Second, in a privileged container with bubblewrap: 3,347 files passed, 79 failed, 26 skipped; 71,349 tests passed, 220 failed, 1 expected fail, 269 skipped; 1,926.32s; 106 timeout messages and no `sandbox-unavailable`. Third run at the final code head, alone in the privileged container: 3,369 files passed, 57 failed, 26 skipped; 71,403 tests passed, 166 failed, 1 expected fail, 269 skipped; 1,678.47s; 66 timeout messages, no `sandbox-unavailable`, and none of the 57 failed spec files is changed by this branch. Fourth, as the non-root `node` user in the privileged container and alone: 3,361 files passed, 65 failed, 26 skipped; 71,413 tests passed, 177 failed, 1 expected fail, 248 skipped; 2,013.23s; 92 timeout messages, no `sandbox-unavailable`, and none of its 65 failed spec files is changed by this branch. Changed-area tests passed; this gate is still not green. |
| `pnpm run test:docs` | 26.15.0 | Windows | Passed; 22/22 gates after the changelog and decision updates. |
| `pnpm run docs:build` | 24.22.3 | Linux | Passed after 68.12s of page rendering. A Windows attempt failed earlier in esbuild temp cleanup with `Access is denied` while other jobs were running. |
| `pnpm run verify-doc-site-fragments` | 24.22.3 | Linux | Passed; 5,824 internal references resolve; 213 raw Markdown files and llms.txt emitted. Windows run failed before the docs site existed. |
| `pnpm run sbom` | 26.15.0 | Windows | Passed; 1,868 CycloneDX components. |
| `pnpm run verify-production-advisories` | 26.15.0 | Windows | Passed; 0 unaccepted high/critical production advisories. |
| `gitleaks detect --source . --redact --log-opts=--all --config .gitleaks.toml` | 26.15.0 | Windows | Passed; scanned 517,955,706 bytes in 5m0s, no leaks found. |

After the clean-clone gates, pnpm overrides for the remaining reachable moderate advisories were expanded. On Windows Node 26.15.0 after that change, `pnpm install --frozen-lockfile --ignore-scripts` passed in 1.2s, `pnpm run typecheck` passed 5/5 in 48.42s, and `pnpm audit --prod` reported 0 advisories. A targeted suite over seven affected package directories completed 101 of 103 spec files with no `FAIL` line before the two remaining long files (`linked-resolution-matrix.spec.ts` and `poppler-real.spec.ts`) were stopped after more than 25 minutes. No full coverage or clean-clone build result exists for this final dependency batch.

## Verify-script sweep

All 83 `verify-*` scripts from the root manifest were launched on Windows Node 26.15.0 with four concurrent workers. The first pass returned 69 passes and 14 failures. The seven stale generated-artifact failures and the `verify-tool-catalog` Windows esbuild-cleanup failure were re-run after regeneration or in Linux; `verify-cli-help` passed alone after resource contention cleared. The table records the final state.

Scripts that need arguments were invoked as defined by the manifest `pnpm run <name>`; their bare commands report missing arguments and are recorded as such rather than as a repository failure. `verify-turbo-config` is an intentional owner gate until the three placeholders are supplied. `verify-client-domain-graph` reports the same CSS-sibling import violations at the upstream base worktree before this branch, which contains none of this branch's changes.

| Command | Node | OS | Result |
|---|---|---|---|
| `verify-agent-note-classification` | 26.15.0 | Windows | Passed |
| `verify-agent-note-format` | 26.15.0 | Windows | Passed |
| `verify-application-entrypoints` | 26.15.0 | Windows | Passed |
| `verify-archived-agent-notes` | 26.15.0 | Windows | Passed |
| `verify-cli-help` | 26.15.0 | Windows | Passed after fix/regeneration |
| `verify-client-catalog` | 26.15.0 | Windows | Passed |
| `verify-client-domain-graph` | 26.15.0 | Windows | Not passing — Pre-existing (confirmed on the upstream base worktree before this branch); unrelated UI files. |
| `verify-client-package-consumer-types` | 26.15.0 | Windows | Passed |
| `verify-client-packages` | 26.15.0 | Windows | Passed |
| `verify-client-route-resolution` | 26.15.0 | Windows | Passed |
| `verify-client-ui-i18n` | 26.15.0 | Windows | Passed |
| `verify-compiler-parity` | 26.15.0 | Windows | Not passing — Command without arguments: requires two compiler implementations; not a repository result. |
| `verify-concrete-terms` | 26.15.0 | Windows | Passed |
| `verify-config-catalog` | 26.15.0 | Windows | Passed |
| `verify-config-source-ownership` | 26.15.0 | Windows | Passed |
| `verify-cordis-api` | 26.15.0 | Windows | Passed after fix/regeneration |
| `verify-cordis-catalog` | 26.15.0 | Windows | Passed after fix/regeneration |
| `verify-cordis-config` | 26.15.0 | Windows | Passed |
| `verify-cordis-inspect-catalog` | 26.15.0 | Windows | Passed |
| `verify-cordis-root` | 26.15.0 | Windows | Passed |
| `verify-css-selectors` | 26.15.0 | Windows | Passed |
| `verify-default-product-isolation` | 26.15.0 | Windows | Passed |
| `verify-dependency-catalog` | 26.15.0 | Windows | Passed |
| `verify-doc-budgets` | 26.15.0 | Windows | Passed |
| `verify-doc-graphs` | 26.15.0 | Windows | Passed after fix/regeneration |
| `verify-doc-refs` | 26.15.0 | Windows | Passed |
| `verify-doc-site-fragments` | 24.22.3 | Linux | Passed in Linux after required preparation |
| `verify-dsh-package-licenses` | 26.15.0 | Windows | Passed |
| `verify-empty-catch` | 26.15.0 | Windows | Passed |
| `verify-exec-host-functions` | 26.15.0 | Windows | Passed |
| `verify-export-jsdoc` | 26.15.0 | Windows | Passed |
| `verify-installer-locales` | 26.15.0 | Windows | Passed |
| `verify-locale-metadata` | 26.15.0 | Windows | Passed |
| `verify-md-links` | 26.15.0 | Windows | Passed |
| `verify-md-wrap` | 26.15.0 | Windows | Passed |
| `verify-mermaid` | 26.15.0 | Windows | Passed |
| `verify-module-graph` | 26.15.0 | Windows | Passed |
| `verify-no-bare-dispatcher` | 26.15.0 | Windows | Passed |
| `verify-no-nested-ternary` | 26.15.0 | Windows | Passed |
| `verify-no-new-deprecated-api-uses` | 26.15.0 | Windows | Passed |
| `verify-no-top-level-await` | 26.15.0 | Windows | Passed |
| `verify-no-unknown-casts` | 26.15.0 | Windows | Passed |
| `verify-node-next-types` | 26.15.0 | Windows | Passed |
| `verify-npm-install-layout` | 26.15.0 | Windows | Passed |
| `verify-official-bundle-catalog` | 26.15.0 | Windows | Passed |
| `verify-optional-dependency-imports` | 26.15.0 | Windows | Passed |
| `verify-package-dependencies` | 26.15.0 | Windows | Passed |
| `verify-package-meta` | 26.15.0 | Windows | Passed |
| `verify-package-paths` | 26.15.0 | Windows | Passed |
| `verify-package-readme-limitations` | 26.15.0 | Windows | Passed |
| `verify-package-readme-model-experience` | 26.15.0 | Windows | Passed |
| `verify-package-readme-summaries` | 26.15.0 | Windows | Passed |
| `verify-persistence-catalog` | 26.15.0 | Windows | Passed after fix/regeneration |
| `verify-persistence-changes` | 26.15.0 | Windows | Passed after fix/regeneration |
| `verify-persistence-formats` | 26.15.0 | Windows | Passed |
| `verify-persistence-releases` | 26.15.0 | Windows | Passed |
| `verify-plugin-entry-exports` | 26.15.0 | Windows | Passed |
| `verify-plugin-packages` | 26.15.0 | Windows | Passed |
| `verify-plugin-record-callers` | 26.15.0 | Windows | Passed |
| `verify-product-config-sync` | 26.15.0 | Windows | Passed |
| `verify-product-use` | 26.15.0 | Windows | Passed |
| `verify-production-advisories` | 26.15.0 | Windows | Passed |
| `verify-provider-data` | 26.15.0 | Windows | Passed |
| `verify-public-repository-links` | 26.15.0 | Windows | Passed |
| `verify-repository-references` | 26.15.0 | Windows | Passed |
| `verify-runtime-closure` | 26.15.0 | Windows | Passed |
| `verify-sdk-preset-patches` | 26.15.0 | Windows | Passed |
| `verify-session-format-catalog` | 26.15.0 | Windows | Passed |
| `verify-skill-invocation-metadata` | 26.15.0 | Windows | Passed |
| `verify-subsystem-pages` | 26.15.0 | Windows | Passed |
| `verify-theme-attributes` | 26.15.0 | Windows | Passed |
| `verify-third-party-notices` | 26.15.0 | Windows | Passed after fix/regeneration |
| `verify-tool-catalog` | 24.22.3 | Linux | Passed in Linux after required preparation |
| `verify-translation-pairing` | 26.15.0 | Windows | Passed |
| `verify-translation-prompt` | 26.15.0 | Windows | Passed |
| `verify-tsconfig-paths` | 26.15.0 | Windows | Passed |
| `verify-turbo-config` | 26.15.0 | Windows | Not passing — Owner configuration: feedbackFormUrl, privacyPolicyUrl, supportEmail are placeholders. |
| `verify-type-equiv` | 26.15.0 | Windows | Passed |
| `verify-typed-errors` | 26.15.0 | Windows | Passed after fix/regeneration |
| `verify-typescript-compiler` | 26.15.0 | Windows | Passed |
| `verify-upgrade-guides` | 26.15.0 | Windows | Passed |
| `verify-v3-event-vocabulary` | 26.15.0 | Windows | Not passing — Command without arguments: requires --source-ref <commit>; not a repository result. |
| `verify-workflow-guest` | 26.15.0 | Windows | Passed |


## Store local verification

- Developer Mode registry flag: yes. `SeCreateSymbolicLinkPrivilege`: not granted.
- Runtime preparation initially failed because the packaged Electron binary could not write under the machine TEMP directory. With `TEMP` and `TMP` pointing at `apps/desktop/.desktop-build/temp-electron`, direct `prepare:dsh --defer-runtime-smoke` exited 0 after pnpm install, native rebuilds, Office round trips, and runtime-payload checks.
- Electron Builder reached MakeAppx with the real Store identity, Publisher `CN=012BB390-D5CA-4AFD-958F-C33F547A48BB`, executable `app\Turbo Agent.exe`, protocols `turbo-agent` and `dsh`, and 35 AppX assets. MakeAppx rejected relationship-part names under `_rels` (0x8007007b). The generated mapping packed after excluding 17 files in the unreferenced `python_docx-1.2.0` source template directory; `python-docx` uses `templates/default.docx`, and no code referenced that directory. The resulting TEST-ONLY MSIX is 435,164,652 bytes.
- `signtool sign` succeeded with the temporary matching-subject certificate. `signtool verify /pa` reported an untrusted self-signed root. Signed MSIX install failed with 0x800B0109; unsigned install with `-AllowUnsigned` failed with 0x80073D2C because the publisher is not in the unsigned namespace. Adding the certificate to CurrentUser Root was blocked by a Windows trust prompt and was not completed; no root certificate exists in the store.
- `Add-AppxPackage -Register` of the staged manifest in Developer Mode succeeded. `Get-AppxPackage` reported `PackageFamilyName IRInteractiveStudios.TurboAgent_ez7p41tnvgfsr` and `PackageFullName IRInteractiveStudios.TurboAgent_0.3.0.0_x64__ez7p41tnvgfsr`.
- Launch from the AppsFolder opened a `Turbo Agent is unavailable` window. The app's crash report says `desktop welcome: Web request failed` at `openInitialWindow`; first-run provider setup, shell tool, and protocol activation were not reached. Computer-Use access approval timed out, so no screenshot was read.
- `Remove-AppxPackage` removed the registration; `Get-AppxPackage` then returned no package, the five Turbo Agent processes were stopped, and the temporary certificate was removed from CurrentUser My. Windows Application Certification Kit was not run.
