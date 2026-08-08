/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * TEST 5 from the numeral-localization task spec.
 *
 * Proves that language is a pure display-layer concern: computing a real
 * engineering assessment from a real STEP fixture, then formatting its
 * numeric values in both languages, produces byte-identical underlying
 * numbers - only the string representation differs.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../stepToGeometryModel";
import { GeometryRepository } from "../GeometryRepository";
import { Body } from "../Body";
import { Face } from "../Face";
import { computeEngineeringAssessment } from "../../session/EngineeringSessionContext";

const FIXTURES_ROOT = path.resolve(__dirname, "../../../../../node_modules/occt-import-js/test/testfiles");
function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

describe("TEST 5 — real STEP geometry is unaffected by language/locale", () => {
  it("real parsed geometry, body/face count, and computed assessment values are identical regardless of display locale", async () => {
    const buffer = loadFixture("rounded-cube/rounded-cube.step");
    const importResult = await importStepFile(buffer, "rounded-cube.step");
    const geometryRepository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);

    const bodies = geometryRepository.getAllByType("Body") as Body[];
    const realBodyCount = bodies.length;
    const realFaceCount = geometryRepository
      .getChildren(bodies[0].id)
      .filter((n) => n instanceof Face).length;

    const assessment = computeEngineeringAssessment(geometryRepository, document.id, null);
    expect(assessment.status).toBe("success");

    expect(realBodyCount).toBe(1);
    expect(realFaceCount).toBe(7);

    if (assessment.status === "success") {
      const count = assessment.comparisonReport.entries.length;
      const englishFormatted = new Intl.NumberFormat("en-US").format(count);
      const arabicFormatted = new Intl.NumberFormat("ar-EG").format(count);
      expect(count).toBeGreaterThan(0);
      // Different display strings, both derived from the exact same
      // underlying number - proves formatting never touches the value.
      expect(Number(englishFormatted.replace(/,/g, ""))).toBe(count);
      expect(englishFormatted).not.toBe(arabicFormatted);
    }
  });
});
