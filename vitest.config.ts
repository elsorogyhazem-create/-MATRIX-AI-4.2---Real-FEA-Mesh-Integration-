/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Vitest Configuration — Enterprise Quality Gate (Sprint 2 / Task 3, V4.4)
 *
 * WHY VITEST: this project already builds with Vite. Vitest reuses that
 * same transform pipeline (esbuild-based TypeScript compilation, the same
 * module resolution and path handling) instead of introducing a second,
 * separately-configured test toolchain (e.g. Jest + ts-jest + babel).
 * That keeps the quality gate small and consistent with how the app
 * itself already builds, per the "do not over-engineer" instruction.
 *
 * SCOPE OF THESE TESTS: this suite currently covers architectural
 * integrity — materials business-rule regression, navigation contract
 * shape, and per-domain import/smoke checks — NOT UI/feature behavior.
 * There is deliberately no DOM environment (jsdom) or component-rendering
 * library configured yet, because none of today's required tests need to
 * mount a component. If/when actual component-behavior tests are
 * commissioned in a future task, add `environment: "jsdom"` and the
 * relevant testing-library packages then — not before, to avoid carrying
 * unused dependencies now.
 *
 * TEST FILE LOCATION CONVENTION: every domain (materials, cad, ai,
 * simulation, knowledge, reports) has its own `__tests__/` folder, e.g.
 * `src/domains/cad/__tests__/`. To add a new test for a domain, create a
 * `*.test.ts` file in that domain's `__tests__/` folder — no additional
 * configuration is needed; the `include` pattern below picks it up
 * automatically.
 */

import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  test: {
    // Plain Node environment — sufficient for the logic-level tests this
    // suite currently contains. See note above re: jsdom.
    environment: "node",
    // Explicit imports (describe/it/expect from "vitest") are required
    // rather than injected globals, matching this codebase's existing
    // preference for explicit imports over ambient globals.
    globals: false,
    include: ["src/**/__tests__/**/*.test.ts", "src/**/__tests__/**/*.test.tsx"],
    // Keep output focused and CI-friendly.
    reporters: ["default"],
  },
});
