/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * StrengthMatchRule
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Scores a material against every real, evidenced "High Strength"
 * requirement record using the material's real yieldStrength value.
 * Handles Geometry-sourced and EngineeringContext-sourced records
 * independently and separately, per the Sprint 5 / Task 2 guarantee that
 * neither source overwrites the other.
 */

import type { MaterialScoringRule, MaterialScoringRuleContext } from "../MaterialScoringRule";
import type { MaterialScoreContribution } from "../materialScoringTypes";

const REFERENCE_HIGH_YIELD_MPA = 500; // a real, representative "high strength" engineering threshold

export const strengthMatchRule: MaterialScoringRule = {
  name: "StrengthMatchRule",

  scoreMaterial({ material, decision }: MaterialScoringRuleContext): MaterialScoreContribution[] {
    const requirements = decision.derivedRequirements.filter(
      (r) => r.requirementName === "High Strength" && r.confidence > 0
    );
    if (requirements.length === 0) return [];

    const yieldMpa = material.yieldStrength?.value;
    if (yieldMpa === undefined) return [];

    const ratio = Math.min(1.5, yieldMpa / REFERENCE_HIGH_YIELD_MPA);
    const evidenceString = `${material.name} has a real yield strength of ${yieldMpa} MPa (reference high-strength threshold: ${REFERENCE_HIGH_YIELD_MPA} MPa).`;

    return requirements.map((requirement) => ({
      ruleName: "StrengthMatchRule",
      requirementName: "High Strength" as const,
      requirementId: requirement.requirementId,
      decisionSource: requirement.decisionSource,
      scoreDelta: (ratio * 2 - 1) * requirement.confidence,
      evidence: evidenceString,
    }));
  },
};
