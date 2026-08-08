/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Analysis Type Recommendation - Real Deterministic Rules (Section 7).
 *
 * Pure logic, directly testable. Consumes the real
 * EngineeringInterviewState from Phase 1 - never invents an objective or
 * loading condition the engineer didn't actually provide.
 */

import type { EngineeringInterviewState } from "../engineeringInterview/engineeringInterviewTypes";
import type { AnalysisTypeRecommendation } from "./engineeringSetupTypes";

function isSolverAvailable(_type: string): boolean {
  return false;
}

export function recommendAnalysisType(interview: EngineeringInterviewState): AnalysisTypeRecommendation | null {
  const objectives = interview.engineeringObjectives?.value ?? [];
  const operating = interview.operatingCondition?.value ?? null;

  if (!interview.engineeringObjectives || !interview.operatingCondition) {
    return null;
  }

  const wantsFatigue = objectives.includes("Fatigue resistance");
  const isCyclic = operating === "Cyclic operation" || operating === "Vibrating" || operating === "Multiple conditions";
  if (wantsFatigue && isCyclic) {
    const type = "Fatigue" as const;
    return {
      analysisType: type,
      reason: "Engineering objective is fatigue resistance, and the operating condition involves cyclic/repeated loading.",
      basis: "deterministic_rule",
      solverAvailable: isSolverAvailable(type),
    };
  }

  const wantsBuckling = objectives.includes("Buckling resistance");
  if (wantsBuckling) {
    const type = "Buckling" as const;
    return {
      analysisType: type,
      reason: "Engineering objective explicitly includes buckling resistance.",
      basis: "deterministic_rule",
      solverAvailable: isSolverAvailable(type),
    };
  }

  const wantsThermal = objectives.includes("Thermal performance");
  const wantsStrength = objectives.some((o) => o === "Strength" || o === "Maximum stress" || o === "Deformation" || o === "Safety factor");
  if (wantsThermal && wantsStrength) {
    const type = "Thermo-Structural" as const;
    return {
      analysisType: type,
      reason: "Engineering objectives include both thermal performance and structural strength/deformation - both physics are relevant.",
      basis: "deterministic_rule",
      solverAvailable: isSolverAvailable(type),
    };
  }
  if (wantsThermal) {
    const type = "Thermal" as const;
    return {
      analysisType: type,
      reason: "Engineering objective is thermal performance.",
      basis: "deterministic_rule",
      solverAvailable: isSolverAvailable(type),
    };
  }

  const isStatic = operating === "Static / nearly constant loading";
  if (wantsStrength && isStatic) {
    const type = "Static Structural" as const;
    return {
      analysisType: type,
      reason: "Engineering objective is strength/deformation/stress, and loading is static/nearly constant.",
      basis: "deterministic_rule",
      solverAvailable: isSolverAvailable(type),
    };
  }

  const connectionTypes = interview.connectionTypes?.value ?? [];
  const hasContact = connectionTypes.includes("Contacting another component") || connectionTypes.includes("Sliding") || connectionTypes.includes("Bearing-supported");
  if (wantsStrength && hasContact) {
    const type = "Contact-dominated structural analysis" as const;
    return {
      analysisType: type,
      reason: "Engineering objective is structural, and the connection description indicates contact/sliding/bearing behavior is significant.",
      basis: "deterministic_rule",
      solverAvailable: isSolverAvailable(type),
    };
  }

  const type = "Multiple analyses may be required" as const;
  return {
    analysisType: type,
    reason: "The engineering description does not map cleanly to a single deterministic rule - engineer review is recommended to confirm the appropriate analysis scope.",
    basis: "ai_suggestion",
    solverAvailable: isSolverAvailable(type),
  };
}
