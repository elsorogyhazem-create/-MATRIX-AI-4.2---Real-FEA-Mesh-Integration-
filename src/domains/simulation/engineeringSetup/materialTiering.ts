/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Material Intelligence - Real Tiering Logic (Sections 9-15).
 *
 * ADDITIVE on top of the existing, real, already-tested
 * MaterialRecommendationEngine (Sprint 5) - this module does NOT
 * duplicate its scoring. It takes that engine's real
 * MaterialRecommendation output plus the real EngineeringInterviewState
 * and applies:
 *   1. Hard-requirement rejection (temperature, real property checks) -
 *      a material that fails a real, checkable requirement is REJECTED
 *      regardless of its score.
 *   2. Real cost tiering, using the material's actual costLevel field
 *      (never a fabricated numeric score).
 *   3. Honest availability labeling - always UNVERIFIED, since this
 *      codebase has no live procurement/market data source (Section 13) -
 *      never fabricated.
 *   4. Real property evidence-state labeling (VERIFIED when the actual
 *      MaterialProperty value exists, MISSING when it does not).
 */

import type { Material } from "../../materials/types";
import type { MaterialRecommendation } from "../../cad/recommendation/materialScoringTypes";
import type { EngineeringInterviewState } from "../engineeringInterview/engineeringInterviewTypes";
import type { MaterialSetupCandidate, MaterialTier, EvidenceState } from "./engineeringSetupTypes";

function checkTemperatureRequirement(material: Material, interview: EngineeringInterviewState): string | null {
  const condition = interview.temperatureCondition?.value;
  if (!condition) return null;

  const maxServiceTempC = material.maxServiceTemp?.value;
  if (maxServiceTempC === undefined) return null;

  if (condition === "Known temperature range" && interview.temperatureRange?.max !== undefined) {
    const requiredMaxC = interview.temperatureRange.unit === "F"
      ? (interview.temperatureRange.max - 32) * (5 / 9)
      : interview.temperatureRange.max;
    if (requiredMaxC > maxServiceTempC) {
      return `Required maximum temperature (${requiredMaxC.toFixed(0)}C) exceeds this material's real maximum service temperature (${maxServiceTempC}C).`;
    }
  } else if (condition === "Elevated temperature" && maxServiceTempC < 300) {
    return `Engineer indicated elevated temperature service, but this material's real maximum service temperature is only ${maxServiceTempC}C.`;
  }
  return null;
}

function tierFromScoreAndCost(overallScore: number, costLevel: Material["costLevel"] | undefined): MaterialTier {
  if (overallScore >= 70 && (costLevel === "Low" || costLevel === "Medium")) return "RECOMMENDED";
  if (overallScore >= 70) return "ACCEPTABLE_ALTERNATIVE";
  if (overallScore >= 40) return "ACCEPTABLE_ALTERNATIVE";
  return "ALTERNATIVE_WITH_LIMITATIONS";
}

const RELEVANT_PROPERTIES: (keyof Material)[] = ["yieldStrength", "ultimateStrength", "elasticModulus", "density", "maxServiceTemp", "thermalConductivity"];

export function buildMaterialSetupCandidates(
  recommendations: MaterialRecommendation[],
  materialsById: Map<string, Material>,
  interview: EngineeringInterviewState
): MaterialSetupCandidate[] {
  return recommendations.map((rec) => {
    const material = materialsById.get(rec.materialId);

    if (!material) {
      return {
        materialId: rec.materialId,
        materialName: rec.materialName,
        tier: "REJECTED" as MaterialTier,
        reasons: ["DATA NOT AVAILABLE - this material record could not be found in Material Center."],
        costLevel: "MISSING" as const,
        availability: "UNKNOWN" as const,
        standards: [],
        propertyStates: {},
      };
    }

    const reasons: string[] = [];
    let tier: MaterialTier;

    const tempFailure = checkTemperatureRequirement(material, interview);
    if (tempFailure) {
      tier = "REJECTED";
      reasons.push(tempFailure);
    } else {
      tier = tierFromScoreAndCost(rec.overallScore, material.costLevel);
      reasons.push(`Engineering suitability score: ${rec.overallScore.toFixed(0)}/100 (${rec.confidenceLevel} confidence) from the real Material Recommendation Engine.`);
      reasons.push(`Real cost tier: ${material.costLevel ?? "MISSING"}.`);
      if (rec.missingInformation?.length) reasons.push(...rec.missingInformation.map((m) => `Missing: ${m}`));
    }

    const propertyStates: Record<string, EvidenceState> = {};
    for (const prop of RELEVANT_PROPERTIES) {
      propertyStates[prop] = material[prop] !== undefined ? "VERIFIED" : "MISSING";
    }

    return {
      materialId: rec.materialId,
      materialName: rec.materialName,
      tier,
      reasons,
      costLevel: material.costLevel ?? "MISSING",
      availability: "UNVERIFIED" as const,
      standards: material.standards ?? [],
      propertyStates,
    };
  });
}
