# Testing Conventions — MATRIX AI Enterprise Platform

Introduced in Sprint 2 / Task 3 (V4.4 — Enterprise Quality Gate).

## Test runner

**Vitest.** Chosen because this project already builds with Vite; Vitest
reuses the same transform pipeline instead of requiring a second,
separately-configured toolchain. See `vitest.config.ts` for the full
rationale and current scope.

## Where tests live

Every domain has its own `__tests__/` folder, sitting alongside that
domain's `components/`, `lib/`, and `data/` folders:

```
src/domains/materials/__tests__/businessRules.test.ts
src/domains/cad/__tests__/smoke.test.ts
src/domains/ai/__tests__/smoke.test.ts
src/domains/simulation/__tests__/smoke.test.ts
src/domains/knowledge/__tests__/smoke.test.ts
src/domains/reports/__tests__/smoke.test.ts
src/shared/__tests__/navigation.test.ts
```

**To add a test for a domain:** create a `*.test.ts` file inside that
domain's `__tests__/` folder. No new configuration is required — the
`include` pattern in `vitest.config.ts` picks it up automatically.

## What's covered today

- **Materials regression tests** (`domains/materials/__tests__/businessRules.test.ts`) —
  lock in the exact current output of the business-rules layer
  (enrichment, classification, temper tables) extracted in Sprint 2 /
  Task 1. These intentionally encode some pre-existing quirks (see the
  file's header comment) rather than "fixing" them silently.
- **Navigation contract validation** (`shared/__tests__/navigation.test.ts`) —
  validates the `TAB_IDS` registry's internal consistency AND cross-checks
  it against the live routing switch in `src/app/App.tsx`, so registry/router
  drift is caught automatically.
- **Per-domain smoke tests** (`domains/*/__tests__/smoke.test.ts`) — confirm
  every top-level screen module in CAD, AI, Simulation, Knowledge, and
  Reports resolves and exports a component, catching import-graph breakage.

## What's deliberately not covered yet

There is no DOM environment (jsdom) or component-rendering library
configured. Today's tests validate architectural integrity (module
resolution, business-rule output, contract shape) — not UI behavior or
user interaction. If/when actual component-behavior tests are
commissioned, add `environment: "jsdom"` and a rendering library
(e.g. `@testing-library/react`) to `vitest.config.ts` at that time, not
speculatively now.

## Running tests

```
npm test        # runs the full suite once (used in CI)
npx vitest      # watch mode, for local development
```
