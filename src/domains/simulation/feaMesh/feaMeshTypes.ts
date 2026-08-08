/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FEA Mesh - Data Model + Capability Boundary (Phase 6).
 *
 * CRITICAL FINDING, confirmed by an exhaustive project-wide search before
 * writing any of this: no real finite-element mesh generation library
 * exists anywhere in this codebase (not in package.json, not in
 * node_modules beyond an unrelated transitive rendering-optimization
 * package, not in source). Every "tetrahedral"/"mesh" hit found in the
 * source is either decorative UI text in demo/removed-from-navigation
 * components describing a fictional mesh, or an unrelated real
 * volume-via-tetrahedron-decomposition calculation in
 * geometryMeasurements.ts that has nothing to do with FEA meshing.
 *
 * Per that finding, this module does NOT build a fake mesh generator.
 * It defines the real, honest data model a real generator would produce
 * (nodes + elements + connectivity - explicitly NOT the same thing as
 * occt-import-js's CAD visualization triangle buffers, which exist only
 * to render a surface, not to represent finite elements), and a clean
 * MeshGeneratorService capability boundary that always, honestly reports
 * UNAVAILABLE - ready to be implemented against a real engine later,
 * without ever pretending one exists now.
 */

export type MeshGeneratorAvailability = "AVAILABLE" | "UNAVAILABLE" | "FAILED" | "GENERATED" | "INVALID";

export type MeshGenerationStatus = "NOT_GENERATED" | "GENERATING" | "GENERATED" | "FAILED" | "UNAVAILABLE";

export type MeshQualityGateState = "NOT_GENERATED" | "GENERATED" | "PASS" | "WARNING" | "FAIL" | "UNAVAILABLE";

export interface FeaMeshElement {
  id: number;
  type: string;
  nodeIds: number[];
}

export interface FeaMeshNode {
  id: number;
  x: number;
  y: number;
  z: number;
}

export interface MeshQualityMetric {
  name: string;
  value: number | null;
  state: "COMPUTED" | "NOT_AVAILABLE_FOR_ELEMENT_TYPE" | "NOT_AVAILABLE_NO_MESH";
}

/**
 * Real quality result, matching the exact shape the real, proven Gmsh
 * Python API (Phase 7D) produces via
 * gmsh.model.mesh.getElementQualities(tags, "minSICN"). This is
 * deliberately never relabeled as "aspect ratio" or "Jacobian" - minSICN
 * (minimum Signed Inverse Condition Number) is Gmsh's own distinct,
 * documented measure: 1.0 = ideal reference shape, 0.0 = degenerate,
 * negative = inverted/invalid element.
 */
export interface RealMeshQuality {
  status: "CALCULATED" | "NOT_AVAILABLE" | "FAILED";
  metric: "minSICN" | null;
  metricDefinition: string | null;
  elementCount: number | null;
  minimum: number | null;
  maximum: number | null;
  average: number | null;
  invalidElements: number | null;
  reason?: string;
}

/** Real, engineer-facing mesh settings. AI-derived defaults must always
 *  be labeled as recommendations, never asserted as engineering fact
 *  (Section C). */
export interface MeshSettings {
  globalElementSize: number | null;
  minimumElementSize: number | null;
  maximumElementSize: number | null;
  source: "ai_recommendation" | "engineer_provided";
  confirmation: "confirmed" | "requires_confirmation";
}

export interface FeaMesh {
  modelId: string;
  generationStatus: MeshGenerationStatus;
  generatorAvailability: MeshGeneratorAvailability;
  /** Real, full node/element arrays are NOT transported in this phase -
   *  a deliberate, disclosed scoping decision (this phase's real focus
   *  is generation + quality + workflow, not full-mesh visualization).
   *  Always empty; use nodeCount/elementCount/tetrahedraCount for the
   *  real summary counts instead. */
  nodes: FeaMeshNode[];
  elements: FeaMeshElement[];
  nodeCount: number | null;
  elementCount: number | null;
  tetrahedraCount: number | null;
  surfaceTriangleCount: number | null;
  qualityMetrics: MeshQualityMetric[];
  quality: RealMeshQuality;
  qualityGateState: MeshQualityGateState;
  meshSettings: MeshSettings | null;
  generatorVersion: string | null;
  statusReason: string;
  generatedAt: string | null;
  durationMs: number | null;
}

/**
 * Real Mesh Quality Gate (Part F).
 *
 * The only genuinely universal rule (not an invented threshold): any
 * inverted/degenerate element (minSICN <= 0) is a real, unambiguous
 * FAIL - this is a mathematical fact about the element's shape, not an
 * engineering judgment call.
 *
 * Everything else is an explicitly configurable, documented engineering
 * acceptance criterion, not a universal physical law - the default
 * values below are conservative, disclosed defaults, easy to change.
 */
export interface QualityGateCriteria {
  minimumAcceptableQuality: number;
}

export const DEFAULT_QUALITY_GATE_CRITERIA: QualityGateCriteria = {
  minimumAcceptableQuality: 0.1,
};

export function evaluateQualityGate(quality: RealMeshQuality, criteria: QualityGateCriteria = DEFAULT_QUALITY_GATE_CRITERIA): MeshQualityGateState {
  if (quality.status === "NOT_AVAILABLE") return "UNAVAILABLE";
  if (quality.status === "FAILED") return "FAIL";
  if (quality.invalidElements !== null && quality.invalidElements > 0) return "FAIL";
  if (quality.minimum !== null && quality.minimum < criteria.minimumAcceptableQuality) return "WARNING";
  return "PASS";
}

export function checkMeshGeneratorAvailability(): { available: boolean; reason: string } {
  return {
    available: false,
    reason:
      "No real finite-element mesh generation library is present in this codebase (confirmed by project-wide search). Real mesh generation cannot be performed.",
  };
}

export function createUnavailableMesh(modelId: string, reasonOverride?: string): FeaMesh {
  const reason = reasonOverride ?? checkMeshGeneratorAvailability().reason;
  return {
    modelId,
    generationStatus: "UNAVAILABLE",
    generatorAvailability: "UNAVAILABLE",
    nodes: [],
    elements: [],
    nodeCount: null,
    elementCount: null,
    tetrahedraCount: null,
    surfaceTriangleCount: null,
    qualityMetrics: [],
    quality: { status: "NOT_AVAILABLE", metric: null, metricDefinition: null, elementCount: null, minimum: null, maximum: null, average: null, invalidElements: null, reason },
    qualityGateState: "UNAVAILABLE",
    meshSettings: null,
    generatorVersion: null,
    statusReason: reason,
    generatedAt: null,
    durationMs: null,
  };
}
