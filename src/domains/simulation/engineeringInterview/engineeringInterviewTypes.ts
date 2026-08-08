/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Interview - Data Model
 *
 * Phase 1 of the FEA modernization program. Captures the engineering
 * facts a newly-graduated engineer can reasonably provide, as structured
 * data - NOT yet a validated FEA boundary condition, load case, material,
 * mesh strategy, or solver configuration (Section 8's explicit rule).
 *
 * This is additive to, not a replacement of, the existing
 * EngineeringContext form-based model (six-section spec) - that model
 * remains exactly as-is. This interview captures a different,
 * complementary set of facts via an adaptive, one-question-at-a-time
 * flow rather than a form.
 */

export type AnswerStatus = "answered" | "unknown" | "not_applicable" | "requires_confirmation";

export interface InterviewAnswer<T = string> {
  value: T | null;
  status: AnswerStatus;
  source: "engineer";
  confidence: "confirmed";
}

export type ComponentFunction =
  | "Structural load-bearing component"
  | "Support / mounting component"
  | "Motion / rotating component"
  | "Pressure-containing component"
  | "Thermal / heat-transfer component"
  | "Flow-related component"
  | "Connection / joint component"
  | "Other";

export type EngineeringObjective =
  | "Strength"
  | "Maximum stress"
  | "Deformation"
  | "Safety factor"
  | "Fatigue resistance"
  | "Buckling resistance"
  | "Thermal performance"
  | "Multiple objectives"
  | "Other";

export type OperatingCondition =
  | "Static / nearly constant loading"
  | "Variable loading"
  | "Impact / shock loading"
  | "Rotating"
  | "Vibrating"
  | "Cyclic operation"
  | "Thermal cycling"
  | "Multiple conditions"
  | "Unknown";

export type LoadType =
  | "Force"
  | "Pressure"
  | "Torque"
  | "Gravity / weight"
  | "Thermal loading"
  | "Contact loading"
  | "Multiple load types"
  | "Unknown";

export interface LoadInformation {
  magnitude?: InterviewAnswer<string>;
  direction?: InterviewAnswer<string>;
  variability?: InterviewAnswer<"Static" | "Variable">;
  internalOrExternal?: InterviewAnswer<"Internal" | "External">;
}

export type ConnectionType =
  | "Fixed / rigidly attached"
  | "Bolted"
  | "Pinned"
  | "Welded"
  | "Bearing-supported"
  | "Sliding"
  | "Contacting another component"
  | "Multiple connection types"
  | "Unknown";

export type TemperatureCondition =
  | "Approximately room temperature"
  | "Elevated temperature"
  | "Low temperature"
  | "Variable temperature"
  | "Known temperature range"
  | "Unknown";

export interface TemperatureRange {
  min?: number;
  max?: number;
  unit?: "C" | "F" | "K";
}

export type EnvironmentCondition =
  | "Normal indoor environment"
  | "Outdoor environment"
  | "Corrosive environment"
  | "High humidity"
  | "High temperature"
  | "Low temperature"
  | "Vacuum"
  | "Fluid environment"
  | "Other"
  | "Unknown";

export type ServiceLife =
  | "Short-duration operation"
  | "Continuous operation"
  | "Repeated operation"
  | "Cyclic operation"
  | "Long service life"
  | "Unknown";

export type DesignConstraint =
  | "Maximum weight"
  | "Maximum dimensions"
  | "Cost limitation"
  | "Manufacturing limitation"
  | "Available material limitation"
  | "Existing manufacturing process"
  | "Required service life"
  | "Required safety factor"
  | "No known constraint";

export interface EngineeringInterviewState {
  interviewId: string;
  modelId: string;
  componentFunction?: InterviewAnswer<ComponentFunction>;
  componentFunctionOther?: InterviewAnswer<string>;
  engineeringObjectives?: InterviewAnswer<EngineeringObjective[]>;
  operatingCondition?: InterviewAnswer<OperatingCondition>;
  loadTypes?: InterviewAnswer<LoadType[]>;
  loadInformation?: LoadInformation;
  connectionTypes?: InterviewAnswer<ConnectionType[]>;
  temperatureCondition?: InterviewAnswer<TemperatureCondition>;
  temperatureRange?: TemperatureRange;
  environment?: InterviewAnswer<EnvironmentCondition>;
  serviceLife?: InterviewAnswer<ServiceLife>;
  designConstraints?: InterviewAnswer<DesignConstraint[]>;
  engineeringTarget?: InterviewAnswer<string>;
  completeness: "INCOMPLETE" | "READY_FOR_AI_SETUP" | "REQUIRES_ENGINEER_CONFIRMATION";
  createdAt: string;
  updatedAt: string;
}

export function createEmptyInterview(modelId: string): EngineeringInterviewState {
  const now = new Date().toISOString();
  return {
    interviewId: `interview-${modelId}`,
    modelId,
    completeness: "INCOMPLETE",
    createdAt: now,
    updatedAt: now,
  };
}
