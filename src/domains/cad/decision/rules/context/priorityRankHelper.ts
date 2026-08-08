/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Priority Rank Evidence Helper
 *
 * Sprint 5 / Task 2 (Engineering Context Integration) deliverable.
 *
 * Every context-derived rule needs to answer the same real, well-defined
 * question: "how highly did the engineer rank this priority factor?" This
 * is genuine evidence — an engineer explicitly placing "High Strength" at
 * rank #1 out of 10 is a real, direct signal of design intent, not an
 * inference. This helper is shared so every context rule computes the
 * same confidence contribution from a rank position identically, rather
 * than each rule reinventing its own scaling.
 */

import type { EngineeringContext, PriorityFactor } from "../../../../materials/engineeringContext";

/** Returns the 1-based rank of `factor` in the context's priority
 *  ordering, or `null` if the context (or the factor within it) isn't
 *  available — callers must treat `null` as "no evidence," never as rank 0. */
export function getPriorityRank(
  engineeringContext: EngineeringContext | null | undefined,
  factor: PriorityFactor
): number | null {
  if (!engineeringContext) return null;
  const index = engineeringContext.priorityRanking.orderedPriorities.indexOf(factor);
  return index === -1 ? null : index + 1;
}

/**
 * Converts a 1-based rank (1 = highest priority) into a confidence
 * contribution in [0, 1], linearly scaled against the total number of
 * ranked factors — rank 1 contributes the most, the last rank contributes
 * near zero. Real, transparent, explainable math, not a black box.
 */
export function rankToConfidenceContribution(rank: number, totalFactors: number): number {
  if (totalFactors <= 1) return 1;
  return Math.max(0, (totalFactors - rank) / (totalFactors - 1));
}
