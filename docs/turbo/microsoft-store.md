# Microsoft Store preparation

English only. Prepared 17 December 2026 from Microsoft's public documentation; this is not a guarantee of certification. Re-check the linked pages before submission.

## Current policy facts used for this design

- Microsoft's [MSIX app package requirements](https://learn.microsoft.com/en-us/windows/apps/publish/publish-your-app/msix/app-package-requirements?pivots=store-installer-msix) recommend `.msixupload` for Store submission. MSIX/AppX packages submitted to the Store are re-signed by Microsoft after certification; a CA-trusted certificate is not required for that submission path. A certificate is still required for sideloading outside the Store.
- The same page sets a 25 GB package/bundle limit, requires SHA-256 block-map hashes, and requires package version fields 1–3 to be integers in 0–65535 with the fourth left at 0 for the Store.
- [Microsoft Store Policies 7.20](https://learn.microsoft.com/en-us/windows/apps/publish/store-policies) (effective 22 October 2026) require accurate metadata, testability, a working privacy-policy URL for personal-information access, an IARC age-rating questionnaire, disclosure of live generative AI in metadata and Partner Center, a user report path for inappropriate AI content, and the supported installed/updated/uninstalled experience.
- Microsoft recommends the [Windows App Certification Kit](https://learn.microsoft.com/en-us/windows/uwp/debug-test-perf/windows-app-certification-kit) before submission. An MSIX package submitted through the Store can omit a separate CA certificate, but the owner still completes Partner Center identity, age-rating, privacy, and certification-note fields.

## Recommended packaging route

Use an MSIX package built from a clean CI checkout and upload the generated `.msixupload` manually through Partner Center. This is the safest route for an Electron desktop app because the Store handles updates and re-signing, while the existing desktop runtime retains its local host and full-trust process requirements.

The installed Electron Builder 26.17 provides an AppX target. The AppX tile images are now in `apps/desktop/build/appx`, ready for that target. A Store-only builder configuration that selects `appx` and supplies the identity fields is still required; `package-target.ts` currently selects the NSIS target. The Microsoft Store Developer CLI (`msstore`) is a submission alternative. Do not use the legacy NSIS installer as the Store package. The Store build must not run a self-updater; updates come from the Store.

## Manifest and identity

The reserved values are in `turbo.config.json`:

- `store.packageIdentityName` — `IRInteractiveStudios.TurboAgent`.
- `store.publisher` — `CN=012BB390-D5CA-4AFD-958F-C33F547A48BB`.
- `store.publisherDisplayName` — `IR Interactive Studios`.
- `store.storeProductId` — `9MXRJ813SVRH`.
- Display name: **Turbo Agent**.

The manifest must declare Windows Desktop (`TargetDeviceFamily Name="Windows.Desktop"`), a supported minimum Windows version, `x64` (and `arm64` only if the native build supports it), a `turbo-agent://` protocol handler, and the required tile/logo assets from `assets/branding-source/`. If the Electron host requires `runFullTrust`, the Partner Center justification must say that Turbo Agent is a local coding-agent desktop app that needs its user-approved filesystem and shell tools to run in the user's workspace.

## Store-build behaviour to verify

- No sign-in is required and no provider is configured by default.
- The first-run path opens Settings → Models with no provider selected; a tester can add an OpenAI-compatible, Anthropic-style, local Ollama/LM Studio, or custom endpoint without an account.
- The packaged app starts without a model request until the tester configures a provider.
- `turbo.config.json` feedback URL, support email, and privacy URL must be resolved; those three placeholders block release. The Store identity values are already reserved and filled.
- In-app auto-update is disabled in the Store build.
- Config and Session paths under MSIX package virtualization resolve through the app's `TURBO_HOME`; the legacy `~/.dsh` fallback and migration still work.
- Shell-command and child-process features work from the packaged path; the WACK and a clean Windows VM smoke cover install, launch, update, and uninstall.

## Owner steps before submission

1. Confirm the reserved Partner Center identity and publisher values against `turbo.config.json`; the values in that file were supplied by the owner.
2. Host the privacy policy at the resolved URL and confirm the Google Form and support email.
3. Decide whether certification testers receive a limited, disposable test provider key. Never commit or reuse a personal key. If no key is supplied, the certification notes must explain the provider-free first-run path and the tester must be able to verify the UI without a model call.
4. Build the `.msixupload` in CI from the release commit, run WACK, smoke-test install/update/uninstall, and attach hashes/SBOM.
5. Complete the age-rating questionnaire, listing, screenshots, search terms, and certification notes, then submit manually. Submission is a hard-limit action and is not performed by the agent.
