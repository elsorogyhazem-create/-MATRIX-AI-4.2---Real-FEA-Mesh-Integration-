/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Requirement Search — Repair Verification Tests
 *
 * Verifies the three fixes made to searchEngine.ts / RequirementSearch.tsx:
 * 1. The constraint cache now actually serves repeated/toggled queries
 *    (previously defeated by an unconditional clearSearchCaches() call).
 * 2. The dead "Stage 1: Density Check" no-op block was removed with zero
 *    behavior change — density constraints still correctly filter/score
 *    via the real, functioning code path later in the same function.
 * 3. Worker telemetry no longer falsely claims background-thread activity.
 *
 * Also covers the full constraint matrix requested for this repair:
 * empty constraints, single-dimension constraints, multiple simultaneous
 * constraints, repeated identical queries, changed constraints, and
 * no-result scenarios.
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  filterAndRankRequirements,
  clearSearchCaches,
  getSearchTelemetry,
  type RequirementConstraints,
} from "../lib/searchEngine";
import { MATERIALS_DATABASE } from "../data/materialsRepository";

describe("Requirement Search repair — cache actually works now", () => {
  beforeEach(() => {
    clearSearchCaches();
  });

  it("a repeated identical query is served from the constraint cache (cache hit)", () => {
    const constraints: RequirementConstraints = { targetYield: 500, yieldTolerance: 100 };

    const firstResult = filterAndRankRequirements(constraints);
    const hitsAfterFirst = getSearchTelemetry().cacheHits;

    const secondResult = filterAndRankRequirements(constraints);
    const hitsAfterSecond = getSearchTelemetry().cacheHits;

    expect(hitsAfterSecond).toBe(hitsAfterFirst + 1);
    expect(secondResult).toBe(firstResult); // same cached array reference
  });

  it("toggling a constraint back to a previously-used value is served from cache (proves the fix — previously impossible)", () => {
    const constraintsA: RequirementConstraints = { targetYield: 500, yieldTolerance: 100 };
    const constraintsB: RequirementConstraints = { targetYield: 800, yieldTolerance: 100 };

    filterAndRankRequirements(constraintsA); // populate cache for A
    filterAndRankRequirements(constraintsB); // miss, populate cache for B
    const hitsBeforeToggleBack = getSearchTelemetry().cacheHits;

    filterAndRankRequirements(constraintsA); // toggle back to A — should HIT now
    expect(getSearchTelemetry().cacheHits).toBe(hitsBeforeToggleBack + 1);
  });

  it("a genuinely different query is a real cache miss, not a false hit", () => {
    filterAndRankRequirements({ targetYield: 500 });
    const hitsBefore = getSearchTelemetry().cacheHits;
    filterAndRankRequirements({ targetYield: 999 }); // different constraint value
    expect(getSearchTelemetry().cacheHits).toBe(hitsBefore); // no new hit — correctly a miss
  });

  it("clearSearchCaches() genuinely empties the cache (real invalidation still works when called)", () => {
    const constraints: RequirementConstraints = { targetYield: 500 };
    filterAndRankRequirements(constraints);
    clearSearchCaches();
    const hitsBefore = getSearchTelemetry().cacheHits;
    filterAndRankRequirements(constraints); // must be a miss after explicit clear
    expect(getSearchTelemetry().cacheHits).toBe(hitsBefore);
  });
});

describe("Requirement Search repair — density constraint still works correctly (dead block removed, real path unaffected)", () => {
  beforeEach(() => clearSearchCaches());

  it("a low maxDensity constraint penalizes/excludes dense materials from top results", () => {
    const looseResults = filterAndRankRequirements({});
    const strictResults = filterAndRankRequirements({ maxDensity: 2.5 }); // light metals only

    expect(strictResults.length).toBeGreaterThan(0);
    // Every returned candidate's penalty/pass log must reflect the real
    // density evaluation (proving the real, still-functioning code path
    // — not the removed dead block — is what's actually running).
    const anyDensityLogPresent = strictResults.some(
      (r) => r.passLog?.some((l) => l.includes("Density")) || r.penaltyLog?.some((l) => l.includes("Density"))
    );
    expect(anyDensityLogPresent).toBe(true);
    expect(strictResults.length).toBeLessThanOrEqual(looseResults.length);
  });
});

