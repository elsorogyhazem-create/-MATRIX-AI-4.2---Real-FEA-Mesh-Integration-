/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Reports Domain — Smoke Tests
 *
 * Sprint 2 / Task 3 (V4.4) deliverable. See CAD domain smoke test header
 * for rationale — module-resolution checks only, no rendering.
 */

import { describe, it, expect } from "vitest";

describe("Reports domain — module resolution smoke tests", () => {
  it("ReportCenter resolves and exports a component", async () => {
    const mod = await import("../components/ReportCenter");
    expect(typeof mod.default).toBe("function");
  });

  it("EngineeringDecisionEvidenceWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/EngineeringDecisionEvidenceWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("EngineeringWhatIfAnalysisWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/EngineeringWhatIfAnalysisWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("EngineeringPackageWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/EngineeringPackageWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("GlobalPrintHeader resolves and exports a component", async () => {
    const mod = await import("../components/GlobalPrintHeader");
    expect(typeof mod.default).toBe("function");
  });

  it("GlobalPrintFooter resolves and exports a component", async () => {
    const mod = await import("../components/GlobalPrintFooter");
    expect(typeof mod.default).toBe("function");
  });
});
