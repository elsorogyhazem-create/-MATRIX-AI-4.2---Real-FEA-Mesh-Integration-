/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { TabId } from "./routes";

/**
 * Enterprise Navigation Contracts
 *
 * Sprint 1 / Task 3 deliverable. Formalizes the navigation callback
 * signature that is already used, informally and independently
 * re-declared, across App.tsx and its screen components (the
 * `onNavigate(tab, materialId?)` pattern identified in the architecture
 * audit).
 *
 * Scope of this task: these types are wired into the central navigation
 * layer itself — `App.tsx` (the router/dispatcher) and `Navigation.tsx`
 * (the nav bar). They are NOT yet retrofitted into the ~20 leaf workspace
 * components that individually declare their own matching `onNavigate`
 * prop shape today. That broader adoption is intentionally deferred to a
 * future, separately-validated task, consistent with the Task 2 approach
 * of introducing shared foundations without touching every consumer at
 * once. No existing component's props were changed in this task.
 */

/** The standard navigation callback signature used across the platform. */
export type NavigateHandler = (tab: TabId | string, materialId?: string) => void;

/** The standard status-update callback signature used across the platform. */
export type SetStatusHandler = (status: string) => void;

export type { TabId };
export { TAB_IDS, TAB_ALIAS_GROUPS } from "./routes";
