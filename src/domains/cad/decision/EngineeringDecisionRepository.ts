/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringDecisionRepository
 *
 * Sprint 4 / Task 4 (Engineering Decision Engine, Phase 1) deliverable.
 *
 * Mirrors the design of Task 2's `GeometryRepository` and Task 3's
 * `FeatureRepository` exactly: one central store, indexed for the query
 * patterns future phases (Material Ranking, AI Engineering Evaluation,
 * Simulation Feedback, Optimization, Digital Twin) will need.
 */

import type { EngineeringDecision } from "./decisionTypes";

export class EngineeringDecisionRepository {
  private readonly decisionsById = new Map<string, EngineeringDecision>();
  private readonly idsByBody = new Map<string, string>();

  addDecision(decision: EngineeringDecision): void {
    if (this.decisionsById.has(decision.decisionId)) {
      throw new Error(`EngineeringDecisionRepository: a decision with id "${decision.decisionId}" already exists.`);
    }
    this.decisionsById.set(decision.decisionId, decision);
    this.idsByBody.set(decision.bodyId, decision.decisionId);
  }

  getDecision(decisionId: string): EngineeringDecision | undefined {
    return this.decisionsById.get(decisionId);
  }

  getDecisionByBody(bodyId: string): EngineeringDecision | undefined {
    const id = this.idsByBody.get(bodyId);
    return id ? this.decisionsById.get(id) : undefined;
  }

  getAllDecisions(): EngineeringDecision[] {
    return Array.from(this.decisionsById.values());
  }

  search(predicate: (decision: EngineeringDecision) => boolean): EngineeringDecision[] {
    return this.getAllDecisions().filter(predicate);
  }

  size(): number {
    return this.decisionsById.size;
  }

  clear(): void {
    this.decisionsById.clear();
    this.idsByBody.clear();
  }
}
