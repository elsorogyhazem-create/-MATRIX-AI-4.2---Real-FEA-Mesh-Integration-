/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * AI Engineering Setup - Data Model
 *
 * Phase 2 of the FEA modernization program. This is an ADDITIVE layer on
 * top of the existing, real, already-tested MaterialRecommendationEngine
 * (Sprint 5) - it does NOT duplicate that engine's scoring logic. It
 * consumes that engine's real output and the real EngineeringInterviewState
 * (Phase 1) to produce a transparent, reviewable setup: analysis-type
 * recommendation, hard-requirement material tiering, honest availability/
 * cost/evidence labeling, explicit assumptions, and a real validation gate.
 *
 * HONESTY (Section 3): every recommendation is one of three categories,
 * and this model never blurs them:
 *   - engineer-provided fact (from EngineeringInterviewState)
 *   - database/evidence fact (from the real Material record)
 *   - AI recommendation (this module's own output - always labeled as such)
 */

export type AnalysisType =
  | "Static Structural"
  | "Modal"
  | "Thermal"
  | "Thermo-Structural"
  | "Fatigue"
  | "Buckling"
  | "Contact-dominated structural analysis"
  | "Multiple analyses may be required";

export interface AnalysisTypeRecommendation {
  analysisType: AnalysisType;
  reason: string;
  basis: "deterministic_rule" | "ai_suggestion";
  solverAvailable: boolean;
}

export type MaterialTier = "RECOMMENDED" | "ACCEPTABLE_ALTERNATIVE" | "ALTERNATIVE_WITH_LIMITATIONS" | "REJECTED";
export type EvidenceState = "VERIFIED" | "ESTIMATED" | "MISSING";
export type AvailabilityState = "VERIFIED" | "UNVERIFIED" | "UNKNOWN";

export interface MaterialSetupCandidate {
  materialId: string;
  materialName: string;
  tier: MaterialTier;
  reasons: string[];
  costLevel: "Very High" | "High" | "Medium" | "Low" | "MISSING";
  availability: AvailabilityState;
  standards: string[];
  propertyStates: Record<string, EvidenceState>;
}

export type AssumptionState = "OPEN" | "CONFIRMED" | "REQUIRES_CONFIRMATION" | "NOT_APPLICABLE";

export interface Assumption {
  description: string;
  state: AssumptionState;
}

export type ValidationState = "READY_FOR_ENGINEER_APPROVAL" | "REQUIRES_ENGINEER_CONFIRMATION" | "INCOMPLETE";

export interface EngineeringSetup {
  modelId: string;
  setupVersion: number;
  analysisRecommendation: AnalysisTypeRecommendation | null;
  materialCandidates: MaterialSetupCandidate[];
  assumptions: Assumption[];
  validationState: ValidationState;
  engineerApproval: { approved: boolean; approvedAt: string | null };
  generatedAt: string;
}
