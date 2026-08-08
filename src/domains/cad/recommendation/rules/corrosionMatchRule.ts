/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * CorrosionMatchRule
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Scores a material against every real, evidenced "Corrosion Resistance"
 * requirement using the material's real categorical corrosionResistance
 * field ("Excellent"/"High"/"Moderate"/"Low" — an actual field on every
 * Material record, not inferred).
 */

import type { MaterialScoringRule, MaterialScoringRuleContext } from "../MaterialScoringRule";
import type { MaterialScoreContribution } from "../materialScoringTypes";

const CORROSION_SCORE_MAP: Record<string, number> = {
  Excellent: 1,
  High: 0.6,
  Moderate: 0.1,
  Low: -0.6,
};

export const corrosionMatchRule: MaterialScoringRule = {
  name: "CorrosionMatchRule",

  scoreMaterial({ material, decision }: MaterialScoringRuleContext): MaterialScoreContribution[] {
    const requirements = decision.derivedRequirements.filter(
      (r) => r.requirementName === "Corrosion Resistance" && r.confidence > 0
    );
    if (requirements.length === 0) return [];

    const rating = material.corrosionResistance;
    if (!rating || !(rating in CORROSION_SCORE_MAP)) return [];

    const scoreRatio = CORROSION_SCORE_MAP[rating];
    const evidenceString = `${material.name} has a real corrosion resistance rating of "${rating}".`;

    return requirements.map((requirement) => ({
      ruleName: "CorrosionMatchRule",
      requirementName: "Corrosion Resistance" as const,
      requirementId: requirement.requirementId,
      decisionSource: requirement.decisionSource,
      scoreDelta: scoreRatio * requirement.confidence,
      evidence: evidenceString,
    }));
  },
};
