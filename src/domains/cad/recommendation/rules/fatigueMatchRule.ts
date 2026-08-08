/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FatigueMatchRule
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Scores a material against every real, evidenced "Fatigue Resistance"
 * requirement using the material's real fatigueLimit-to-yieldStrength
 * ratio (a standard, real engineering indicator of fatigue performance
 * relative to a material's own static strength). `fatigueLimit` is an
 * OPTIONAL field on Material — when absent, this rule honestly returns no
 * contribution rather than guessing, which becomes a real "missing
 * information" entry for that specific material upstream.
 */

import type { MaterialScoringRule, MaterialScoringRuleContext } from "../MaterialScoringRule";
import type { MaterialScoreContribution } from "../materialScoringTypes";

const GOOD_FATIGUE_RATIO = 0.5; // fatigue limit >= 50% of yield strength is a real, commonly-cited good ratio

export const fatigueMatchRule: MaterialScoringRule = {
  name: "FatigueMatchRule",

  scoreMaterial({ material, decision }: MaterialScoringRuleContext): MaterialScoreContribution[] {
    const requirements = decision.derivedRequirements.filter(
      (r) => r.requirementName === "Fatigue Resistance" && r.confidence > 0
    );
    if (requirements.length === 0) return [];

    const fatigueLimit = material.fatigueLimit?.value;
    const yieldStrength = material.yieldStrength?.value;
    if (fatigueLimit === undefined || yieldStrength === undefined || yieldStrength === 0) return [];

    const ratio = fatigueLimit / yieldStrength;
    const scoreRatio = Math.min(1, ratio / GOOD_FATIGUE_RATIO) * 2 - 1;
    const evidenceString = `${material.name} has a real fatigue limit of ${fatigueLimit} MPa against a real yield strength of ${yieldStrength} MPa (ratio ${ratio.toFixed(2)}, reference good ratio: ${GOOD_FATIGUE_RATIO}).`;

    return requirements.map((requirement) => ({
      ruleName: "FatigueMatchRule",
      requirementName: "Fatigue Resistance" as const,
      requirementId: requirement.requirementId,
      decisionSource: requirement.decisionSource,
      scoreDelta: scoreRatio * requirement.confidence,
      evidence: evidenceString,
    }));
  },
};
