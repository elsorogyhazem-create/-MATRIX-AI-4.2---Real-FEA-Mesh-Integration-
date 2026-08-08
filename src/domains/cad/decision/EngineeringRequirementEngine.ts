/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringRequirementEngine
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 * Extended in Sprint 5 / Task 2 (Engineering Context Integration).
 *
 * PIPELINE (Sprint 5 / Task 2 shape):
 *
 *   Geometry Repository + Feature Repository + Engineering Context
 *        -> [every registered RequirementRule, geometry- and context-derived]
 *        -> RequirementRepository (every requirement stored, tagged by source)
 *        -> assembled per-body into EngineeringDecisionRepository
 *
 * BACKWARD COMPATIBILITY: `engineeringContext` is optional. A geometry-only
 * call (omitting it, exactly as every Sprint 4 caller already does) behaves
 * identically to before — the context-derived rules simply report
 * confidence-0 "insufficient evidence" (their existing, honest behavior
 * when no context is available), and every original geometry rule's
 * output is completely unchanged. No existing behavior was altered to
 * make this integration possible.
 *
 * TRACEABILITY: every requirement keeps its own `decisionSource`
 * ("Geometry" or "EngineeringContext") — the two streams are never
 * merged into one record. `EngineeringDecision.geometryEvidence` and
 * `.engineeringContextEvidence` are computed as separate, independent
 * views over the same RequirementRepository contents.
 */

import type { GeometryRepository } from "../geometry/GeometryRepository";
import type { FeatureRepository } from "../features/FeatureRepository";
import { Body } from "../geometry/Body";
import type { EngineeringContext } from "../../materials/engineeringContext";
import { EngineeringDecisionRepository } from "./EngineeringDecisionRepository";
import { RequirementRepository } from "./RequirementRepository";
import type { RequirementRule } from "./RequirementRule";
import { computeBodyMeasurements } from "./geometryMeasurements";
import { manufacturabilityRule } from "./rules/manufacturabilityRule";
import { goodMachinabilityRule } from "./rules/goodMachinabilityRule";
import { lowDensityRule } from "./rules/lowDensityRule";
import { dimensionalStabilityRule } from "./rules/dimensionalStabilityRule";
import { fatigueResistanceRule } from "./rules/fatigueResistanceRule";
import { contextDependentRules } from "./rules/contextDependentRequirementsRule";
import { contextCorrosionResistanceRule } from "./rules/context/contextCorrosionResistanceRule";
import { contextHeatResistanceRule } from "./rules/context/contextHeatResistanceRule";
import { contextHighStrengthRule } from "./rules/context/contextHighStrengthRule";
import { contextWearResistanceRule } from "./rules/context/contextWearResistanceRule";
import type { DecisionPriority } from "./decisionTypes";
import type { DecisionSource, EngineeringRequirement } from "./requirementTypes";

/** The 5 geometry-evidenced rules + 5 honest geometry-side
 *  insufficient-evidence rules from Sprint 4 / Task 4 — unchanged. */
export const DEFAULT_GEOMETRY_RULES: RequirementRule[] = [
  manufacturabilityRule,
  goodMachinabilityRule,
  lowDensityRule,
  dimensionalStabilityRule,
  fatigueResistanceRule,
  ...contextDependentRules,
];

/** The 4 new Sprint 5 / Task 2 EngineeringContext-derived rules. Each of
 *  these targets one of the four requirement types that the geometry-only
 *  pipeline could only report as "insufficient evidence"
 *  (High Strength, Wear Resistance, Corrosion Resistance, Heat
 *  Resistance) — now genuinely answerable once real context exists. High
 *  Hardness has no direct EngineeringContext signal in this model and
 *  remains geometry-side "insufficient evidence" only, honestly. */
export const DEFAULT_CONTEXT_RULES: RequirementRule[] = [
  contextCorrosionResistanceRule,
  contextHeatResistanceRule,
  contextHighStrengthRule,
  contextWearResistanceRule,
];

/** The full default rule set: every geometry rule plus every context
 *  rule. Context rules always run — when no EngineeringContext is
 *  supplied, they degrade gracefully to their own honest
 *  insufficient-evidence result, so this single combined list is safe to
 *  use for both context-aware and geometry-only runs. */
export const DEFAULT_REQUIREMENT_RULES: RequirementRule[] = [...DEFAULT_GEOMETRY_RULES, ...DEFAULT_CONTEXT_RULES];

