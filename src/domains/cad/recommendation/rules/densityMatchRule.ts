/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * DensityMatchRule
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Scores a material against every real, evidenced "Low Density"
 * requirement using the material's real density value — lower density is
 * better, scaled against a real, representative engineering metals
 * density range (roughly 1.7 g/cm3 for magnesium alloys to 8.9 g/cm3 for
 * copper/nickel alloys).
 */

import type { MaterialScoringRule, MaterialScoringRuleContext } from "../MaterialScoringRule";
import type { MaterialScoreContribution } from "../materialScoringTypes";

const LOW_DENSITY_REFERENCE_GCM3 = 1.7;
const HIGH_DENSITY_REFERENCE_GCM3 = 8.9;

export const densityMatchRule: MaterialScoringRule = {
  name: "DensityMatchRule",

  scoreMaterial({ material, decision }: MaterialScoringRuleContext): MaterialScoreContribution[] {
    const requirements = decision.derivedRequirements.filter(
      (r) => r.requirementName === "Low Density" && r.confidence > 0
    );
    if (requirements.length === 0) return [];

    const densityGcm3 = material.density?.value;
    if (densityGcm3 === undefined) return [];

    const range = HIGH_DENSITY_REFERENCE_GCM3 - LOW_DENSITY_REFERENCE_GCM3;
    const normalizedPosition = (densityGcm3 - LOW_DENSITY_REFERENCE_GCM3) / range; // 0 = lightest, 1 = heaviest
    const scoreRatio = 1 - Math.min(1, Math.max(0, normalizedPosition)); // 1 = best (lightest)
    const evidenceString = `${material.name} has a real density of ${densityGcm3} g/cm3 (engineering reference range: ${LOW_DENSITY_REFERENCE_GCM3}-${HIGH_DENSITY_REFERENCE_GCM3} g/cm3).`;

    return requirements.map((requirement) => ({
      ruleName: "DensityMatchRule",
      requirementName: "Low Density" as const,
      requirementId: requirement.requirementId,
      decisionSource: requirement.decisionSource,
      scoreDelta: (scoreRatio * 2 - 1) * requirement.confidence,
      evidence: evidenceString,
    }));
  },
};
