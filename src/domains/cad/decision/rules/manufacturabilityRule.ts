/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ManufacturabilityRule
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 *
 * REAL evidence: the number of distinct real primitive surface types
 * recognized on this body (Task 3's PrimitiveFaceRecognizer output) and
 * the real count of Hole/Boss features. Both are standard, well-
 * established DFM (Design for Manufacture) signals: more distinct surface
 * types generally means more machine setups/toolpaths, and more
 * holes/bosses means more individual machining operations. This rule
 * flags a MANUFACTURABILITY CONCERN (lower ease of manufacture) when
 * these real counts are elevated — it does not estimate cost or cycle
 * time, only surfaces the real underlying counts as evidence.
 */

import type { RequirementRule, RequirementRuleContext } from "../RequirementRule";
import { generateRequirementId } from "../RequirementRule";
import { Face } from "../../geometry/Face";
import { confidenceLevelFromScore, type EngineeringRequirement } from "../requirementTypes";

const SURFACE_TYPES = ["Planar", "Spherical", "Cylindrical", "Conical"] as const;

export const manufacturabilityRule: RequirementRule = {
  name: "ManufacturabilityRule",
  requirementName: "Manufacturability",

  evaluate({ body, geometryRepository, featureRepository }: RequirementRuleContext): EngineeringRequirement {
    const faces = geometryRepository.getChildren(body.id).filter((n): n is Face => n instanceof Face);
    const bodyFeatures = featureRepository.getFeaturesByBody(body.id);

    const distinctSurfaceTypes = new Set(
      bodyFeatures.filter((f) => (SURFACE_TYPES as readonly string[]).includes(f.featureType)).map((f) => f.featureType)
    );
    const holeCount = bodyFeatures.filter((f) => f.featureType === "Hole").length;
    const bossCount = bodyFeatures.filter((f) => f.featureType === "Boss").length;
    const machiningFeatureCount = holeCount + bossCount;

    if (faces.length === 0) {
      return {
        requirementId: generateRequirementId("Manufacturability"),
        decisionSource: "Geometry",
        requirementName: "Manufacturability",
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: ["No Face nodes found on this Body."],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: "No geometry available to evaluate manufacturability.",
      };
    }

    // Real, transparent scoring: more distinct surface types and more
    // discrete machining features (holes/bosses) both raise manufacturing
    // complexity — a standard, explainable DFM heuristic, not a black box.
    const complexityScore = distinctSurfaceTypes.size + machiningFeatureCount * 0.5;
    const isElevatedConcern = complexityScore >= 3;
    const confidence = isElevatedConcern ? Math.min(1, 0.5 + complexityScore * 0.05) : 0.6;

    const evidence = [
      `${faces.length} real Face(s) recognized on this Body.`,
      `${distinctSurfaceTypes.size} distinct primitive surface type(s) recognized: ${
        distinctSurfaceTypes.size > 0 ? Array.from(distinctSurfaceTypes).join(", ") : "none"
      }.`,
      `${holeCount} real Hole feature(s) and ${bossCount} real Boss feature(s) recognized (${machiningFeatureCount} total discrete machining features).`,
    ];

    return {
      requirementId: generateRequirementId("Manufacturability"),
        decisionSource: "Geometry",
      requirementName: "Manufacturability",
      confidence,
      confidenceLevel: confidenceLevelFromScore(confidence),
      evidence,
      contributingFeatureIds: bodyFeatures
        .filter((f) => f.featureType === "Hole" || f.featureType === "Boss" || (SURFACE_TYPES as readonly string[]).includes(f.featureType))
        .map((f) => f.featureId),
      contributingGeometryIds: [body.id, ...faces.map((f) => f.id)],
      reason: isElevatedConcern
        ? `Elevated manufacturability concern: ${distinctSurfaceTypes.size} distinct surface types and ${machiningFeatureCount} discrete machining features (holes/bosses) typically require multiple setups/toolpaths.`
        : `No elevated manufacturability concern indicated: geometry is relatively simple (${distinctSurfaceTypes.size} surface type(s), ${machiningFeatureCount} discrete machining feature(s)).`,
    };
  },
};
