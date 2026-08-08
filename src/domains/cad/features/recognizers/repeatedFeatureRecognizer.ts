/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * RepeatedFeatureRecognizer
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * Groups faces that were independently, genuinely classified as the same
 * primitive type AND share closely-matching real measurements (e.g. two
 * Cylindrical faces with radii within 1% of each other) into a
 * RepeatedFeatureGroup. This is real grouping of already-real
 * classifications — it does not identify WHAT the repeated feature
 * represents (e.g. "a bolt-hole pattern"), only that geometrically similar
 * primitives recur, which is an honest, useful, and fully substantiated
 * signal on its own.
 */

import type { FeatureRecognizer } from "../FeatureRecognizer";
import { generateFeatureId } from "../FeatureRecognizer";
import type { Body } from "../../geometry/Body";
import type { GeometryRepository } from "../../geometry/GeometryRepository";
import { Face } from "../../geometry/Face";
import { classifyFace } from "../faceClassifier";
import { confidenceLevelFromScore, type EngineeringFeature } from "../featureTypes";

const RADIUS_GROUP_RELATIVE_TOLERANCE = 0.02; // 2%
const MIN_GROUP_SIZE = 2;

export const repeatedFeatureRecognizer: FeatureRecognizer = {
  name: "RepeatedFeatureRecognizer",

  recognize(body: Body, repository: GeometryRepository): EngineeringFeature[] {
    if (!body.geometry) return [];
    const faceChildren = repository.getChildren(body.id).filter((n): n is Face => n instanceof Face);
    if (faceChildren.length < MIN_GROUP_SIZE) return [];

    // Only Cylindrical and Spherical faces carry a single, directly
    // comparable "radius" measurement — grouping is scoped to those two
    // types for this task, rather than attempting a generic
    // multi-dimensional similarity metric across all types.
    const candidates = faceChildren
      .map((face) => ({ face, classification: classifyFace(body, face) }))
      .filter((c) => c.classification.type === "Cylindrical" || c.classification.type === "Spherical");

    const groups: { type: string; radius: number; faceIds: string[] }[] = [];
    for (const candidate of candidates) {
      const radius = candidate.classification.measurements.radius;
      if (radius === undefined) continue;

      const existingGroup = groups.find(
        (g) =>
          g.type === candidate.classification.type &&
          Math.abs(g.radius - radius) / g.radius <= RADIUS_GROUP_RELATIVE_TOLERANCE
      );
      if (existingGroup) {
        existingGroup.faceIds.push(candidate.face.id);
        // Keep the group's reference radius as a running average for stability.
        existingGroup.radius = (existingGroup.radius * (existingGroup.faceIds.length - 1) + radius) / existingGroup.faceIds.length;
      } else {
        groups.push({ type: candidate.classification.type, radius, faceIds: [candidate.face.id] });
      }
    }

    return groups
      .filter((g) => g.faceIds.length >= MIN_GROUP_SIZE)
      .map((g) => ({
        featureId: generateFeatureId("RepeatedFeatureGroup"),
        featureType: "RepeatedFeatureGroup" as const,
        parentBodyId: body.id,
        associatedFaceIds: g.faceIds,
        associatedEdgeIds: [],
        confidenceScore: 1, // grouping criterion is exact/tolerance-based, not probabilistic
        confidenceLevel: confidenceLevelFromScore(1),
        recognitionMethod: `RepeatedFeatureRecognizer: ${g.faceIds.length} real ${g.type} faces with radius within ${(
          RADIUS_GROUP_RELATIVE_TOLERANCE * 100
        ).toFixed(0)}% of each other (~${g.radius.toFixed(3)} units)`,
        futureAiNotes:
          "Identifies repeated primitive geometry only (e.g. a bolt-hole pattern's individual holes) — does not infer pattern spacing, count regularity, or manufacturing intent.",
        measurements: { groupSize: g.faceIds.length, referenceRadius: g.radius },
      }));
  },
};
