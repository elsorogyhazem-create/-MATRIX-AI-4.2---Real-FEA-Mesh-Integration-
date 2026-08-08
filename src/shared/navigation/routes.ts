/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Enterprise Navigation Route Registry
 *
 * Sprint 1 / Task 3 deliverable. This is a single, centralized catalog of
 * every tab identifier currently recognized by the application's router
 * (the `switch` statement in `src/app/App.tsx`), extracted verbatim from
 * that switch statement's case labels — including every legacy alias
 * (e.g. "what-if" / "whatif-workspace" both routing to the same screen).
 *
 * IMPORTANT — scope of this task:
 * This registry is documentation + a type source of truth. It does not
 * replace or alter the routing `switch` in App.tsx — the switch statement
 * remains the single execution path exactly as certified in V3.6. This
 * module exists so that:
 *   1. TypeScript can catch typos/invalid tab IDs at compile time wherever
 *      it's adopted, instead of only at runtime.
 *   2. Future work (e.g. deep-linking in a later phase) has one authoritative
 *      list of valid routes instead of needing to re-derive it from the
 *      switch statement.
 *
 * Every ID below was cross-checked against the current App.tsx switch
 * statement at migration time. If App.tsx's switch is ever extended with a
 * new case, this list should be updated to match — it is a mirror of that
 * switch statement, not a replacement for it.
 */

export const TAB_IDS = [
  "landing",
  "dashboard",
  "cad-workspace",
  "materials-center",
  "cad-center",
  "engineering-analysis-center",
  "project-repository",
  "cad-metadata-validation",
  "metadata-validation",
  "fea-interface",
  "lookup",
  "requirement",
  "ai-evaluation",
  "ai-evaluation-workspace",
  "executive-demo",
  "demo-center",
  "decision-evidence",
  "decision-evidence-workspace",
  "what-if",
  "whatif-workspace",
  "knowledge-center",
  "engineering-knowledge",
  "workflow-automation",
  "automation",
  "workflow",
  "comparison",
  "reports",
  "details",
  "ai-assistant",
  "ede",
  "roadmap",
  "developer",
  "engineering-context",
] as const;

export type TabId = (typeof TAB_IDS)[number];

/**
 * Groups of aliases that route to the same screen, documented for clarity.
 * (Purely informational — the routing behavior itself lives in App.tsx and
 * is unchanged by this registry.)
 */
export const TAB_ALIAS_GROUPS: readonly (readonly TabId[])[] = [
  ["cad-metadata-validation", "metadata-validation"],
  ["ai-evaluation", "ai-evaluation-workspace"],
  ["executive-demo", "demo-center"],
  ["decision-evidence", "decision-evidence-workspace"],
  ["what-if", "whatif-workspace"],
  ["knowledge-center", "engineering-knowledge"],
  ["workflow-automation", "automation", "workflow"],
];
