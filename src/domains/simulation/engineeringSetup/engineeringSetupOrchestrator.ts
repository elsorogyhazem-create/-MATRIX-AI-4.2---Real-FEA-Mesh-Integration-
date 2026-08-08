/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Setup Orchestrator + Validation Gate (Sections 5, 17, 18).
 *
 * Ties together the real analysis-type recommendation and material
 * tiering logic into one EngineeringSetup, and computes the real
 * validation gate state from actual conditions - never fabricated.
 */

import type { Material } from "../../materials/types";
import type { MaterialRecommendationResult } from "../../cad/recommendation/materialScoringTypes";
import type { EngineeringInterviewState } from "../engineeringInterview/engineeringInterviewTypes";
import { computeCompleteness } from "../engineeringInterview/interviewStateMachine";
import { recommendAnalysisType } from "./analysisTypeRecommendation";
import { buildMaterialSetupCandidates } from "./materialTiering";
import type { EngineeringSetup, Assumption, ValidationState } from "./engineeringSetupTypes";

function buildAssumptions(interview: EngineeringInterviewState): Assumption[] {
  const assumptions: Assumption[] = [];

  if (interview.loadTypes?.status === "unknown" || !interview.loadInformation) {
    assumptions.push({ description: "Load magnitude not provided by the engineer.", state: "REQUIRES_CONFIRMATION" });
  }
  if (interview.temperatureCondition?.value === "Variable temperature" && !interview.temperatureRange) {
    assumptions.push({ description: "Temperature range not explicitly provided despite variable temperature service.", state: "REQUIRES_CONFIRMATION" });
  }
  if (interview.connectionTypes?.status === "unknown") {
    assumptions.push({ description: "Connection/support behavior is unknown - required before boundary conditions can be finalized.", state: "OPEN" });
  }
  if (interview.operatingCondition?.status === "unknown") {
    assumptions.push({ description: "Operating condition is unknown - analysis type recommendation has reduced confidence.", state: "OPEN" });
  }
  if (assumptions.length === 0) {
    assumptions.push({ description: "No critical assumptions identified from the current engineering description.", state: "NOT_APPLICABLE" });
  }
  return assumptions;
}

function computeValidationState(
  interview: EngineeringInterviewState,
  setup: Pick<EngineeringSetup, "analysisRecommendation" | "materialCandidates">
): ValidationState {
  const interviewCompleteness = computeCompleteness(interview);
  if (interviewCompleteness === "INCOMPLETE") return "INCOMPLETE";
  if (!setup.analysisRecommendation) return "INCOMPLETE";
  if (setup.materialCandidates.length === 0) return "INCOMPLETE";

  const hasAcceptableCandidate = setup.materialCandidates.some((c) => c.tier === "RECOMMENDED" || c.tier === "ACCEPTABLE_ALTERNATIVE");
  if (!hasAcceptableCandidate) return "REQUIRES_ENGINEER_CONFIRMATION";

  if (interviewCompleteness === "REQUIRES_ENGINEER_CONFIRMATION") return "REQUIRES_ENGINEER_CONFIRMATION";
  if (setup.analysisRecommendation.basis === "ai_suggestion") return "REQUIRES_ENGINEER_CONFIRMATION";

  return "READY_FOR_ENGINEER_APPROVAL";
}

export function generateEngineeringSetup(
  modelId: string,
  interview: EngineeringInterviewState,
  materialRecommendationResult: MaterialRecommendationResult | null,
  materialsById: Map<string, Material>,
  previousSetupVersion: number = 0
): EngineeringSetup {
  const analysisRecommendation = recommendAnalysisType(interview);
  const materialCandidates = materialRecommendationResult
    ? buildMaterialSetupCandidates(materialRecommendationResult.recommendations, materialsById, interview)
    : [];

  const setupPartial = { analysisRecommendation, materialCandidates };
  const validationState = computeValidationState(interview, setupPartial);

  return {
    modelId,
    setupVersion: previousSetupVersion + 1,
    analysisRecommendation,
    materialCandidates,
    assumptions: buildAssumptions(interview),
    validationState,
    engineerApproval: { approved: false, approvedAt: null },
    generatedAt: new Date().toISOString(),
  };
}
