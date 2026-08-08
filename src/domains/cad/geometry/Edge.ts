/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeometryNode } from "./GeometryNode";

/**
 * Edge — a curve bounding one or more Faces, connecting two Vertex nodes.
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * IMPORTANT — honest scope note: same as `Vertex.ts`. This class is
 * structurally complete but not yet populated by the STEP converter built
 * in this task, for the same reason — real topological edge curves are
 * not exposed by occt-import-js's triangulated-mesh API. `startVertexId`/
 * `endVertexId` reference `Vertex` node IDs (resolved via the
 * `GeometryRepository`, not stored as direct object references, so the
 * model stays serializable) once a future extraction step is able to
 * populate them.
 */
export class Edge extends GeometryNode {
  public startVertexId?: string;
  public endVertexId?: string;

  constructor(name: string, startVertexId?: string, endVertexId?: string) {
    super("Edge", name);
    this.startVertexId = startVertexId;
    this.endVertexId = endVertexId;
  }
}
