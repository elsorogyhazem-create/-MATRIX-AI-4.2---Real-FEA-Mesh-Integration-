/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * CAD Domain — Smoke Tests
 *
 * Sprint 2 / Task 3 (V4.4) deliverable. Verifies every top-level CAD
 * screen module resolves and exports a component, catching import-graph
 * breakage (bad paths, missing exports, circular-import failures) without
 * needing a DOM environment or full render. This is an architectural
 * integrity check, not a feature/behavior test.
 */

import { describe, it, expect } from "vitest";

describe("CAD domain — module resolution smoke tests", () => {
  it("CadWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/CadWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("CadWorkspaceActivation resolves and exports a component", async () => {
    const mod = await import("../components/CadWorkspaceActivation");
    expect(typeof mod.default).toBe("function");
  });

  it("CadIntegrationLayerWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/CadIntegrationLayerWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("CadMetadataValidationWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/CadMetadataValidationWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("MultiCadImportWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/MultiCadImportWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("GeometryRecognitionWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/GeometryRecognitionWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("GeometryValidationWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/GeometryValidationWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("EngineeringImportValidationTab resolves and exports a component", async () => {
    const mod = await import("../components/EngineeringImportValidationTab");
    expect(typeof mod.default).toBe("function");
  });
});
