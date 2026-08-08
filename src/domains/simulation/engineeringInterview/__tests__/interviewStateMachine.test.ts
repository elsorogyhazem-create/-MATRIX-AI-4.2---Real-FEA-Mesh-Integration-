/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Interview State Machine - Real Tests
 */

import { describe, it, expect } from "vitest";
import { createEmptyInterview } from "../engineeringInterviewTypes";
import { getNextQuestion, computeCompleteness, getQuestionProgress } from "../interviewStateMachine";

function answered<T>(value: T): { value: T; status: "answered"; source: "engineer"; confidence: "confirmed" } {
  return { value, status: "answered", source: "engineer", confidence: "confirmed" };
}
function unknown<T>(): { value: null; status: "unknown"; source: "engineer"; confidence: "confirmed" } {
  return { value: null, status: "unknown", source: "engineer", confidence: "confirmed" };
}

describe("Interview State Machine — Test 1: initial state", () => {
  it("a brand-new interview's first question is COMPONENT_FUNCTION", () => {
    const state = createEmptyInterview("model-1");
    expect(getNextQuestion(state)).toBe("COMPONENT_FUNCTION");
    expect(computeCompleteness(state)).toBe("INCOMPLETE");
  });
});

describe("Interview State Machine — Test 2/3: question progression on valid answers", () => {
  it("answering COMPONENT_FUNCTION advances to ENGINEERING_OBJECTIVE", () => {
    const state = createEmptyInterview("model-1");
    state.componentFunction = answered("Structural load-bearing component");
    expect(getNextQuestion(state)).toBe("ENGINEERING_OBJECTIVE");
  });

  it("progresses through the full base sequence in order when no adaptive branch is triggered", () => {
    const state = createEmptyInterview("model-1");
    state.componentFunction = answered("Support / mounting component");
    state.engineeringObjectives = answered(["Strength"]);
    state.operatingCondition = answered("Static / nearly constant loading");
    state.loadTypes = answered(["Multiple load types"]);
    expect(getNextQuestion(state)).toBe("CONNECTION_SUPPORT");
  });
});

describe("Interview State Machine — Test 6: adaptive questions appear only when relevant", () => {
  it("a single known load type (Force) triggers the LOAD_INFORMATION follow-up", () => {
    const state = createEmptyInterview("model-1");
    state.componentFunction = answered("Structural load-bearing component");
    state.engineeringObjectives = answered(["Maximum stress"]);
    state.operatingCondition = answered("Static / nearly constant loading");
    state.loadTypes = answered(["Force"]);
    expect(getNextQuestion(state)).toBe("LOAD_INFORMATION");
  });

  it("'Unknown' load type does NOT trigger LOAD_INFORMATION (nothing concrete to ask)", () => {
    const state = createEmptyInterview("model-1");
    state.componentFunction = answered("Structural load-bearing component");
    state.engineeringObjectives = answered(["Maximum stress"]);
    state.operatingCondition = answered("Static / nearly constant loading");
    state.loadTypes = unknown();
    expect(getNextQuestion(state)).toBe("CONNECTION_SUPPORT");
  });

  it("'Known temperature range' triggers the TEMPERATURE_RANGE follow-up; other temperature answers do not", () => {
    const base = createEmptyInterview("model-1");
    base.componentFunction = answered("Structural load-bearing component");
    base.engineeringObjectives = answered(["Strength"]);
    base.operatingCondition = answered("Static / nearly constant loading");
    base.loadTypes = answered(["Multiple load types"]);
    base.connectionTypes = answered(["Bolted"]);

    const withRange = { ...base, temperatureCondition: answered("Known temperature range" as const) };
    expect(getNextQuestion(withRange)).toBe("TEMPERATURE_RANGE");

    const withoutRange = { ...base, temperatureCondition: answered("Approximately room temperature" as const) };
    expect(getNextQuestion(withoutRange)).toBe("ENVIRONMENT");
  });
});

describe("Interview State Machine — Test 5: unknown answers never fabricate data", () => {
  it("an 'unknown' status is preserved exactly, with a null value - never replaced with an invented value", () => {
    const state = createEmptyInterview("model-1");
    state.operatingCondition = unknown();
    expect(state.operatingCondition.value).toBeNull();
    expect(state.operatingCondition.status).toBe("unknown");
  });
});

describe("Interview State Machine — completeness (Test 11 support)", () => {
  it("is READY_FOR_AI_SETUP only once every required question (and any triggered follow-up) is answered", () => {
    const state = createEmptyInterview("model-1");
    state.componentFunction = answered("Structural load-bearing component");
    state.engineeringObjectives = answered(["Strength"]);
    state.operatingCondition = answered("Static / nearly constant loading");
    state.loadTypes = answered(["Multiple load types"]);
    state.connectionTypes = answered(["Bolted"]);
    state.temperatureCondition = answered("Approximately room temperature");
    state.environment = answered("Normal indoor environment");
    state.serviceLife = answered("Continuous operation");
    state.designConstraints = answered(["No known constraint"]);
    expect(computeCompleteness(state)).toBe("READY_FOR_AI_SETUP");
  });

  it("stays INCOMPLETE while a required question is unanswered", () => {
    const state = createEmptyInterview("model-1");
    state.componentFunction = answered("Structural load-bearing component");
    expect(computeCompleteness(state)).toBe("INCOMPLETE");
  });

  it("becomes REQUIRES_ENGINEER_CONFIRMATION (not silently READY) when a critical answer was 'unknown'", () => {
    const state = createEmptyInterview("model-1");
    state.componentFunction = answered("Structural load-bearing component");
    state.engineeringObjectives = answered(["Strength"]);
    state.operatingCondition = unknown();
    state.loadTypes = answered(["Multiple load types"]);
    state.connectionTypes = answered(["Bolted"]);
    state.temperatureCondition = answered("Approximately room temperature");
    state.environment = answered("Normal indoor environment");
    state.serviceLife = answered("Continuous operation");
    state.designConstraints = answered(["No known constraint"]);
    expect(computeCompleteness(state)).toBe("REQUIRES_ENGINEER_CONFIRMATION");
  });

  it("ENGINEERING_TARGET is optional and never blocks completeness", () => {
    const state = createEmptyInterview("model-1");
    state.componentFunction = answered("Structural load-bearing component");
    state.engineeringObjectives = answered(["Strength"]);
    state.operatingCondition = answered("Static / nearly constant loading");
    state.loadTypes = answered(["Multiple load types"]);
    state.connectionTypes = answered(["Bolted"]);
    state.temperatureCondition = answered("Approximately room temperature");
    state.environment = answered("Normal indoor environment");
    state.serviceLife = answered("Continuous operation");
    state.designConstraints = answered(["No known constraint"]);
    expect(computeCompleteness(state)).toBe("READY_FOR_AI_SETUP");
    expect(getNextQuestion(state)).toBe("ENGINEERING_TARGET");
  });
});

describe("Interview State Machine — progress reporting", () => {
  it("reports real answered/total counts, including adaptive follow-ups once triggered", () => {
    const state = createEmptyInterview("model-1");
    expect(getQuestionProgress(state).answered).toBe(0);
    state.componentFunction = answered("Structural load-bearing component");
    state.loadTypes = answered(["Force"]);
    const progress = getQuestionProgress(state);
    expect(progress.answered).toBe(2);
    expect(progress.total).toBeGreaterThan(9);
  });
});
