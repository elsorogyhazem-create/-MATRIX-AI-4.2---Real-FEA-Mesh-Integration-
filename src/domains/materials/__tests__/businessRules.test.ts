/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Materials Business Rules — Regression Tests
 *
 * Sprint 2 / Task 3 (V4.4) deliverable. These tests lock in the exact
 * current output of the materials business-rules layer (enrichMaterial,
 * mapToPristineCategory, tempersByClass, genericTempers) extracted and
 * consolidated in Sprint 2 / Task 1.
 *
 * IMPORTANT: these fixtures were captured from the ACTUAL current output
 * of the platform (verified byte-identical against the pre-split V3.6
 * baseline during Task 1's validation) — including quirks that look like
 * bugs, such as MAT-000031 (which is actually "AISI 1050") receiving
 * SS316-specific aliases due to an ID-based special case in
 * `enrichMaterial`. This is intentional: the purpose of a regression test
 * is to catch UNINTENDED future changes, not to silently "fix" existing
 * behavior. Any intentional behavior change must update these fixtures
 * explicitly in the same change, not accidentally.
 */

import { describe, it, expect } from "vitest";
import {
  enrichMaterial,
  mapToPristineCategory,
  tempersByClass,
  genericTempers,
} from "../lib/businessRules";
import { MATERIALS_DATABASE, baseEnriched } from "../data/materialsRepository";

describe("materials data layer — repository integrity", () => {
  it("produces the expected number of base materials", () => {
    // 253 from materials.json + 10 EXTRA_BASE_MATERIALS = 263, verified
    // against the pre-split baseline during Sprint 2 / Task 1.
    expect(baseEnriched.length).toBe(263);
    expect(MATERIALS_DATABASE.length).toBe(263);
  });

  it("MATERIALS_DATABASE is a distinct array instance from baseEnriched (spread copy)", () => {
    // RepositoryManager.garbageCollect() relies on MATERIALS_DATABASE being
    // mutable independently of baseEnriched (the pristine source list).
    expect(MATERIALS_DATABASE).not.toBe(baseEnriched);
    expect(MATERIALS_DATABASE).toEqual(baseEnriched);
  });
});

describe("enrichMaterial — regression fixtures", () => {
  it("MAT-000001 (Ti-6Al-4V) receives the expected titanium alias/standard set", () => {
    const m = MATERIALS_DATABASE.find((mat) => mat.id === "MAT-000001");
    expect(m).toBeDefined();
    expect(m!.aliases).toEqual(
      expect.arrayContaining(["Ti", "Titanium", "Ti-6Al-4V", "Grade 5", "Titanium Grade 5", "Ti-6-4"])
    );
    expect(m!.standards).toEqual(
      expect.arrayContaining(["ASTM B265", "AMS 4911", "MIL-HDBK-5J", "UNS R56400"])
    );
  });

  it("MAT-000031 receives the SS316-specific alias set (pre-existing ID-based special case, preserved as-is)", () => {
    const m = MATERIALS_DATABASE.find((mat) => mat.id === "MAT-000031");
    expect(m).toBeDefined();
    expect(m!.aliases).toEqual(
      expect.arrayContaining(["SS316", "316L", "Stainless 316", "SS316L", "AISI 316", "AISI 316L", "1.4404"])
    );
  });

  it("MAT-000051 receives the Inconel 718-specific alias set (pre-existing ID-based special case, preserved as-is)", () => {
    const m = MATERIALS_DATABASE.find((mat) => mat.id === "MAT-000051");
    expect(m).toBeDefined();
    expect(m!.aliases).toEqual(
      expect.arrayContaining(["Inconel", "Ni718", "Inconel 718", "Nickel 718", "Alloy 718", "Superalloy"])
    );
  });

  it("falls back to name-derived aliases when no special case or provided aliases exist", () => {
    const raw = {
      id: "TEST-999",
      name: "Test Alloy (Experimental)",
      class: "Test Class",
      description: "A generic description with no technical keywords.",
      references: [],
      applications: [],
    };
    const enriched = enrichMaterial(raw as any);
    expect(enriched.aliases).toContain("Test Alloy (Experimental)");
    expect(enriched.aliases).toContain("Test Alloy");
    expect(enriched.standards).toEqual(expect.arrayContaining(["ISO", "ASTM"]));
  });
});

describe("mapToPristineCategory — classification regression", () => {
  it.each([
    ["Ti-6Al-4V", "Titanium Alloys", "Titanium Alloys"],
    ["Inconel 718", "Nickel Superalloy", "Nickel Superalloys"],
    ["SS316L Stainless Steel", "Stainless", "Stainless Steels"],
    ["AlCoCrFeNi HEA", "High Entropy Alloys", "High Entropy Alloys"],
    ["Nitinol (55Ni-45Ti)", "Shape Memory Alloys", "Shape Memory Alloys"],
    ["Some Unrecognized Material", "Original Class", "Original Class"],
  ])("classifies '%s' (original: %s) as '%s'", (name, originalClass, expected) => {
    expect(mapToPristineCategory(name, originalClass)).toBe(expected);
  });
});

describe("temper tables — single source of truth integrity", () => {
  it("tempersByClass contains the expected class keys with non-empty temper lists", () => {
    const expectedClasses = [
      "Aluminum Alloys",
      "Titanium Alloys",
      "Nickel Alloys",
      "Stainless Steels",
      "Carbon Steels",
      "Tool Steels",
    ];
    for (const cls of expectedClasses) {
      expect(tempersByClass[cls]).toBeDefined();
      expect(tempersByClass[cls].length).toBeGreaterThan(0);
    }
  });

  it("Aluminum Alloys tempers start with T6 as the first entry (order-sensitive consumers depend on this)", () => {
    expect(tempersByClass["Aluminum Alloys"][0].suffix).toBe("T6");
  });

  it("genericTempers provides a non-empty fallback list", () => {
    expect(genericTempers.length).toBeGreaterThan(0);
    expect(genericTempers[0].suffix).toBe("Grade A");
  });
});
