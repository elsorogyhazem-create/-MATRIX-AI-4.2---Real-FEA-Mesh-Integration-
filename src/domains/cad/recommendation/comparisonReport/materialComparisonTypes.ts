/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Material Comparison Report — Data Model
 *
 * Sprint 5 / Task 4 (Material Comparison Report) deliverable.
 *
 * Pure data shape, deliberately UI-framework-agnostic and serializable
 * (plain strings/numbers/arrays only — no class instances, no React, no
 * DOM), so it can support this task's explicitly named future consumers
 * (PDF reporting, AI Engineering Copilot, Optimization, What-if analysis,
 * Engineering Decision Evidence, PLM traceability) without redesign, per
 * the mission's requirement. None of those consumers are implemented in
 * this task — only this shape is.
 *
 * Every field is populated ONLY from real upstream data already produced
 * by the Sprint 5 / Task 2 Engineering Decision Engine and Sprint 5 /
 * Task 3 Material Recommendation Engine — this module computes nothing
 * new about material suitability itself; it reshapes and clearly labels
 * what already exists. "Unknown Is Better Than Fabricated" applies here
 * exactly as everywhere else in this codebase.
 */

import type { ConfidenceLevel } from "../../decision/requirementTypes";

export type EngineeringSuitability =
  | "Highly Suitable"
  | "Suitable"
  | "Marginal"
  | "Not Recommended"
  | "Insufficient Evidence";

/**
 * One material's complete comparison entry. Fields are grouped to
 * explicitly satisfy the mission's requirement to distinguish "known
 * evidence," "derived engineering conclusions," "missing information,"
 * and "context-dependent assumptions" — these are never blended into one
 * undifferentiated evidence list.
 */
export interface MaterialComparisonEntry {
  rank: number;
  materialId: string;
  materialName: string;

  // 2-3: score/confidence, taken directly from the Recommendation Engine's
  // own output — never recomputed here.
  recommendationScore: number;
  confidenceLevel: ConfidenceLevel;

  // 4: a transparent, documented bucket derived from the real score —
  // itself a DERIVED conclusion, not a measured material property.
  engineeringSuitability: EngineeringSuitability;

  /** KNOWN EVIDENCE — real, measured/selected facts, never fabricated. */
  knownEvidence: {
    geometryEvidence: string[];
    engineeringContextEvidence: string[];
    /** One human-readable line per contributing requirement, citing its
     *  real name, source, confidence, and reason — directly traceable
     *  back to the Engineering Decision. */
    requirementEvidence: string[];
  };

  /** DERIVED ENGINEERING CONCLUSIONS — statements this report module
   *  itself synthesizes from the known evidence above (e.g. the
   *  suitability bucket's rationale, the recommendation's own reason
   *  text) — explicitly labeled as conclusions, not raw facts. */
  derivedConclusions: string[];

  /** MISSING INFORMATION — carried forward verbatim from the
   *  Recommendation Engine's own missingInformation for this material,
   *  never summarized away. */
  missingInformation: string[];

  /**
   * CONTEXT-DEPENDENT ASSUMPTIONS — every piece of EngineeringContext
   * evidence is, by definition, contingent on the engineer-provided
   * context remaining accurate; this list makes that dependency explicit
   * rather than presenting context-derived conclusions with the same
   * certainty as geometry-derived ones.
   */
  contextDependentAssumptions: string[];

  /** Real, existing Material fields — never invented for this report. */
  advantages: string[];
  limitations: string[];

  /** The Recommendation Engine's own synthesized reason — carried
   *  forward, not rewritten. */
  decisionRationale: string;

  traceability: {
    bodyId: string;
    decisionId: string;
    requirementIds: string[];
    contributingFeatureIds: string[];
    contributingGeometryIds: string[];
  };
}

export interface MaterialComparisonReport {
  reportId: string;
  generatedAt: string; // ISO 8601 timestamp
  bodyId: string;
  decisionId: string;
  /** Rank-preserved, per the Recommendation Engine's own ordering. */
  entries: MaterialComparisonEntry[];
  /** Aggregated across the whole report — carried forward from the
   *  Engineering Decision's own unknownInformation. */
  overallMissingInformation: string[];
  /**
   * Recommendations that were REJECTED as orphans during report
   * construction (e.g. referencing a material ID not found in the
   * supplied material list, or a requirement ID not found in the
   * decision) — logged explicitly rather than silently dropped, per "no
   * orphan recommendation is permitted."
   */
  rejectedOrphanRecommendations: string[];
}
