/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ContextDependentRequirementsRule
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 *
 * HONEST SCOPE BOUNDARY: High Strength, High Hardness, Wear Resistance,
 * Corrosion Resistance, and Heat Resistance all fundamentally depend on
 * information geometry alone cannot provide — the actual load magnitude
 * and direction (for strength), contact/sliding conditions (for hardness
 * and wear), and the service environment (for corrosion and heat
 * resistance). No amount of shape analysis can honestly determine these
 * without that context.
 *
 * This mirrors the exact same honest-disclosure pattern used in Task 3's
 * `TopologyDependentFeaturesRecognizer`: rather than guess using an
 * unreliable geometric proxy (which would violate the mission's explicit
 * "never guess" rule and "every conclusion must be traceable to measured
 * geometry or recognized features"), this rule explicitly reports each of
 * these five requirements as confidence-0/"insufficient evidence" with a
 * specific, honest explanation of exactly what's missing.
 *
 * This rule is deliberately trivial and should be DELETED (not extended)
 * once a future phase supplies real load-case, contact-condition, or
 * environmental-service data — at that point each of these five gets its
 * own dedicated, evidenced rule.
 */

import type { RequirementRule, RequirementRuleContext } from "../RequirementRule";
import { generateRequirementId } from "../RequirementRule";
import type { EngineeringRequirement, RequirementName } from "../requirementTypes";

const CONTEXT_DEPENDENT_REQUIREMENTS: { name: RequirementName; missingContext: string }[] = [
  { name: "High Strength", missingContext: "real load magnitude and direction" },
  { name: "High Hardness", missingContext: "real contact/wear surface conditions" },
  { name: "Wear Resistance", missingContext: "real sliding/contact load data" },
  { name: "Corrosion Resistance", missingContext: "real service environment data (chemical exposure, humidity, etc.)" },
  { name: "Heat Resistance", missingContext: "real thermal load/service temperature data" },
];

export function buildContextDependentRule(requirementName: RequirementName): RequirementRule {
  const spec = CONTEXT_DEPENDENT_REQUIREMENTS.find((r) => r.name === requirementName);
  if (!spec) {
    throw new Error(`buildContextDependentRule: "${requirementName}" is not a registered context-dependent requirement.`);
  }

  return {
    name: `ContextDependentRequirementsRule[${requirementName}]`,
    requirementName,

    evaluate({ body }: RequirementRuleContext): EngineeringRequirement {
      return {
        requirementId: generateRequirementId(requirementName),
        decisionSource: "Geometry",
        requirementName,
        confidence: 0,
        confidenceLevel: "Unknown",
        evidence: [`No geometric measurement or recognized feature can determine "${requirementName}" without ${spec.missingContext}.`],
        contributingFeatureIds: [],
        contributingGeometryIds: [body.id],
        reason: `Insufficient engineering evidence: "${requirementName}" requires ${spec.missingContext}, which this task's geometry-only pipeline does not have. Not evaluated with a fabricated guess.`,
      };
    },
  };
}

export const contextDependentRules: RequirementRule[] = CONTEXT_DEPENDENT_REQUIREMENTS.map((r) =>
  buildContextDependentRule(r.name)
);
