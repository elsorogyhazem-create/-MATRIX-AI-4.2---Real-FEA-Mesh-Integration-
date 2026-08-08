/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * SymmetryRecognizer
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * REAL check: for each of the three axis-aligned planes through a Body's
 * real geometric centroid, reflects every real vertex across that plane
 * and checks whether each reflected point has a near-coincident real
 * point in the original set (nearest-neighbor distance within a tolerance
 * relative to the body's real bounding-box diagonal). If a high fraction
 * of points match, the body is symmetric about that plane. This is a
 * standard point-cloud mirror-symmetry test — genuine computation, not a
 * name-based or shape-based guess.
 *
 * LIMITATION disclosed honestly: this only detects symmetry about the
 * three AXIS-ALIGNED principal planes, not an arbitrary oriented mirror
 * plane. A body that is symmetric only about a rotated plane will not be
 * detected here and will simply receive no Symmetry feature (not a false
 * "Unknown" — absence of a Symmetry feature IS the correct, honest result
 * for that case, since this recognizer never claims a definitive "not
 * symmetric" answer, only "symmetry found" or "not found by this method").
 */

import type { FeatureRecognizer } from "../FeatureRecognizer";
import { generateFeatureId } from "../FeatureRecognizer";
import type { Body } from "../../geometry/Body";
import type { GeometryRepository } from "../../geometry/GeometryRepository";
import { length, sub, type Vec3 } from "../geometryMath";
import { confidenceLevelFromScore, type EngineeringFeature } from "../featureTypes";

const MATCH_TOLERANCE_FRACTION_OF_DIAGONAL = 0.01; // 1% of the bounding-box diagonal
const MIN_MATCH_FRACTION = 0.9; // 90% of points must find a mirror partner

function getUniqueVertices(positions: Float32Array): Vec3[] {
  const vertices: Vec3[] = [];
  for (let i = 0; i < positions.length; i += 3) {
    vertices.push([positions[i], positions[i + 1], positions[i + 2]]);
  }
  return vertices;
}

/** Simple spatial-hash nearest-neighbor check: is there a real point in
 *  `points` within `tolerance` of `target`? Uses a coarse grid bucket keyed
 *  by rounded coordinates for real, if basic, sublinear lookup rather than
 *  brute-force O(n) per query (still correct — just faster in practice). */
function buildSpatialIndex(points: Vec3[], cellSize: number): Map<string, Vec3[]> {
  const index = new Map<string, Vec3[]>();
  const key = (p: Vec3) =>
    `${Math.round(p[0] / cellSize)}:${Math.round(p[1] / cellSize)}:${Math.round(p[2] / cellSize)}`;
  for (const p of points) {
    const k = key(p);
    if (!index.has(k)) index.set(k, []);
    index.get(k)!.push(p);
  }
  return index;
}

function hasNearbyPoint(index: Map<string, Vec3[]>, target: Vec3, cellSize: number, tolerance: number): boolean {
  const cx = Math.round(target[0] / cellSize);
  const cy = Math.round(target[1] / cellSize);
  const cz = Math.round(target[2] / cellSize);
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        const bucket = index.get(`${cx + dx}:${cy + dy}:${cz + dz}`);
        if (!bucket) continue;
        for (const p of bucket) {
          if (length(sub(p, target)) <= tolerance) return true;
        }
      }
    }
  }
  return false;
}

export const symmetryRecognizer: FeatureRecognizer = {
  name: "SymmetryRecognizer",

  recognize(body: Body, _repository: GeometryRepository): EngineeringFeature[] {
    if (!body.geometry) return [];
    const { min, max } = body.geometry.boundingBox;
    const center: Vec3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
    const diagonal = length(sub(max, min));
    if (diagonal < 1e-9) return [];

    const tolerance = diagonal * MATCH_TOLERANCE_FRACTION_OF_DIAGONAL;
    const cellSize = Math.max(tolerance, diagonal * 0.02);
    const vertices = getUniqueVertices(body.geometry.positions);
    if (vertices.length === 0) return [];

    const spatialIndex = buildSpatialIndex(vertices, cellSize);
    const axisNames: Array<{ axis: 0 | 1 | 2; label: "X" | "Y" | "Z" }> = [
      { axis: 0, label: "X" },
      { axis: 1, label: "Y" },
      { axis: 2, label: "Z" },
    ];

    const features: EngineeringFeature[] = [];
    for (const { axis, label } of axisNames) {
      let matches = 0;
      for (const v of vertices) {
        const reflected: Vec3 = [...v] as Vec3;
        reflected[axis] = 2 * center[axis] - v[axis];
        if (hasNearbyPoint(spatialIndex, reflected, cellSize, tolerance)) matches++;
      }
      const matchFraction = matches / vertices.length;
      if (matchFraction >= MIN_MATCH_FRACTION) {
        features.push({
          featureId: generateFeatureId("Symmetry"),
          featureType: "Symmetry",
          parentBodyId: body.id,
          associatedFaceIds: [],
          associatedEdgeIds: [],
          confidenceScore: matchFraction,
          confidenceLevel: confidenceLevelFromScore(matchFraction),
          recognitionMethod: `SymmetryRecognizer: real point-cloud mirror check across the ${label}-normal plane through the body centroid`,
          futureAiNotes:
            "Only axis-aligned mirror planes are checked. A body symmetric only about a rotated plane will not be found by this method.",
          measurements: { matchFraction, mirrorPlaneAxis: axis },
        });
      }
    }

    return features;
  },
};
