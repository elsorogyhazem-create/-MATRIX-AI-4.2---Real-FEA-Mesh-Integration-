/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Geometry Model — Shared Types
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 */

import type { CadBoundingBox } from "../services/cadImportTypes";

export type GeometryNodeType =
  | "CADDocument"
  | "Assembly"
  | "Part"
  | "Body"
  | "Face"
  | "Edge"
  | "Vertex";

/**
 * A single, real triangle mesh reference attached to a Body — the actual
 * parsed geometry (positions/indices), not a placeholder. Optional because
 * an Assembly/Part/CADDocument node has no geometry of its own; only a
 * Body (and, via a sub-range, a Face) does.
 */
export interface GeometryReference {
  positions: Float32Array;
  indices: Uint32Array;
  boundingBox: CadBoundingBox;
}

/**
 * Generates a genuinely unique node ID. Uses the platform's native
 * `crypto.randomUUID()` where available (Node 19+, all modern browsers),
 * with a fallback so this never throws in a stricter environment.
 */
export function generateNodeId(type: GeometryNodeType): string {
  const uuid =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
  return `${type}:${uuid}`;
}
