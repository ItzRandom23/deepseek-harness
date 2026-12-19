# Production advisory classification

Reviewed 19 December 2026 against `pnpm audit --prod`. The original audit reported **70 production advisories: 2 critical, 33 high, 29 moderate, 6 low**. After the `pnpm-workspace.yaml` security overrides, the production audit reports **no advisories: 0 critical, 0 high, 0 moderate, 0 low**.

Reachability means a dependency path is present in a shipped or explicitly selected product composition. `dev-only` means test/build/release tooling. Optional experimental providers are reachable when selected. Every row below remains recorded so a future dependency refresh can compare against the reviewed baseline.

| Package | Severity | Advisory | Exposure | Status | Path | Patched | Review date |
|---|---|---|---|---|---|---|---|
| `@hono/node-server` | moderate | GHSA-rmxm-3fg6-px4f | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>@hono/node-server (+5 more)` | >=2.1.3 | 2026-12-19 |
| `@hono/node-server` | moderate | GHSA-jpvv-r467-5p4w | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>@hono/node-server (+5 more)` | >=1.19.18 | 2026-12-19 |
| `@modelcontextprotocol/client` | moderate | GHSA-6prh-2h8m-c8cw | reachable | fixed | `packages__mcp__mcp-client>@modelcontextprotocol/client` | >=2.3.0 | 2026-12-19 |
| `@modelcontextprotocol/sdk` | high | GHSA-22jm-h49p-29qw | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk (+5 more)` | >=1.32.0 | 2026-12-19 |
| `@modelcontextprotocol/sdk` | high | GHSA-46jr-4wx8-v453 | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk (+5 more)` | >=1.32.0 | 2026-12-19 |
| `@modelcontextprotocol/sdk` | moderate | GHSA-rvq5-wwqv-78pq | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk (+5 more)` | >=1.32.0 | 2026-12-19 |
| `@modelcontextprotocol/sdk` | moderate | GHSA-6prh-2h8m-c8cw | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk (+5 more)` | >=1.32.0 | 2026-12-19 |
| `@modelcontextprotocol/server` | high | GHSA-jm63-cq47-j5jp | reachable | fixed | `packages__experimental__cua-mcp>@modelcontextprotocol/server` | >=2.3.0 | 2026-12-19 |
| `@modelcontextprotocol/server` | high | GHSA-46jr-4wx8-v453 | reachable | fixed | `packages__experimental__cua-mcp>@modelcontextprotocol/server` | >=2.3.0 | 2026-12-19 |
| `@modelcontextprotocol/server` | moderate | GHSA-rvq5-wwqv-78pq | reachable | fixed | `packages__experimental__cua-mcp>@modelcontextprotocol/server` | >=2.3.0 | 2026-12-19 |
| `@vitest/mocker` | moderate | GHSA-qxg6-89mg-rqv8 | dev-only | fixed | `packages__test-support__client-runtime>vitest>@vitest/mocker (+1 more)` | >=4.1.12 | 2026-12-19 |
| `@vitest/mocker` | moderate | GHSA-xp26-3454-mjgp | dev-only | fixed | `packages__test-support__client-runtime>vitest>@vitest/mocker (+1 more)` | >=4.1.12 | 2026-12-19 |
| `body-parser` | high | GHSA-27r3-jxmh-p828 | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>express>body-parser (+11 more)` | >=2.4.0 | 2026-12-19 |
| `cross-spawn` | critical | GHSA-ghv9-86vm-4v8m | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>cross-spawn (+7 more)` | >=7.1.0 | 2026-12-19 |
| `cross-spawn` | high | GHSA-m6qr-m48x-3xhh | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>cross-spawn (+7 more)` | >=7.1.0 | 2026-12-19 |
| `cross-spawn` | high | GHSA-w3gc-668g-rf8f | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>cross-spawn (+7 more)` | >=7.1.1 | 2026-12-19 |
| `fast-uri` | moderate | GHSA-w74x-v6f9-j3xg | reachable | fixed | `packages__boot__app-boot>ajv>fast-uri (+12 more)` | >=3.1.9 | 2026-12-19 |
| `fast-uri` | low | GHSA-xhq7-xmqj-769h | reachable | fixed | `packages__boot__app-boot>ajv>fast-uri (+12 more)` | >=3.1.9 | 2026-12-19 |
| `fast-uri` | moderate | GHSA-wjr9-j795-jxcr | reachable | fixed | `packages__boot__app-boot>ajv>fast-uri (+12 more)` | >=3.1.9 | 2026-12-19 |
| `fast-uri` | low | GHSA-333x-w4r6-6crp | reachable | fixed | `packages__boot__app-boot>ajv>fast-uri (+12 more)` | >=3.1.9 | 2026-12-19 |
| `fflate` | moderate | GHSA-px8p-9vwx-vf98 | reachable | fixed | `packages__document__office-kit>@deepseek-ai/libreoffice-kit>fflate` | >=0.8.3 | 2026-12-19 |
| `file-type` | moderate | GHSA-5v7r-6r5c-r473 | reachable | fixed | `vendor__fetch-file>file-type` | >=21.3.1 | 2026-12-19 |
| `file-type` | moderate | GHSA-j47w-4g3g-c36v | reachable | fixed | `vendor__fetch-file>file-type` | >=21.3.2 | 2026-12-19 |
| `happy-dom` | high | GHSA-834v-8h66-3h79 | dev-only | fixed | `packages__test-support__client-runtime>vitest>happy-dom (+1 more)` | >=21.0.4 | 2026-12-19 |
| `happy-dom` | high | GHSA-c8p4-j97h-3vg8 | dev-only | fixed | `packages__test-support__client-runtime>vitest>happy-dom (+1 more)` | >=21.0.0 | 2026-12-19 |
| `happy-dom` | moderate | GHSA-5fpq-26gf-qwcr | dev-only | fixed | `packages__test-support__client-runtime>vitest>happy-dom (+1 more)` | >=20.14.6 | 2026-12-19 |
| `hono` | moderate | GHSA-5r4p-p66f-jhc7 | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>@hono/node-server>hono (+11 more)` | >=4.13.11 | 2026-12-19 |
| `hono` | moderate | GHSA-4m76-xfj5-7975 | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>@hono/node-server>hono (+11 more)` | >=4.13.16 | 2026-12-19 |
| `hono` | moderate | GHSA-h7mg-cq63-vhpq | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>@hono/node-server>hono (+11 more)` | >=4.13.16 | 2026-12-19 |
| `hono` | moderate | GHSA-46wx-v44x-9hh2 | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>@hono/node-server>hono (+11 more)` | >=4.13.16 | 2026-12-19 |
| `hono` | moderate | GHSA-4h7h-rv7c-7m2v | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>@hono/node-server>hono (+11 more)` | >=4.13.16 | 2026-12-19 |
| `hono` | low | GHSA-3gg2-335m-rxc6 | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>@hono/node-server>hono (+11 more)` | >=4.13.16 | 2026-12-19 |
| `ip-address` | moderate | GHSA-rxp7-6hxx-x8q5 | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>@modelcontextprotocol/sdk>express-rate-limit>ip-address (+5 more)` | >=10.7.4 | 2026-12-19 |
| `minimatch` | low | GHSA-3924-r96c-gp9w | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-coding-agent>minimatch` | >=11.0.10 | 2026-12-19 |
| `protobufjs` | moderate | GHSA-vr58-973w-rrxh | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>protobufjs (+3 more)` | >=7.6.6 | 2026-12-19 |
| `protobufjs` | low | GHSA-85hq-9rm8-3w8q | reachable | fixed | `packages__experimental__subagent-oar>@earendil-works/pi-ai>@google/genai>protobufjs (+3 more)` | >=7.6.6 | 2026-12-19 |
| `qs` | moderate | GHSA-6pq8-jhm2-2vcw | reachable | fixed | `apps__desktop-publisher>cos-nodejs-sdk-v5>cos-request>qs (+24 more)` | >=6.16.1 | 2026-12-19 |
| `semver` | moderate | GHSA-rfgr-cjwv-66j6 | reachable | fixed | `apps__desktop>electron-updater>semver (+11 more)` | >=7.8.6 | 2026-12-19 |
| `tar` | high | GHSA-25mm-r35j-6hgm | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-mhqm-9wj8-w7r4 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-jmj2-9c5q-vw73 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-hqgx-p3r3-2cfg | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-gvrf-jx37-rjv5 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-6wwr-g865-f46r | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-4pf9-5fpx-xmr6 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-3wwj-8j6r-q339 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-98v3-7xjr-fg83 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-wpwg-r92p-fjjh | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-rgjp-p5j7-w36x | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-qv2w-fc3h-pm27 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | moderate | GHSA-p96f-8xj2-g85p | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-mpg7-vg3p-wc3m | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-ffhw-4r4q-5cwv | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-7c32-79xj-j3jp | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.2 | 2026-12-19 |
| `tar` | high | GHSA-72fp-85cc-g945 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-ph3c-p786-j4rp | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=7.5.24 | 2026-12-19 |
| `tar` | high | GHSA-xm6h-2993-3ch9 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-9hmx-4f52-v64x | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-9239-v992-p74f | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-5qxq-cgm8-6j7r | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `tar` | high | GHSA-343g-5v7x-x325 | reachable | fixed | `apps__plugin-market-generator>tar (+2 more)` | >=8.0.0 | 2026-12-19 |
| `uuid` | moderate | GHSA-w5hq-g745-h8pq | dev-only | fixed | `apps__desktop-publisher>tencentcloud-sdk-nodejs-teo>tencentcloud-sdk-nodejs-common>uuid` | >=11.1.1 | 2026-12-19 |
| `vite` | moderate | GHSA-698v-4r3x-3vcv | dev-only | fixed | `packages__test-support__client-runtime>vitest>vite (+1 more)` | >=8.2.4 | 2026-12-19 |
| `vite` | moderate | GHSA-r825-w8mm-5pxw | dev-only | fixed | `packages__test-support__client-runtime>vitest>vite (+1 more)` | >=8.2.4 | 2026-12-19 |
| `vite` | high | GHSA-587h-7wmj-h5pm | dev-only | fixed | `packages__test-support__client-runtime>vitest>vite (+1 more)` | >=8.2.4 | 2026-12-19 |
| `vite` | low | GHSA-9jrq-w75r-8gcw | dev-only | fixed | `packages__test-support__client-runtime>vitest>vite (+1 more)` | >=8.2.4 | 2026-12-19 |
| `vite` | moderate | GHSA-rq7h-c2jc-7f22 | dev-only | fixed | `packages__test-support__client-runtime>vitest>vite (+1 more)` | >=8.2.4 | 2026-12-19 |
| `vite` | moderate | GHSA-vfpm-58rq-9qcg | dev-only | fixed | `packages__test-support__client-runtime>vitest>vite (+1 more)` | >=8.2.4 | 2026-12-19 |
| `vite` | critical | GHSA-p4f5-76q4-ffq7 | dev-only | fixed | `packages__test-support__client-runtime>vitest>vite (+1 more)` | >=8.2.6 | 2026-12-19 |
| `ws` | high | GHSA-37g9-w4hg-h9qr | reachable | fixed | `apps__desktop>ws (+9 more)` | >=8.23.0 | 2026-12-19 |
