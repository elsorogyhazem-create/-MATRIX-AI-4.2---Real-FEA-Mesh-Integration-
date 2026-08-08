/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Context — Public Interface
 *
 * Sprint 5 / Task 1 deliverable.
 */

export type {
  EngineeringContext,
  OperatingEnvironment,
  OperatingEnvironmentOption,
  MechanicalLoading,
  MechanicalLoadingOption,
  ThermalConditions,
  ManufacturingMethod,
  ManufacturingMethodOption,
  ProductionInformation,
  ProductionVolume,
  PriorityRanking,
  PriorityFactor,
  SafetyFactorRequirement,
  ApplicableStandards,
  EngineeringNotes,
} from "./EngineeringContext";
export {
  createEmptyEngineeringContext,
  OPERATING_ENVIRONMENT_OPTIONS,
  MECHANICAL_LOADING_OPTIONS,
  MANUFACTURING_METHOD_OPTIONS,
  PRODUCTION_VOLUME_OPTIONS,
  PRIORITY_FACTOR_OPTIONS,
} from "./EngineeringContext";
export { validateEngineeringContext } from "./validation";
export type { ValidationResult } from "./validation";
export type {
  EngineeringDecisionEngineHook,
  MaterialRecommendationEngineHook,
  AIEvaluationHook,
} from "./futureIntegrationHooks";
