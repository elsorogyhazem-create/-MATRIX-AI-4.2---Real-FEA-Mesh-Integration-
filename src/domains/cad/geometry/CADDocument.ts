/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeometryNode } from "./GeometryNode";

/**
 * CADDocument — the root of one imported CAD file.
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * Always the root of its own subtree (parentId is null). Holds the
 * source-file identity (file name, source format) — the same information
 * already produced by the Sprint 4 / Task 1 import services
 * (`CadImportResult.fileName` / `.sourceFormat`), carried forward here so
 * the geometry model doesn't need to re-derive it.
 */
export class CADDocument extends GeometryNode {
  public readonly sourceFileName: string;
  public readonly sourceFormat: string;

  constructor(sourceFileName: string, sourceFormat: string) {
    super("CADDocument", sourceFileName);
    this.sourceFileName = sourceFileName;
    this.sourceFormat = sourceFormat;
  }
}
