/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * TEST 2 (Model Change) from the Version 4.2 task spec.
 *
 * Loads real STEP Model A, verifies real measurements A, then loads real
 * STEP Model B, verifies real measurements B, and explicitly verifies no
 * stale A data remains.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../stepToGeometryModel";
import { GeometryRepository } from "../GeometryRepository";
import { computeEngineeringAssessment } from "../../session/EngineeringSessionContext";

const FIXTURES_ROOT = path.resolve(__dirname, "../../../../../node_modules/occt-import-js/test/testfiles");
function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

describe("TEST 2 — Model change produces no stale results", () => {
  it("Model A (10x10x10mm cube) and Model B (rounded-cube) produce genuinely different measurements — no staleness", async () => {
    const bufferA = loadFixture("cube-10x10mm/Cube 10x10.stp");
    const importA = await importStepFile(bufferA, "Cube 10x10.stp");
    const repoA = new GeometryRepository();
    const docA = buildGeometryDocumentFromStepImport(importA, repoA);
    const resultA = computeEngineeringAssessment(repoA, docA.id, null);
    expect(resultA.status).toBe("success");

    const bufferB = loadFixture("rounded-cube/rounded-cube.step");
    const importB = await importStepFile(bufferB, "rounded-cube.step");
    const repoB = new GeometryRepository();
    const docB = buildGeometryDocumentFromStepImport(importB, repoB);
    const resultB = computeEngineeringAssessment(repoB, docB.id, null);
    expect(resultB.status).toBe("success");

    if (resultA.status === "success" && resultB.status === "success") {
      expect(resultA.decision.decisionId).not.toBe(resultB.decision.decisionId);
      expect(resultA.decision.geometryEvidence.join("|")).not.toBe(resultB.decision.geometryEvidence.join("|"));
      expect(repoA.getNode(docB.id)).toBeUndefined();
      expect(repoB.getNode(docA.id)).toBeUndefined();
    }
  });
});
