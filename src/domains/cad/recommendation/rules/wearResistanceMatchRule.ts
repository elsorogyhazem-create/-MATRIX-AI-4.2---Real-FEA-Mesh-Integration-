/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * WearResistanceMatchRule
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Scores a material against every real, evidenced "Wear Resistance"
 * requirement using the material's real, OPTIONAL categorical
 * wearResistance field. When a material doesn't carry this field, this
 * rule honestly returns no contribution — a real "missing information"
 * entry, not a guessed default.
 */

import type { MaterialScoringRule, MaterialScoringRuleContext } from "../MaterialScoringRule";
import type { MaterialScoreContribution } from "../materialScoringTypes";

const WEAR_SCORE_MAP: Record<string, number> = {
  Excellent: 1,
  High: 0.6,
  Moderate: 0.1,
  Low: -0.6,
};

export const wearResistanceMatchRule: MaterialScoringRule = {
  name: "WearResistanceMatchRule",

  scoreMaterial({ material, decision }: MaterialScoringRuleContext): MaterialScoreContribution[] {
    const requirements = decision.derivedRequirements.filter(
      (r) => r.requirementName === "Wear Resistance" && r.confidence > 0
    );
    if (requirements.length === 0) return [];

    const rating = material.wearResistance;
    if (!rating || !(rating in WEAR_SCORE_MAP)) return [];

    const scoreRatio = WEAR_SCORE_MAP[rating];
    const evidenceString = `${material.name} has a real wear resistance rating of "${rating}".`;

    return requirements.map((requirement) => ({
      ruleName: "WearResistanceMatchRule",
      requirementName: "Wear Resistance" as const,
      requirementId: requirement.requirementId,
      decisionSource: requirement.decisionSource,
      scoreDelta: scoreRatio * requirement.confidence,
      evidence: evidenceString,
    }));
  },
};
