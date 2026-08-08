/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Future Integration Hooks
 *
 * Sprint 5 / Task 1 (Engineering Context Workspace Foundation) deliverable.
 *
 * HONEST SCOPE: these are clean, unimplemented extension points ONLY —
 * per this task's explicit instruction ("Do not connect them. Do not
 * implement them."). No code anywhere in this codebase currently calls
 * or implements any of these interfaces. They exist so that a future
 * sprint has a defined, typed shape to implement against, instead of
 * needing to invent one from scratch and risk diverging from what this
 * workspace actually produces.
 *
 * Each hook's single method intentionally returns `void` — a future
 * implementation decides its own return/response shape once it actually
 * exists; guessing one now would risk constraining a design decision that
 * hasn't been made yet.
 */

import type { EngineeringContext } from "./EngineeringContext";

/**
 * Future integration point: the Sprint 4 Engineering Decision Engine
 * would use a completed EngineeringContext to refine the confidence of
 * its geometry-only requirements (e.g. turning "High Strength:
 * insufficient evidence" into a real, evidenced conclusion once real load
 * data is available from this workspace).
 */
export interface EngineeringDecisionEngineHook {
  submitContext?(context: EngineeringContext): void;
}

/**
 * Future integration point: a Material Recommendation Engine would
 * combine an EngineeringContext with `MATERIALS_DATABASE` to populate the
 * currently-empty `EngineeringDecision.futureMaterialCandidates` field
 * (Sprint 4 / Task 4).
 */
export interface MaterialRecommendationEngineHook {
  submitContext?(context: EngineeringContext): void;
}

/**
 * Future integration point: an AI Evaluation subsystem would use an
 * EngineeringContext as real, structured, non-hallucinated input context
 * alongside geometry/feature data.
 */
export interface AIEvaluationHook {
  submitContext?(context: EngineeringContext): void;
}
