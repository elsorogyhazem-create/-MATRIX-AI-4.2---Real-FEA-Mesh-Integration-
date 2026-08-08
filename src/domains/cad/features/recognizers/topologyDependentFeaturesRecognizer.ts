/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * TopologyDependentFeaturesRecognizer
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * HONEST SCOPE BOUNDARY: Fillets, Chamfers, Pockets, Slots, Revolved
 * Features, Extruded Features, Thin Walls, and Ribs all fundamentally
 * require FACE-ADJACENCY information (which faces touch which other
 * faces, and along which edges) to distinguish reliably from a simple
 * Cylindrical/Planar face in isolation. For example: a small-radius
 * Cylindrical face is a Fillet if it smoothly blends two larger
 * differently-oriented faces, but the SAME small-radius Cylindrical face
 * in isolation is indistinguishable from a small functional hole or pin
 * boundary without knowing what it connects to.
 *
 * As documented honestly in Task 2 (`Edge.ts`/`Vertex.ts`), this
 * platform's current geometry model does not yet populate real
 * topological edges or a face-adjacency graph — occt-import-js's
 * triangulated-mesh API doesn't expose that information directly. Rather
 * than guess at these eight feature types using an unreliable proxy
 * (which would violate the mission's explicit "never guess" rule), this
 * recognizer explicitly reports every one of them as "Unknown" with a
 * clear, specific note — for every Body, once — so the requested feature
 * vocabulary is fully accounted for without a single fabricated result.
 *
 * This recognizer is deliberately trivial and will be DELETED (not
 * extended) once real adjacency data is available and dedicated,
 * confident recognizers can be written for these types — see
 * docs/FEATURE_RECOGNITION_ARCHITECTURE.md, "Future Extension Points."
 */

import type { FeatureRecognizer } from "../FeatureRecognizer";
import { generateFeatureId } from "../FeatureRecognizer";
import type { Body } from "../../geometry/Body";
import type { GeometryRepository } from "../../geometry/GeometryRepository";
import type { EngineeringFeature, FeatureType } from "../featureTypes";

const TOPOLOGY_DEPENDENT_TYPES: FeatureType[] = [
  "Fillet",
  "Chamfer",
  "Pocket",
  "Slot",
  "Revolved",
  "Extruded",
  "ThinWall",
  "Rib",
];

export const topologyDependentFeaturesRecognizer: FeatureRecognizer = {
  name: "TopologyDependentFeaturesRecognizer",

  recognize(body: Body, _repository: GeometryRepository): EngineeringFeature[] {
    return TOPOLOGY_DEPENDENT_TYPES.map((requestedType) => ({
      featureId: generateFeatureId("Unknown"),
      featureType: "Unknown" as const,
      parentBodyId: body.id,
      associatedFaceIds: [],
      associatedEdgeIds: [],
      confidenceScore: 0,
      confidenceLevel: "Unknown" as const,
      recognitionMethod: `TopologyDependentFeaturesRecognizer: cannot recognize ${requestedType} — requires a face-adjacency graph not available from the current triangulated-mesh geometry model`,
      futureAiNotes: `Requested feature type "${requestedType}" was NOT evaluated with a fabricated guess. Populate real Edge/face-adjacency topology (see docs/GEOMETRY_MODEL_ARCHITECTURE.md, "Future Extension Points") to enable a dedicated, confident recognizer for this type.`,
      measurements: {},
    }));
  },
};
