/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FEA Model Definition - Data Model (Phase 4).
 *
 * ADDITIVE layer on top of the real, already-established
 * EngineeringInterviewState (Phase 1), EngineeringSetup (Phase 2), and
 * GeometryRepository. Converts the engineer's real answers and the
 * real AI setup into a structured, reviewable FEA model definition -
 * boundary conditions, loads, temperature, contacts, mesh strategy - and
 * a real readiness gate.
 *
 * HONESTY (Section 2): every field is tagged with its real source
 * category, and these are never blurred:
 *   - "engineer_provided": a direct fact from the interview
 *   - "ai_recommendation": this module's own derived suggestion
 *   - engineer confirmation is tracked separately and is never implied
 *     merely by a recommendation existing (Section 17 - viewing is not
 *     approving).
 *
 * No numerical solver exists in this codebase. This model never
 * contains a stress/strain/displacement/safety-factor field of any kind
 * (Section 26).
 */

export type FactSource = "engineer_provided" | "ai_recommendation";
export type ConfirmationState = "confirmed" | "requires_confirmation" | "not_applicable";

export interface BoundaryConditionDefinition {
  type: string;
  targetDescription: string;
  degreesOfFreedom: string;
  source: FactSource;
  confirmation: ConfirmationState;
}

export interface LoadDefinition {
  loadType: "Force" | "Pressure" | "Torque";
  magnitude: number | null;
  unit: string | null;
  direction: string | null;
  source: FactSource;
  confirmation: ConfirmationState;
  magnitudeRequired: boolean;
}

export interface TemperatureDefinition {
  minC: number | null;
  maxC: number | null;
  source: FactSource;
  confirmation: ConfirmationState;
  rangeRequired: boolean;
}

export type ContactAssumption = "Bonded" | "Frictionless" | "Frictional" | "No Separation" | null;

export interface ContactDefinition {
  bodyCount: number;
  aiRecommendedAssumption: ContactAssumption;
  confirmation: ConfirmationState;
}

export type MeshStrategyRecommendation = "Uniform" | "Local Refinement Recommended" | "Not Yet Evaluated";

export interface MeshDefinition {
  strategy: MeshStrategyRecommendation;
  reason: string;
  meshGeneratorAvailable: boolean;
  globalElementSizeMm: number | null;
  qualityMetrics: { aspectRatio: number | null; skewness: number | null; elementCount: number | null };
}

export type FeaReadinessState =
  | "INCOMPLETE"
  | "READY_FOR_ENGINEER_REVIEW"
  | "REQUIRES_ENGINEER_CONFIRMATION"
  | "SOLVER_NOT_AVAILABLE";

export interface FeaModelDefinition {
  modelId: string;
  setupVersion: number;
  boundaryConditions: BoundaryConditionDefinition[];
  loads: LoadDefinition[];
  temperature: TemperatureDefinition | null;
  contacts: ContactDefinition | null;
  mesh: MeshDefinition;
  readinessState: FeaReadinessState;
  blockingReasons: string[];
  confirmationRequired: string[];
  engineerConfirmations: Record<string, boolean>;
  generatedAt: string;
}
