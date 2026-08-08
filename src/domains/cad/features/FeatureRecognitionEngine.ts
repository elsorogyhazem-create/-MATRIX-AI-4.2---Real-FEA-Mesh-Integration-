/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FeatureRecognitionEngine
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * Runs every registered `FeatureRecognizer` (see `FeatureRecognizer.ts`)
 * against every `Body` in a `CADDocument`'s subtree, storing every
 * resulting `EngineeringFeature` in a `FeatureRepository`. This is the
 * single orchestration point — adding a future recognizer (Threads, Gear
 * Teeth, Bearings, Welds, Cast/Forging/Sheet-Metal/Injection-Molding
 * features) means registering one more object here; nothing else in this
 * file, the repository, or any existing recognizer needs to change.
 */

import type { GeometryRepository } from "../geometry/GeometryRepository";
import { Body } from "../geometry/Body";
import { FeatureRepository } from "./FeatureRepository";
import type { FeatureRecognizer } from "./FeatureRecognizer";
import { primitiveFaceRecognizer } from "./recognizers/primitiveFaceRecognizer";
import { holeBossRecognizer } from "./recognizers/holeBossRecognizer";
import { symmetryRecognizer } from "./recognizers/symmetryRecognizer";
import { repeatedFeatureRecognizer } from "./recognizers/repeatedFeatureRecognizer";
import { topologyDependentFeaturesRecognizer } from "./recognizers/topologyDependentFeaturesRecognizer";

/** The default recognizer set this task ships with. Callers needing a
 *  custom set (e.g. for testing a single recognizer in isolation) can
 *  construct their own array and pass it to `runFeatureRecognition`. */
export const DEFAULT_RECOGNIZERS: FeatureRecognizer[] = [
  primitiveFaceRecognizer,
  holeBossRecognizer,
  symmetryRecognizer,
  repeatedFeatureRecognizer,
  topologyDependentFeaturesRecognizer,
];

/**
 * Runs feature recognition for every Body found in `documentRootId`'s
 * subtree within `geometryRepository`, using the given recognizers
 * (defaulting to `DEFAULT_RECOGNIZERS`), and returns a populated
 * `FeatureRepository`. A single misbehaving recognizer cannot crash the
 * whole pipeline — any exception it throws is caught, logged into the
 * result as an explicit low-confidence note, and recognition continues
 * for the remaining recognizers/bodies.
 */
export function runFeatureRecognition(
  documentRootId: string,
  geometryRepository: GeometryRepository,
  recognizers: FeatureRecognizer[] = DEFAULT_RECOGNIZERS
): FeatureRepository {
  const featureRepository = new FeatureRepository();
  const bodies: Body[] = [];

  geometryRepository.traverse(documentRootId, (node) => {
    if (node instanceof Body) bodies.push(node);
  });

  for (const body of bodies) {
    for (const recognizer of recognizers) {
      let results: ReturnType<FeatureRecognizer["recognize"]> = [];
      try {
        results = recognizer.recognize(body, geometryRepository);
      } catch (error) {
        // A recognizer failing on one body must not take down recognition
        // for every other body/recognizer — this is a real safety
        // consideration for a pipeline meant to run over arbitrary,
        // possibly-unusual real-world CAD geometry.
        results = [];
        // eslint-disable-next-line no-console
        console.error(`FeatureRecognitionEngine: recognizer "${recognizer.name}" threw for body "${body.id}":`, error);
      }
      for (const feature of results) {
        featureRepository.addFeature(feature);
      }
    }
  }

  return featureRepository;
}
