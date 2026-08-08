/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FEA Model Definition - Real Derivation Logic (Phase 4).
 *
 * Pure logic, directly testable. Converts real EngineeringInterviewState
 * + real EngineeringSetup + real GeometryRepository body count into a
 * structured FeaModelDefinition - never inventing a value the engineer
 * didn't provide and the AI can't safely derive from real evidence.
 */

import type { EngineeringInterviewState, ConnectionType, LoadType } from "../engineeringInterview/engineeringInterviewTypes";
import type { EngineeringSetup } from "../engineeringSetup/engineeringSetupTypes";
import type {
  FeaModelDefinition,
  BoundaryConditionDefinition,
  LoadDefinition,
  TemperatureDefinition,
  ContactDefinition,
  MeshDefinition,
  FeaReadinessState,
} from "./feaModelDefinitionTypes";

const CONNECTION_TO_BOUNDARY_CONDITION: Partial<Record<ConnectionType, { type: string; dof: string }>> = {
  "Fixed / rigidly attached": { type: "Fixed Support", dof: "All translations and rotations restrained" },
  "Bolted": { type: "Bolted Connection (candidate: Fixed or Bonded)", dof: "Requires engineer confirmation of restrained DOFs" },
  "Pinned": { type: "Pinned Support", dof: "Translations restrained, rotation free" },
  "Welded": { type: "Welded Connection (candidate: Fixed)", dof: "Requires engineer confirmation of restrained DOFs" },
  "Bearing-supported": { type: "Bearing Support", dof: "Radial translation restrained, axial/rotation free (candidate)" },
  "Sliding": { type: "Sliding/Frictionless Support", dof: "Normal translation restrained, tangential free (candidate)" },
  "Contacting another component": { type: "Contact-based Support", dof: "Requires contact definition" },
};

function buildBoundaryConditions(interview: EngineeringInterviewState): BoundaryConditionDefinition[] {
  const connectionTypes = interview.connectionTypes?.value ?? [];
  if (interview.connectionTypes?.status === "unknown" || connectionTypes.length === 0) {
    return [];
  }
  const definitions: BoundaryConditionDefinition[] = [];
  for (const ct of connectionTypes) {
    const mapping = CONNECTION_TO_BOUNDARY_CONDITION[ct];
    if (mapping) {
      definitions.push({
        type: mapping.type,
        targetDescription: `Connection described by engineer as: ${ct}`,
        degreesOfFreedom: mapping.dof,
        source: "ai_recommendation",
        confirmation: "requires_confirmation",
      });
    }
  }
  return definitions;
}

const SINGLE_KNOWN_LOAD_TYPES: LoadType[] = ["Force", "Pressure", "Torque"];

function buildLoads(interview: EngineeringInterviewState): LoadDefinition[] {
  const loadTypes = interview.loadTypes?.value ?? [];
  if (interview.loadTypes?.status === "unknown") return [];

  const loads: LoadDefinition[] = [];
  for (const lt of loadTypes) {
    if (!SINGLE_KNOWN_LOAD_TYPES.includes(lt)) continue;
    const hasRealMagnitude = interview.loadInformation?.magnitude?.status === "answered" && !!interview.loadInformation.magnitude.value;
    loads.push({
      loadType: lt as "Force" | "Pressure" | "Torque",
      magnitude: null,
      unit: null,
      direction: interview.loadInformation?.direction?.value ?? null,
      source: "engineer_provided",
      confirmation: "requires_confirmation",
      magnitudeRequired: !hasRealMagnitude,
    });
  }
  return loads;
}

function buildTemperature(interview: EngineeringInterviewState): TemperatureDefinition | null {
  const condition = interview.temperatureCondition?.value;
  if (!condition || interview.temperatureCondition?.status === "unknown") return null;

  if (condition === "Known temperature range" && interview.temperatureRange) {
    const { min, max, unit } = interview.temperatureRange;
    const toC = (v: number | undefined) => (v === undefined ? null : unit === "F" ? (v - 32) * (5 / 9) : v);
    return {
      minC: toC(min),
      maxC: toC(max),
      source: "engineer_provided",
      confirmation: "confirmed",
      rangeRequired: false,
    };
  }

  if (condition === "Approximately room temperature") {
    return { minC: 20, maxC: 20, source: "ai_recommendation", confirmation: "requires_confirmation", rangeRequired: false };
  }

  return { minC: null, maxC: null, source: "engineer_provided", confirmation: "requires_confirmation", rangeRequired: true };
}

