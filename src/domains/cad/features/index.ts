/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Feature Recognition Layer — Public Interface
 *
 * Sprint 4 / Task 3 deliverable.
 */

export type { FeatureType, ConfidenceLevel, EngineeringFeature } from "./featureTypes";
export { confidenceLevelFromScore } from "./featureTypes";
export { FeatureRepository } from "./FeatureRepository";
export type { FeatureRecognizer } from "./FeatureRecognizer";
export { generateFeatureId } from "./FeatureRecognizer";
export { classifyFace } from "./faceClassifier";
export type { FaceClassificationResult } from "./faceClassifier";
export { runFeatureRecognition, DEFAULT_RECOGNIZERS } from "./FeatureRecognitionEngine";
export { classifyEngineeringDocument } from "./engineeringClassification";
export type {
  EngineeringClassificationReport,
  GeometryStatistics,
  FeatureStatistics,
  ManufacturingComplexityIndicators,
  BodyStatistics,
} from "./engineeringClassification";
export { primitiveFaceRecognizer } from "./recognizers/primitiveFaceRecognizer";
export { holeBossRecognizer } from "./recognizers/holeBossRecognizer";
export { symmetryRecognizer } from "./recognizers/symmetryRecognizer";
export { repeatedFeatureRecognizer } from "./recognizers/repeatedFeatureRecognizer";
export { topologyDependentFeaturesRecognizer } from "./recognizers/topologyDependentFeaturesRecognizer";
