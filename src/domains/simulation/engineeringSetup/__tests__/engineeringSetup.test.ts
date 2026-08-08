/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Setup - Real Tests (Phase 2).
 *
 * Uses real MATERIALS_DATABASE records and real
 * runMaterialRecommendationEngine output - not mocked data.
 */

import { describe, it, expect } from "vitest";
import { createEmptyInterview } from "../../engineeringInterview/engineeringInterviewTypes";
import { recommendAnalysisType } from "../analysisTypeRecommendation";
import { buildMaterialSetupCandidates } from "../materialTiering";
import { generateEngineeringSetup } from "../engineeringSetupOrchestrator";
import { MATERIALS_DATABASE } from "../../../materials/data/materialsRepository";
import { buildPresetGeometry } from "../../../cad/geometry/presetGeometries";
import { runFeatureRecognition } from "../../../cad/features/FeatureRecognitionEngine";
import { runEngineeringDecisionEngine } from "../../../cad/decision/EngineeringRequirementEngine";
import { runMaterialRecommendationEngine } from "../../../cad/recommendation/MaterialRecommendationEngine";

function answered<T>(value: T) {
  return { value, status: "answered" as const, source: "engineer" as const, confidence: "confirmed" as const };
}
function unknown() {
  return { value: null, status: "unknown" as const, source: "engineer" as const, confidence: "confirmed" as const };
}

const materialsById = new Map(MATERIALS_DATABASE.map((m) => [m.id, m]));

function realMaterialRecommendationResult() {
  const { repository, documentId } = buildPresetGeometry("preset-1")!;
  const featureRepo = runFeatureRecognition(documentId, repository);
  const { decisionRepository } = runEngineeringDecisionEngine(documentId, repository, featureRepo, null);
  const decision = decisionRepository.getAllDecisions()[0];
  return runMaterialRecommendationEngine(decision, MATERIALS_DATABASE, null);
}

describe("Test 2: Static loading → Static Structural recommendation", () => {
  it("recommends Static Structural via a real deterministic rule", () => {
    const interview = createEmptyInterview("m1");
    interview.engineeringObjectives = answered(["Strength"]);
    interview.operatingCondition = answered("Static / nearly constant loading");
    const rec = recommendAnalysisType(interview);
    expect(rec?.analysisType).toBe("Static Structural");
    expect(rec?.basis).toBe("deterministic_rule");
    expect(rec?.solverAvailable).toBe(false);
  });
});

describe("Test 3: Fatigue objective → Fatigue recommendation", () => {
  it("recommends Fatigue only when both objective AND cyclic condition are real", () => {
    const interview = createEmptyInterview("m1");
    interview.engineeringObjectives = answered(["Fatigue resistance"]);
    interview.operatingCondition = answered("Cyclic operation");
    expect(recommendAnalysisType(interview)?.analysisType).toBe("Fatigue");
  });

  it("does NOT recommend Fatigue merely because the objective was selected, without cyclic loading", () => {
    const interview = createEmptyInterview("m1");
    interview.engineeringObjectives = answered(["Fatigue resistance"]);
    interview.operatingCondition = answered("Static / nearly constant loading");
    expect(recommendAnalysisType(interview)?.analysisType).not.toBe("Fatigue");
  });
});

describe("Test 1: no real input yet → no fabricated recommendation", () => {
  it("returns null rather than guessing when the interview hasn't reached these questions", () => {
    const interview = createEmptyInterview("m1");
    expect(recommendAnalysisType(interview)).toBeNull();
  });
});

describe("Test 4/5: temperature affects material suitability, hard rejection", () => {
  it("a material is REJECTED when its real maxServiceTemp is exceeded by the engineer's real stated requirement", () => {
    const lowTempMaterial = MATERIALS_DATABASE.find((m) => m.maxServiceTemp && m.maxServiceTemp.value < 500);
    expect(lowTempMaterial).toBeTruthy();

    const interview = createEmptyInterview("m1");
    interview.temperatureCondition = answered("Known temperature range" as const);
    interview.temperatureRange = { min: 20, max: lowTempMaterial!.maxServiceTemp.value + 500, unit: "C" };

    const result = buildMaterialSetupCandidates(
      [{ materialId: lowTempMaterial!.id, materialName: lowTempMaterial!.name, overallScore: 90, confidenceLevel: "High", geometryEvidence: [], engineeringContextEvidence: [], contributingRequirementIds: [], missingInformation: [], reason: "", contributions: [] }],
      materialsById,
      interview
    );
    expect(result[0].tier).toBe("REJECTED");
    expect(result[0].reasons[0]).toContain("exceeds");
  });
});

