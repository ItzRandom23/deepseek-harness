# Microsoft Store listing pack

English only. Values in `<...>` come from `turbo.config.json` and must be resolved by the owner before submission.

## Tagline

UI tagline: “Do more with fewer tokens”. Do not publish “Build fast. Spend less.” or any savings claim in the Store listing until [live-results.md](../live-results.md) contains measured evidence; no savings number is used.

## Short description

Turbo Agent — a local AI coding harness that works with the model provider you choose.

## Long description

Turbo Agent is a desktop coding agent for your own workspace. It reads files, searches code, runs commands you approve, and keeps your sessions on your computer. It does not require an account and does not preselect a model provider. Add an OpenAI-compatible, Anthropic-style, local Ollama/LM Studio, or custom endpoint in Settings, then choose a model. Turbo Agent is an independent MIT-licensed fork of DeepSeek Harness and is not affiliated with, sponsored by, or endorsed by DeepSeek.

## Feature list

- No account or sign-in required.
- Bring your own provider and key; local providers are supported.
- First-run provider setup with connection testing.
- Files, search, terminal, planning, skills, subagents, and session export.
- External feedback form opens in your browser; no diagnostics are attached automatically.
- No telemetry or session upload is enabled by default.

## Search terms (maximum seven)

agent, coding assistant, local AI, developer tools, model provider, bring your own key, Windows

## Category and markets

Developer tools. Start with English-language markets; more localization is deferred.

## What's new for the first release

First Store package for Turbo Agent (Beta). Includes provider setup without an account, the feedback link, and the Windows desktop build.

## Support and privacy

- Support email: `<SUPPORT_EMAIL>`
- Privacy policy: `<PRIVACY_POLICY_URL>`
- Feedback: `<FEEDBACK_FORM_URL> (external Google Form)`
- MIT license and third-party notices; attribution to DeepSeek Harness (MIT), not affiliated or endorsed.

## Screenshot plan

Capture from the packaged Store build at the Store-required sizes before final submission:

1. First launch with no provider selected.
2. Provider setup showing OpenAI-compatible, Anthropic-style, local Ollama/LM Studio, and custom choices.
3. A coding session with an approval prompt.
4. Settings showing no telemetry by default and the Feedback link.
5. About/notice crediting the MIT fork.

## Age-rating draft

Complete the IARC questionnaire in Partner Center. Draft answer: the app is a developer tool that can display user-supplied text and model-generated content; it has no advertising, gambling, or user-to-user communication. Mark live generative-AI content as enabled and provide the Feedback reporting path. The owner must confirm the final rating.

## Certification notes for testers

No sign-in and no provider are required to launch. Open Settings → Models, choose Add provider, select a preset or custom endpoint, paste a key if your provider needs one, and use Test connection. The app must not send a model request before this step. Feedback opens the configured external Google Form; nothing is attached automatically. This package disables the in-app auto-updater; use the Store for updates.

Tester provider key decision: **owner must decide** whether to supply a limited disposable key in Partner Center certification notes. Do not assume one exists and never include a real personal key in a file or screenshot.
