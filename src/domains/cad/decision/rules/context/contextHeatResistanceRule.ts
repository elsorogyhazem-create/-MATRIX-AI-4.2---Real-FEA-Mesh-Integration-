/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ContextHeatResistanceRule
 *
 * Sprint 5 / Task 2 (Engineering Context Integration) deliverable.
 *
 * REAL evidence: the real Thermal Conditions (a maximum service
 * temperature above a real, defined elevated-temperature threshold,
 * thermal cycling, or thermal shock) and the real "High Temperature" /
 * "Cryogenic" Operating Environment selections. Genuinely answerable only
 * once real thermal context exists - the geometry-only pipeline correctly
 * reported this as insufficient evidence in Sprint 4.
 */

import type { RequirementRule, RequirementRuleContext } from "../../RequirementRule";
import { generateRequirementId } from "../../RequirementRule";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../../requirementTypes";
import { getPriorityRank, rankToConfidenceContribution } from "./priorityRankHelper";

const ELEVATED_TEMP_THRESHOLD_C = 150;
const THERMAL_ENVIRONMENTS = ["High Temperature", "Cryogenic"] as const;

export const contextHeatResistanceRule: RequirementRule = {
  name: "ContextHeatResistanceRule",
  requirementName: "Heat Resistance",

  evaluate({ body, engineeringContext }: RequirementRuleContext): EngineeringRequirement {
    if (!engineeringContext) {
      return {
        requirementId: generateRequirementId("Heat Resistance"),
        requirementName: "Heat Resistance",
        decisionSource: "EngineeringContext",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No Engineering Context has been supplied for this body yet."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: no Engineering Context is available to evaluate thermal service conditions.",
      };
    }

    const { maxTempC, thermalCyclingExpected, thermalShockExpected } = engineeringContext.thermalConditions;
    const matchedEnvironments = engineeringContext.operatingEnvironment.selected.filter((e) =>
      (THERMAL_ENVIRONMENTS as readonly string[]).includes(e)
    );
    const rank = getPriorityRank(engineeringContext, "Heat Resistance");
    const totalFactors = engineeringContext.priorityRanking.orderedPriorities.length;

    const evidence: string[] = [];
    let confidence = 0;

    if (maxTempC !== undefined && maxTempC >= ELEVATED_TEMP_THRESHOLD_C) {
      evidence.push(`Real maximum service temperature of ${maxTempC}C meets or exceeds the ${ELEVATED_TEMP_THRESHOLD_C}C elevated-temperature threshold.`);
      confidence = Math.max(confidence, 0.7);
    }
    if (thermalCyclingExpected) {
      evidence.push("Thermal cycling is real, explicitly expected per Engineering Context.");
      confidence = Math.max(confidence, 0.5);
    }
    if (thermalShockExpected) {
      evidence.push("Thermal shock is real, explicitly expected per Engineering Context.");
      confidence = Math.max(confidence, 0.6);
    }
    if (matchedEnvironments.length > 0) {
      evidence.push(`Real selected Operating Environment option(s): ${matchedEnvironments.join(", ")}.`);
      confidence = Math.max(confidence, 0.65);
    }
    if (rank !== null) {
      evidence.push(`"Heat Resistance" is ranked #${rank} of ${totalFactors} in the real Priority Ranking.`);
      confidence = Math.max(confidence, rankToConfidenceContribution(rank, totalFactors) * 0.5);
    }

    if (evidence.length === 0) {
      return {
        requirementId: generateRequirementId("Heat Resistance"),
        requirementName: "Heat Resistance",
        decisionSource: "EngineeringContext",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No elevated-temperature, thermal-cycling/shock, or thermal-environment signal found in Engineering Context."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: Engineering Context contains no thermal signal indicating elevated heat resistance need.",
      };
    }

    return {
      requirementId: generateRequirementId("Heat Resistance"),
      requirementName: "Heat Resistance",
      decisionSource: "EngineeringContext",
      confidence: Math.min(0.9, confidence),
      confidenceLevel: confidenceLevelFromScore(Math.min(0.9, confidence)),
      evidence,
      contributingFeatureIds: [],
      contributingGeometryIds: [body.id],
      reason: `Engineering Context provides real evidence for heat resistance: ${evidence.join(" ")}`,
    };
  },
};
