/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * MachinabilityMatchRule
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Scores a material against every real, evidenced "Good Machinability" OR
 * "Manufacturability" requirement using the material's real
 * machinabilityIndex (0-100, an actual field on every Material record).
 * Both requirement names are handled by one rule since they share the
 * same underlying real material property and would otherwise duplicate
 * identical logic across two files.
 */

import type { MaterialScoringRule, MaterialScoringRuleContext } from "../MaterialScoringRule";
import type { MaterialScoreContribution } from "../materialScoringTypes";
import type { RequirementName } from "../../decision/requirementTypes";

const RELEVANT_REQUIREMENTS: RequirementName[] = ["Good Machinability", "Manufacturability"];

export const machinabilityMatchRule: MaterialScoringRule = {
  name: "MachinabilityMatchRule",

  scoreMaterial({ material, decision }: MaterialScoringRuleContext): MaterialScoreContribution[] {
    const requirements = decision.derivedRequirements.filter(
      (r) => RELEVANT_REQUIREMENTS.includes(r.requirementName) && r.confidence > 0
    );
    if (requirements.length === 0) return [];

    const index = material.machinabilityIndex;
    if (index === undefined) return [];

    // "Manufacturability" flags a CONCERN (higher = worse in that
    // requirement's own semantics per the Sprint 4 rule), whereas
    // "Good Machinability" flags a POSITIVE (higher = better) — the real
    // material machinabilityIndex itself (0-100, higher = easier to
    // machine) is scored the same way for both, since a material that is
    // genuinely easier to machine helps regardless of which requirement
    // record cited the concern/positive framing.
    const scoreRatio = (index / 100) * 2 - 1; // -1..+1
    const evidenceString = `${material.name} has a real machinability index of ${index}/100.`;

    return requirements.map((requirement) => ({
      ruleName: "MachinabilityMatchRule",
      requirementName: requirement.requirementName,
      requirementId: requirement.requirementId,
      decisionSource: requirement.decisionSource,
      scoreDelta: scoreRatio * requirement.confidence,
      evidence: evidenceString,
    }));
  },
};
