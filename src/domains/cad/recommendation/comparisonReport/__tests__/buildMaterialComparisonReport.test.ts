/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * buildMaterialComparisonReport - Tests
 *
 * Sprint 5 / Task 4 deliverable. Covers every item listed in the
 * mission's "Testing Requirements" section: top-5 extraction, ranking
 * preservation, evidence traceability, missing-information handling,
 * confidence propagation, invalid material reference handling, and
 * report generation.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../../../geometry/stepToGeometryModel";
import { GeometryRepository } from "../../../geometry/GeometryRepository";
import { runFeatureRecognition } from "../../../features/FeatureRecognitionEngine";
import { runEngineeringDecisionEngine } from "../../../decision/EngineeringRequirementEngine";
import { runMaterialRecommendationEngine } from "../../MaterialRecommendationEngine";
import { buildMaterialComparisonReport } from "../buildMaterialComparisonReport";
import { MATERIALS_DATABASE } from "../../../../materials/data/materialsRepository";
import { createEmptyEngineeringContext, type EngineeringContext } from "../../../../materials/engineeringContext";
import type { Material } from "../../../../materials/types";

const FIXTURES_ROOT = path.resolve(
  __dirname,
  "../../../../../../node_modules/occt-import-js/test/testfiles"
);
function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

function realisticContext(): EngineeringContext {
  const ctx = createEmptyEngineeringContext("CTX-REPORT-TEST");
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

async function buildFullPipeline() {
  const buffer = loadFixture("cube-10x10mm/Cube 10x10.stp");
  const importResult = await importStepFile(buffer, "Cube 10x10.stp");
  const geometryRepository = new GeometryRepository();
  const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);
  const featureRepository = runFeatureRecognition(document.id, geometryRepository);
  const { decisionRepository } = runEngineeringDecisionEngine(
    document.id,
    geometryRepository,
    featureRepository,
    realisticContext()
  );
  const bodyId = geometryRepository.getAllByType("Body")[0].id;
  const decision = decisionRepository.getDecisionByBody(bodyId)!;
  const recommendationResult = runMaterialRecommendationEngine(decision, MATERIALS_DATABASE, realisticContext());
  return { decision, recommendationResult, geometryRepository };
}

describe("buildMaterialComparisonReport — top-5 extraction and ranking preservation", () => {
  it("produces exactly as many entries as recommendations supplied, rank-ordered 1..N matching the recommendation's own order", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);

    expect(report.entries).toHaveLength(recommendationResult.recommendations.length);
    report.entries.forEach((entry, i) => {
      expect(entry.rank).toBe(i + 1);
      expect(entry.materialId).toBe(recommendationResult.recommendations[i].materialId);
    });
    for (let i = 1; i < report.entries.length; i++) {
      expect(report.entries[i - 1].recommendationScore).toBeGreaterThanOrEqual(report.entries[i].recommendationScore);
    }
  });
});

describe("buildMaterialComparisonReport — evidence traceability", () => {
  it("every entry's requirement IDs resolve to real requirements in the decision", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);
    const realIds = new Set(decision.derivedRequirements.map((r) => r.requirementId));

    for (const entry of report.entries) {
      for (const id of entry.traceability.requirementIds) {
        expect(realIds.has(id)).toBe(true);
      }
    }
  });

  it("known evidence, derived conclusions, missing information, and context assumptions are kept as distinct lists", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);

    for (const entry of report.entries) {
      expect(Array.isArray(entry.knownEvidence.geometryEvidence)).toBe(true);
      expect(Array.isArray(entry.knownEvidence.engineeringContextEvidence)).toBe(true);
      expect(Array.isArray(entry.knownEvidence.requirementEvidence)).toBe(true);
      expect(Array.isArray(entry.derivedConclusions)).toBe(true);
      expect(entry.derivedConclusions.length).toBeGreaterThan(0);
      expect(Array.isArray(entry.missingInformation)).toBe(true);
      expect(Array.isArray(entry.contextDependentAssumptions)).toBe(true);
    }
  });

  it("context-dependent assumptions are exactly the engineering context evidence, explicitly labeled", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);

    for (const entry of report.entries) {
      expect(entry.contextDependentAssumptions.length).toBe(entry.knownEvidence.engineeringContextEvidence.length);
      for (const assumption of entry.contextDependentAssumptions) {
        expect(assumption).toContain("depends on the Engineering Context");
      }
    }
  });
});

