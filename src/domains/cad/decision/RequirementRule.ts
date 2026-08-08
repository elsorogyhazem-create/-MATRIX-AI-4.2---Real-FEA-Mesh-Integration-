/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * RequirementRule — the plugin interface every requirement-derivation rule implements.
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 *
 * Mirrors the `FeatureRecognizer` pattern from Task 3 exactly, for the
 * same reason: this is the extensibility point that lets future phases
 * (Material Ranking feedback, AI Engineering Evaluation, Simulation
 * Feedback, Optimization, Digital Twin) add new requirement-derivation
 * logic — or refine existing rules once richer data is available (e.g. a
 * real load case) — by registering one more rule object, with zero change
 * to the engine or repository.
 */

import type { GeometryRepository } from "../geometry/GeometryRepository";
import type { FeatureRepository } from "../features/FeatureRepository";
import type { Body } from "../geometry/Body";
import type { BodyMeasurements } from "./geometryMeasurements";
import type { EngineeringContext } from "../../materials/engineeringContext";
import type { EngineeringRequirement } from "./requirementTypes";

export interface RequirementRuleContext {
  body: Body;
  geometryRepository: GeometryRepository;
  featureRepository: FeatureRepository;
  measurements: BodyMeasurements | null;
  /**
   * The Sprint 5 EngineeringContext, if one has been supplied for this
   * decision run. `null`/`undefined` for a geometry-only run — EVERY rule
   * (geometry or context) must handle this case gracefully, since
   * Engineering Context is additive, not mandatory, per the backward
   * compatibility requirement.
   */
  engineeringContext?: EngineeringContext | null;
}

export interface RequirementRule {
  /** A short, stable identifier used in `reason` strings and logs. */
  readonly name: string;
  /** Which requirement this rule is responsible for producing. */
  readonly requirementName: EngineeringRequirement["requirementName"];

  /**
   * Evaluates one Body and returns exactly one EngineeringRequirement —
   * either a real, evidenced conclusion, or an explicit
   * confidence-0/"insufficient evidence" result. Must never throw for a
   * Body it doesn't have enough data for; it should return the
   * insufficient-evidence result instead.
   */
  evaluate(context: RequirementRuleContext): EngineeringRequirement;
}

/** Generates a genuinely unique requirement ID, following the same
 *  convention as `generateFeatureId` in Task 3. */
export function generateRequirementId(requirementName: string): string {
  const uuid =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
  return `Requirement[${requirementName}]:${uuid}`;
}
