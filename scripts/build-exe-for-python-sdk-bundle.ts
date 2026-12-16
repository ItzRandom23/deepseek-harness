import type { InlineConfig } from 'tsdown'

/**
 * Build options for the Python runtime resource helpers.
 * @param entry - Helper entry modules keyed by output name.
 * @param outDir - Directory receiving the bundled helpers.
 * @returns Options that keep deployed workspace packages external.
 */
export function resourceHelperBundleOptions(entry: Record<string, string>, outDir: string): InlineConfig {
  return {
    config: false,
    tsconfig: false,
    inputOptions: { tsconfig: false },
    target: 'es2024',
    entry,
    outDir,
    clean: false,
    format: 'esm',
    platform: 'node',
    dts: false,
    deps: {
      neverBundle: [/^@deepseek-ai\//u, /^@turbo-agent\//u],
      alwaysBundle: [/.*/u],
    },
    shims: true,
    outExtensions: () => ({ js: '.mjs' }),
    define: { 'import.meta.main': 'false' },
  }
}
