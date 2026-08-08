/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringContext — Data Model
 *
 * Sprint 5 / Task 1 (Engineering Context Workspace) deliverable.
 *
 * This is the official, typed contract for engineering design conditions
 * that cannot be extracted from CAD geometry — the missing input between
 * CAD Geometry, the Sprint 4 Engineering Decision Engine, a future
 * Material Recommendation Engine, and AI Evaluation.
 *
 * REVISION NOTE: this model was rebuilt to match the six-section
 * specification (Operating Environment, Mechanical Loading, Thermal
 * Conditions, Manufacturing Method, Production Information, Priority
 * Ranking) given for this task, merged with three sections retained from
 * the model's first draft (Safety Factor, Applicable Standards,
 * Engineering Notes) per explicit instruction. The first draft's other
 * fields (Service Conditions' cycle/life counters, single-select
 * Environment/Mechanical Loads dropdowns, Cost & Priority, Required
 * Engineering Properties) are superseded and removed — this file is the
 * current, authoritative shape, not an additive layer on top of the old one.
 *
 * SCOPE: pure data shape only, per this task's mandate — no business
 * logic, no AI, no material recommendation, no priority-ranking
 * comparison logic.
 */

export type OperatingEnvironmentOption =
  | "Indoor"
  | "Outdoor"
  | "Marine"
  | "Chemical"
  | "Food"
  | "Medical"
  | "Vacuum"
  | "Space"
  | "Desert"
  | "High Humidity"
  | "Radiation"
  | "Cryogenic"
  | "High Temperature";

export const OPERATING_ENVIRONMENT_OPTIONS: OperatingEnvironmentOption[] = [
  "Indoor",
  "Outdoor",
  "Marine",
  "Chemical",
  "Food",
  "Medical",
  "Vacuum",
  "Space",
  "Desert",
  "High Humidity",
  "Radiation",
  "Cryogenic",
  "High Temperature",
];

export interface OperatingEnvironment {
  selected: OperatingEnvironmentOption[];
}

export type MechanicalLoadingOption =
  | "Static"
  | "Dynamic"
  | "Fatigue"
  | "Shock"
  | "Impact"
  | "Pressure Vessel"
  | "Torsion"
  | "Bending"
  | "Compression"
  | "Tension"
  | "Vibration";

export const MECHANICAL_LOADING_OPTIONS: MechanicalLoadingOption[] = [
  "Static",
  "Dynamic",
  "Fatigue",
  "Shock",
  "Impact",
  "Pressure Vessel",
  "Torsion",
  "Bending",
  "Compression",
  "Tension",
  "Vibration",
];

export interface MechanicalLoading {
  selected: MechanicalLoadingOption[];
}

export interface ThermalConditions {
  operatingTempC?: number;
  maxTempC?: number;
  thermalCyclingExpected: boolean;
  thermalShockExpected: boolean;
  heatTransferImportant: boolean;
}

export type ManufacturingMethodOption =
  | "Machining"
  | "Casting"
  | "Forging"
  | "Additive Manufacturing"
  | "Injection Molding"
  | "Extrusion"
  | "Powder Metallurgy"
  | "Sheet Metal"
  | "Composite Layup";

export const MANUFACTURING_METHOD_OPTIONS: ManufacturingMethodOption[] = [
  "Machining",
  "Casting",
  "Forging",
  "Additive Manufacturing",
  "Injection Molding",
  "Extrusion",
  "Powder Metallurgy",
  "Sheet Metal",
  "Composite Layup",
];

export interface ManufacturingMethod {
  primaryMethod: ManufacturingMethodOption;
}

export type ProductionVolume = "Prototype" | "Low Volume" | "Medium Volume" | "Mass Production";

export const PRODUCTION_VOLUME_OPTIONS: ProductionVolume[] = [
  "Prototype",
  "Low Volume",
  "Medium Volume",
  "Mass Production",
];

export interface ProductionInformation {
  volume: ProductionVolume;
}

export type PriorityFactor =
  | "Low Weight"
  | "Low Cost"
  | "High Strength"
  | "Corrosion Resistance"
  | "Wear Resistance"
  | "Heat Resistance"
  | "Machinability"
  | "Surface Finish"
  | "Dimensional Stability"
  | "Fatigue Life";

export const PRIORITY_FACTOR_OPTIONS: PriorityFactor[] = [
  "Low Weight",
  "Low Cost",
  "High Strength",
  "Corrosion Resistance",
  "Wear Resistance",
  "Heat Resistance",
  "Machinability",
  "Surface Finish",
  "Dimensional Stability",
  "Fatigue Life",
];

/** `orderedPriorities` is the full set of PriorityFactor values, arranged
 *  from highest priority (index 0) to lowest — a real rank ordering, not
 *  a subset selection. */
export interface PriorityRanking {
  orderedPriorities: PriorityFactor[];
}

export interface SafetyFactorRequirement {
  requiredSafetyFactor: number; // must be > 1 — enforced in validation.ts
  standardReference?: string;
}

export interface ApplicableStandards {
  standards: string[];
}

export interface EngineeringNotes {
  notes: string;
}

/**
 * The complete Engineering Context record for one engineering
 * application/part. `linkedBodyId` is an optional, forward-looking
 * reference to a Sprint 4 Geometry Repository `Body` ID, so a future
 * integration can associate a context with real CAD geometry — this task
 * only reserves the field; nothing currently populates or consumes it.
 */
export interface EngineeringContext {
  contextId: string;
  /** A short free-text identifier for what this context describes — kept
   *  as a minimal top-level field (not a full section) so every context
   *  remains identifiable in lists/reports. */
  applicationDescription: string;
  linkedBodyId?: string;
  operatingEnvironment: OperatingEnvironment;
  mechanicalLoading: MechanicalLoading;
  thermalConditions: ThermalConditions;
  manufacturingMethod: ManufacturingMethod;
  productionInformation: ProductionInformation;
  priorityRanking: PriorityRanking;
  safetyFactor: SafetyFactorRequirement;
  standards: ApplicableStandards;
  engineeringNotes: EngineeringNotes;
  createdAt: string; // ISO 8601 timestamp
}

/** A helper for UI code to start from a valid, empty draft rather than
 *  each screen re-inventing its own default shape. Priority ranking
 *  defaults to the options' declared order (an arbitrary, but explicit
 *  and visible, starting rank that the user is expected to reorder). */
export function createEmptyEngineeringContext(contextId: string): EngineeringContext {
  return {
    contextId,
    applicationDescription: "",
    operatingEnvironment: { selected: [] },
    mechanicalLoading: { selected: [] },
    thermalConditions: {
      thermalCyclingExpected: false,
      thermalShockExpected: false,
      heatTransferImportant: false,
    },
    manufacturingMethod: { primaryMethod: "Machining" },
    productionInformation: { volume: "Prototype" },
    priorityRanking: { orderedPriorities: [...PRIORITY_FACTOR_OPTIONS] },
    safetyFactor: { requiredSafetyFactor: 1.5 },
    standards: { standards: [] },
    engineeringNotes: { notes: "" },
    createdAt: new Date().toISOString(),
  };
}
