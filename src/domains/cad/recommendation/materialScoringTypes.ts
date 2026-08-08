/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Material Recommendation — Scoring Types
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Every recommendation this engine produces must carry a complete
 * evidence chain per the mission's explicit requirement — no
 * recommendation may appear without one. These types are the shape of
 * that chain.
 */

import type { DecisionSource, RequirementName } from "../decision/requirementTypes";
import type { ConfidenceLevel } from "../decision/requirementTypes";

/**
 * One scoring rule's real, evidenced contribution toward (or against) a
 * specific candidate material — always tied to one real, evidenced
 * EngineeringRequirement (never invented independently of the Decision
 * Engine's output).
 */
export interface MaterialScoreContribution {
  ruleName: string;
  requirementName: RequirementName;
  requirementId: string;
  /** Which stream produced the requirement this contribution is based on —
   *  carried through so a recommendation's evidence can still be split
   *  into Geometry vs. EngineeringContext even after aggregation. */
  decisionSource: DecisionSource;
  /** -1..+1: how well this material satisfies the requirement, weighted
   *  by the requirement's own confidence (a low-confidence requirement
   *  can only ever make a small contribution, by construction). */
  scoreDelta: number;
  /** A specific, real evidence string citing the actual material property
   *  value compared against the actual requirement — never a vague
   *  generality. */
  evidence: string;
}

/**
 * One candidate material's complete, ranked recommendation record —
 * matches the mission's exact explainability requirement: why selected,
 * geometry evidence, context evidence, contributing requirements, missing
 * information, and confidence.
 */
export interface MaterialRecommendation {
  materialId: string;
  materialName: string;
  /** 0-100, normalized from the sum of real scoreDelta contributions. */
  overallScore: number;
  confidenceLevel: ConfidenceLevel;
  /** Real evidence strings from contributions whose requirement's
   *  decisionSource is "Geometry". */
  geometryEvidence: string[];
  /** Real evidence strings from contributions whose requirement's
   *  decisionSource is "EngineeringContext". */
  engineeringContextEvidence: string[];
  /** Every requirementId that contributed to this material's score. */
  contributingRequirementIds: string[];
  /** What's still missing to make this recommendation more complete —
   *  e.g. a requirement rule that couldn't run because the material
   *  lacks the needed property data, or an insufficient-evidence
   *  requirement carried over from the Engineering Decision. */
  missingInformation: string[];
  /** A human-readable synthesis of the evidence, assembled from the real
   *  contributions — never templated boilerplate independent of them. */
  reason: string;
  /** The full, raw contribution trail, for a future UI or report to
   *  render in full detail if needed. */
  contributions: MaterialScoreContribution[];
}

/** The complete result for one Body's material recommendation run. */
export interface MaterialRecommendationResult {
  bodyId: string;
  recommendations: MaterialRecommendation[];
  /** Aggregated across every candidate material — information that would
   *  improve EVERY recommendation if it became available (as opposed to
   *  per-material missingInformation, which is specific to one material's
   *  data gaps). */
  overallMissingInformation: string[];
}
