/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeometryNode } from "./GeometryNode";

/**
 * Face — one real topological face of a Body's original B-Rep solid.
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * `firstTriangleIndex`/`lastTriangleIndex` identify exactly which range of
 * the parent Body's triangulated mesh belongs to this specific face — this
 * is REAL topology data, sourced from occt-import-js's `brep_faces` output
 * (extended into `ParsedCadMesh.brepFaces` in this task specifically to
 * support building genuine Face nodes here, not a fabricated subdivision).
 *
 * A Face has no independent vertex/index arrays of its own — it references
 * a sub-range of its parent Body's real geometry, avoiding data
 * duplication while still letting future subsystems (e.g. per-face
 * manufacturing analysis, per-face material coating assignment) address a
 * face individually via its own node ID and metadata store.
 */
export class Face extends GeometryNode {
  public readonly firstTriangleIndex: number;
  public readonly lastTriangleIndex: number;

  constructor(name: string, firstTriangleIndex: number, lastTriangleIndex: number) {
    super("Face", name);
    this.firstTriangleIndex = firstTriangleIndex;
    this.lastTriangleIndex = lastTriangleIndex;
  }

  /** How many triangles (in the parent Body's mesh) belong to this face. */
  get triangleCount(): number {
    return this.lastTriangleIndex - this.firstTriangleIndex + 1;
  }
}
