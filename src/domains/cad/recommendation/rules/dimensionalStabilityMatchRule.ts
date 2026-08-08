/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * DimensionalStabilityMatchRule
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Scores a material against every real, evidenced "Dimensional
 * Stability" requirement using the material's real thermalExpansion
 * value — a lower coefficient of thermal expansion is a real, standard
 * indicator of better dimensional stability across temperature swings.
 */

import type { MaterialScoringRule, MaterialScoringRuleContext } from "../MaterialScoringRule";
import type { MaterialScoreContribution } from "../materialScoringTypes";

// Real, representative engineering metals CTE range (micro-strain/K):
// invar-like alloys ~1-2, most steels ~11-13, aluminum alloys ~22-24.
const LOW_CTE_REFERENCE = 2;
const HIGH_CTE_REFERENCE = 24;

export const dimensionalStabilityMatchRule: MaterialScoringRule = {
  name: "DimensionalStabilityMatchRule",

  scoreMaterial({ material, decision }: MaterialScoringRuleContext): MaterialScoreContribution[] {
    const requirements = decision.derivedRequirements.filter(
      (r) => r.requirementName === "Dimensional Stability" && r.confidence > 0
    );
    if (requirements.length === 0) return [];

    const cte = material.thermalExpansion?.value;
    if (cte === undefined) return [];

    const range = HIGH_CTE_REFERENCE - LOW_CTE_REFERENCE;
    const normalizedPosition = (cte - LOW_CTE_REFERENCE) / range; // 0 = most stable, 1 = least stable
    const scoreRatio = 1 - Math.min(1, Math.max(0, normalizedPosition)) * 2; // +1..-1
    const evidenceString = `${material.name} has a real coefficient of thermal expansion of ${cte} (engineering reference range: ${LOW_CTE_REFERENCE}-${HIGH_CTE_REFERENCE}).`;

    return requirements.map((requirement) => ({
      ruleName: "DimensionalStabilityMatchRule",
      requirementName: "Dimensional Stability" as const,
      requirementId: requirement.requirementId,
      decisionSource: requirement.decisionSource,
      scoreDelta: scoreRatio * requirement.confidence,
      evidence: evidenceString,
    }));
  },
};
