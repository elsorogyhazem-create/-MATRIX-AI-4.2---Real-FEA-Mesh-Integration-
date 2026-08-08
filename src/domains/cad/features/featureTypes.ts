/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Feature Types
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * The full feature vocabulary the mission requests. Every value here can
 * appear as a real recognition result OR as "Unknown" when a feature
 * cannot be determined with confidence (the mission's explicit "never
 * guess" requirement). Which features this task's recognizers can
 * actually determine with genuine confidence — versus which are
 * architecturally reserved for a future task once richer topology data
 * (real face-adjacency, real edges) is available — is documented in
 * docs/FEATURE_RECOGNITION_ARCHITECTURE.md, not hidden here.
 */
export type FeatureType =
  // Base surface types — recognized via real geometric fitting in this task.
  | "Planar"
  | "Cylindrical"
  | "Conical"
  | "Spherical"
  // Derived features — recognized via a disclosed, real, limited heuristic
  // built on top of the base surface types in this task.
  | "Hole"
  | "Boss"
  | "Symmetry"
  | "RepeatedFeatureGroup"
  // Requested features requiring face-adjacency/edge topology this task's
  // input data does not provide — architecturally reserved, always
  // reported as "Unknown" with an explanatory note (never guessed).
  | "Fillet"
  | "Chamfer"
  | "Pocket"
  | "Slot"
  | "Revolved"
  | "Extruded"
  | "ThinWall"
  | "Rib"
  // Explicit "could not be determined" result.
  | "Unknown";

/**
 * A discrete confidence bucket derived from a numeric score, for easy
 * display/filtering, alongside the underlying numeric `confidenceScore`
 * for anything that wants the raw value.
 */
export type ConfidenceLevel = "High" | "Medium" | "Low" | "Unknown";

export function confidenceLevelFromScore(score: number): ConfidenceLevel {
  if (score >= 0.85) return "High";
  if (score >= 0.5) return "Medium";
  if (score > 0) return "Low";
  return "Unknown";
}

/**
 * One recognized (or explicitly unrecognized) engineering feature.
 * Matches the exact field list the mission requires.
 */
export interface EngineeringFeature {
  featureId: string;
  featureType: FeatureType;
  parentBodyId: string;
  associatedFaceIds: string[];
  /** Always empty in this task's output — real Edge topology is not yet
   *  populated by the Task 2 converter (disclosed in Edge.ts/Vertex.ts).
   *  The field exists now so no future change to this interface is needed
   *  once edge population is added. */
  associatedEdgeIds: string[];
  confidenceScore: number; // 0..1, 0 for Unknown
  confidenceLevel: ConfidenceLevel;
  /** Which recognizer produced this result, and how — e.g.
   *  "PlanarFaceRecognizer: triangle-normal variance fit" or
   *  "HoleBossRecognizer: not yet implemented — requires face-adjacency data". */
  recognitionMethod: string;
  /** Free-text notes intended for a future AI-evaluation subsystem to
   *  consume — e.g. flagging borderline confidence or suggesting what
   *  additional data would improve the recognition. */
  futureAiNotes: string;
  /** Arbitrary recognizer-specific measurements (e.g. fitted radius for a
   *  Cylindrical face) — kept generic rather than adding new interface
   *  fields per recognizer, matching the same extensibility pattern used
   *  for GeometryNode's metadata store in Task 2. */
  measurements: Record<string, number>;
}
