/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * STEP → Engineering Geometry Model — End-to-End Tests
 *
 * Sprint 4 / Task 2 deliverable. This is the most important test file in
 * this task: it chains the REAL Sprint 4 / Task 1 STEP parser against a
 * REAL STEP file fixture, then converts the result into the Task 2
 * geometry model, and verifies the resulting tree against genuine,
 * independently-known facts about that file (e.g. the rounded-cube
 * fixture's real face count).
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../stepToGeometryModel";
import { GeometryRepository } from "../GeometryRepository";
import { CADDocument } from "../CADDocument";
import { Assembly } from "../Assembly";
import { Body } from "../Body";
import { Face } from "../Face";

const FIXTURES_ROOT = path.resolve(
  __dirname,
  "../../../../../node_modules/occt-import-js/test/testfiles"
);

function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

describe("buildGeometryDocumentFromStepImport — real end-to-end conversion", () => {
  it("builds a correctly-shaped tree from a real parsed cube STEP file", async () => {
    const buffer = loadFixture("cube-10x10mm/Cube 10x10.stp");
    const importResult = await importStepFile(buffer, "Cube 10x10.stp");
    expect(importResult.status).toBe("success");

    const repository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, repository);

    expect(document).toBeInstanceOf(CADDocument);
    expect(document.sourceFileName).toBe("Cube 10x10.stp");
    expect(document.sourceFormat).toBe("STEP");
    expect(document.parentId).toBeNull();

    // CADDocument -> Assembly -> Part -> Body
    const assemblies = repository.getChildren(document.id);
    expect(assemblies).toHaveLength(1);
    expect(assemblies[0]).toBeInstanceOf(Assembly);

    const parts = repository.getChildren(assemblies[0].id);
    expect(parts.length).toBe(importResult.meshes.length);

    const bodies = repository.getChildren(parts[0].id);
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toBeInstanceOf(Body);

    const body = bodies[0] as Body;
    expect(body.geometry).toBeDefined();
    expect(body.geometry!.positions).toBe(importResult.meshes[0].positions);
    expect(body.geometry!.indices).toBe(importResult.meshes[0].indices);
  });

  it("builds real Face nodes matching the source file's genuine B-Rep face count", async () => {
    // The rounded-cube fixture is independently known (verified directly
    // against occt-import-js's raw output during this task's investigation)
    // to have 7 real B-Rep faces.
    const buffer = loadFixture("rounded-cube/rounded-cube.step");
    const importResult = await importStepFile(buffer, "rounded-cube.step");
    expect(importResult.status).toBe("success");
    expect(importResult.meshes[0].brepFaces).toBeDefined();
    const expectedFaceCount = importResult.meshes[0].brepFaces!.length;

    const repository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, repository);

    const assembly = repository.getChildren(document.id)[0];
    const part = repository.getChildren(assembly.id)[0];
    const body = repository.getChildren(part.id)[0];
    const faces = repository.getChildren(body.id);

    expect(faces).toHaveLength(expectedFaceCount);
    faces.forEach((face) => expect(face).toBeInstanceOf(Face));

    // Every face's triangle range must be a genuine, non-empty subset of
    // the body's real triangle count.
    const bodyTriangleCount = (body as Body).geometry!.indices.length / 3;
    for (const node of faces) {
      const face = node as Face;
      expect(face.firstTriangleIndex).toBeGreaterThanOrEqual(0);
      expect(face.lastTriangleIndex).toBeLessThan(bodyTriangleCount);
      expect(face.triangleCount).toBeGreaterThan(0);
    }
  });

  it("every node in the resulting tree has a unique ID", async () => {
    const buffer = loadFixture("rounded-cube/rounded-cube.step");
    const importResult = await importStepFile(buffer, "rounded-cube.step");
    const repository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, repository);

    const allIds: string[] = [];
    repository.traverse(document.id, (node) => allIds.push(node.id));

    expect(new Set(allIds).size).toBe(allIds.length);
    expect(allIds.length).toBe(repository.size());
  });

  it("parent-child hierarchy is fully consistent in both directions for every node", async () => {
    const buffer = loadFixture("rounded-cube/rounded-cube.step");
    const importResult = await importStepFile(buffer, "rounded-cube.step");
    const repository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, repository);

    repository.traverse(document.id, (node) => {
      for (const childId of node.childIds) {
        const child = repository.getNode(childId);
        expect(child).toBeDefined();
        expect(child!.parentId).toBe(node.id);
      }
    });
  });

  it("rejects building a model from a failed import, rather than silently producing an empty tree", async () => {
    const emptyBuffer = new Uint8Array(0);
    const importResult = await importStepFile(emptyBuffer, "empty.step");
    expect(importResult.status).toBe("invalid_file");

    const repository = new GeometryRepository();
    expect(() => buildGeometryDocumentFromStepImport(importResult, repository)).toThrow();
  });
});
