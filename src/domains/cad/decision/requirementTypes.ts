/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Requirement Types
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 */

export type RequirementName =
  | "High Strength"
  | "Low Density"
  | "High Hardness"
  | "Good Machinability"
  | "Fatigue Resistance"
  | "Wear Resistance"
  | "Corrosion Resistance"
  | "Heat Resistance"
  | "Dimensional Stability"
  | "Manufacturability";

export type ConfidenceLevel = "High" | "Medium" | "Low" | "Unknown";

export function confidenceLevelFromScore(score: number): ConfidenceLevel {
  if (score >= 0.85) return "High";
  if (score >= 0.5) return "Medium";
  if (score > 0) return "Low";
  return "Unknown";
}

/**
 * Which information stream produced a requirement. This is the
 * traceability mechanism required by Sprint 5 / Task 2 (Engineering
 * Context Integration): Geometry-derived and EngineeringContext-derived
 * requirements are never merged into one record — each requirement
 * always carries exactly the source that produced it, so a decision can
 * report both streams independently without either overwriting the other.
 */
export type DecisionSource = "Geometry" | "EngineeringContext";

/**
 * One derived (or explicitly not-derivable) engineering requirement.
 * Matches the exact field list the mission requires.
 */
export interface EngineeringRequirement {
  requirementId: string;
  requirementName: RequirementName;
  /** Which stream (Geometry or EngineeringContext) produced this specific
   *  requirement record. Added in Sprint 5 / Task 2 — required, not
   *  optional, so every requirement is unambiguously traceable to its source. */
  decisionSource: DecisionSource;
  confidence: number; // 0..1 — 0 means "insufficient evidence", never a guess
  confidenceLevel: ConfidenceLevel;
  /** Human-readable evidence strings, each citing a specific real
   *  measurement or recognized feature — never a vague generality. */
  evidence: string[];
  /** Real Feature IDs (from the Sprint 4 / Task 3 FeatureRepository) that
   *  this requirement's reasoning depends on. Empty if the requirement is
   *  based purely on geometry measurements rather than a recognized feature. */
  contributingFeatureIds: string[];
  /** Real GeometryNode IDs (Body/Face) that this requirement's reasoning
   *  depends on. */
  contributingGeometryIds: string[];
  /** The rule's plain-language explanation of WHY this conclusion was
   *  reached — required by the mission ("every requirement must explain
   *  WHY it was generated"). */
  reason: string;
}
