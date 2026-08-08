/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * PrimitiveFaceRecognizer
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * Wraps the real geometric classifier in `faceClassifier.ts` and produces
 * one `EngineeringFeature` per Face child of a Body — Planar, Spherical,
 * Cylindrical, Conical, or Unknown, exactly as genuinely computed.
 */

import type { FeatureRecognizer } from "../FeatureRecognizer";
import { generateFeatureId } from "../FeatureRecognizer";
import type { Body } from "../../geometry/Body";
import type { GeometryRepository } from "../../geometry/GeometryRepository";
import { Face } from "../../geometry/Face";
import { classifyFace } from "../faceClassifier";
import { confidenceLevelFromScore, type EngineeringFeature } from "../featureTypes";

export const primitiveFaceRecognizer: FeatureRecognizer = {
  name: "PrimitiveFaceRecognizer",

  recognize(body: Body, repository: GeometryRepository): EngineeringFeature[] {
    const faceChildren = repository.getChildren(body.id).filter((n): n is Face => n instanceof Face);
    if (faceChildren.length === 0) return [];

    return faceChildren.map((face) => {
      const result = classifyFace(body, face);
      const featureType = result.type; // "Planar" | "Spherical" | "Cylindrical" | "Conical" | "Unknown"

      return {
        featureId: generateFeatureId(featureType),
        featureType,
        parentBodyId: body.id,
        associatedFaceIds: [face.id],
        associatedEdgeIds: [],
        confidenceScore: result.confidence,
        confidenceLevel: confidenceLevelFromScore(result.confidence),
        recognitionMethod: result.method,
        futureAiNotes:
          featureType === "Unknown"
            ? "No primitive surface type (planar/spherical/cylindrical/conical) fit this face within tolerance. May be a free-form/NURBS surface, a torus, or a very small/noisy triangulated patch."
            : "",
        measurements: result.measurements,
      };
    });
  },
};