function derivePriority(requirements: EngineeringRequirement[]): DecisionPriority {
  const maxConfidence = Math.max(0, ...requirements.map((r) => r.confidence));
  if (maxConfidence >= 0.7) return "High";
  if (maxConfidence >= 0.5) return "Medium";
  if (maxConfidence > 0) return "Low";
  return "Informational";
}

function generateDecisionId(): string {
  const uuid =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
  return `Decision:${uuid}`;
}

export interface EngineeringDecisionEngineResult {
  decisionRepository: EngineeringDecisionRepository;
  requirementRepository: RequirementRepository;
}

/**
 * Runs the full requirement-derivation and decision-assembly pipeline.
 *
 * `engineeringContext` is optional (`null`/`undefined` for a geometry-only
 * run) — see the file header for the backward-compatibility guarantee.
 * When supplied, it is currently applied uniformly to every Body in the
 * document (a real, deliberate scope choice for this integration task:
 * `EngineeringContext.linkedBodyId` reserves the field for a future
 * per-body linking mechanism, which is not built here).
 */
export function runEngineeringDecisionEngine(
  documentRootId: string,
  geometryRepository: GeometryRepository,
  featureRepository: FeatureRepository,
  engineeringContext?: EngineeringContext | null,
  rules: RequirementRule[] = DEFAULT_REQUIREMENT_RULES
): EngineeringDecisionEngineResult {
  const decisionRepository = new EngineeringDecisionRepository();
  const requirementRepository = new RequirementRepository();
  const bodies: Body[] = [];
  geometryRepository.traverse(documentRootId, (node) => {
    if (node instanceof Body) bodies.push(node);
  });

  for (const body of bodies) {
    const measurements = computeBodyMeasurements(body);
    const derivedRequirements: EngineeringRequirement[] = [];

    for (const rule of rules) {
      try {
        const requirement = rule.evaluate({
          body,
          geometryRepository,
          featureRepository,
          measurements,
          engineeringContext,
        });
        derivedRequirements.push(requirement);
        requirementRepository.addRequirement(body.id, requirement);
      } catch (error) {
        // A single rule failing must not take down decision-making for
        // every other rule/body — same fault-isolation principle as
        // Task 3's FeatureRecognitionEngine.
        // eslint-disable-next-line no-console
        console.error(`EngineeringRequirementEngine: rule "${rule.name}" threw for body "${body.id}":`, error);
      }
    }

    const evidencedRequirements = derivedRequirements.filter((r) => r.confidence > 0);
    const geometryRequirements = derivedRequirements.filter((r) => r.decisionSource === "Geometry");
    const contextRequirements = derivedRequirements.filter((r) => r.decisionSource === "EngineeringContext");

    const geometryEvidence = Array.from(
      new Set(geometryRequirements.filter((r) => r.confidence > 0).flatMap((r) => r.evidence))
    );
    const engineeringContextEvidence = Array.from(
      new Set(contextRequirements.filter((r) => r.confidence > 0).flatMap((r) => r.evidence))
    );
    const unknownInformation = Array.from(
      new Set(derivedRequirements.filter((r) => r.confidence === 0).flatMap((r) => r.evidence))
    );
    const supportingEvidence = Array.from(new Set(derivedRequirements.flatMap((r) => r.evidence)));

    const decisionSources: DecisionSource[] = [];
    if (geometryRequirements.some((r) => r.confidence > 0)) decisionSources.push("Geometry");
    if (contextRequirements.some((r) => r.confidence > 0)) decisionSources.push("EngineeringContext");

    decisionRepository.addDecision({
      decisionId: generateDecisionId(),
      bodyId: body.id,
      derivedRequirements,
      geometryEvidence,
      engineeringContextEvidence,
      unknownInformation,
      supportingEvidence,
      priority: derivePriority(derivedRequirements),
      confidence: evidencedRequirements.length > 0 ? Math.max(...evidencedRequirements.map((r) => r.confidence)) : 0,
      decisionSources,
      futureMaterialCandidates: [], // explicit empty placeholder per the mission — populated in a future Material Recommendation phase
      futureAiNotes:
        "Derived requirements are geometry/feature/Engineering-Context-evidenced only (no AI inference, no material assumption). A future AI Engineering Evaluation phase can combine these to populate futureMaterialCandidates.",
    });
  }

  return { decisionRepository, requirementRepository };
}
