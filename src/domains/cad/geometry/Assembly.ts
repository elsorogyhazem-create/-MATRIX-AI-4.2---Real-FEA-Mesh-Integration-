/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeometryNode } from "./GeometryNode";

/**
 * Assembly — a grouping of one or more Parts (and/or nested Assemblies).
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * A CADDocument today produces exactly one top-level Assembly (mirroring
 * occt-import-js's own single-root `result.root` structure), but this
 * class supports nested assemblies (an Assembly's children may themselves
 * be Assemblies) for future multi-level product structures — no change to
 * this class is needed when that's introduced; it's already just a
 * GeometryNode with children of any type.
 */
export class Assembly extends GeometryNode {
  constructor(name: string) {
    super("Assembly", name);
  }
}
