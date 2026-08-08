/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringContext — Field Validation
 *
 * Sprint 5 / Task 1 (Engineering Context Workspace) deliverable.
 *
 * Field-level structural validation ONLY — no recommendation logic, no
 * business rules, no AI. Rebuilt to match the merged data model in
 * EngineeringContext.ts. Returns a structured `{ valid, errors }` result
 * rather than throwing, matching the convention already established by
 * `cadFileValidation.ts` (Sprint 4 / Task 1) elsewhere in this codebase.
 */

import { PRIORITY_FACTOR_OPTIONS, type EngineeringContext } from "./EngineeringContext";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateEngineeringContext(context: EngineeringContext): ValidationResult {
  const errors: string[] = [];

  // --- Mandatory fields ---------------------------------------------------
  if (!context.applicationDescription.trim()) {
    errors.push("An application description is required.");
  }

  // --- Thermal Conditions: operating temp cannot exceed max temp ----------
  const { operatingTempC, maxTempC } = context.thermalConditions;
  if (operatingTempC !== undefined && maxTempC !== undefined && operatingTempC > maxTempC) {
    errors.push(
      `Thermal Conditions: operating temperature (${operatingTempC}°C) cannot exceed the maximum temperature (${maxTempC}°C).`
    );
  }
  // Note: no non-negativity check on temperatures — Cryogenic is a valid
  // Operating Environment option, so negative temperatures are expected
  // and correct, not an error.

  // --- Safety factor must be > 1 (a safety factor of exactly 1 or less
  // provides no margin and is not a valid engineering safety factor) -----
  if (context.safetyFactor.requiredSafetyFactor <= 1) {
    errors.push(
      `Safety Factor: required safety factor must be greater than 1 (received ${context.safetyFactor.requiredSafetyFactor}).`
    );
  }

  // --- Priority Ranking structural integrity -------------------------------
  const { orderedPriorities } = context.priorityRanking;
  const uniquePriorities = new Set(orderedPriorities);
  if (uniquePriorities.size !== orderedPriorities.length) {
    errors.push("Priority Ranking: contains duplicate priority factors — each factor may appear only once.");
  }
  const invalidPriorities = orderedPriorities.filter((p) => !PRIORITY_FACTOR_OPTIONS.includes(p));
  if (invalidPriorities.length > 0) {
    errors.push(`Priority Ranking: contains unrecognized priority factor(s): ${invalidPriorities.join(", ")}.`);
  }
  if (orderedPriorities.length !== PRIORITY_FACTOR_OPTIONS.length) {
    errors.push(
      `Priority Ranking: expected all ${PRIORITY_FACTOR_OPTIONS.length} priority factors to be ranked, found ${orderedPriorities.length}.`
    );
  }

  return { valid: errors.length === 0, errors };
}
