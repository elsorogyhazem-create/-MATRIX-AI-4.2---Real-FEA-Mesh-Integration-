/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Material Recommendation Engine — Public Interface
 *
 * Sprint 5 / Task 3 deliverable.
 */

export type {
  MaterialScoreContribution,
  MaterialRecommendation,
  MaterialRecommendationResult,
} from "./materialScoringTypes";
export type { MaterialScoringRule, MaterialScoringRuleContext } from "./MaterialScoringRule";
export {
  runMaterialRecommendationEngine,
  DEFAULT_MATERIAL_SCORING_RULES,
} from "./MaterialRecommendationEngine";
export { strengthMatchRule } from "./rules/strengthMatchRule";
export { densityMatchRule } from "./rules/densityMatchRule";
export { corrosionMatchRule } from "./rules/corrosionMatchRule";
export { machinabilityMatchRule } from "./rules/machinabilityMatchRule";
export { fatigueMatchRule } from "./rules/fatigueMatchRule";
export { heatResistanceMatchRule } from "./rules/heatResistanceMatchRule";
export { wearResistanceMatchRule } from "./rules/wearResistanceMatchRule";
export { dimensionalStabilityMatchRule } from "./rules/dimensionalStabilityMatchRule";
export type {
  MaterialComparisonReport,
  MaterialComparisonEntry,
  EngineeringSuitability,
} from "./comparisonReport/materialComparisonTypes";
export { buildMaterialComparisonReport } from "./comparisonReport/buildMaterialComparisonReport";
