/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Simulation Domain — Smoke Tests
 *
 * Sprint 2 / Task 3 (V4.4) deliverable. See CAD domain smoke test header
 * for rationale — module-resolution checks only, no rendering.
 */

import { describe, it, expect } from "vitest";

describe("Simulation domain — module resolution smoke tests", () => {
  it("FeaInterface resolves and exports a component", async () => {
    const mod = await import("../components/FeaInterface");
    expect(typeof mod.default).toBe("function");
  });

  it("EngineeringSimulations resolves and exports a component", async () => {
    const mod = await import("../components/EngineeringSimulations");
    expect(typeof mod.default).toBe("function");
  });

  it("LiveMaterialSimulationWindow resolves and exports a component", async () => {
    const mod = await import("../components/LiveMaterialSimulationWindow");
    expect(typeof mod.default).toBe("function");
  });

  it("CrystalViewer resolves and exports a component", async () => {
    const mod = await import("../components/CrystalViewer");
    expect(typeof mod.default).toBe("function");
  });
});
