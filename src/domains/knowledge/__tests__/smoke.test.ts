/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Knowledge Domain — Smoke Tests
 *
 * Sprint 2 / Task 3 (V4.4) deliverable. See CAD domain smoke test header
 * for rationale — module-resolution checks only, no rendering.
 */

import { describe, it, expect } from "vitest";

describe("Knowledge domain — module resolution smoke tests", () => {
  it("EngineeringKnowledgeCenter resolves and exports a component", async () => {
    const mod = await import("../components/EngineeringKnowledgeCenter");
    expect(typeof mod.default).toBe("function");
  });

  it("EngineeringCredibilityPanels resolves and exports the expected named components", async () => {
    const mod = await import("../components/EngineeringCredibilityPanels");
    expect(typeof mod.EngineeringConfidenceCard).toBe("function");
    expect(typeof mod.WhyThisMaterialPanel).toBe("function");
  });

  it("EngineeringIntelligenceOverview resolves and exports a component", async () => {
    const mod = await import("../components/EngineeringIntelligenceOverview");
    expect(typeof mod.default).toBe("function");
  });

  it("engineeringCredibility business logic module resolves", async () => {
    const mod = await import("../lib/engineeringCredibility");
    // This module exports functions/utilities rather than a default
    // component — just confirm it imports cleanly with at least one export.
    expect(Object.keys(mod).length).toBeGreaterThan(0);
  });
});
