/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Classification
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * Computes real, deterministic statistics about an imported CAD document
 * — Geometry Statistics, Feature Statistics, Manufacturing Complexity
 * Indicators, Feature Distribution, Body Statistics — purely from the
 * GeometryRepository and FeatureRepository built by this task. No AI, no
 * external model call, no estimation: every number here is directly
 * counted, summed, or derived by simple arithmetic from real data already
 * computed earlier in the pipeline.
 */

import type { GeometryRepository } from "../geometry/GeometryRepository";
import type { FeatureRepository } from "./FeatureRepository";
import { Body } from "../geometry/Body";
import { Face } from "../geometry/Face";
import type { FeatureType } from "./featureTypes";

export interface GeometryStatistics {
  bodyCount: number;
  faceCount: number;
  totalTriangleCount: number;
  totalVertexCount: number;
}

export interface FeatureStatistics {
  totalFeaturesRecognized: number;
  knownFeatureCount: number;
  unknownFeatureCount: number;
  /** knownFeatureCount / totalFeaturesRecognized, or 0 if none recognized. */
  recognitionRate: number;
}

export interface ManufacturingComplexityIndicators {
  /** A simple, transparent, real (non-AI) complexity proxy: total face
   *  count across all bodies, weighted slightly by how many distinct
   *  primitive surface types appear (more surface-type variety generally
   *  implies more complex machining setups). This is intentionally a
   *  simple, explainable formula — not a black-box score. */
  faceCountComplexityScore: number;
  distinctSurfaceTypeCount: number;
  holeCount: number;
  bossCount: number;
}

export interface BodyStatistics {
  bodyId: string;
  bodyName: string;
  faceCount: number;
  triangleCount: number;
  vertexCount: number;
  featureCount: number;
}

export interface EngineeringClassificationReport {
  geometryStatistics: GeometryStatistics;
  featureStatistics: FeatureStatistics;
  manufacturingComplexityIndicators: ManufacturingComplexityIndicators;
  featureDistribution: Partial<Record<FeatureType, number>>;
  bodyStatistics: BodyStatistics[];
}

export function classifyEngineeringDocument(
  documentRootId: string,
  geometryRepository: GeometryRepository,
  featureRepository: FeatureRepository
): EngineeringClassificationReport {
  const bodies: Body[] = [];
  geometryRepository.traverse(documentRootId, (node) => {
    if (node instanceof Body) bodies.push(node);
  });

  const bodyStatistics: BodyStatistics[] = bodies.map((body) => {
    const faces = geometryRepository.getChildren(body.id).filter((n): n is Face => n instanceof Face);
    const triangleCount = body.geometry ? body.geometry.indices.length / 3 : 0;
    const vertexCount = body.geometry ? body.geometry.positions.length / 3 : 0;
    return {
      bodyId: body.id,
      bodyName: body.name,
      faceCount: faces.length,
      triangleCount,
      vertexCount,
      featureCount: featureRepository.getFeaturesByBody(body.id).length,
    };
  });

  const geometryStatistics: GeometryStatistics = {
    bodyCount: bodies.length,
    faceCount: bodyStatistics.reduce((s, b) => s + b.faceCount, 0),
    totalTriangleCount: bodyStatistics.reduce((s, b) => s + b.triangleCount, 0),
    totalVertexCount: bodyStatistics.reduce((s, b) => s + b.vertexCount, 0),
  };

  const allFeatures = bodies.flatMap((b) => featureRepository.getFeaturesByBody(b.id));
  const unknownFeatureCount = allFeatures.filter((f) => f.featureType === "Unknown").length;
  const knownFeatureCount = allFeatures.length - unknownFeatureCount;

  const featureStatistics: FeatureStatistics = {
    totalFeaturesRecognized: allFeatures.length,
    knownFeatureCount,
    unknownFeatureCount,
    recognitionRate: allFeatures.length > 0 ? knownFeatureCount / allFeatures.length : 0,
  };

  const featureDistribution: Partial<Record<FeatureType, number>> = {};
  for (const feature of allFeatures) {
    featureDistribution[feature.featureType] = (featureDistribution[feature.featureType] ?? 0) + 1;
  }

  const surfaceTypes: FeatureType[] = ["Planar", "Spherical", "Cylindrical", "Conical"];
  const distinctSurfaceTypeCount = surfaceTypes.filter((t) => (featureDistribution[t] ?? 0) > 0).length;

  const manufacturingComplexityIndicators: ManufacturingComplexityIndicators = {
    faceCountComplexityScore: geometryStatistics.faceCount * (1 + distinctSurfaceTypeCount * 0.1),
    distinctSurfaceTypeCount,
    holeCount: featureDistribution["Hole"] ?? 0,
    bossCount: featureDistribution["Boss"] ?? 0,
  };

  return {
    geometryStatistics,
    featureStatistics,
    manufacturingComplexityIndicators,
    featureDistribution,
    bodyStatistics,
  };
}
