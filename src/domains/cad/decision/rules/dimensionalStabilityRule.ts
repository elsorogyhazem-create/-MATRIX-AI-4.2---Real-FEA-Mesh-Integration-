/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * DimensionalStabilityRule
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 *
 * REAL evidence: the body's real bounding-box aspect ratio (longest real
 * dimension divided by shortest real dimension). A highly elongated or
 * slender envelope is a well-established, real risk factor for warping,
 * distortion, and dimensional instability during manufacturing (casting,
 * machining, or heat treatment) and in service (thermal expansion over a
 * long span) — a standard mechanical-design consideration, not a guess.
 */

import type { RequirementRule, RequirementRuleContext } from "../RequirementRule";
import { generateRequirementId } from "../RequirementRule";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../requirementTypes";

const ASPECT_RATIO_THRESHOLD = 5;
const MAX_CONFIDENCE = 0.75;

export const dimensionalStabilityRule: RequirementRule = {
  name: "DimensionalStabilityRule",
  requirementName: "Dimensional Stability",

  evaluate({ body, measurements }: RequirementRuleContext): EngineeringRequirement {
    if (!measurements) {
      return {
        requirementId: generateRequirementId("Dimensional Stability"),
        decisionSource: "Geometry",
        requirementName: "Dimensional Stability",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No geometry measurements available for this Body."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: geometry measurements could not be computed.",
      };
    }

    const { aspectRatio, boundingBoxDimensions } = measurements;
    const isElevated = aspectRatio >= ASPECT_RATIO_THRESHOLD;
    const confidence = isElevated ? Math.min(MAX_CONFIDENCE, 0.4 + (aspectRatio - ASPECT_RATIO_THRESHOLD) * 0.02) : 0;

    return {
      requirementId: generateRequirementId("Dimensional Stability"),
        decisionSource: "Geometry",
      requirementName: "Dimensional Stability",
      confidence,
      confidenceLevel: confidenceLevelFromScore(confidence),
      evidence: [
        `Real bounding-box dimensions: [${boundingBoxDimensions.map((d) => d.toFixed(2)).join(", ")}].`,
        `Real aspect ratio (longest / shortest dimension): ${aspectRatio.toFixed(2)}.`,
      ],
      contributingFeatureIds: [],
      contributingGeometryIds: [body.id],
      reason: isElevated
        ? `Aspect ratio of ${aspectRatio.toFixed(2)} exceeds the ${ASPECT_RATIO_THRESHOLD} threshold - an elongated/slender envelope is a real, established risk factor for warping and dimensional instability during manufacturing and in service.`
        : `Aspect ratio of ${aspectRatio.toFixed(2)} does not exceed the ${ASPECT_RATIO_THRESHOLD} threshold - this geometry's overall proportions give no particular signal toward a dimensional-stability concern. Insufficient engineering evidence.`,
    };
  },
};
