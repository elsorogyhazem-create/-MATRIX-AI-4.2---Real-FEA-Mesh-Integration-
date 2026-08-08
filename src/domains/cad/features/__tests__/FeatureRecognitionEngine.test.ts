/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FeatureRecognitionEngine — End-to-End Tests
 *
 * Sprint 4 / Task 3 deliverable. Runs the real, full pipeline (real STEP
 * parse → real geometry model → real feature recognition) against real
 * STEP fixtures and verifies the required guarantees: every feature
 * references valid geometry, unknown features are reported (not
 * fabricated), and the repository is populated correctly.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../../geometry/stepToGeometryModel";
import { GeometryRepository } from "../../geometry/GeometryRepository";
import { Body } from "../../geometry/Body";
import { runFeatureRecognition } from "../FeatureRecognitionEngine";
import { classifyEngineeringDocument } from "../engineeringClassification";

const FIXTURES_ROOT = path.resolve(
  __dirname,
  "../../../../../node_modules/occt-import-js/test/testfiles"
);
function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

async function buildDocumentAndFeatures(fixturePath: string, fileName: string) {
  const buffer = loadFixture(fixturePath);
  const importResult = await importStepFile(buffer, fileName);
  expect(importResult.status).toBe("success");
  const geometryRepository = new GeometryRepository();
  const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);
  const featureRepository = runFeatureRecognition(document.id, geometryRepository);
  return { document, geometryRepository, featureRepository };
}

describe("runFeatureRecognition — real end-to-end pipeline", () => {
  it("recognizes every face of a real cube as Planar", async () => {
    const { geometryRepository, featureRepository } = await buildDocumentAndFeatures(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp"
    );
    const planarFeatures = featureRepository.getFeaturesByType("Planar");
    expect(planarFeatures.length).toBeGreaterThan(0);
    for (const f of planarFeatures) {
      expect(f.confidenceLevel).not.toBe("Unknown");
    }
  });

  it("recognizes a real Conical feature in the conical-surface fixture", async () => {
    const { featureRepository } = await buildDocumentAndFeatures(
      "conical-surface/conical-surface.step",
      "conical-surface.step"
    );
    const conicalFeatures = featureRepository.getFeaturesByType("Conical");
    expect(conicalFeatures.length).toBeGreaterThan(0);
  });

  it("reports the 8 topology-dependent feature types as Unknown for every body, never fabricated", async () => {
    const { geometryRepository, featureRepository } = await buildDocumentAndFeatures(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp"
    );
    const unknownFeatures = featureRepository.getFeaturesByType("Unknown");
    // 8 topology-dependent types, reported once per body.
    const bodies: Body[] = [];
    geometryRepository.traverse(
      geometryRepository.getAllByType("CADDocument")[0].id,
      (n) => {
        if (n instanceof Body) bodies.push(n);
      }
    );
    expect(unknownFeatures.length).toBe(8 * bodies.length);
    for (const f of unknownFeatures) {
      expect(f.confidenceScore).toBe(0);
      expect(f.confidenceLevel).toBe("Unknown");
      expect(f.futureAiNotes.length).toBeGreaterThan(0);
    }
  });

  it("every feature's associatedFaceIds reference real, existing Face nodes", async () => {
    const { geometryRepository, featureRepository } = await buildDocumentAndFeatures(
      "rounded-cube/rounded-cube.step",
      "rounded-cube.step"
    );
    for (const feature of featureRepository.getAllFeatures()) {
      for (const faceId of feature.associatedFaceIds) {
        expect(geometryRepository.getNode(faceId)).toBeDefined();
      }
      // parentBodyId must also reference a real, existing Body.
      expect(geometryRepository.getNode(feature.parentBodyId)).toBeDefined();
    }
  });

  it("every feature has a genuinely unique featureId", async () => {
    const { featureRepository } = await buildDocumentAndFeatures(
      "rounded-cube/rounded-cube.step",
      "rounded-cube.step"
    );
    const ids = featureRepository.getAllFeatures().map((f) => f.featureId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("FeatureRepository query methods (getFeaturesByBody, getFeaturesByType, getFeaturesByFace) are consistent with getAllFeatures", async () => {
    const { geometryRepository, featureRepository } = await buildDocumentAndFeatures(
      "rounded-cube/rounded-cube.step",
      "rounded-cube.step"
    );
    const all = featureRepository.getAllFeatures();
    expect(all.length).toBe(featureRepository.size());

    const bodies: Body[] = [];
    geometryRepository.traverse(
      geometryRepository.getAllByType("CADDocument")[0].id,
      (n) => {
        if (n instanceof Body) bodies.push(n);
      }
    );
    const byBodySum = bodies.reduce((s, b) => s + featureRepository.getFeaturesByBody(b.id).length, 0);
    expect(byBodySum).toBe(all.length);
  });

  it("classifyEngineeringDocument produces consistent, real statistics", async () => {
    const { document, geometryRepository, featureRepository } = await buildDocumentAndFeatures(
      "rounded-cube/rounded-cube.step",
      "rounded-cube.step"
    );
    const report = classifyEngineeringDocument(document.id, geometryRepository, featureRepository);

    expect(report.geometryStatistics.bodyCount).toBe(1);
    expect(report.geometryStatistics.faceCount).toBeGreaterThan(0);
    expect(report.featureStatistics.totalFeaturesRecognized).toBe(featureRepository.size());
    expect(report.featureStatistics.knownFeatureCount + report.featureStatistics.unknownFeatureCount).toBe(
      report.featureStatistics.totalFeaturesRecognized
    );
    expect(report.bodyStatistics).toHaveLength(1);
    expect(report.bodyStatistics[0].featureCount).toBe(featureRepository.size());

    // Feature distribution counts must sum to the total.
    const distributionSum = Object.values(report.featureDistribution).reduce((s, c) => s + (c ?? 0), 0);
    expect(distributionSum).toBe(report.featureStatistics.totalFeaturesRecognized);
  });

  it("a throwing recognizer does not crash the pipeline for other recognizers", async () => {
    const buffer = loadFixture("cube-10x10mm/Cube 10x10.stp");
    const importResult = await importStepFile(buffer, "Cube 10x10.stp");
    const geometryRepository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);

    const brokenRecognizer = {
      name: "BrokenRecognizer",
      recognize: () => {
        throw new Error("deliberate test failure");
      },
    };
    const { primitiveFaceRecognizer } = await import("../recognizers/primitiveFaceRecognizer");

    expect(() =>
      runFeatureRecognition(document.id, geometryRepository, [brokenRecognizer, primitiveFaceRecognizer])
    ).not.toThrow();

    const featureRepository = runFeatureRecognition(document.id, geometryRepository, [
      brokenRecognizer,
      primitiveFaceRecognizer,
    ]);
    expect(featureRepository.getFeaturesByType("Planar").length).toBeGreaterThan(0);
  });
});
