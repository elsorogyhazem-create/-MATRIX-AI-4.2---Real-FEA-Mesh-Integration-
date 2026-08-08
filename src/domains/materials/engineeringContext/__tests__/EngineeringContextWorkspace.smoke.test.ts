/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringContextWorkspace — Smoke Test
 *
 * Sprint 5 / Task 1 deliverable. Confirms the new workspace component
 * resolves and exports correctly, and that the barrel export surfaces
 * every public symbol this task introduced.
 */

import { describe, it, expect } from "vitest";

describe("EngineeringContextWorkspace — module resolution smoke test", () => {
  it("resolves and exports a component", async () => {
    const mod = await import("../../components/EngineeringContextWorkspace");
    expect(typeof mod.default).toBe("function");
  });
});

describe("engineeringContext barrel export", () => {
  it("exposes createEmptyEngineeringContext and validateEngineeringContext", async () => {
    const mod = await import("../index");
    expect(typeof mod.createEmptyEngineeringContext).toBe("function");
    expect(typeof mod.validateEngineeringContext).toBe("function");
  });
});
