/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * MaterialScoringRule — the plugin interface every scoring rule implements.
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * THIS IS THE EXTENSIBILITY POINT the mission specifically requires:
 * "future recommendation rules (fatigue, corrosion, thermal, cost,
 * manufacturability, optimization, AI scoring, etc.) can be added as
 * independent rule modules without modifying the core engine." A future
 * rule (e.g. a cost-sensitivity rule, or an AI-scoring rule once that
 * subsystem is genuinely wired up) is one new object implementing this
 * interface, registered in DEFAULT_MATERIAL_SCORING_RULES
 * (MaterialRecommendationEngine.ts) - no change to the engine, the
 * aggregation logic, or any existing rule required. This mirrors the
 * exact same pattern already proven twice in this codebase
 * (FeatureRecognizer in Sprint 4 / Task 3, RequirementRule in Sprint 4 /
 * Task 4 and Sprint 5 / Task 2).
 */

import type { Material } from "../../materials/types";
import type { EngineeringDecision } from "../decision/decisionTypes";
import type { EngineeringContext } from "../../materials/engineeringContext";
import type { MaterialScoreContribution } from "./materialScoringTypes";

export interface MaterialScoringRuleContext {
  material: Material;
  decision: EngineeringDecision;
  engineeringContext?: EngineeringContext | null;
}

export interface MaterialScoringRule {
  /** A short, stable identifier used in evidence/logs. */
  readonly name: string;

  /**
   * Scores one candidate material against one Body's EngineeringDecision.
   * Returns an array because the SAME requirement name can have multiple
   * independent records in the decision (one per decisionSource, per the
   * Sprint 5 / Task 2 guarantee that Geometry and EngineeringContext
   * evidence are never merged) — each evidenced record is scored and
   * cited SEPARATELY here too, so neither source's contribution is ever
   * silently dropped. Returns an empty array when the rule has nothing
   * genuine to say — either no relevant requirement was evidenced in the
   * decision (confidence 0 or absent for every record), or the material
   * itself lacks the property data needed to evaluate it. An empty array
   * becomes a "missing information" entry upstream, NEVER a fabricated
   * zero-evidence contribution.
   */
  scoreMaterial(context: MaterialScoringRuleContext): MaterialScoreContribution[];
}