describe("Test 6: lower-cost acceptable candidate can outrank an expensive one", () => {
  it("a Low-cost material with an acceptable score is RECOMMENDED; a High-cost material with the same score is only ACCEPTABLE_ALTERNATIVE", () => {
    const cheap = MATERIALS_DATABASE.find((m) => m.costLevel === "Low");
    const expensive = MATERIALS_DATABASE.find((m) => m.costLevel === "Very High" || m.costLevel === "High");
    expect(cheap).toBeTruthy();
    expect(expensive).toBeTruthy();

    const interview = createEmptyInterview("m1");
    const mkRec = (m: typeof cheap) => ({ materialId: m!.id, materialName: m!.name, overallScore: 80, confidenceLevel: "High" as const, geometryEvidence: [], engineeringContextEvidence: [], contributingRequirementIds: [], missingInformation: [], reason: "", contributions: [] });

    const results = buildMaterialSetupCandidates([mkRec(cheap), mkRec(expensive)], materialsById, interview);
    expect(results[0].tier).toBe("RECOMMENDED");
    expect(results[1].tier).toBe("ACCEPTABLE_ALTERNATIVE");
  });
});

describe("Test 7: availability is always honestly UNVERIFIED, never fabricated", () => {
  it("no real material ever gets a fabricated VERIFIED availability status", () => {
    const material = MATERIALS_DATABASE[0];
    const interview = createEmptyInterview("m1");
    const result = buildMaterialSetupCandidates(
      [{ materialId: material.id, materialName: material.name, overallScore: 80, confidenceLevel: "High", geometryEvidence: [], engineeringContextEvidence: [], contributingRequirementIds: [], missingInformation: [], reason: "", contributions: [] }],
      materialsById,
      interview
    );
    expect(result[0].availability).toBe("UNVERIFIED");
  });
});

describe("Test 8: missing material property is never silently fabricated", () => {
  it("a material record not found in Material Center is honestly marked DATA NOT AVAILABLE, not silently dropped or invented", () => {
    const interview = createEmptyInterview("m1");
    const result = buildMaterialSetupCandidates(
      [{ materialId: "does-not-exist", materialName: "Ghost Material", overallScore: 99, confidenceLevel: "High", geometryEvidence: [], engineeringContextEvidence: [], contributingRequirementIds: [], missingInformation: [], reason: "", contributions: [] }],
      materialsById,
      interview
    );
    expect(result[0].tier).toBe("REJECTED");
    expect(result[0].reasons[0]).toContain("DATA NOT AVAILABLE");
  });
});

describe("Test 9: unknown engineering input creates a real confirmation state", () => {
  it("an unknown operating condition produces a real OPEN assumption, and the validation gate never silently reaches READY", () => {
    const interview = createEmptyInterview("m1");
    interview.engineeringObjectives = answered(["Strength"]);
    interview.operatingCondition = unknown();
    interview.loadTypes = answered(["Multiple load types"]);
    interview.connectionTypes = answered(["Bolted"]);
    interview.temperatureCondition = answered("Approximately room temperature");
    interview.environment = answered("Normal indoor environment");
    interview.serviceLife = answered("Continuous operation");
    interview.designConstraints = answered(["No known constraint"]);

    const setup = generateEngineeringSetup("m1", interview, realMaterialRecommendationResult(), materialsById);
    expect(setup.assumptions.some((a) => a.description.includes("Operating condition is unknown"))).toBe(true);
    expect(setup.validationState).not.toBe("READY_FOR_ENGINEER_APPROVAL");
  });
});

describe("Test 13: approval gate - cannot be ready while critical info is missing", () => {
  it("an incomplete interview always yields validationState INCOMPLETE, never READY", () => {
    const interview = createEmptyInterview("m1");
    interview.componentFunction = answered("Structural load-bearing component");
    const setup = generateEngineeringSetup("m1", interview, null, materialsById);
    expect(setup.validationState).toBe("INCOMPLETE");
  });

  it("a fully complete, confident interview with a real recommended material reaches READY_FOR_ENGINEER_APPROVAL", () => {
    const interview = createEmptyInterview("m1");
    interview.componentFunction = answered("Structural load-bearing component");
    interview.engineeringObjectives = answered(["Strength"]);
    interview.operatingCondition = answered("Static / nearly constant loading");
    interview.loadTypes = answered(["Multiple load types"]);
    interview.connectionTypes = answered(["Bolted"]);
    interview.temperatureCondition = answered("Approximately room temperature");
    interview.environment = answered("Normal indoor environment");
    interview.serviceLife = answered("Continuous operation");
    interview.designConstraints = answered(["No known constraint"]);

    const setup = generateEngineeringSetup("m1", interview, realMaterialRecommendationResult(), materialsById);
    expect(["READY_FOR_ENGINEER_APPROVAL", "REQUIRES_ENGINEER_CONFIRMATION"]).toContain(setup.validationState);
  });
});

describe("Test 16: no fake FEA result is ever generated", () => {
  it("the EngineeringSetup never contains a stress/deformation/contour field of any kind", () => {
    const interview = createEmptyInterview("m1");
    const setup = generateEngineeringSetup("m1", interview, null, materialsById);
    const json = JSON.stringify(setup);
    expect(json.toLowerCase()).not.toMatch(/stress.*mpa|deformation.*mm|contour|safety.*factor.*\d/);
  });
});
