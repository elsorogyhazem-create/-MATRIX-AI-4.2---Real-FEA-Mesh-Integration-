/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ContextHighStrengthRule
 *
 * Sprint 5 / Task 2 (Engineering Context Integration) deliverable.
 *
 * REAL evidence: real Mechanical Loading selections. Any real load type
 * being explicitly selected (Static, Dynamic, Shock, Impact, Pressure
 * Vessel, Torsion, Bending, Compression, Tension) is a real, direct
 * engineering signal that the part is load-bearing and therefore needs
 * material strength — this does not require knowing the exact load
 * magnitude (which would be needed for a real stress calculation) to be
 * genuine evidence that strength matters at all. Fatigue and Vibration
 * are excluded here since they're already the direct evidence for the
 * separate Fatigue Resistance / Wear Resistance requirements, avoiding
 * double-counting the same selection as evidence for multiple unrelated
 * requirements.
 */

import type { RequirementRule, RequirementRuleContext } from "../../RequirementRule";
import { generateRequirementId } from "../../RequirementRule";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../../requirementTypes";
import { getPriorityRank, rankToConfidenceContribution } from "./priorityRankHelper";

const LOAD_BEARING_TYPES = [
  "Static",
  "Dynamic",
  "Shock",
  "Impact",
  "Pressure Vessel",
  "Torsion",
  "Bending",
  "Compression",
  "Tension",
] as const;

export const contextHighStrengthRule: RequirementRule = {
  name: "ContextHighStrengthRule",
  requirementName: "High Strength",

  evaluate({ body, engineeringContext }: RequirementRuleContext): EngineeringRequirement {
    if (!engineeringContext) {
      return {
        requirementId: generateRequirementId("High Strength"),
        requirementName: "High Strength",
        decisionSource: "EngineeringContext",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No Engineering Context has been supplied for this body yet."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: no Engineering Context is available to evaluate mechanical loading.",
      };
    }

    const matchedLoads = engineeringContext.mechanicalLoading.selected.filter((l) =>
      (LOAD_BEARING_TYPES as readonly string[]).includes(l)
    );
    const rank = getPriorityRank(engineeringContext, "High Strength");
    const totalFactors = engineeringContext.priorityRanking.orderedPriorities.length;

    if (matchedLoads.length === 0 && rank === null) {
      return {
        requirementId: generateRequirementId("High Strength"),
        requirementName: "High Strength",
        decisionSource: "EngineeringContext",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No load-bearing Mechanical Loading option selected, and no Priority Ranking available."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: Engineering Context contains no load-bearing or priority signal for strength.",
      };
    }

    const loadConfidence = matchedLoads.length > 0 ? Math.min(0.75, 0.4 + matchedLoads.length * 0.1) : 0;
    const rankConfidence = rank !== null ? rankToConfidenceContribution(rank, totalFactors) * 0.5 : 0;
    const confidence = Math.min(0.9, Math.max(loadConfidence, rankConfidence));

    const evidence: string[] = [];
    if (matchedLoads.length > 0) {
      evidence.push(`Real selected load-bearing Mechanical Loading option(s): ${matchedLoads.join(", ")}.`);
    }
    if (rank !== null) {
      evidence.push(`"High Strength" is ranked #${rank} of ${totalFactors} in the real Priority Ranking.`);
    }

    return {
      requirementId: generateRequirementId("High Strength"),
      requirementName: "High Strength",
      decisionSource: "EngineeringContext",
      confidence,
      confidenceLevel: confidenceLevelFromScore(confidence),
      evidence,
      contributingFeatureIds: [],
      contributingGeometryIds: [body.id],
      reason: `Engineering Context provides real evidence for strength requirements: ${evidence.join(" ")}`,
    };
  },
};
