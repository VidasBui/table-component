# Deployment Environment Requirements

This document outlines the requirements for building, publishing, and consuming `react-table-lib`.

---

## Build Environment

### Runtime

| Requirement | Minimum Version | Recommended |
| ----------- | --------------- | ----------- |
| Node.js     | 18.x            | 20.x LTS    |
| npm         | 9.x             | 10.x        |

### Build Tools

| Tool       | Version    | Purpose                       |
| ---------- | ---------- | ----------------------------- |
| TypeScript | ^5.4.5     | Type checking and compilation |
| Vite       | ^5.3.1     | Bundling (ESM + CJS outputs)  |
| Rollup     | (via Vite) | Module bundling               |

### Dev Dependencies (for local development and CI)

- `@vitejs/plugin-react` ^4.3.1
- `vite-plugin-dts` ^3.9.1 — generates `.d.ts` type declarations
- `vitest` ^1.6.0 — unit testing
- `eslint` ^8.57.0 — linting
- `prettier` ^3.3.2 — code formatting

---

## Peer Dependencies (Consumer Environment)

Applications consuming `react-table-lib` must provide:

| Package   | Required Version |
| --------- | ---------------- |
| react     | >=17.0.0         |
| react-dom | >=17.0.0         |

---

## CI / CD Pipeline

### Required Steps

The `ci` script (`npm run ci`) must pass before publishing:

1. `npm run typecheck` — TypeScript type checking (no emit)
2. `npm run lint` — ESLint with zero warnings allowed
3. `npm run test` — full unit test suite via Vitest
4. `npm run test:types` — type-level tests (`vitest --typecheck`)
5. `npm run build` — production build (`dist/`)
6. `npm run test:build` — post-build artifact verification

### Code Coverage Thresholds

The CI pipeline enforces minimum coverage via Vitest (provider: `v8`). Builds fail if any threshold is not met:

| Metric     | Minimum |
| ---------- | ------- |
| Statements | 80%     |
| Functions  | 80%     |
| Lines      | 80%     |
| Branches   | 75%     |

Coverage reports are written to `./coverage/` in `text`, `json`, `html`, and `lcov` formats.

### Environment Variables

| Variable | Required | Purpose                                                                                     |
| -------- | -------- | ------------------------------------------------------------------------------------------- |
| `CI`     | No       | When set, switches Vitest reporter to `verbose` + `github-actions` for richer CI log output |

---

## Published Artifact

The `dist/` directory is published to npm and must include:

| File                 | Format     | Description                |
| -------------------- | ---------- | -------------------------- |
| `dist/index.js`      | ESM        | ES module bundle           |
| `dist/index.cjs`     | CommonJS   | CommonJS bundle            |
| `dist/index.d.ts`    | TypeScript | Public type declarations   |
| `dist/index.css`     | CSS        | Compiled component styles  |
| `dist/index.js.map`  | Source map | ESM bundle source map      |
| `dist/index.cjs.map` | Source map | CommonJS bundle source map |

### Package Exports

```json
{
  ".": {
    "types": "./dist/index.d.ts",
    "import": "./dist/index.js",
    "require": "./dist/index.cjs"
  },
  "./style": "./dist/index.css"
}
```

---

## npm Registry

| Setting      | Value                                   |
| ------------ | --------------------------------------- |
| Registry     | https://registry.npmjs.org (default)    |
| Publish tags | `latest` (stable), `beta` (pre-release) |
| Access       | Public                                  |

### Publishing Commands

```bash
# Patch release (bug fixes)
npm run publish:patch

# Minor release (new features, backward-compatible)
npm run publish:minor

# Major release (breaking changes)
npm run publish:major

# Beta / pre-release
npm run publish:beta

# Dry run (verify without publishing)
npm run publish:dry
```

> `prepublishOnly` automatically runs `npm run ci` before every publish.

---

## Browser / Runtime Compatibility (Consumer)

The published bundles target **ES2019**. Consumers must deploy to environments that support ES2019 or transpile the library further themselves.

| Environment   | Minimum Version                 |
| ------------- | ------------------------------- |
| Chrome / Edge | 80+                             |
| Firefox       | 74+                             |
| Safari        | 13.1+                           |
| Node.js       | 12+ (ESM requires 14+ or flags) |

> `react/jsx-runtime` is treated as an external alongside `react` and `react-dom` and must be available in the consumer environment.

---

## Operating System Support

The build and test pipeline is supported on:

- Linux (CI recommended)
- macOS
- Windows (PowerShell scripts provided for `test:pack:win`)
