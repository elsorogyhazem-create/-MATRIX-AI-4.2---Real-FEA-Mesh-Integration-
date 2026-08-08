/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * CAD Import Interface
 *
 * Sprint 4 / Task 1 (STEP File Reader Foundation) deliverable.
 *
 * This is the format-agnostic contract every CAD import service returns,
 * regardless of source format (STEP today; IGES/STL/OBJ/Parasolid in
 * future tasks per the extension path documented in
 * docs/CAD_IMPORT_ARCHITECTURE.md). Keeping this interface format-agnostic
 * is what lets future readers plug in without changing any consumer of
 * this data.
 *
 * IMPORTANT — this is a NEW, ADDITIVE module. Nothing in the existing
 * application imports from here yet. `CadWorkspace.tsx` and its sibling
 * screens continue to use their existing illustrative `CadModelData`
 * exactly as before — wiring real parsed data into the live workflow is
 * explicitly out of scope for this task ("do NOT change any existing
 * workflow").
 */

export type CadSourceFormat = "STEP" | "IGES" | "STL" | "OBJ" | "Parasolid";

export type CadImportStatus =
  | "success"
  | "invalid_file"
  | "parse_error"
  | "unsupported_format";

/** A 3D bounding box, always computed from real geometry — never estimated. */
export interface CadBoundingBox {
  min: [number, number, number];
  max: [number, number, number];
}

/**
 * One parsed mesh (a STEP/IGES file can contain multiple bodies, each
 * becoming one mesh after triangulation by the geometry kernel).
 * Every field here is derived from real vertex/index data returned by the
 * parser — none of it is a placeholder or illustrative constant.
 */
export interface ParsedCadMesh {
  name: string;
  vertexCount: number;
  triangleCount: number;
  boundingBox: CadBoundingBox;
  /** Real vertex positions, flattened [x0,y0,z0,x1,y1,z1,...] — needed by a
   *  future rendering step to actually display the parsed geometry, as
   *  opposed to today's hardcoded procedural preset shapes. */
  positions: Float32Array;
  /** Real triangle indices into `positions`, three per triangle. */
  indices: Uint32Array;
  /**
   * Real B-Rep face groupings, when the source geometry kernel provides
   * them (occt-import-js does, for STEP/IGES). Each entry is a genuine
   * topological face of the original solid, expressed as the range of
   * triangle indices belonging to that face after triangulation. Added in
   * Sprint 4 / Task 2 to support building real Face nodes in the
   * Engineering Geometry Model — this field is optional and additive, so
   * existing Task 1 consumers of ParsedCadMesh are unaffected.
   */
  brepFaces?: { firstTriangleIndex: number; lastTriangleIndex: number }[];
}

/**
 * The result of importing a CAD file. `status` distinguishes a rejected
 * file (failed validation before any parse attempt), a parser-level
 * failure (the file passed validation but the geometry kernel could not
 * process it), and a genuine successful parse.
 */
export interface CadImportResult {
  status: CadImportStatus;
  sourceFormat: CadSourceFormat;
  fileName: string;
  meshes: ParsedCadMesh[];
  /** Human-readable messages explaining any invalid_file/parse_error status. */
  errors: string[];
  /** Wall-clock milliseconds the parse itself took, for future performance tracking. */
  parseTimeMs?: number;
}
