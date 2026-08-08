/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringSessionContext - Integration Tests
 *
 * Version 4.2 deliverable. Proves the real, end-to-end chain this
 * integration layer connects: real STEP parsing -> real geometry ->
 * real feature recognition -> real decision engine -> real material
 * recommendation -> real comparison report, all driven through
 * computeEngineeringAssessment - the exact function the shared
 * EngineeringSessionContext calls when a user triggers "Generate
 * Engineering Assessment" in the running application.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../../geometry/stepToGeometryModel";
import { GeometryRepository } from "../../geometry/GeometryRepository";
import { computeEngineeringAssessment } from "../EngineeringSessionContext";
import { createEmptyEngineeringContext, type EngineeringContext } from "../../../materials/engineeringContext";

const FIXTURES_ROOT = path.resolve(
  __dirname,
  "../../../../../node_modules/occt-import-js/test/testfiles"
);
function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

function realisticContext(): EngineeringContext {
  const ctx = createEmptyEngineeringContext("CTX-V42-TEST");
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
  return ctx;
}

describe("computeEngineeringAssessment — honesty guarantees (no geometry)", () => {
  it("returns an explicit no_geometry result when no real CAD session exists, never a fabricated assessment", () => {
    const result = computeEngineeringAssessment(null, null, null);
    expect(result.status).toBe("no_geometry");
    if (result.status === "no_geometry") {
      expect(result.reason).toContain("No real CAD/STEP geometry");
    }
  });
});

describe("computeEngineeringAssessment — real end-to-end chain from a real STEP file", () => {
  it("produces a real, evidenced assessment from a real STEP fixture, with and without Engineering Context", async () => {
    const buffer = loadFixture("cube-10x10mm/Cube 10x10.stp");
    const importResult = await importStepFile(buffer, "Cube 10x10.stp");
    expect(importResult.status).toBe("success");

    const geometryRepository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);

    const geometryOnlyResult = computeEngineeringAssessment(geometryRepository, document.id, null);
    expect(geometryOnlyResult.status).toBe("success");
    if (geometryOnlyResult.status === "success") {
      expect(geometryOnlyResult.decision.derivedRequirements.length).toBeGreaterThan(0);
      expect(geometryOnlyResult.recommendation.recommendations.length).toBeGreaterThan(0);
      expect(geometryOnlyResult.comparisonReport.entries.length).toBeGreaterThan(0);
      expect(geometryOnlyResult.comparisonReport.decisionId).toBe(geometryOnlyResult.decision.decisionId);
    }

    const contextResult = computeEngineeringAssessment(geometryRepository, document.id, realisticContext());
    expect(contextResult.status).toBe("success");
    if (contextResult.status === "success") {
      const corrosionReq = contextResult.decision.derivedRequirements.find(
        (r) => r.requirementName === "Corrosion Resistance" && r.decisionSource === "EngineeringContext"
      );
      expect(corrosionReq).toBeDefined();
      expect(corrosionReq!.confidence).toBeGreaterThan(0);
    }
  });

  it("real recommendation and comparison report reference only real, existing materials from MATERIALS_DATABASE", async () => {
    const buffer = loadFixture("rounded-cube/rounded-cube.step");
    const importResult = await importStepFile(buffer, "rounded-cube.step");
    const geometryRepository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);

    const result = computeEngineeringAssessment(geometryRepository, document.id, realisticContext());
    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.comparisonReport.rejectedOrphanRecommendations).toEqual([]);
    }
  });
});
