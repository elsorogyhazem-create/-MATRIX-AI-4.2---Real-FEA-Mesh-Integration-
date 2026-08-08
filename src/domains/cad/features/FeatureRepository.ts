/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FeatureRepository — storage and retrieval for recognized engineering features.
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * Mirrors the design philosophy of Task 2's `GeometryRepository`: a single,
 * centralized store, indexed for the query patterns this layer and its
 * future consumers (Materials, Simulation, AI Evaluation, Reports) will
 * actually need — by body, by type, and by associated face.
 */

import type { EngineeringFeature, FeatureType } from "./featureTypes";

export class FeatureRepository {
  private readonly featuresById = new Map<string, EngineeringFeature>();
  private readonly idsByBody = new Map<string, Set<string>>();
  private readonly idsByType = new Map<FeatureType, Set<string>>();
  private readonly idsByFace = new Map<string, Set<string>>();

  addFeature(feature: EngineeringFeature): void {
    if (this.featuresById.has(feature.featureId)) {
      throw new Error(`FeatureRepository: a feature with id "${feature.featureId}" already exists.`);
    }
    this.featuresById.set(feature.featureId, feature);

    if (!this.idsByBody.has(feature.parentBodyId)) {
      this.idsByBody.set(feature.parentBodyId, new Set());
    }
    this.idsByBody.get(feature.parentBodyId)!.add(feature.featureId);

    if (!this.idsByType.has(feature.featureType)) {
      this.idsByType.set(feature.featureType, new Set());
    }
    this.idsByType.get(feature.featureType)!.add(feature.featureId);

    for (const faceId of feature.associatedFaceIds) {
      if (!this.idsByFace.has(faceId)) {
        this.idsByFace.set(faceId, new Set());
      }
      this.idsByFace.get(faceId)!.add(feature.featureId);
    }
  }

  getFeature(featureId: string): EngineeringFeature | undefined {
    return this.featuresById.get(featureId);
  }

  getFeaturesByBody(bodyId: string): EngineeringFeature[] {
    return this.idOrEmpty(this.idsByBody.get(bodyId));
  }

  getFeaturesByType(type: FeatureType): EngineeringFeature[] {
    return this.idOrEmpty(this.idsByType.get(type));
  }

  getFeaturesByFace(faceId: string): EngineeringFeature[] {
    return this.idOrEmpty(this.idsByFace.get(faceId));
  }

  getAllFeatures(): EngineeringFeature[] {
    return Array.from(this.featuresById.values());
  }

  search(predicate: (feature: EngineeringFeature) => boolean): EngineeringFeature[] {
    return this.getAllFeatures().filter(predicate);
  }

  size(): number {
    return this.featuresById.size;
  }

  clear(): void {
    this.featuresById.clear();
    this.idsByBody.clear();
    this.idsByType.clear();
    this.idsByFace.clear();
  }

  private idOrEmpty(ids: Set<string> | undefined): EngineeringFeature[] {
    if (!ids) return [];
    return Array.from(ids)
      .map((id) => this.featuresById.get(id))
      .filter((f): f is EngineeringFeature => f !== undefined);
  }
}
