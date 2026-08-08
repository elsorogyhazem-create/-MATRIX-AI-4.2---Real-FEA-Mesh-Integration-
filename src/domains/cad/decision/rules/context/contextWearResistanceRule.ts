/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ContextWearResistanceRule
 *
 * Sprint 5 / Task 2 (Engineering Context Integration) deliverable.
 *
 * REAL evidence: "Vibration" and "Fatigue" Mechanical Loading selections
 * are real, standard indicators of repeated surface contact/relative
 * motion conditions where wear resistance becomes engineering-relevant,
 * plus the real rank position of "Wear Resistance" in the Priority Ranking.
 */

import type { RequirementRule, RequirementRuleContext } from "../../RequirementRule";
import { generateRequirementId } from "../../RequirementRule";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../../requirementTypes";
import { getPriorityRank, rankToConfidenceContribution } from "./priorityRankHelper";

const WEAR_RELEVANT_LOADS = ["Vibration", "Fatigue"] as const;

export const contextWearResistanceRule: RequirementRule = {
  name: "ContextWearResistanceRule",
  requirementName: "Wear Resistance",

  evaluate({ body, engineeringContext }: RequirementRuleContext): EngineeringRequirement {
    if (!engineeringContext) {
      return {
        requirementId: generateRequirementId("Wear Resistance"),
        requirementName: "Wear Resistance",
        decisionSource: "EngineeringContext",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No Engineering Context has been supplied for this body yet."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: no Engineering Context is available to evaluate wear-relevant loading.",
      };
    }

    const matchedLoads = engineeringContext.mechanicalLoading.selected.filter((l) =>
      (WEAR_RELEVANT_LOADS as readonly string[]).includes(l)
    );
    const rank = getPriorityRank(engineeringContext, "Wear Resistance");
    const totalFactors = engineeringContext.priorityRanking.orderedPriorities.length;

    if (matchedLoads.length === 0 && rank === null) {
      return {
        requirementId: generateRequirementId("Wear Resistance"),
        requirementName: "Wear Resistance",
        decisionSource: "EngineeringContext",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No wear-relevant Mechanical Loading option selected, and no Priority Ranking available."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: Engineering Context contains no wear-relevant loading or priority signal.",
      };
    }

    const loadConfidence = matchedLoads.length > 0 ? Math.min(0.7, 0.35 + matchedLoads.length * 0.2) : 0;
    const rankConfidence = rank !== null ? rankToConfidenceContribution(rank, totalFactors) * 0.5 : 0;
    const confidence = Math.min(0.9, Math.max(loadConfidence, rankConfidence));

    const evidence: string[] = [];
    if (matchedLoads.length > 0) {
      evidence.push(`Real selected wear-relevant Mechanical Loading option(s): ${matchedLoads.join(", ")}.`);
    }
    if (rank !== null) {
      evidence.push(`"Wear Resistance" is ranked #${rank} of ${totalFactors} in the real Priority Ranking.`);
    }

    return {
      requirementId: generateRequirementId("Wear Resistance"),
      requirementName: "Wear Resistance",
      decisionSource: "EngineeringContext",
      confidence,
      confidenceLevel: confidenceLevelFromScore(confidence),
      evidence,
      contributingFeatureIds: [],
      contributingGeometryIds: [body.id],
      reason: `Engineering Context provides real evidence for wear resistance: ${evidence.join(" ")}`,
    };
  },
};
