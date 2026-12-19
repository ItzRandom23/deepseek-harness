# Release candidate assessment

Assessed 19 December 2026 on `turbo-agent-work`. This is a local-evidence assessment, not a certification. A failed or missing result stays a blocker.

## Verdict

**NOT READY**. Do not call this a release candidate today. The local build, typecheck, lint, SBOM, and production-advisory checks passed, but the required owner placeholders are unresolved, the last full coverage gate was red, the Store package has not been rebuilt and revalidated after the branding work, the brand sweep is incomplete, and no current CI lane has completed successfully.

## Release criteria

| Area | Status | Evidence | Owner |
|---|---|---|---|
| Build | PASS | `pnpm run build` on this code state: 10/10 gates in 86.98 s, including Desktop bundle and Web build. | agent |
| Typecheck | PASS | `pnpm run typecheck`: 5/5 gates in 170.90 s. | agent |
| Lint | PASS | `pnpm run lint`: 0 warnings, 0 errors, 8,803 files in 212.6 s. | agent |
| Focused unit tests | PASS | `ui-conversation/tests/skeleton.client.spec.tsx`: 44 passed. Welcome renderer, About/general components, and product-defaults: 44 passed. | agent |
| Documentation gates | PASS | `pnpm run test:docs`: 22/22 gates in 49.39 s, including 1,616 consistent translation pairs. The new branding-check README has a recorded bilingual pair. | agent |
| Coverage gate | NOT GREEN / NOT FRESH | Four Linux attempts at earlier heads failed 255, 220, 166, and 177 tests; none of the 65 failed files in the last attempt were changed by this branch. No full `test:coverage` run was made at the assessed head; earlier numbers are not current-head proof. | agent |
| Product config | FAIL | `pnpm run verify-turbo-config` exits 1: `feedbackFormUrl`, `privacyPolicyUrl`, `supportEmail` are still placeholders. `verify-product-config-sync` passes. | owner |
| Production advisories | PASS | `pnpm run verify-production-advisories`: no unaccepted high/critical production advisories (0 blocking allowed). | agent |
| SBOM | PASS | `pnpm run sbom`: wrote 1,865 components to `.artifacts/sbom.cdx.json`. | agent |
| Secret scan | NOT REPRODUCED | `gitleaks` is not on PATH in this session. The earlier full-history scan at an older head found no leaks, but that is not a fresh current-head scan. | agent |
| CI | FAILED / INCOMPLETE | GitHub Actions runs accepted for the current branch head: Node Addon System and Release (vendor) succeeded; Release (dsh) failed in `Dependency layout`; Build PR preview failed in `cloudflare pages preview`; E2E and plugin-compat were skipped; CI, CI Python, CI Windows, and Security were still in progress at observation. | owner / CI |
| Brand sweep | PARTIAL | Source, built Web, and fresh client artifacts contain no whale filenames, signatures, or known hashes after removing stale compiled types. The older TEST MSIX still contains both whale signatures and predates this change; it must be rebuilt. | agent |
| Store package | NOT REVALIDATED | A prior AppX built and signed with the temporary cert, but trust and install are unverified. A full Store build has not been rerun since the branding and home-copy changes. | agent / owner |
| Store identity | PASS for reserved fields | `turbo.config.json` has product name, Store product id, package identity, publisher, and publisher display name filled. | owner |
| Product-goal evidence | PARTIAL | Keyless baselines and optimization documentation exist; `live-results.md` says the live A/B was skipped and no live savings or success parity is claimed. No separate product-goal command result was found. | agent |
| Signed install / WACK | BLOCKED | Owner has not confirmed the certificate is trusted; trust-store changes are not made by the agent. WACK has not run. | owner |
| Legal/privacy/support content | BLOCKED | Owner must supply the three placeholders. The feedback form, support email, and privacy policy URL must never be invented. | owner |

## Blockers: agent can fix

1. Re-run the full coverage gate at the current head and classify or fix its failures. Earlier red runs are not a pass.
2. Finish the brand sweep: re-scan built output after another clean, check remaining image metadata, and confirm the new animation screenshots and evidence.
3. Rebuild the Store AppX from this head, re-scan its contents, and revalidate its install path after the owner trusts the test certificate.
4. Obtain a fresh full-history gitleaks result once the binary is available.
5. Capture the remaining before/after screenshots and refresh the release audit and local-verification record with current-head evidence.
6. Investigate the failed CI lanes (`Release (dsh)` dependency layout and the PR-preview build) and rerun them after fixes.

## Blockers: needs the owner

1. Supply real `feedbackFormUrl`, `supportEmail`, and `privacyPolicyUrl` values in `turbo.config.json`.
2. Install the TEST-ONLY certificate into `Cert:\LocalMachine\TrustedPeople` (the agent will not change certificate trust) and later remove it.
3. Review the current CI runs until a green required-check set exists; do not enable branch protection before then.
4. Complete Partner Center metadata, age rating, certification notes, and final submission; the agent must not submit or publish packages, tags, or releases.

## Shortest path

Resolve the three owner values, run the failing coverage gate at this head, replace the remaining whale asset and complete the brand sweep, rebuild/recheck the AppX, and wait for a completed green CI result. Then reissue this assessment with the new commit hash and command output. Until all of those are observed, the honest answer is **not a release candidate yet**.
