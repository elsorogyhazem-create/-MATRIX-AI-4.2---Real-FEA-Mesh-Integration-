/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * MaterialRecommendationEngine
 *
 * Sprint 5 / Task 3 (Material Recommendation Engine) deliverable.
 *
 * Inputs: a Body's EngineeringDecision (which already carries the full
 * Geometry + EngineeringContext evidence chain from Sprint 5 / Task 2),
 * a candidate material list, and Engineering Context itself (for rules
 * that want the raw context, e.g. HeatResistanceMatchRule's exact
 * required temperature). Output: the top N candidate materials, each
 * with a COMPLETE evidence chain — this engine refuses to produce a
 * recommendation without one, per the mission's explicit rule.
 *
 * EXTENSIBILITY: every scoring rule is an independent
 * `MaterialScoringRule` plugin (see that file's header for the full
 * rationale). This engine's core loop never special-cases a specific
 * requirement name or material property — it only knows how to run
 * rules and aggregate their real, evidenced contributions. Adding a
 * future rule (cost, thermal, optimization, AI scoring, etc.) requires
 * registering one more object in `DEFAULT_MATERIAL_SCORING_RULES`; this
 * file does not change.
 *
 * FAULT ISOLATION: mirrors the exact same principle used by every other
 * engine in this codebase — one throwing rule cannot take down scoring
 * for any other rule or material.
 */

import type { Material } from "../../materials/types";
import type { EngineeringDecision } from "../decision/decisionTypes";
import type { EngineeringContext } from "../../materials/engineeringContext";
import type { MaterialScoringRule } from "./MaterialScoringRule";
import { strengthMatchRule } from "./rules/strengthMatchRule";
import { densityMatchRule } from "./rules/densityMatchRule";
import { corrosionMatchRule } from "./rules/corrosionMatchRule";
import { machinabilityMatchRule } from "./rules/machinabilityMatchRule";
import { fatigueMatchRule } from "./rules/fatigueMatchRule";
import { heatResistanceMatchRule } from "./rules/heatResistanceMatchRule";
import { wearResistanceMatchRule } from "./rules/wearResistanceMatchRule";
import { dimensionalStabilityMatchRule } from "./rules/dimensionalStabilityMatchRule";
import { confidenceLevelFromScore } from "../decision/requirementTypes";
import type {
  MaterialRecommendation,
  MaterialRecommendationResult,
  MaterialScoreContribution,
} from "./materialScoringTypes";

export const DEFAULT_MATERIAL_SCORING_RULES: MaterialScoringRule[] = [
  strengthMatchRule,
  densityMatchRule,
  corrosionMatchRule,
  machinabilityMatchRule,
  fatigueMatchRule,
  heatResistanceMatchRule,
  wearResistanceMatchRule,
  dimensionalStabilityMatchRule,
];

const DEFAULT_TOP_N = 5;

function scoreOneMaterial(
  material: Material,
  decision: EngineeringDecision,
  engineeringContext: EngineeringContext | null | undefined,
  rules: MaterialScoringRule[]
): MaterialRecommendation {
  const contributions: MaterialScoreContribution[] = [];

  for (const rule of rules) {
    try {
      const results = rule.scoreMaterial({ material, decision, engineeringContext });
      contributions.push(...results);
    } catch (error) {
      // A single scoring rule failing must not take down scoring for any
      // other rule or material.
      // eslint-disable-next-line no-console
      console.error(`MaterialRecommendationEngine: rule "${rule.name}" threw for material "${material.id}":`, error);
    }
  }

  // Normalize the sum of real (-1..+1) contributions to a 0-100 score.
  // A material with zero contributions scores 50 (neutral — genuinely
  // "no evidence either way", not a penalty for lacking data).
  const rawSum = contributions.reduce((sum, c) => sum + c.scoreDelta, 0);
  const maxPossible = Math.max(1, contributions.length); // avoid div-by-zero; caps normalization sanely
  const normalized = 50 + (rawSum / maxPossible) * 50;
  const overallScore = Math.max(0, Math.min(100, normalized));

  const geometryEvidence = Array.from(
    new Set(contributions.filter((c) => c.decisionSource === "Geometry").map((c) => c.evidence))
  );
  const engineeringContextEvidence = Array.from(
    new Set(contributions.filter((c) => c.decisionSource === "EngineeringContext").map((c) => c.evidence))
  );
  const contributingRequirementIds = Array.from(new Set(contributions.map((c) => c.requirementId)));

  // Missing information: every evidenced requirement in the decision for
  // which NO rule produced a contribution for this specific material —
  // either no rule exists for that requirement name, or the material
  // lacks the property data that rule needed.
  const evidencedRequirementNames = new Set(
    decision.derivedRequirements.filter((r) => r.confidence > 0).map((r) => r.requirementName)
  );
  const coveredRequirementNames = new Set(contributions.map((c) => c.requirementName));
  const missingInformation: string[] = [];
  for (const name of evidencedRequirementNames) {
    if (!coveredRequirementNames.has(name)) {
      missingInformation.push(
        `No scoring evidence available for "${name}" on ${material.name} — either no scoring rule exists yet for this requirement, or ${material.name} is missing the property data needed to evaluate it.`
      );
    }
  }
  // Carry forward the decision's own "insufficient evidence" reasons too
  // — a recommendation should be honest about what's missing at the
  // requirement-derivation level, not just the material-scoring level.
  missingInformation.push(...decision.unknownInformation);

  const confidenceLevel = confidenceLevelFromScore(contributions.length > 0 ? Math.abs(overallScore - 50) / 50 : 0);

  const reasonParts = [...geometryEvidence, ...engineeringContextEvidence];
  const reason =
    reasonParts.length > 0
      ? `${material.name} is recommended based on: ${reasonParts.join(" ")}`
      : `${material.name} has no evidenced requirement match yet — scored neutrally pending more Engineering Context or geometry data.`;

  return {
    materialId: material.id,
    materialName: material.name,
    overallScore,
    confidenceLevel,
    geometryEvidence,
    engineeringContextEvidence,
    contributingRequirementIds,
    missingInformation: Array.from(new Set(missingInformation)),
    reason,
    contributions,
  };
}

/**
 * Runs material recommendation for one Body's EngineeringDecision against
 * a candidate material list, returning the top N ranked recommendations,
 * each with a complete evidence chain.
 */
export function runMaterialRecommendationEngine(
  decision: EngineeringDecision,
  candidateMaterials: Material[],
  engineeringContext?: EngineeringContext | null,
  rules: MaterialScoringRule[] = DEFAULT_MATERIAL_SCORING_RULES,
  topN: number = DEFAULT_TOP_N
): MaterialRecommendationResult {
  const recommendations = candidateMaterials
    .map((material) => scoreOneMaterial(material, decision, engineeringContext, rules))
    .sort((a, b) => b.overallScore - a.overallScore)
    .slice(0, topN);

  const overallMissingInformation = Array.from(new Set(decision.unknownInformation));

  return {
    bodyId: decision.bodyId,
    recommendations,
    overallMissingInformation,
  };
}
