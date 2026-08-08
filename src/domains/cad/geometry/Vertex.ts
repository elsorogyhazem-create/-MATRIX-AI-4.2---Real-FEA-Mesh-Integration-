/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeometryNode } from "./GeometryNode";

/**
 * Vertex — a single real 3D point in space, when known.
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * IMPORTANT — honest scope note: this class is structurally complete and
 * ready to use, but the STEP converter built in this task (see
 * `stepToGeometryModel.ts`) does NOT currently instantiate any Vertex
 * nodes. occt-import-js's triangulated-mesh API exposes real B-Rep FACE
 * groupings (`brep_faces`), but not true topological edge curves or
 * vertex points — only the flat triangulation's positions, which are
 * triangulation artifacts, not genuine CAD vertices (a coarse
 * triangulation can produce thousands of points that don't correspond to
 * a real corner of the original solid). Fabricating Vertex nodes from
 * those points would misrepresent them as real topology when they are not.
 * This class exists so that a FUTURE extraction step — e.g. a direct
 * B-Rep topology walk via a different API, or a proper feature-recognition
 * pass — can populate real vertices without requiring any change here.
 */
export class Vertex extends GeometryNode {
  /** Set only when a real, genuine 3D position is known for this vertex —
   *  left undefined for a structurally-created-but-not-yet-populated node. */
  public position?: [number, number, number];

  constructor(name: string, position?: [number, number, number]) {
    super("Vertex", name);
    this.position = position;
  }
}
