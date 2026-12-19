# Turbo Agent

English | [中文](README.zh.md)

Turbo Agent is an open-source agent harness. It is not affiliated with or endorsed by DeepSeek.

It is built on an **everything-is-a-plugin** architecture and powered by [Cordis](https://github.com/cordiverse/cordis), whose design is described in [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512).

Documentation: [https://github.com/ItzRandom23/deepseek-harness/](https://github.com/ItzRandom23/deepseek-harness/)

## Developer preview

Turbo Agent is in _developer preview_ and iterating rapidly. **THERE WILL BE COMPATIBILITY-BREAKING CHANGES.**

Review the [safety notice](SAFETY.md) before running the project.

## Run

### Run from `npm`

Install `Node.js`, then run:

```sh
npx --package=@turbo-agent/turbo turbo-agent web
```

The command starts the Web UI at `http://127.0.0.1:3080` by default and opens it in the default browser for a local launch. An SSH launch only prints the host URL because the SSH client or editor owns the local forwarded address. Pass `--no-open` to run the server without opening a browser. See [Web UI guide](docs/user/guide/index.md).

### Run from source

To run from a repository checkout:

```sh
git clone https://github.com/ItzRandom23/deepseek-harness.git
cd deepseek-harness
pnpm install
pnpm run build
pnpm turbo-agent web
```

`pnpm run build` prepares the repository artifacts. `pnpm turbo-agent web` uses those built artifacts without rebuilding.

## Community and support

- Submit feedback or bug reports through [GitHub Discussions](https://github.com/ItzRandom23/deepseek-harness/discussions).
- Add the [`dsh-plugin`](https://github.com/topics/dsh-plugin) topic to your plugin repository for discoverability.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

Start with the [development guide](docs/development.md) and [architecture documentation](docs/architecture.md).

`pnpm run dev:web` builds, serves, and rebuilds client bundles on source edits in one terminal, and `make help` lists the matching Make targets for Web and Desktop; the guide's application commands section owns the full table.

For agents, follow [AGENTS.md](AGENTS.md).

## Differences from upstream

Turbo Agent diverges from upstream DeepSeek Harness in branding (Turbo Agent name, `turbo-agent`/`tbagent` CLI, `~/.turbo` home with `~/.dsh` fallback, no shipped telemetry endpoints, session-log upload opt-in), token optimizations (see below), and compatibility carve-outs (the vendored `@deepseek-ai/cordis` scope and DeepSeek provider routes/keys keep their names so existing settings and sessions keep loading). Session data written by upstream loads unchanged; pre-rebrand plugin-source names in released sessions are still recognized by the format migrations.

Read [How Turbo Agent differs from DeepSeek Harness](docs/turbo/differences-from-upstream.md) for the full comparison.

## Token optimizations

[docs/turbo/optimizations.md](docs/turbo/optimizations.md) documents prompt-cache stability, tool-output shaping, compaction-time dedupe, lazy tool loading, and model routing, with keyless baselines in [docs/turbo/baseline.md](docs/turbo/baseline.md). The live comparison in [docs/turbo/live-results.md](docs/turbo/live-results.md) was not run, so no live savings or task-success parity is claimed. Per-turn token accounting is shown in the Web UI context meter.

## Based on

Turbo Agent is based on DeepSeek Harness (MIT), originally developed by DeepSeek AI. See [LICENSE](LICENSE) for the original copyright notice, which is retained unchanged.

## License

[MIT](LICENSE)

Third-party dependencies and their licenses are disclosed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
