/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FeatureRecognizer — the plugin interface every recognizer implements.
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * This is THE extensibility point the mission requires ("future versions
 * can recognize Threads, Gear Teeth, Bearings, Welds, Cast Features,
 * Forging Features, Sheet Metal Features, Injection Molding Features
 * without redesigning the architecture"). A future recognizer is just a
 * new object implementing this interface, registered with
 * `FeatureRecognitionEngine` (see `FeatureRecognitionEngine.ts`) — no
 * change to the engine, the repository, or any existing recognizer.
 */

import type { GeometryRepository } from "../geometry/GeometryRepository";
import type { Body } from "../geometry/Body";
import type { EngineeringFeature } from "./featureTypes";

export interface FeatureRecognizer {
  /** A short, stable identifier used in `recognitionMethod` strings and logs. */
  readonly name: string;

  /**
   * Examines a single Body (and, via the repository, its Face/Edge/Vertex
   * children and siblings) and returns zero or more recognized features.
   * Must never throw for a Body it doesn't understand — it should instead
   * return no features (or an explicit "Unknown" feature) for that case.
   */
  recognize(body: Body, repository: GeometryRepository): EngineeringFeature[];
}

let featureIdCounter = 0;

/** Generates a genuinely unique feature ID, following the same
 *  `type:uuid`-style convention as `generateNodeId` in the geometry model. */
export function generateFeatureId(featureType: string): string {
  const uuid =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${(featureIdCounter++).toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return `Feature[${featureType}]:${uuid}`;
}
