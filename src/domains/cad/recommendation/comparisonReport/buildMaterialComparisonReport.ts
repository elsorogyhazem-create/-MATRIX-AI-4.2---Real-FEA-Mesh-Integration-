/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Material Comparison Report — Builder
 *
 * Sprint 5 / Task 4 (Material Comparison Report) deliverable.
 *
 * Consumes the EXISTING output of the Sprint 5 / Task 3
 * MaterialRecommendationEngine and the Sprint 5 / Task 2
 * EngineeringDecision - this module contains no scoring or ranking logic
 * of its own. It reshapes, labels, and validates what already exists.
 *
 * DATA INTEGRITY: per the mission's explicit "no orphan recommendation is
 * permitted" rule, every recommendation is validated before being
 * included:
 *   - its materialId must resolve to a real record in the supplied
 *     material list;
 *   - every contributingRequirementId it cites must resolve to a real
 *     requirement in the supplied decision.
 * A recommendation failing either check is REJECTED and logged in
 * rejectedOrphanRecommendations - never silently dropped, never included
 * with fabricated stand-in data.
 */

import type { Material } from "../../../materials/types";
import type { EngineeringDecision } from "../../decision/decisionTypes";
import type { GeometryRepository } from "../../geometry/GeometryRepository";
import type { MaterialRecommendationResult } from "../materialScoringTypes";
import type {
  EngineeringSuitability,
  MaterialComparisonEntry,
  MaterialComparisonReport,
} from "./materialComparisonTypes";

function deriveEngineeringSuitability(score: number, contributionCount: number): EngineeringSuitability {
  if (contributionCount === 0) return "Insufficient Evidence";
  if (score >= 80) return "Highly Suitable";
  if (score >= 60) return "Suitable";
  if (score >= 40) return "Marginal";
  return "Not Recommended";
}

function generateReportId(): string {
  const uuid =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
  return `ComparisonReport:${uuid}`;
}

/**
 * Builds a MaterialComparisonReport from the existing outputs of the
 * Engineering Decision Engine and Material Recommendation Engine.
 *
 * `geometryRepository` is optional - when supplied, contributing
 * geometry IDs are validated to resolve to real nodes; when omitted,
 * that specific check is simply skipped (geometry validation is "where
 * applicable," per the mission).
 */
export function buildMaterialComparisonReport(
  decision: EngineeringDecision,
  recommendationResult: MaterialRecommendationResult,
  materials: Material[],
  geometryRepository?: GeometryRepository | null
): MaterialComparisonReport {
  const materialsById = new Map(materials.map((m) => [m.id, m]));
  const requirementsById = new Map(decision.derivedRequirements.map((r) => [r.requirementId, r]));

  const entries: MaterialComparisonEntry[] = [];
  const rejectedOrphanRecommendations: string[] = [];

  recommendationResult.recommendations.forEach((rec, index) => {
    const material = materialsById.get(rec.materialId);
    if (!material) {
      rejectedOrphanRecommendations.push(
        `Recommendation for material ID "${rec.materialId}" (${rec.materialName}) was rejected: no matching material record found in the supplied material list.`
      );
      return;
    }

    const missingRequirementIds = rec.contributingRequirementIds.filter((id) => !requirementsById.has(id));
    if (missingRequirementIds.length > 0) {
      rejectedOrphanRecommendations.push(
        `Recommendation for "${material.name}" was rejected: references requirement ID(s) not found in the supplied Engineering Decision: ${missingRequirementIds.join(", ")}.`
      );
      return;
    }

    let invalidGeometryIds: string[] = [];
    if (geometryRepository) {
      const allGeometryIds = rec.contributions
        .filter((c) => c.decisionSource === "Geometry")
        .map((c) => requirementsById.get(c.requirementId)?.contributingGeometryIds ?? [])
        .flat();
      invalidGeometryIds = Array.from(new Set(allGeometryIds)).filter((id) => !geometryRepository.getNode(id));
    }

    const contributingRequirements = rec.contributingRequirementIds
      .map((id) => requirementsById.get(id))
      .filter((r): r is NonNullable<typeof r> => r !== undefined);

    const requirementEvidence = contributingRequirements.map(
      (req) =>
        `${req.requirementName} (source: ${req.decisionSource}, confidence: ${(req.confidence * 100).toFixed(0)}%): ${req.reason}`
    );

    const contributingFeatureIds = Array.from(new Set(contributingRequirements.flatMap((r) => r.contributingFeatureIds)));
    const contributingGeometryIds = Array.from(
      new Set(contributingRequirements.flatMap((r) => r.contributingGeometryIds))
    );

    const suitability = deriveEngineeringSuitability(rec.overallScore, rec.contributions.length);

    const derivedConclusions: string[] = [
      `Engineering suitability derived as "${suitability}" from a real recommendation score of ${rec.overallScore.toFixed(1)}/100 across ${rec.contributions.length} real scoring contribution(s).`,
      rec.reason,
    ];

    const missingInformation = [...rec.missingInformation];
    if (invalidGeometryIds.length > 0) {
      missingInformation.push(
        `${invalidGeometryIds.length} geometry reference(s) cited by this recommendation's requirements could not be resolved against the supplied Geometry Repository: ${invalidGeometryIds.join(", ")}.`
      );
    }

    const contextDependentAssumptions =
      rec.engineeringContextEvidence.length > 0
        ? rec.engineeringContextEvidence.map(
            (e) => `${e} (This conclusion depends on the Engineering Context values provided and should be re-evaluated if they change.)`
          )
        : [];

    const advantages = material.advantages ?? material.strengths ?? [];
    const limitations = material.limitations ?? material.weaknesses ?? [];

    entries.push({
      rank: index + 1,
      materialId: material.id,
      materialName: material.name,
      recommendationScore: rec.overallScore,
      confidenceLevel: rec.confidenceLevel,
      engineeringSuitability: suitability,
      knownEvidence: {
        geometryEvidence: rec.geometryEvidence,
        engineeringContextEvidence: rec.engineeringContextEvidence,
        requirementEvidence,
      },
      derivedConclusions,
      missingInformation,
      contextDependentAssumptions,
      advantages,
      limitations,
      decisionRationale: rec.reason,
      traceability: {
        bodyId: decision.bodyId,
        decisionId: decision.decisionId,
        requirementIds: rec.contributingRequirementIds,
        contributingFeatureIds,
        contributingGeometryIds,
      },
    });
  });

  entries.forEach((entry, i) => {
    entry.rank = i + 1;
  });

  return {
    reportId: generateReportId(),
    generatedAt: new Date().toISOString(),
    bodyId: decision.bodyId,
    decisionId: decision.decisionId,
    entries,
    overallMissingInformation: recommendationResult.overallMissingInformation,
    rejectedOrphanRecommendations,
  };
}
