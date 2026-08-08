/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * MaterialRecommendationEngine - End-to-End Tests
 *
 * Sprint 5 / Task 3 deliverable. Runs the full real pipeline (STEP parse
 * -> geometry model -> feature recognition -> requirement derivation with
 * a real Engineering Context -> material recommendation against the real
 * MATERIALS_DATABASE) and verifies the mission's explicit guarantees:
 * every recommendation carries a complete evidence chain, no
 * recommendation appears without one, and the engine is extensible.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../../geometry/stepToGeometryModel";
import { GeometryRepository } from "../../geometry/GeometryRepository";
import { runFeatureRecognition } from "../../features/FeatureRecognitionEngine";
import { runEngineeringDecisionEngine } from "../../decision/EngineeringRequirementEngine";
import { runMaterialRecommendationEngine, DEFAULT_MATERIAL_SCORING_RULES } from "../MaterialRecommendationEngine";
import { MATERIALS_DATABASE } from "../../../materials/data/materialsRepository";
import { createEmptyEngineeringContext, type EngineeringContext } from "../../../materials/engineeringContext";
import type { MaterialScoringRule } from "../MaterialScoringRule";

const FIXTURES_ROOT = path.resolve(
  __dirname,
  "../../../../../node_modules/occt-import-js/test/testfiles"
);
function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

function realisticContext(): EngineeringContext {
  const ctx = createEmptyEngineeringContext("CTX-REC-TEST");
  ctx.applicationDescription = "Outdoor structural bracket";
  ctx.operatingEnvironment.selected = ["Outdoor", "Marine", "High Humidity"];
  ctx.mechanicalLoading.selected = ["Static", "Vibration", "Fatigue"];
  ctx.thermalConditions = {
    maxTempC: 200,
    operatingTempC: 80,
    thermalCyclingExpected: true,
    thermalShockExpected: false,
    heatTransferImportant: false,
  };
  ctx.priorityRanking.orderedPriorities = [
    "High Strength",
    "Corrosion Resistance",
    "Wear Resistance",
    "Heat Resistance",
    "Low Weight",
    "Low Cost",
    "Machinability",
    "Surface Finish",
    "Dimensional Stability",
    "Fatigue Life",
  ];
  return ctx;
}

async function buildDecision(engineeringContext?: EngineeringContext | null) {
  const buffer = loadFixture("cube-10x10mm/Cube 10x10.stp");
  const importResult = await importStepFile(buffer, "Cube 10x10.stp");
  const geometryRepository = new GeometryRepository();
  const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);
  const featureRepository = runFeatureRecognition(document.id, geometryRepository);
  const { decisionRepository } = runEngineeringDecisionEngine(document.id, geometryRepository, featureRepository, engineeringContext);
  const bodyId = geometryRepository.getAllByType("Body")[0].id;
  return decisionRepository.getDecisionByBody(bodyId)!;
}

describe("runMaterialRecommendationEngine — explainability guarantees", () => {
  it("every recommendation includes a complete evidence chain", async () => {
    const decision = await buildDecision(realisticContext());
    const result = runMaterialRecommendationEngine(decision, MATERIALS_DATABASE, realisticContext());

    expect(result.recommendations.length).toBeGreaterThan(0);
    for (const rec of result.recommendations) {
      expect(rec.materialId).toBeTruthy();
      expect(rec.materialName).toBeTruthy();
      expect(typeof rec.overallScore).toBe("number");
      expect(rec.confidenceLevel).toBeTruthy();
      expect(Array.isArray(rec.geometryEvidence)).toBe(true);
      expect(Array.isArray(rec.engineeringContextEvidence)).toBe(true);
      expect(Array.isArray(rec.contributingRequirementIds)).toBe(true);
      expect(Array.isArray(rec.missingInformation)).toBe(true);
      expect(rec.reason.length).toBeGreaterThan(0);
      expect(Array.isArray(rec.contributions)).toBe(true);
    }
  });

  it("returns the top N candidates ranked by descending score", async () => {
    const decision = await buildDecision(realisticContext());
    const result = runMaterialRecommendationEngine(decision, MATERIALS_DATABASE, realisticContext(), undefined, 5);
    expect(result.recommendations).toHaveLength(5);
    for (let i = 1; i < result.recommendations.length; i++) {
      expect(result.recommendations[i - 1].overallScore).toBeGreaterThanOrEqual(result.recommendations[i].overallScore);
    }
  });

  it("every contribution cites a real requirementId that exists in the decision", async () => {
    const decision = await buildDecision(realisticContext());
    const result = runMaterialRecommendationEngine(decision, MATERIALS_DATABASE, realisticContext());
    const realRequirementIds = new Set(decision.derivedRequirements.map((r) => r.requirementId));

    for (const rec of result.recommendations) {
      for (const contribution of rec.contributions) {
        expect(realRequirementIds.has(contribution.requirementId)).toBe(true);
      }
    }
  });

  it("geometryEvidence and engineeringContextEvidence within one recommendation never overlap", async () => {
    const decision = await buildDecision(realisticContext());
    const result = runMaterialRecommendationEngine(decision, MATERIALS_DATABASE, realisticContext());
    for (const rec of result.recommendations) {
      const overlap = rec.geometryEvidence.filter((e) => rec.engineeringContextEvidence.includes(e));
      expect(overlap).toEqual([]);
    }
  });

  it("a material lacking fatigueLimit data never produces a fabricated Fatigue Resistance score", async () => {
    const decision = await buildDecision(realisticContext());
    const materialsWithoutFatigueData = MATERIALS_DATABASE.filter((m) => m.fatigueLimit === undefined);
    expect(materialsWithoutFatigueData.length).toBeGreaterThan(0);

    const result = runMaterialRecommendationEngine(decision, materialsWithoutFatigueData.slice(0, 3), realisticContext());
    for (const rec of result.recommendations) {
      const fatigueContribution = rec.contributions.find((c) => c.requirementName === "Fatigue Resistance");
      expect(fatigueContribution).toBeUndefined();
    }
  });
});

