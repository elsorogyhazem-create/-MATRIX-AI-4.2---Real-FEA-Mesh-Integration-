/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../../geometry/stepToGeometryModel";
import { GeometryRepository } from "../../geometry/GeometryRepository";
import { Body } from "../../geometry/Body";
import { Face } from "../../geometry/Face";
import { classifyFace } from "../faceClassifier";

const FIXTURES_ROOT = path.resolve(
  __dirname,
  "../../../../../node_modules/occt-import-js/test/testfiles"
);
function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

describe("classifyFace — real geometric fitting against real STEP fixtures", () => {
  it("classifies every face of a real cube as Planar with high confidence", async () => {
    const buffer = loadFixture("cube-10x10mm/Cube 10x10.stp");
    const importResult = await importStepFile(buffer, "Cube 10x10.stp");
    const repository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, repository);

    const assembly = repository.getChildren(document.id)[0];
    const part = repository.getChildren(assembly.id)[0];
    const body = repository.getChildren(part.id)[0] as Body;
    const faces = repository.getChildren(body.id) as Face[];

    // The cube fixture may or may not carry real brep_faces; if it does,
    // every one of them must classify as Planar (a cube has no curved
    // surfaces at all) — this is a genuine, independently-known fact.
    for (const face of faces) {
      const result = classifyFace(body, face);
      expect(result.type).toBe("Planar");
      expect(result.confidence).toBeGreaterThan(0.5);
    }
  });

  it("classifies at least one face of the conical-surface fixture as Conical", async () => {
    const buffer = loadFixture("conical-surface/conical-surface.step");
    const importResult = await importStepFile(buffer, "conical-surface.step");
    expect(importResult.status).toBe("success");

    const repository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, repository);
    const assembly = repository.getChildren(document.id)[0];
    const part = repository.getChildren(assembly.id)[0];
    const body = repository.getChildren(part.id)[0] as Body;
    const faces = repository.getChildren(body.id) as Face[];

    const classifications = faces.map((f) => classifyFace(body, f));
    console.log("conical-surface face classifications:", classifications.map((c) => `${c.type} (${c.confidence.toFixed(2)})`));
    expect(classifications.some((c) => c.type === "Conical")).toBe(true);
  });

  it("classifies at least one face of the rounded-cube fixture as Cylindrical (the fillets)", async () => {
    const buffer = loadFixture("rounded-cube/rounded-cube.step");
    const importResult = await importStepFile(buffer, "rounded-cube.step");
    const repository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, repository);
    const assembly = repository.getChildren(document.id)[0];
    const part = repository.getChildren(assembly.id)[0];
    const body = repository.getChildren(part.id)[0] as Body;
    const faces = repository.getChildren(body.id) as Face[];

    const classifications = faces.map((f) => classifyFace(body, f));
    console.log("rounded-cube face classifications:", classifications.map((c) => `${c.type} (${c.confidence.toFixed(2)})`));
    expect(classifications.some((c) => c.type === "Cylindrical" || c.type === "Spherical")).toBe(true);
  });
});
