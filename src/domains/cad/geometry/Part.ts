/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeometryNode } from "./GeometryNode";

/**
 * Part — a single named engineering component within an Assembly.
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * A Part has no geometry of its own — it groups one or more Bodies (a
 * multi-body part is common in real CAD, e.g. a part with a separately
 * modeled fastener boss). This mirrors real CAD/PLM structure: Part is a
 * logical/organizational concept, Body is where actual solid geometry lives.
 */
export class Part extends GeometryNode {
  constructor(name: string) {
    super("Part", name);
  }
}
