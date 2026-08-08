/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringContext Validation — Tests
 *
 * Sprint 5 / Task 1 deliverable. Rebuilt to match the merged data model
 * (six new-spec sections + Safety Factor/Standards/Notes retained).
 */

import { describe, it, expect } from "vitest";
import { createEmptyEngineeringContext, PRIORITY_FACTOR_OPTIONS } from "../EngineeringContext";
import { validateEngineeringContext } from "../validation";

describe("createEmptyEngineeringContext", () => {
  it("produces a structurally complete, valid-shape draft", () => {
    const ctx = createEmptyEngineeringContext("CTX-TEST-1");
    expect(ctx.contextId).toBe("CTX-TEST-1");
    expect(ctx.safetyFactor.requiredSafetyFactor).toBeGreaterThan(1);
    expect(ctx.priorityRanking.orderedPriorities).toHaveLength(PRIORITY_FACTOR_OPTIONS.length);
    expect(ctx.createdAt).toBeTruthy();
  });

  it("the default empty draft, before any edits, fails validation on the mandatory application description", () => {
    const ctx = createEmptyEngineeringContext("CTX-TEST-2");
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("application description"))).toBe(true);
  });
});

describe("validateEngineeringContext — mandatory fields", () => {
  it("requires a non-empty application description", () => {
    const ctx = createEmptyEngineeringContext("CTX-1");
    ctx.applicationDescription = "   "; // whitespace only
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("application description"))).toBe(true);
  });

  it("passes when a real application description is provided and no other issues exist", () => {
    const ctx = createEmptyEngineeringContext("CTX-2");
    ctx.applicationDescription = "Structural bracket for outdoor use";
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});

describe("validateEngineeringContext — safety factor > 1", () => {
  it.each([0, 1, -0.5])("rejects a safety factor of %s (must be strictly greater than 1)", (value) => {
    const ctx = createEmptyEngineeringContext("CTX-SF");
    ctx.applicationDescription = "Test part";
    ctx.safetyFactor.requiredSafetyFactor = value;
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Safety Factor"))).toBe(true);
  });

  it.each([1.01, 1.5, 3])("accepts a safety factor of %s", (value) => {
    const ctx = createEmptyEngineeringContext("CTX-SF2");
    ctx.applicationDescription = "Test part";
    ctx.safetyFactor.requiredSafetyFactor = value;
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(true);
  });
});

describe("validateEngineeringContext — thermal conditions range", () => {
  it("rejects an operating temperature greater than the maximum temperature", () => {
    const ctx = createEmptyEngineeringContext("CTX-T1");
    ctx.applicationDescription = "Test part";
    ctx.thermalConditions.operatingTempC = 200;
    ctx.thermalConditions.maxTempC = 100;
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("Thermal Conditions"))).toBe(true);
  });

  it("accepts a valid ascending temperature range, including negative (cryogenic) values", () => {
    const ctx = createEmptyEngineeringContext("CTX-T2");
    ctx.applicationDescription = "Test part";
    ctx.thermalConditions.operatingTempC = -180;
    ctx.thermalConditions.maxTempC = 25;
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(true);
  });
});

describe("validateEngineeringContext — priority ranking structural integrity", () => {
  it("accepts the default full, unique ranking", () => {
    const ctx = createEmptyEngineeringContext("CTX-P1");
    ctx.applicationDescription = "Test part";
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(true);
  });

  it("rejects a ranking with duplicate entries", () => {
    const ctx = createEmptyEngineeringContext("CTX-P2");
    ctx.applicationDescription = "Test part";
    ctx.priorityRanking.orderedPriorities = ["Low Weight", "Low Weight", "Low Cost"];
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("duplicate"))).toBe(true);
  });

  it("rejects a ranking missing entries", () => {
    const ctx = createEmptyEngineeringContext("CTX-P3");
    ctx.applicationDescription = "Test part";
    ctx.priorityRanking.orderedPriorities = ["Low Weight"];
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("expected all"))).toBe(true);
  });
});

describe("validateEngineeringContext — operating environment and mechanical loading are free selections", () => {
  it("passes with no environment or loading options selected (they are optional multi-selects)", () => {
    const ctx = createEmptyEngineeringContext("CTX-E1");
    ctx.applicationDescription = "Test part";
    expect(ctx.operatingEnvironment.selected).toEqual([]);
    expect(ctx.mechanicalLoading.selected).toEqual([]);
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(true);
  });

  it("passes with multiple environment and loading options selected", () => {
    const ctx = createEmptyEngineeringContext("CTX-E2");
    ctx.applicationDescription = "Test part";
    ctx.operatingEnvironment.selected = ["Outdoor", "High Humidity", "Marine"];
    ctx.mechanicalLoading.selected = ["Static", "Vibration", "Fatigue"];
    const result = validateEngineeringContext(ctx);
    expect(result.valid).toBe(true);
  });
});
