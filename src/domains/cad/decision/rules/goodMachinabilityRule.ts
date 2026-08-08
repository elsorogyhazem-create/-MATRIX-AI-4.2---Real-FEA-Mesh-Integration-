/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * GoodMachinabilityRule
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 *
 * Uses the SAME real evidence as `manufacturabilityRule.ts` (distinct
 * surface type count, hole/boss count) but asks the complementary
 * question: does this geometry's simplicity suggest good machinability is
 * ACHIEVABLE (as opposed to flagging a concern)? A body with few distinct
 * surface types and few discrete features is straightforward to machine
 * — this is the positive framing of the identical real evidence, not a
 * duplicated or contradictory conclusion.
 */

import type { RequirementRule, RequirementRuleContext } from "../RequirementRule";
import { generateRequirementId } from "../RequirementRule";
import { Face } from "../../geometry/Face";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../requirementTypes";

const SURFACE_TYPES = ["Planar", "Spherical", "Cylindrical", "Conical"] as const;

export const goodMachinabilityRule: RequirementRule = {
  name: "GoodMachinabilityRule",
  requirementName: "Good Machinability",

  evaluate({ body, geometryRepository, featureRepository }: RequirementRuleContext): EngineeringRequirement {
    const faces = geometryRepository.getChildren(body.id).filter((n): n is Face => n instanceof Face);
    const bodyFeatures = featureRepository.getFeaturesByBody(body.id);

    if (faces.length === 0) {
      return {
        requirementId: generateRequirementId("Good Machinability"),
        decisionSource: "Geometry",
        requirementName: "Good Machinability",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No Face nodes found on this Body."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "No geometry available to evaluate machinability.",
      };
    }

    const distinctSurfaceTypes = new Set(
      bodyFeatures.filter((f) => (SURFACE_TYPES as readonly string[]).includes(f.featureType)).map((f) => f.featureType)
    );
    const holeCount = bodyFeatures.filter((f) => f.featureType === "Hole").length;
    const bossCount = bodyFeatures.filter((f) => f.featureType === "Boss").length;
    const machiningFeatureCount = holeCount + bossCount;
    const planarOnly = distinctSurfaceTypes.size <= 1 && distinctSurfaceTypes.has("Planar");

    const isGoodMachinability = distinctSurfaceTypes.size <= 2 && machiningFeatureCount <= 2;
    const confidence = isGoodMachinability ? (planarOnly ? 0.85 : 0.65) : 0.3;

    return {
      requirementId: generateRequirementId("Good Machinability"),
        decisionSource: "Geometry",
      requirementName: "Good Machinability",
      confidence,
      confidenceLevel: confidenceLevelFromScore(confidence),
      evidence: [
        `${distinctSurfaceTypes.size} distinct primitive surface type(s): ${
          distinctSurfaceTypes.size > 0 ? Array.from(distinctSurfaceTypes).join(", ") : "none"
        }.`,
        `${machiningFeatureCount} discrete machining feature(s) (${holeCount} Hole, ${bossCount} Boss).`,
      ],
      contributingFeatureIds: bodyFeatures
        .filter((f) => f.featureType === "Hole" || f.featureType === "Boss" || (SURFACE_TYPES as readonly string[]).includes(f.featureType))
        .map((f) => f.featureId),
      contributingGeometryIds: [body.id, ...faces.map((f) => f.id)],
      reason: isGoodMachinability
        ? `Low surface-type variety (${distinctSurfaceTypes.size}) and few discrete machining features (${machiningFeatureCount}) suggest this geometry is straightforward to machine with standard operations.`
        : `Higher surface-type variety (${distinctSurfaceTypes.size}) and/or feature count (${machiningFeatureCount}) reduce confidence that this geometry is easily machinable with standard operations.`,
    };
  },
};
