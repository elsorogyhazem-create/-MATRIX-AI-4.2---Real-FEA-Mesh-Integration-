/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Decision Engine (Phase 1) — Public Interface
 *
 * Sprint 4 / Task 4 deliverable.
 */

export type { RequirementName, ConfidenceLevel, DecisionSource, EngineeringRequirement } from "./requirementTypes";
export { confidenceLevelFromScore } from "./requirementTypes";
export type { EngineeringDecision, DecisionPriority } from "./decisionTypes";
export { EngineeringDecisionRepository } from "./EngineeringDecisionRepository";
export { RequirementRepository } from "./RequirementRepository";
export type { RequirementRule, RequirementRuleContext } from "./RequirementRule";
export { generateRequirementId } from "./RequirementRule";
export { computeBodyMeasurements } from "./geometryMeasurements";
export type { BodyMeasurements } from "./geometryMeasurements";
export {
  runEngineeringDecisionEngine,
  DEFAULT_REQUIREMENT_RULES,
  DEFAULT_GEOMETRY_RULES,
  DEFAULT_CONTEXT_RULES,
} from "./EngineeringRequirementEngine";
export type { EngineeringDecisionEngineResult } from "./EngineeringRequirementEngine";
export { manufacturabilityRule } from "./rules/manufacturabilityRule";
export { goodMachinabilityRule } from "./rules/goodMachinabilityRule";
export { lowDensityRule } from "./rules/lowDensityRule";
export { dimensionalStabilityRule } from "./rules/dimensionalStabilityRule";
export { fatigueResistanceRule } from "./rules/fatigueResistanceRule";
export { contextDependentRules, buildContextDependentRule } from "./rules/contextDependentRequirementsRule";
export { contextCorrosionResistanceRule } from "./rules/context/contextCorrosionResistanceRule";
export { contextHeatResistanceRule } from "./rules/context/contextHeatResistanceRule";
export { contextHighStrengthRule } from "./rules/context/contextHighStrengthRule";
export { contextWearResistanceRule } from "./rules/context/contextWearResistanceRule";
export { getPriorityRank, rankToConfidenceContribution } from "./rules/context/priorityRankHelper";