describe("buildMaterialComparisonReport — missing-information handling", () => {
  it("carries forward each recommendation's real missingInformation without summarizing it away", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);

    report.entries.forEach((entry, i) => {
      for (const item of recommendationResult.recommendations[i].missingInformation) {
        expect(entry.missingInformation).toContain(item);
      }
    });
  });

  it("overallMissingInformation matches the recommendation result's own aggregate", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);
    expect(report.overallMissingInformation).toEqual(recommendationResult.overallMissingInformation);
  });
});

describe("buildMaterialComparisonReport — confidence propagation", () => {
  it("propagates confidenceLevel and recommendationScore unchanged from the Recommendation Engine", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);

    report.entries.forEach((entry, i) => {
      expect(entry.confidenceLevel).toBe(recommendationResult.recommendations[i].confidenceLevel);
      expect(entry.recommendationScore).toBe(recommendationResult.recommendations[i].overallScore);
    });
  });

  it("engineeringSuitability is a transparent function of the real score and contribution count", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);

    report.entries.forEach((entry, i) => {
      const rec = recommendationResult.recommendations[i];
      if (rec.contributions.length === 0) {
        expect(entry.engineeringSuitability).toBe("Insufficient Evidence");
      } else if (rec.overallScore >= 80) {
        expect(entry.engineeringSuitability).toBe("Highly Suitable");
      } else if (rec.overallScore < 40) {
        expect(entry.engineeringSuitability).toBe("Not Recommended");
      }
    });
  });
});

describe("buildMaterialComparisonReport — invalid material reference handling (no orphan recommendations)", () => {
  it("rejects a recommendation whose materialId is not in the supplied material list, logging it explicitly", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const materialsMissingOne = MATERIALS_DATABASE.filter((m) => m.id !== recommendationResult.recommendations[0].materialId);

    const report = buildMaterialComparisonReport(decision, recommendationResult, materialsMissingOne, geometryRepository);

    expect(report.entries.length).toBe(recommendationResult.recommendations.length - 1);
    expect(report.rejectedOrphanRecommendations.length).toBe(1);
    expect(report.rejectedOrphanRecommendations[0]).toContain(recommendationResult.recommendations[0].materialId);
    report.entries.forEach((entry, i) => expect(entry.rank).toBe(i + 1));
  });

  it("never includes a rejected recommendation's material in entries, even partially", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const rejectedId = recommendationResult.recommendations[0].materialId;
    const materialsMissingOne = MATERIALS_DATABASE.filter((m) => m.id !== rejectedId);

    const report = buildMaterialComparisonReport(decision, recommendationResult, materialsMissingOne, geometryRepository);
    expect(report.entries.some((e) => e.materialId === rejectedId)).toBe(false);
  });
});

describe("buildMaterialComparisonReport — report generation", () => {
  it("produces a genuinely unique reportId and a real ISO timestamp", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report1 = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);
    const report2 = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);
    expect(report1.reportId).not.toBe(report2.reportId);
    expect(() => new Date(report1.generatedAt).toISOString()).not.toThrow();
  });

  it("advantages and limitations come from real Material fields, never fabricated", async () => {
    const { decision, recommendationResult, geometryRepository } = await buildFullPipeline();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE, geometryRepository);
    const materialsById = new Map(MATERIALS_DATABASE.map((m: Material) => [m.id, m]));

    for (const entry of report.entries) {
      const material = materialsById.get(entry.materialId)!;
      const expectedAdvantages = material.advantages ?? material.strengths;
      const expectedLimitations = material.limitations ?? material.weaknesses;
      expect(entry.advantages).toEqual(expectedAdvantages);
      expect(entry.limitations).toEqual(expectedLimitations);
    }
  });

  it("works without a GeometryRepository supplied (geometry validation is optional/where-applicable)", async () => {
    const { decision, recommendationResult } = await buildFullPipeline();
    expect(() => buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE)).not.toThrow();
    const report = buildMaterialComparisonReport(decision, recommendationResult, MATERIALS_DATABASE);
    expect(report.entries.length).toBeGreaterThan(0);
  });
});
