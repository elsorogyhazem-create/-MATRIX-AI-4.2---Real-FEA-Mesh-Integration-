/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Decision Types
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 */

import type { DecisionSource, EngineeringRequirement } from "./requirementTypes";

export type DecisionPriority = "High" | "Medium" | "Low" | "Informational";

/**
 * One Body's complete engineering decision record — every derived
 * requirement (evidenced or explicitly insufficient-evidence), aggregated.
 * Matches the exact field list the mission requires.
 *
 * Sprint 5 / Task 2 (Engineering Context Integration) extends this with
 * explicit per-source evidence breakdowns and an "unknown information"
 * list — the two information streams (Geometry, EngineeringContext) are
 * kept independently visible here, never merged, per that task's
 * explicit "neither source may overwrite the other" requirement.
 */
export interface EngineeringDecision {
  decisionId: string;
  bodyId: string;
  derivedRequirements: EngineeringRequirement[];
  /** Evidence strings from requirements where decisionSource === "Geometry". */
  geometryEvidence: string[];
  /** Evidence strings from requirements where decisionSource === "EngineeringContext". */
  engineeringContextEvidence: string[];
  /** Reasons cited by every confidence-0 ("insufficient evidence")
   *  requirement, from either source — what's still missing to reach a
   *  fuller decision. */
  unknownInformation: string[];
  /** Flattened, deduplicated evidence strings across all requirements —
   *  a convenience view for a future Report Generation consumer that
   *  wants a single evidence list without walking every requirement. */
  supportingEvidence: string[];
  priority: DecisionPriority;
  /** The highest confidence among all evidenced (non-zero-confidence)
   *  requirements — deliberately NOT an average, since a single
   *  high-confidence, well-evidenced requirement (e.g. Fatigue Resistance
   *  from a real recognized Hole) is more actionable than diluting it
   *  with several "insufficient evidence" zeros. */
  confidence: number;
  /** Which information stream(s) actually contributed evidenced
   *  (non-zero-confidence) requirements to this decision — e.g. `["Geometry"]`
   *  for a geometry-only run with no Engineering Context supplied, or
   *  `["Geometry", "EngineeringContext"]` once both contribute. */
  decisionSources: DecisionSource[];
  /** Explicit empty placeholder per the mission's requirement — populated
   *  by a future Material Ranking phase (Phase 2), not this task. */
  futureMaterialCandidates: string[];
  futureAiNotes: string;
}
