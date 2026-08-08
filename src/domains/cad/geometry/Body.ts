/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeometryNode } from "./GeometryNode";
import type { GeometryReference } from "./geometryTypes";

/**
 * Body — a single solid/shell with real geometry.
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * This is the first node type in the hierarchy that carries actual
 * geometry: `geometry` holds the real triangulated mesh (positions,
 * indices, bounding box) produced by a Task 1 import service — genuine
 * parsed data, not a placeholder. `geometry` is optional at the type level
 * because a Body can conceptually exist before geometry is attached
 * (e.g. a body created programmatically ahead of import completing), but
 * every Body produced by the STEP converter in this task always has it set.
 *
 * Bodies typically have one or more Face children once real B-Rep face
 * data is available (see `stepToGeometryModel.ts`).
 */
export class Body extends GeometryNode {
  public geometry?: GeometryReference;

  constructor(name: string, geometry?: GeometryReference) {
    super("Body", name);
    this.geometry = geometry;
  }
}
