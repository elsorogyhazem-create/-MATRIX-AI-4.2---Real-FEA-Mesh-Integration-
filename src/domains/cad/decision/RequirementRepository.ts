/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * RequirementRepository
 *
 * Sprint 5 / Task 2 (Engineering Context Integration) deliverable.
 *
 * The new intermediate node in the engineering pipeline:
 *
 *   Geometry Repository + Feature Repository + Engineering Context
 *        → RequirementRepository → Engineering Decision Engine → Engineering Decision Repository
 *
 * Every EngineeringRequirement produced by every rule (geometry-derived
 * OR EngineeringContext-derived) is stored here FIRST, tagged with its
 * real `decisionSource`, before the Decision Engine assembles them into
 * per-body EngineeringDecision records. This is what makes the two
 * information streams independently queryable and traceable — exactly
 * the mission's requirement that "these two information streams must
 * remain independent and traceable" and "neither source may overwrite
 * the other": nothing here is merged; every requirement keeps its own
 * record and its own source tag.
 *
 * Mirrors the design of every other repository in this codebase
 * (GeometryRepository, FeatureRepository, EngineeringDecisionRepository).
 */

import type { EngineeringRequirement, DecisionSource, RequirementName } from "./requirementTypes";

export class RequirementRepository {
  private readonly requirementsById = new Map<string, EngineeringRequirement>();
  private readonly idsByBody = new Map<string, Set<string>>();
  private readonly idsBySource = new Map<DecisionSource, Set<string>>();
  private readonly idsByName = new Map<RequirementName, Set<string>>();
  /** Which Body ID each requirement belongs to — tracked separately since
   *  EngineeringRequirement itself doesn't carry a bodyId field (it's
   *  scoped by the caller when adding, matching how FeatureRepository
   *  tracks parentBodyId on the feature record itself, but requirements
   *  are body-agnostic data by design so the association is external). */
  private readonly bodyIdByRequirementId = new Map<string, string>();

  addRequirement(bodyId: string, requirement: EngineeringRequirement): void {
    if (this.requirementsById.has(requirement.requirementId)) {
      throw new Error(
        `RequirementRepository: a requirement with id "${requirement.requirementId}" already exists.`
      );
    }
    this.requirementsById.set(requirement.requirementId, requirement);
    this.bodyIdByRequirementId.set(requirement.requirementId, bodyId);

    if (!this.idsByBody.has(bodyId)) this.idsByBody.set(bodyId, new Set());
    this.idsByBody.get(bodyId)!.add(requirement.requirementId);

    if (!this.idsBySource.has(requirement.decisionSource)) this.idsBySource.set(requirement.decisionSource, new Set());
    this.idsBySource.get(requirement.decisionSource)!.add(requirement.requirementId);

    if (!this.idsByName.has(requirement.requirementName)) this.idsByName.set(requirement.requirementName, new Set());
    this.idsByName.get(requirement.requirementName)!.add(requirement.requirementId);
  }

  getRequirement(requirementId: string): EngineeringRequirement | undefined {
    return this.requirementsById.get(requirementId);
  }

  getRequirementsByBody(bodyId: string): EngineeringRequirement[] {
    return this.idsToRequirements(this.idsByBody.get(bodyId));
  }

  getRequirementsBySource(source: DecisionSource): EngineeringRequirement[] {
    return this.idsToRequirements(this.idsBySource.get(source));
  }

  /** Convenience: requirements for one body, filtered to one source —
   *  exactly the "Geometry Evidence" vs. "Engineering Context Evidence"
   *  split the Decision Engine needs per body. */
  getRequirementsByBodyAndSource(bodyId: string, source: DecisionSource): EngineeringRequirement[] {
    return this.getRequirementsByBody(bodyId).filter((r) => r.decisionSource === source);
  }

  getRequirementsByName(name: RequirementName): EngineeringRequirement[] {
    return this.idsToRequirements(this.idsByName.get(name));
  }

  getAllRequirements(): EngineeringRequirement[] {
    return Array.from(this.requirementsById.values());
  }

  search(predicate: (requirement: EngineeringRequirement) => boolean): EngineeringRequirement[] {
    return this.getAllRequirements().filter(predicate);
  }

  size(): number {
    return this.requirementsById.size;
  }

  clear(): void {
    this.requirementsById.clear();
    this.idsByBody.clear();
    this.idsBySource.clear();
    this.idsByName.clear();
    this.bodyIdByRequirementId.clear();
  }

  private idsToRequirements(ids: Set<string> | undefined): EngineeringRequirement[] {
    if (!ids) return [];
    return Array.from(ids)
      .map((id) => this.requirementsById.get(id))
      .filter((r): r is EngineeringRequirement => r !== undefined);
  }
}
