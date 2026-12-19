# Turbo Agent privacy policy (draft)

Last updated: 17 December 2026. This draft must be reviewed and hosted at the URL placed in `turbo.config.json` before a Store submission.

Turbo Agent is a local desktop and command-line application. It does not require an account and does not provide a hosted backend. The application does not enable telemetry or session-log upload by default.

## Data kept on your computer

Turbo Agent stores settings, profiles, session transcripts, tool output, and cached files in the directory selected by `TURBO_HOME` (normally the user's `.turbo` directory), or in the existing legacy `.dsh` directory when present. Provider credentials are stored through the configured credential store: by default the local `.credentials.yaml` file, which is restricted to the current user where the operating system supports that permission. A user who supplies an OS credential-store integration keeps those secrets in that store.

You can delete local data by removing the selected Turbo Agent home directory and any credentials you added to it. The desktop uninstaller does not delete the harness home automatically.

## Data sent to a model provider

When you configure a model provider and send a message, Turbo Agent sends the prompt, conversation history, relevant instructions, and tool results required for that request to the provider you chose. The provider's own privacy policy and retention terms apply to that transfer. Turbo Agent does not send these requests to DeepSeek or any other model provider unless you configure that provider yourself.

Web search, fetch, connectors, and MCP servers are also optional. When you enable one, the request goes to the endpoint that you or the integration configures; its own terms apply.

## Feedback

The Feedback action opens the external Google Form URL in `turbo.config.json` in your browser. Turbo Agent does not attach diagnostics, prompts, files, device details, or usage data automatically. Google processes the form submission under its own privacy policy.

## Telemetry

Telemetry is off by default and no telemetry endpoint is configured. Session-log upload and desktop product analytics are also off by default. If a deployment explicitly enables an analytics collector, the deployment must describe which fields are sent, where they go, and how to opt out; the default build does not send them.

## Security

Report security issues through [SECURITY.md](SECURITY.md). Never put API keys or private data in a public issue or a feedback message.
