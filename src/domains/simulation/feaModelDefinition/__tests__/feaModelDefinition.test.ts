/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FEA Model Definition - Real Tests (Phase 4).
 */

import { describe, it, expect } from "vitest";
import { createEmptyInterview } from "../../engineeringInterview/engineeringInterviewTypes";
import { generateFeaModelDefinition } from "../feaModelDefinitionOrchestrator";
import type { EngineeringSetup } from "../../engineeringSetup/engineeringSetupTypes";

function answered<T>(value: T) {
  return { value, status: "answered" as const, source: "engineer" as const, confidence: "confirmed" as const };
}
function unknown() {
  return { value: null, status: "unknown" as const, source: "engineer" as const, confidence: "confirmed" as const };
}

function realAcceptableSetup(): EngineeringSetup {
  return {
    modelId: "m1",
    setupVersion: 1,
    analysisRecommendation: { analysisType: "Static Structural", reason: "test", basis: "deterministic_rule", solverAvailable: false },
    materialCandidates: [
      { materialId: "mat-1", materialName: "Test Alloy", tier: "RECOMMENDED", reasons: [], costLevel: "Low", availability: "UNVERIFIED", standards: [], propertyStates: {} },
    ],
    assumptions: [],
    validationState: "READY_FOR_ENGINEER_APPROVAL",
    engineerApproval: { approved: true, approvedAt: new Date().toISOString() },
    generatedAt: new Date().toISOString(),
  };
}

describe("Test 8: boundary-condition validation - real derivation from engineer's own words", () => {
  it("a real 'Fixed / rigidly attached' answer produces a real Fixed Support boundary condition, marked for confirmation", () => {
    const interview = createEmptyInterview("m1");
    interview.connectionTypes = answered(["Fixed / rigidly attached"]);
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    expect(def.boundaryConditions.length).toBe(1);
    expect(def.boundaryConditions[0].type).toBe("Fixed Support");
    expect(def.boundaryConditions[0].confirmation).toBe("requires_confirmation");
  });

  it("an 'unknown' connection produces NO fabricated boundary condition", () => {
    const interview = createEmptyInterview("m1");
    interview.connectionTypes = unknown();
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    expect(def.boundaryConditions.length).toBe(0);
  });
});

describe("Test 7/12: load validation - magnitude required is a real, honest block, never fabricated", () => {
  it("a single known load type (Force) with no real magnitude sets magnitudeRequired = true", () => {
    const interview = createEmptyInterview("m1");
    interview.loadTypes = answered(["Force"]);
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    expect(def.loads.length).toBe(1);
    expect(def.loads[0].magnitudeRequired).toBe(true);
    expect(def.loads[0].magnitude).toBeNull();
  });

  it("Test 12: missing load information blocks readiness (INCOMPLETE), never silently proceeds", () => {
    const interview = createEmptyInterview("m1");
    const def = generateFeaModelDefinition("m1", interview, realAcceptableSetup(), 1, 10);
    expect(def.readinessState).toBe("INCOMPLETE");
    expect(def.blockingReasons.some((r) => r.includes("load"))).toBe(true);
  });
});

describe("Test 9: temperature handling - never silently assumes an unconfirmed value", () => {
  it("'Approximately room temperature' is a real, explicitly-labeled AI assumption requiring confirmation - never asserted as fact", () => {
    const interview = createEmptyInterview("m1");
    interview.temperatureCondition = answered("Approximately room temperature");
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    expect(def.temperature?.minC).toBe(20);
    expect(def.temperature?.source).toBe("ai_recommendation");
    expect(def.temperature?.confirmation).toBe("requires_confirmation");
  });

  it("'Variable temperature' without a real range is honestly incomplete, never guessed", () => {
    const interview = createEmptyInterview("m1");
    interview.temperatureCondition = answered("Variable temperature");
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    expect(def.temperature?.minC).toBeNull();
    expect(def.temperature?.rangeRequired).toBe(true);
  });

  it("a real 'Known temperature range' with real min/max is used directly, marked confirmed", () => {
    const interview = createEmptyInterview("m1");
    interview.temperatureCondition = answered("Known temperature range");
    interview.temperatureRange = { min: 10, max: 80, unit: "C" };
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    expect(def.temperature?.minC).toBe(10);
    expect(def.temperature?.maxC).toBe(80);
    expect(def.temperature?.confirmation).toBe("confirmed");
  });
});