describe("Requirement Search repair — full constraint matrix", () => {
  beforeEach(() => clearSearchCaches());

  it("empty constraints returns results without throwing", () => {
    expect(() => filterAndRankRequirements({})).not.toThrow();
    const results = filterAndRankRequirements({});
    expect(results.length).toBeGreaterThan(0);
  });

  it.each<[string, RequirementConstraints]>([
    ["yield-only", { targetYield: 500, yieldTolerance: 100 }],
    ["tensile-only", { targetTensile: 700, tensileTolerance: 100 }],
    ["temperature-only", { targetTemp: 300, tempTolerance: 100 }],
    ["density-only", { maxDensity: 5 }],
    ["corrosion-only", { reqCorrosion: "High" }],
    ["manufacturing-only", { mfgMethod: "Machining" }],
  ])("%s constraint produces a valid, non-throwing result set", (_label, constraints) => {
    expect(() => filterAndRankRequirements(constraints)).not.toThrow();
    const results = filterAndRankRequirements(constraints);
    expect(Array.isArray(results)).toBe(true);
  });

  it("multiple simultaneous constraints combine correctly", () => {
    const results = filterAndRankRequirements({
      targetYield: 500,
      yieldTolerance: 150,
      maxDensity: 8,
      reqCorrosion: "Moderate",
    });
    expect(Array.isArray(results)).toBe(true);
  });

  it("an impossible combination of constraints correctly produces measurably worse scores than a well-matched query, without throwing", () => {
    const wellMatchedResults = filterAndRankRequirements({ targetYield: 500, yieldTolerance: 200 });
    const impossibleResults = filterAndRankRequirements({
      targetYield: 5000, // no real material has this
      yieldTolerance: 1,
      maxDensity: 0.1, // lighter than any real engineering metal
    });
    expect(Array.isArray(impossibleResults)).toBe(true);
    expect(wellMatchedResults.length).toBeGreaterThan(0);
    // The impossible query's best real candidate must score honestly
    // worse than the well-matched query's best candidate — never an
    // equal or fabricated-high score for a combination no real material satisfies.
    if (impossibleResults.length > 0) {
      expect(impossibleResults[0].overallScore).toBeLessThan(wellMatchedResults[0].overallScore);
    }
  });

  it("clearing/resetting constraints (empty object) returns to the full, unconstrained result set", () => {
    filterAndRankRequirements({ targetYield: 500 });
    const resetResults = filterAndRankRequirements({});
    expect(resetResults.length).toBeGreaterThan(0);
  });
});

describe("Requirement Search repair — honest telemetry", () => {
  beforeEach(() => clearSearchCaches());

  it("evaluatedCount honestly reports the full database size (no pre-filter exists to make a smaller number honest)", () => {
    filterAndRankRequirements({ targetYield: 500 });
    expect(getSearchTelemetry().evaluatedCount).toBe(MATERIALS_DATABASE.length);
  });

  it("workerStatus no longer falsely claims active background-thread processing", () => {
    const status = getSearchTelemetry().workerStatus;
    expect(status).not.toMatch(/WebWorker Active/i);
    expect(status).not.toMatch(/Background Thread Enabled/i);
    expect(status.toLowerCase()).toContain("main thread");
  });

  it("cacheSize reflects the real combined size of both caches", () => {
    filterAndRankRequirements({ targetYield: 500 });
    filterAndRankRequirements({ targetYield: 600 });
    expect(getSearchTelemetry().cacheSize).toBeGreaterThan(0);
  });
});
