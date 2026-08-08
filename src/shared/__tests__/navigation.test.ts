/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Navigation Contract — Validation Tests
 *
 * Sprint 2 / Task 3 (V4.4) deliverable. Validates the shared navigation
 * registry introduced in Sprint 1 / Task 3 against structural integrity
 * rules AND against the actual live routing switch statement in
 * `src/app/App.tsx`, so that if a future change adds/removes a route in
 * App.tsx without updating the registry (or vice versa), this test fails
 * loudly instead of the drift going unnoticed.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { TAB_IDS, TAB_ALIAS_GROUPS } from "../navigation/routes";

describe("TAB_IDS registry — structural integrity", () => {
  it("contains no duplicate entries", () => {
    const unique = new Set(TAB_IDS);
    expect(unique.size).toBe(TAB_IDS.length);
  });

  it("every alias listed in TAB_ALIAS_GROUPS is a member of TAB_IDS", () => {
    const idSet = new Set<string>(TAB_IDS);
    for (const group of TAB_ALIAS_GROUPS) {
      for (const alias of group) {
        expect(idSet.has(alias)).toBe(true);
      }
    }
  });

  it("every alias group has at least two members (otherwise it isn't a group)", () => {
    for (const group of TAB_ALIAS_GROUPS) {
      expect(group.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("TAB_IDS registry — cross-check against the live router", () => {
  const appTsxPath = path.resolve(__dirname, "../../app/App.tsx");
  const appSource = fs.readFileSync(appTsxPath, "utf-8");

  // Extract every `case "..."` label from the routing switch statement.
  const caseLabels = Array.from(
    appSource.matchAll(/case\s+"([a-z0-9-]+)"/g)
  ).map((m) => m[1]);

  it("App.tsx actually has a routing switch with case labels (sanity check the extraction itself works)", () => {
    expect(caseLabels.length).toBeGreaterThan(0);
  });

  it("every case label in App.tsx's router exists in TAB_IDS", () => {
    const idSet = new Set<string>(TAB_IDS);
    const missing = caseLabels.filter((label) => !idSet.has(label));
    expect(missing).toEqual([]);
  });

  it("every TAB_ID corresponds to an actual case label in App.tsx (no stale/orphaned registry entries)", () => {
    const caseLabelSet = new Set(caseLabels);
    const stale = TAB_IDS.filter((id) => !caseLabelSet.has(id));
    expect(stale).toEqual([]);
  });
});