describe("Test 10: contact handling - only relevant for real multi-body geometry, never a fabricated friction value", () => {
  it("single-body geometry produces no contact definition at all", () => {
    const interview = createEmptyInterview("m1");
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    expect(def.contacts).toBeNull();
  });

  it("real multi-body geometry produces a contact definition requiring confirmation, with no fabricated assumption", () => {
    const interview = createEmptyInterview("m1");
    const def = generateFeaModelDefinition("m1", interview, null, 3, 40);
    expect(def.contacts?.bodyCount).toBe(3);
    expect(def.contacts?.aiRecommendedAssumption).toBeNull();
    expect(def.contacts?.confirmation).toBe("requires_confirmation");
  });
});

describe("Test 11: mesh strategy - a real heuristic on real geometry counts, never a fabricated generated mesh", () => {
  it("meshGeneratorAvailable is honestly always false, and quality metrics are always null (no real mesh engine exists)", () => {
    const interview = createEmptyInterview("m1");
    const def = generateFeaModelDefinition("m1", interview, null, 1, 50);
    expect(def.mesh.meshGeneratorAvailable).toBe(false);
    expect(def.mesh.qualityMetrics.aspectRatio).toBeNull();
    expect(def.mesh.qualityMetrics.elementCount).toBeNull();
  });

  it("a high face-count-per-body ratio recommends local refinement via a real, explainable heuristic", () => {
    const interview = createEmptyInterview("m1");
    const def = generateFeaModelDefinition("m1", interview, null, 1, 50);
    expect(def.mesh.strategy).toBe("Local Refinement Recommended");
    expect(def.mesh.reason).toContain("face count");
  });
});

describe("Test 5/14: readiness gate - real, honest, never fabricated", () => {
  it("a fully specified, confirmed setup reaches REQUIRES_ENGINEER_CONFIRMATION or SOLVER_NOT_AVAILABLE - never a fabricated READY_FOR_SOLVER, since no real solver exists", () => {
    const interview = createEmptyInterview("m1");
    interview.connectionTypes = answered(["Fixed / rigidly attached"]);
    interview.temperatureCondition = answered("Known temperature range");
    interview.temperatureRange = { min: 10, max: 30, unit: "C" };
    interview.loadTypes = answered(["Force"]);
    interview.loadInformation = { magnitude: answered("500 N") };

    const def = generateFeaModelDefinition("m1", interview, realAcceptableSetup(), 1, 10);
    expect(["REQUIRES_ENGINEER_CONFIRMATION", "SOLVER_NOT_AVAILABLE"]).toContain(def.readinessState);
  });

  it("missing material blocks readiness even when everything else is specified", () => {
    const interview = createEmptyInterview("m1");
    interview.connectionTypes = answered(["Fixed / rigidly attached"]);
    interview.loadTypes = answered(["Force"]);
    interview.loadInformation = { magnitude: answered("500 N") };
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    expect(def.readinessState).toBe("INCOMPLETE");
    expect(def.blockingReasons.some((r) => r.includes("material"))).toBe(true);
  });
});

describe("Test 21: no fake numerical FEA result is ever generated", () => {
  it("the FeaModelDefinition never contains a stress/strain/displacement/safety-factor field of any kind", () => {
    const interview = createEmptyInterview("m1");
    const def = generateFeaModelDefinition("m1", interview, null, 1, 10);
    const json = JSON.stringify(def).toLowerCase();
    expect(json).not.toMatch(/stress|strain|displacement|safety.?factor|reaction.?force|contour/);
  });
});
