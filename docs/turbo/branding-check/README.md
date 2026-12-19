# Branding check

The rebuilt unpackaged desktop app was launched with a clean profile, blocked external proxy, no account, and no provider. Its live Electron CDP pages were read and captured by Playwright.

- Before the change, the welcome renderer showed the retired DeepSeek whale/wordmark and the Sign in / Add API Key / Set up later choices. The old path was removed with the rewrite.
- After the change: `welcome-light.png` and `welcome-dark.png` show the Turbo Agent outlined lockup, "Welcome to Turbo Agent", "Do more with fewer tokens.", "Add API Key", and "Set up later".
- After clicking Add API Key, the main page opened Settings → Models, shown in `provider-setup.png`. The rebuilt page had no Sign in control.

Not captured here yet: About dialog, OS title bar, Web loading screen, and installer/MSIX icon screenshots. The whale running-status asset also still needs replacement.
