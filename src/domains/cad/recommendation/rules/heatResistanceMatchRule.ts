/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * HeatResistanceMatchRule
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Scores a material against every real, evidenced "Heat Resistance"
 * requirement using the material's real maxServiceTemp field, compared
 * directly against the real required maximum temperature from Engineering
 * Context when available (the most precise possible comparison), falling
 * back to a real, representative elevated-temperature reference when
 * Engineering Context's specific value isn't available.
 */

import type { MaterialScoringRule, MaterialScoringRuleContext } from "../MaterialScoringRule";
import type { MaterialScoreContribution } from "../materialScoringTypes";

const FALLBACK_REFERENCE_TEMP_C = 150;

export const heatResistanceMatchRule: MaterialScoringRule = {
  name: "HeatResistanceMatchRule",

  scoreMaterial({ material, decision, engineeringContext }: MaterialScoringRuleContext): MaterialScoreContribution[] {
    const requirements = decision.derivedRequirements.filter(
      (r) => r.requirementName === "Heat Resistance" && r.confidence > 0
    );
    if (requirements.length === 0) return [];

    const materialMaxTemp = material.maxServiceTemp?.value;
    if (materialMaxTemp === undefined) return [];

    const requiredMaxTemp = engineeringContext?.thermalConditions.maxTempC ?? FALLBACK_REFERENCE_TEMP_C;
    const margin = materialMaxTemp - requiredMaxTemp;
    // A material rated well above the required temperature scores well; one
    // rated below it (a real, disqualifying mismatch) scores negatively.
    const scoreRatio = Math.max(-1, Math.min(1, margin / requiredMaxTemp));

    const evidenceString =
      engineeringContext?.thermalConditions.maxTempC !== undefined
        ? `${material.name} has a real maximum service temperature of ${materialMaxTemp}C against the real required maximum temperature of ${requiredMaxTemp}C from Engineering Context.`
        : `${material.name} has a real maximum service temperature of ${materialMaxTemp}C (no specific required temperature was available from Engineering Context; compared against a reference of ${FALLBACK_REFERENCE_TEMP_C}C).`;

    return requirements.map((requirement) => ({
      ruleName: "HeatResistanceMatchRule",
      requirementName: "Heat Resistance" as const,
      requirementId: requirement.requirementId,
      decisionSource: requirement.decisionSource,
      scoreDelta: scoreRatio * requirement.confidence,
      evidence: evidenceString,
    }));
  },
};