function buildContacts(bodyCount: number): ContactDefinition | null {
  if (bodyCount <= 1) return null;
  return {
    bodyCount,
    aiRecommendedAssumption: null,
    confirmation: "requires_confirmation",
  };
}

function buildMesh(faceCount: number, bodyCount: number): MeshDefinition {
  const facesPerBody = bodyCount > 0 ? faceCount / bodyCount : 0;
  const strategy = facesPerBody > 30 ? "Local Refinement Recommended" : faceCount > 0 ? "Uniform" : "Not Yet Evaluated";
  const reason =
    strategy === "Local Refinement Recommended"
      ? `Geometry has a relatively high face count per body (${facesPerBody.toFixed(1)}), suggesting local features that may benefit from refinement.`
      : strategy === "Uniform"
      ? "Geometry complexity does not indicate an obvious need for local refinement based on face count alone."
      : "No real geometry available yet to evaluate.";
  return {
    strategy,
    reason,
    meshGeneratorAvailable: false,
    globalElementSizeMm: null,
    qualityMetrics: { aspectRatio: null, skewness: null, elementCount: null },
  };
}

function computeReadiness(
  setup: EngineeringSetup | null,
  boundaryConditions: BoundaryConditionDefinition[],
  loads: LoadDefinition[],
  temperature: TemperatureDefinition | null
): { state: FeaReadinessState; blockingReasons: string[]; confirmationRequired: string[] } {
  const blocking: string[] = [];
  const confirmation: string[] = [];

  if (!setup || setup.materialCandidates.length === 0) blocking.push("No material candidate available.");
  else if (!setup.materialCandidates.some((c) => c.tier === "RECOMMENDED" || c.tier === "ACCEPTABLE_ALTERNATIVE")) {
    blocking.push("No technically acceptable material candidate.");
  }

  if (boundaryConditions.length === 0) blocking.push("No support/connection information available.");
  if (loads.length === 0) blocking.push("No load information available.");
  for (const load of loads) {
    if (load.magnitudeRequired) confirmation.push(`Load magnitude required for ${load.loadType}.`);
  }
  if (temperature?.rangeRequired) blocking.push("Temperature range required but not provided.");

  for (const bc of boundaryConditions) {
    if (bc.confirmation === "requires_confirmation") confirmation.push(`Confirm boundary condition: ${bc.type}.`);
  }
  if (temperature?.confirmation === "requires_confirmation" && !temperature.rangeRequired) {
    confirmation.push("Confirm assumed temperature condition.");
  }

  if (blocking.length > 0) return { state: "INCOMPLETE", blockingReasons: blocking, confirmationRequired: confirmation };
  if (confirmation.length > 0) return { state: "REQUIRES_ENGINEER_CONFIRMATION", blockingReasons: [], confirmationRequired: confirmation };
  return { state: "SOLVER_NOT_AVAILABLE", blockingReasons: [], confirmationRequired: [] };
}

export function generateFeaModelDefinition(
  modelId: string,
  interview: EngineeringInterviewState,
  setup: EngineeringSetup | null,
  bodyCount: number,
  faceCount: number,
  setupVersion: number = 0
): FeaModelDefinition {
  const boundaryConditions = buildBoundaryConditions(interview);
  const loads = buildLoads(interview);
  const temperature = buildTemperature(interview);
  const contacts = buildContacts(bodyCount);
  const mesh = buildMesh(faceCount, bodyCount);
  const { state, blockingReasons, confirmationRequired } = computeReadiness(setup, boundaryConditions, loads, temperature);

  return {
    modelId,
    setupVersion: setupVersion + 1,
    boundaryConditions,
    loads,
    temperature,
    contacts,
    mesh,
    readinessState: state,
    blockingReasons,
    confirmationRequired,
    engineerConfirmations: {},
    generatedAt: new Date().toISOString(),
  };
}
