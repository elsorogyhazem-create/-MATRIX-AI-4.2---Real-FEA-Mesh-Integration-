/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * LowDensityRule
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 *
 * REAL evidence: the body's real compactness ratio (surface area versus
 * the surface area of a sphere of the same real volume — see
 * `geometryMeasurements.ts`). A high compactness ratio indicates a
 * thin-walled, hollow, or highly-featured shape — geometry that is
 * usually weight-optimized by design, which is a genuine, real signal
 * that a low-density material may be a design intent, independent of any
 * assumption about the eventual material or load case.
 *
 * HONEST LIMITATION: this is a real geometric signal correlated with
 * weight-sensitive design, not a definitive requirement — a compact shape
 * could still legitimately need to be lightweight for other reasons this
 * geometry can't reveal (e.g. a solid block destined for an aerospace
 * bracket). Confidence is capped at Medium for exactly this reason.
 */

import type { RequirementRule, RequirementRuleContext } from "../RequirementRule";
import { generateRequirementId } from "../RequirementRule";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../requirementTypes";

const COMPACTNESS_THRESHOLD = 1.5; // a sphere is 1.0; a cube is ~1.24; above 1.5 suggests real shape complexity/thinness
const MAX_CONFIDENCE = 0.7; // capped — see HONEST LIMITATION above

export const lowDensityRule: RequirementRule = {
  name: "LowDensityRule",
  requirementName: "Low Density",

  evaluate({ body, measurements }: RequirementRuleContext): EngineeringRequirement {
    if (!measurements) {
      return {
        requirementId: generateRequirementId("Low Density"),
        decisionSource: "Geometry",
        requirementName: "Low Density",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No geometry measurements available for this Body."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: geometry measurements could not be computed.",
      };
    }

    const { compactnessRatio, volume, surfaceArea } = measurements;
    const isElevated = compactnessRatio >= COMPACTNESS_THRESHOLD;
    const confidence = isElevated
      ? Math.min(MAX_CONFIDENCE, 0.4 + (compactnessRatio - COMPACTNESS_THRESHOLD) * 0.1)
      : 0;

    return {
      requirementId: generateRequirementId("Low Density"),
        decisionSource: "Geometry",
      requirementName: "Low Density",
      confidence,
      confidenceLevel: confidenceLevelFromScore(confidence),
      evidence: [
        `Real computed volume: ${volume.toFixed(2)} cubic units.`,
        `Real computed surface area: ${surfaceArea.toFixed(2)} square units.`,
        `Real compactness ratio (surface area divided by equal-volume sphere's surface area): ${compactnessRatio.toFixed(3)} (a sphere = 1.0, a cube is about 1.24).`,
      ],
      contributingFeatureIds: [],
      contributingGeometryIds: [body.id],
      reason: isElevated
        ? `Compactness ratio of ${compactnessRatio.toFixed(2)} exceeds the ${COMPACTNESS_THRESHOLD} threshold, indicating a thin-walled, hollow, or highly-featured shape typical of weight-optimized design intent - a real, but not definitive, signal favoring a low-density material.`
        : `Compactness ratio of ${compactnessRatio.toFixed(2)} does not exceed the ${COMPACTNESS_THRESHOLD} threshold - this geometry's shape gives no particular signal toward or against a low-density material requirement. Insufficient engineering evidence.`,
    };
  },
};
