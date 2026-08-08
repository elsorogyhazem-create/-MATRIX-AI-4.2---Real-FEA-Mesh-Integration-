/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * AI Domain — Smoke Tests
 *
 * Sprint 2 / Task 3 (V4.4) deliverable. See CAD domain smoke test header
 * for rationale — module-resolution checks only, no rendering.
 */

import { describe, it, expect } from "vitest";

describe("AI domain — module resolution smoke tests", () => {
  it("AIAssistant resolves and exports a component", async () => {
    const mod = await import("../components/AIAssistant");
    expect(typeof mod.default).toBe("function");
  });

  it("AIEngineeringEvaluationWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/AIEngineeringEvaluationWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("AiEngineeringAssessmentWorkspace resolves and exports a component", async () => {
    const mod = await import("../components/AiEngineeringAssessmentWorkspace");
    expect(typeof mod.default).toBe("function");
  });

  it("EngineeringDecisionEngine resolves and exports a component", async () => {
    const mod = await import("../components/EngineeringDecisionEngine");
    expect(typeof mod.default).toBe("function");
  });

  it("SpectralAlloyAnalyzer resolves and exports a component", async () => {
    const mod = await import("../components/SpectralAlloyAnalyzer");
    expect(typeof mod.default).toBe("function");
  });
});
