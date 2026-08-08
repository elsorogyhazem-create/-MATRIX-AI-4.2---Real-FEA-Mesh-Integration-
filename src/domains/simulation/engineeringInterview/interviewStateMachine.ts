/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Interview - Adaptive Question State Machine
 *
 * Pure logic, no React, no UI - determines which question to ask next
 * given the current EngineeringInterviewState, and computes real
 * completeness. Kept separate from the UI so this can be directly,
 * exhaustively tested.
 *
 * ADAPTIVE LOGIC (Section 6): base questions always apply; follow-up
 * questions only appear when a prior answer makes them relevant. An
 * "Unknown" answer is stored honestly as status: "unknown" and never
 * fabricates a follow-up value.
 */

import type { EngineeringInterviewState, LoadType } from "./engineeringInterviewTypes";

export type InterviewQuestionId =
  | "COMPONENT_FUNCTION"
  | "ENGINEERING_OBJECTIVE"
  | "OPERATING_CONDITION"
  | "LOAD_TYPE"
  | "LOAD_INFORMATION"
  | "CONNECTION_SUPPORT"
  | "OPERATING_TEMPERATURE"
  | "TEMPERATURE_RANGE"
  | "ENVIRONMENT"
  | "SERVICE_LIFE"
  | "DESIGN_CONSTRAINTS"
  | "ENGINEERING_TARGET";

const BASE_ORDER: InterviewQuestionId[] = [
  "COMPONENT_FUNCTION",
  "ENGINEERING_OBJECTIVE",
  "OPERATING_CONDITION",
  "LOAD_TYPE",
  "CONNECTION_SUPPORT",
  "OPERATING_TEMPERATURE",
  "ENVIRONMENT",
  "SERVICE_LIFE",
  "DESIGN_CONSTRAINTS",
  "ENGINEERING_TARGET",
];

function isAnswered(state: EngineeringInterviewState, question: InterviewQuestionId): boolean {
  switch (question) {
    case "COMPONENT_FUNCTION":
      return !!state.componentFunction;
    case "ENGINEERING_OBJECTIVE":
      return !!state.engineeringObjectives;
    case "OPERATING_CONDITION":
      return !!state.operatingCondition;
    case "LOAD_TYPE":
      return !!state.loadTypes;
    case "LOAD_INFORMATION":
      return !!state.loadInformation && Object.keys(state.loadInformation).length > 0;
    case "CONNECTION_SUPPORT":
      return !!state.connectionTypes;
    case "OPERATING_TEMPERATURE":
      return !!state.temperatureCondition;
    case "TEMPERATURE_RANGE":
      return !!state.temperatureRange;
    case "ENVIRONMENT":
      return !!state.environment;
    case "SERVICE_LIFE":
      return !!state.serviceLife;
    case "DESIGN_CONSTRAINTS":
      return !!state.designConstraints;
    case "ENGINEERING_TARGET":
      return !!state.engineeringTarget;
    default:
      return false;
  }
}

function loadInformationIsRelevant(loadTypes: LoadType[] | null | undefined): boolean {
  if (!loadTypes || loadTypes.length !== 1) return false;
  const t = loadTypes[0];
  return t === "Force" || t === "Pressure" || t === "Torque";
}

function temperatureRangeIsRelevant(state: EngineeringInterviewState): boolean {
  return state.temperatureCondition?.value === "Known temperature range";
}

export function getNextQuestion(state: EngineeringInterviewState): InterviewQuestionId | null {
  for (const question of BASE_ORDER) {
    if (!isAnswered(state, question)) return question;

    if (question === "LOAD_TYPE" && loadInformationIsRelevant(state.loadTypes?.value) && !isAnswered(state, "LOAD_INFORMATION")) {
      return "LOAD_INFORMATION";
    }
    if (question === "OPERATING_TEMPERATURE" && temperatureRangeIsRelevant(state) && !isAnswered(state, "TEMPERATURE_RANGE")) {
      return "TEMPERATURE_RANGE";
    }
  }
  return null;
}

export function computeCompleteness(
  state: EngineeringInterviewState
): "INCOMPLETE" | "READY_FOR_AI_SETUP" | "REQUIRES_ENGINEER_CONFIRMATION" {
  const requiredQuestions: InterviewQuestionId[] = BASE_ORDER.filter((q) => q !== "ENGINEERING_TARGET");
  for (const q of requiredQuestions) {
    if (!isAnswered(state, q)) return "INCOMPLETE";
  }
  if (loadInformationIsRelevant(state.loadTypes?.value) && !isAnswered(state, "LOAD_INFORMATION")) return "INCOMPLETE";
  if (temperatureRangeIsRelevant(state) && !isAnswered(state, "TEMPERATURE_RANGE")) return "INCOMPLETE";

  const criticalUnknown =
    state.operatingCondition?.status === "unknown" ||
    state.loadTypes?.status === "unknown" ||
    state.connectionTypes?.status === "unknown";
  return criticalUnknown ? "REQUIRES_ENGINEER_CONFIRMATION" : "READY_FOR_AI_SETUP";
}

export function getQuestionProgress(state: EngineeringInterviewState): { answered: number; total: number } {
  let total = BASE_ORDER.filter((q) => q !== "ENGINEERING_TARGET").length;
  let answered = 0;
  for (const q of BASE_ORDER) {
    if (q === "ENGINEERING_TARGET") continue;
    if (isAnswered(state, q)) answered++;
  }
  if (loadInformationIsRelevant(state.loadTypes?.value)) {
    total++;
    if (isAnswered(state, "LOAD_INFORMATION")) answered++;
  }
  if (temperatureRangeIsRelevant(state)) {
    total++;
    if (isAnswered(state, "TEMPERATURE_RANGE")) answered++;
  }
  return { answered, total };
}