describe("runMaterialRecommendationEngine — backward compatibility (no Engineering Context)", () => {
  it("still produces recommendations from geometry-only evidence when no context is supplied", async () => {
    const decision = await buildDecision(null);
    const result = runMaterialRecommendationEngine(decision, MATERIALS_DATABASE, null);
    expect(result.recommendations.length).toBeGreaterThan(0);
    for (const rec of result.recommendations) {
      expect(rec.engineeringContextEvidence).toEqual([]);
    }
  });
});

describe("runMaterialRecommendationEngine — extensibility", () => {
  it("a custom rule set (fewer or additional rules) can be supplied without modifying the engine", async () => {
    const decision = await buildDecision(realisticContext());
    const customRule: MaterialScoringRule = {
      name: "CustomTestRule",
      scoreMaterial: () => [
        {
          ruleName: "CustomTestRule",
          requirementName: "Manufacturability",
          requirementId: decision.derivedRequirements[0].requirementId,
          decisionSource: "Geometry",
          scoreDelta: 1,
          evidence: "Custom test evidence.",
        },
      ],
    };

    const result = runMaterialRecommendationEngine(decision, MATERIALS_DATABASE.slice(0, 3), realisticContext(), [
      customRule,
    ]);
    expect(result.recommendations.length).toBeGreaterThan(0);
    expect(result.recommendations[0].geometryEvidence).toContain("Custom test evidence.");
  });

  it("DEFAULT_MATERIAL_SCORING_RULES contains 8 independent rule modules", () => {
    expect(DEFAULT_MATERIAL_SCORING_RULES.length).toBe(8);
    const names = DEFAULT_MATERIAL_SCORING_RULES.map((r) => r.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("a throwing rule does not crash recommendation for other rules", async () => {
    const decision = await buildDecision(realisticContext());
    const brokenRule: MaterialScoringRule = {
      name: "BrokenRule",
      scoreMaterial: () => {
        throw new Error("deliberate test failure");
      },
    };
    expect(() =>
      runMaterialRecommendationEngine(decision, MATERIALS_DATABASE.slice(0, 3), realisticContext(), [
        brokenRule,
        ...DEFAULT_MATERIAL_SCORING_RULES,
      ])
    ).not.toThrow();
  });
});

describe("runMaterialRecommendationEngine — real scoring correctness", () => {
  it("a material with real high yield strength scores its High Strength contribution positively", async () => {
    const decision = await buildDecision(realisticContext());
    const highStrengthMaterial = MATERIALS_DATABASE.find((m) => (m.yieldStrength?.value ?? 0) > 800);
    expect(highStrengthMaterial).toBeDefined();

    const result = runMaterialRecommendationEngine(decision, [highStrengthMaterial!], realisticContext());
    const rec = result.recommendations[0];
    const strengthContribution = rec.contributions.find((c) => c.ruleName === "StrengthMatchRule");
    expect(strengthContribution).toBeDefined();
    expect(strengthContribution!.scoreDelta).toBeGreaterThan(0);
  });
});
