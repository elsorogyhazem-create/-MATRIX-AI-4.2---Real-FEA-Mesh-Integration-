/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ContextCorrosionResistanceRule
 *
 * Sprint 5 / Task 2 (Engineering Context Integration) deliverable.
 *
 * REAL evidence: the engineer-selected Operating Environment options
 * (Marine, Chemical, Outdoor, High Humidity are all real, well-established
 * corrosion-risk environments) and the real rank position of "Corrosion
 * Resistance" in the Priority Ranking. This is exactly the requirement the
 * Sprint 4 geometry-only pipeline could NEVER answer (it was reported as
 * "insufficient evidence" by ContextDependentRequirementsRule) - now
 * genuinely answerable once real environmental context exists. Per the
 * mission's explicit rule, this requirement is produced as a SEPARATE
 * record from the geometry-side "insufficient evidence" one; neither
 * overwrites the other.
 *
 * Backward compatible: with no EngineeringContext supplied, this rule
 * reports confidence 0 with a clear explanation, exactly like every other
 * "insufficient evidence" result elsewhere in this codebase.
 */

import type { RequirementRule, RequirementRuleContext } from "../../RequirementRule";
import { generateRequirementId } from "../../RequirementRule";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../../requirementTypes";
import { getPriorityRank, rankToConfidenceContribution } from "./priorityRankHelper";

const CORROSIVE_ENVIRONMENTS = ["Marine", "Chemical", "Outdoor", "High Humidity"] as const;

export const contextCorrosionResistanceRule: RequirementRule = {
  name: "ContextCorrosionResistanceRule",
  requirementName: "Corrosion Resistance",

  evaluate({ body, engineeringContext }: RequirementRuleContext): EngineeringRequirement {
    if (!engineeringContext) {
      return {
        requirementId: generateRequirementId("Corrosion Resistance"),
        requirementName: "Corrosion Resistance",
        decisionSource: "EngineeringContext",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No Engineering Context has been supplied for this body yet."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: no Engineering Context is available to evaluate environmental corrosion risk.",
      };
    }

    const matchedEnvironments = engineeringContext.operatingEnvironment.selected.filter((e) =>
      (CORROSIVE_ENVIRONMENTS as readonly string[]).includes(e)
    );
    const rank = getPriorityRank(engineeringContext, "Corrosion Resistance");
    const totalFactors = engineeringContext.priorityRanking.orderedPriorities.length;

    if (matchedEnvironments.length === 0 && rank === null) {
      return {
        requirementId: generateRequirementId("Corrosion Resistance"),
        requirementName: "Corrosion Resistance",
        decisionSource: "EngineeringContext",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No corrosive Operating Environment selected, and no Priority Ranking available."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: Engineering Context contains no corrosion-relevant environment or priority signal.",
      };
    }

    const environmentConfidence = matchedEnvironments.length > 0 ? Math.min(0.7, 0.3 + matchedEnvironments.length * 0.15) : 0;
    const rankConfidence = rank !== null ? rankToConfidenceContribution(rank, totalFactors) * 0.5 : 0;
    const confidence = Math.min(0.9, Math.max(environmentConfidence, rankConfidence));

    const evidence: string[] = [];
    if (matchedEnvironments.length > 0) {
      evidence.push(`Real selected Operating Environment option(s) with known corrosion risk: ${matchedEnvironments.join(", ")}.`);
    }
    if (rank !== null) {
      evidence.push(`"Corrosion Resistance" is ranked #${rank} of ${totalFactors} in the real Priority Ranking.`);
    }

    return {
      requirementId: generateRequirementId("Corrosion Resistance"),
      requirementName: "Corrosion Resistance",
      decisionSource: "EngineeringContext",
      confidence,
      confidenceLevel: confidenceLevelFromScore(confidence),
      evidence,
      contributingFeatureIds: [],
      contributingGeometryIds: [body.id],
      reason: `Engineering Context provides real evidence for corrosion resistance: ${evidence.join(" ")}`,
    };
  },
};
