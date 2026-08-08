/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * STEP → Engineering Geometry Model Converter
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * Converts a successful `CadImportResult` (from the Sprint 4 / Task 1
 * `stepImportService`) into a real, populated `CADDocument` tree,
 * registered in a `GeometryRepository`. This is the "convert imported CAD
 * data into an internal engineering model" step the task describes — it
 * uses only genuinely parsed data (real mesh positions/indices/bounding
 * boxes, real B-Rep face groupings); it fabricates nothing.
 *
 * Tree shape produced:
 *   CADDocument (one per import)
 *     └─ Assembly (one, mirroring occt-import-js's single-root structure)
 *          └─ Part (one per parsed mesh)
 *               └─ Body (holds the real GeometryReference for that mesh)
 *                    └─ Face (one per real brep_faces entry, if the source
 *                             format provided them — STEP/IGES do; a future
 *                             STL/OBJ converter would skip this level, since
 *                             those formats have no B-Rep face concept)
 *
 * This function is intentionally the ONLY place that knows how to bridge
 * Task 1's import-result shape to Task 2's geometry model — neither
 * `stepImportService.ts` nor the `GeometryNode` classes know about each
 * other directly, keeping the two subsystems cleanly decoupled.
 */

import type { CadImportResult } from "../services/cadImportTypes";
import { CADDocument } from "./CADDocument";
import { Assembly } from "./Assembly";
import { Part } from "./Part";
import { Body } from "./Body";
import { Face } from "./Face";
import { GeometryRepository } from "./GeometryRepository";

export function buildGeometryDocumentFromStepImport(
  importResult: CadImportResult,
  repository: GeometryRepository
): CADDocument {
  if (importResult.status !== "success") {
    throw new Error(
      `buildGeometryDocumentFromStepImport: cannot build a geometry model from a non-successful import (status: "${importResult.status}"). Check CadImportResult.status before calling this function.`
    );
  }

  const document = new CADDocument(importResult.fileName, importResult.sourceFormat);
  repository.addNode(document, null);

  const assembly = new Assembly(importResult.fileName);
  repository.addNode(assembly, document.id);

  importResult.meshes.forEach((mesh, meshIndex) => {
    const partName = mesh.name && mesh.name.length > 0 ? mesh.name : `Part ${meshIndex + 1}`;
    const part = new Part(partName);
    repository.addNode(part, assembly.id);

    const body = new Body(partName, {
      positions: mesh.positions,
      indices: mesh.indices,
      boundingBox: mesh.boundingBox,
    });
    repository.addNode(body, part.id);

    // Real B-Rep faces, when the source format provided them (STEP/IGES do,
    // via occt-import-js's brep_faces — see Face.ts for why this is real
    // topology and not a fabricated subdivision).
    if (mesh.brepFaces && mesh.brepFaces.length > 0) {
      mesh.brepFaces.forEach((brepFace, faceIndex) => {
        const face = new Face(
          `Face ${faceIndex + 1}`,
          brepFace.firstTriangleIndex,
          brepFace.lastTriangleIndex
        );
        repository.addNode(face, body.id);
      });
    }
    // If no brepFaces are present (e.g. a future STL/OBJ import, which has
    // no B-Rep face concept), the Body simply has no Face children — this
    // is a correct, expected state, not an error.
  });

  return document;
}
