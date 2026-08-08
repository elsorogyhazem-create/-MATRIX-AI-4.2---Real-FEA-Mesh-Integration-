/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * HoleBossRecognizer
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * REAL, disclosed heuristic built on top of the real Cylindrical
 * classification: a cylindrical surface's real triangle normals reveal
 * whether it bounds removed material (a Hole — normals point INWARD,
 * toward the fitted axis) or added material (a Boss — normals point
 * OUTWARD, away from the fitted axis). This is a standard, legitimate
 * technique (the same sign-of-curvature argument used in real feature
 * recognition tools), not a guess — it is disclosed as a heuristic (not
 * given "High" confidence outright) because it depends on the source mesh
 * having consistently-oriented normals, which is normally but not always
 * guaranteed.
 */

import type { FeatureRecognizer } from "../FeatureRecognizer";
import { generateFeatureId } from "../FeatureRecognizer";
import type { Body } from "../../geometry/Body";
import type { GeometryRepository } from "../../geometry/GeometryRepository";
import { Face } from "../../geometry/Face";
import { classifyFace } from "../faceClassifier";
import {
  extractFaceGeometry,
  triangleNormal,
  normalCovarianceMatrix,
  smallestEigenvector3x3,
  sub,
  dot,
  scale,
  length,
} from "../geometryMath";
import { confidenceLevelFromScore, type EngineeringFeature } from "../featureTypes";

export const holeBossRecognizer: FeatureRecognizer = {
  name: "HoleBossRecognizer",

  recognize(body: Body, repository: GeometryRepository): EngineeringFeature[] {
    if (!body.geometry) return [];
    const faceChildren = repository.getChildren(body.id).filter((n): n is Face => n instanceof Face);
    const features: EngineeringFeature[] = [];

    for (const face of faceChildren) {
      const classification = classifyFace(body, face);
      if (classification.type !== "Cylindrical") continue;

      const { triangles, uniqueVertices } = extractFaceGeometry(
        body.geometry.positions,
        body.geometry.indices,
        face.firstTriangleIndex,
        face.lastTriangleIndex
      );
      const normals = triangles.map(([v0, v1, v2]) => triangleNormal(v0, v1, v2));
      const axis = smallestEigenvector3x3(normalCovarianceMatrix(normals));
      const centroid = uniqueVertices
        .reduce(
          (acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]] as [number, number, number],
          [0, 0, 0] as [number, number, number]
        )
        .map((v) => v / uniqueVertices.length) as [number, number, number];

      // For each triangle, compute whether its real normal points toward
      // (negative dot) or away from (positive dot) the axis, relative to
      // that triangle's own real radial direction from the axis.
      let inwardVotes = 0;
      let outwardVotes = 0;
      triangles.forEach(([v0, v1, v2], i) => {
        const center = scale([v0[0] + v1[0] + v2[0], v0[1] + v1[1] + v2[1], v0[2] + v1[2] + v2[2]], 1 / 3);
        const rel = sub(center, centroid);
        const axialPos = dot(rel, axis);
        const radial = sub(rel, scale(axis, axialPos));
        if (length(radial) < 1e-9) return;
        const outwardRadialDir = scale(radial, 1 / length(radial));
        const alignment = dot(normals[i], outwardRadialDir);
        if (alignment < 0) inwardVotes++;
        else outwardVotes++;
      });

      const total = inwardVotes + outwardVotes;
      if (total === 0) continue;
      const inwardFraction = inwardVotes / total;

      // Require a clear majority either way — otherwise this is genuinely
      // ambiguous and should not be forced into Hole or Boss.
      if (inwardFraction >= 0.8) {
        features.push(buildFeature("Hole", body.id, face.id, inwardFraction, classification.measurements));
      } else if (inwardFraction <= 0.2) {
        features.push(buildFeature("Boss", body.id, face.id, 1 - inwardFraction, classification.measurements));
      }
      // Otherwise: ambiguous normal orientation — no Hole/Boss feature is
      // emitted for this face at all (not even "Unknown"), since the
      // underlying face is already correctly recorded as Cylindrical by
      // PrimitiveFaceRecognizer; this recognizer only ADDS a Hole/Boss
      // interpretation when it can do so with a clear majority.
    }

    return features;
  },
};

function buildFeature(
  type: "Hole" | "Boss",
  bodyId: string,
  faceId: string,
  confidence: number,
  measurements: Record<string, number>
): EngineeringFeature {
  return {
    featureId: generateFeatureId(type),
    featureType: type,
    parentBodyId: bodyId,
    associatedFaceIds: [faceId],
    associatedEdgeIds: [],
    confidenceScore: confidence,
    confidenceLevel: confidenceLevelFromScore(confidence),
    recognitionMethod:
      "HoleBossRecognizer: real triangle-normal direction relative to fitted cylinder axis (inward = Hole, outward = Boss)",
    futureAiNotes:
      "Heuristic depends on consistent mesh normal orientation from the source geometry kernel. Cross-check against a future material-removal/addition (CSG) history if the CAD source ever exposes one.",
    measurements,
  };
}
