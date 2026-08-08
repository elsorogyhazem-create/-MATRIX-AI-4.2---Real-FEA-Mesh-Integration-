/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FatigueResistanceRule
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 *
 * REAL evidence: real `Hole` features recognized by Task 3's
 * `HoleBossRecognizer`. Holes are a textbook, well-established stress
 * concentration site (a real, standard mechanical-engineering principle
 * — a hole in a loaded part locally raises stress by a factor typically
 * cited around 2-3x for a circular hole in a plate under tension,
 * independent of material or exact load magnitude). This rule cites the
 * exact real Hole features found, by ID, as its evidence — it does not
 * compute an actual stress concentration factor (that requires load data
 * this task does not have), only correctly identifies that fatigue
 * resistance becomes a more important material requirement wherever real
 * holes exist.
 */

import type { RequirementRule, RequirementRuleContext } from "../RequirementRule";
import { generateRequirementId } from "../RequirementRule";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../requirementTypes";

export const fatigueResistanceRule: RequirementRule = {
  name: "FatigueResistanceRule",
  requirementName: "Fatigue Resistance",

  evaluate({ body, featureRepository }: RequirementRuleContext): EngineeringRequirement {
    const holeFeatures = featureRepository.getFeaturesByBody(body.id).filter((f) => f.featureType === "Hole");

    if (holeFeatures.length === 0) {
      return {
        requirementId: generateRequirementId("Fatigue Resistance"),
        decisionSource: "Geometry",
        requirementName: "Fatigue Resistance",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No real Hole features were recognized on this Body."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "Insufficient engineering evidence: no stress-concentrating features (holes) were recognized on this geometry.",
      };
    }

    // Confidence scales mildly with hole count (more real stress
    // concentrators = a stronger real signal) but is capped, since actual
    // fatigue criticality depends on load magnitude/direction this task
    // has no data for.
    const confidence = Math.min(0.7, 0.4 + holeFeatures.length * 0.05);

    return {
      requirementId: generateRequirementId("Fatigue Resistance"),
        decisionSource: "Geometry",
      requirementName: "Fatigue Resistance",
      confidence,
      confidenceLevel: confidenceLevelFromScore(confidence),
      evidence: [
        `${holeFeatures.length} real Hole feature(s) recognized on this Body (feature IDs: ${holeFeatures
          .map((f) => f.featureId)
          .join(", ")}).`,
        "Holes are a well-established stress concentration site in mechanical design, independent of the specific material or load magnitude.",
      ],
      contributingFeatureIds: holeFeatures.map((f) => f.featureId),
      contributingGeometryIds: [body.id, ...holeFeatures.flatMap((f) => f.associatedFaceIds)],
      reason: `${holeFeatures.length} real Hole feature(s) were recognized on this geometry. Holes are known stress concentrators, so fatigue resistance is flagged as an elevated material requirement wherever they are present.`,
    };
  },
};
