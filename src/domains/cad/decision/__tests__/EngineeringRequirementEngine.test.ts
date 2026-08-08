/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringRequirementEngine — End-to-End Tests
 *
 * Sprint 4 / Task 4 deliverable, extended in Sprint 5 / Task 2 (Engineering
 * Context Integration). Runs the full real pipeline (STEP parse -> geometry
 * model -> feature recognition -> requirement derivation, with and without
 * a real Engineering Context) and verifies: every requirement is traceable
 * to real evidence, insufficient-evidence requirements are always reported
 * (never fabricated), backward compatibility with geometry-only runs is
 * preserved, and Geometry/EngineeringContext evidence streams never
 * overwrite each other.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { importStepFile } from "../../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../../geometry/stepToGeometryModel";
import { GeometryRepository } from "../../geometry/GeometryRepository";
import { Body } from "../../geometry/Body";
import { runFeatureRecognition } from "../../features/FeatureRecognitionEngine";
import { runEngineeringDecisionEngine } from "../EngineeringRequirementEngine";
import type { RequirementName } from "../requirementTypes";
import { createEmptyEngineeringContext, type EngineeringContext } from "../../../materials/engineeringContext";

const FIXTURES_ROOT = path.resolve(
  __dirname,
  "../../../../../node_modules/occt-import-js/test/testfiles"
);
function loadFixture(relativePath: string): Uint8Array {
  return new Uint8Array(fs.readFileSync(path.join(FIXTURES_ROOT, relativePath)));
}

const ALL_REQUIREMENT_NAMES: RequirementName[] = [
  "High Strength",
  "Low Density",
  "High Hardness",
  "Good Machinability",
  "Fatigue Resistance",
  "Wear Resistance",
  "Corrosion Resistance",
  "Heat Resistance",
  "Dimensional Stability",
  "Manufacturability",
];

/** The 4 requirement names for which BOTH a Geometry-side and an
 *  EngineeringContext-side rule exist (Sprint 5 / Task 2). */
const DUAL_SOURCE_NAMES: RequirementName[] = ["High Strength", "Wear Resistance", "Corrosion Resistance", "Heat Resistance"];

async function buildFullPipeline(
  fixturePath: string,
  fileName: string,
  engineeringContext?: EngineeringContext | null
) {
  const buffer = loadFixture(fixturePath);
  const importResult = await importStepFile(buffer, fileName);
  expect(importResult.status).toBe("success");
  const geometryRepository = new GeometryRepository();
  const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);
  const featureRepository = runFeatureRecognition(document.id, geometryRepository);
  const { decisionRepository, requirementRepository } = runEngineeringDecisionEngine(
    document.id,
    geometryRepository,
    featureRepository,
    engineeringContext
  );
  return { document, geometryRepository, featureRepository, decisionRepository, requirementRepository };
}

function realisticContext(): EngineeringContext {
  const ctx = createEmptyEngineeringContext("CTX-TEST");
  ctx.applicationDescription = "Outdoor structural bracket";
  ctx.operatingEnvironment.selected = ["Outdoor", "Marine", "High Humidity"];
  ctx.mechanicalLoading.selected = ["Static", "Vibration", "Fatigue"];
  ctx.thermalConditions = { maxTempC: 200, operatingTempC: 80, thermalCyclingExpected: true, thermalShockExpected: false, heatTransferImportant: false };
  ctx.priorityRanking.orderedPriorities = [
    "High Strength",
    "Corrosion Resistance",
    "Wear Resistance",
    "Heat Resistance",
    "Low Weight",
    "Low Cost",
    "Machinability",
    "Surface Finish",
    "Dimensional Stability",
    "Fatigue Life",
  ];
  return ctx;
}

describe("runEngineeringDecisionEngine — backward compatibility (geometry-only, no Engineering Context)", () => {
  it("produces exactly one EngineeringDecision per Body, covering all 10 requirement types, with dual-source names appearing twice", async () => {
    const { geometryRepository, decisionRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp"
    );
    const bodies: Body[] = [];
    geometryRepository.traverse(geometryRepository.getAllByType("CADDocument")[0].id, (n) => {
      if (n instanceof Body) bodies.push(n);
    });
    expect(decisionRepository.size()).toBe(bodies.length);

    const decision = decisionRepository.getDecisionByBody(bodies[0].id);
    expect(decision).toBeDefined();
    const producedNames = decision!.derivedRequirements.map((r) => r.requirementName);
    for (const name of ALL_REQUIREMENT_NAMES) {
      expect(producedNames).toContain(name);
    }
    // Dual-source names appear exactly twice (once Geometry, once EngineeringContext).
    for (const name of DUAL_SOURCE_NAMES) {
      expect(producedNames.filter((n) => n === name)).toHaveLength(2);
    }
    expect(decision!.derivedRequirements).toHaveLength(14);
  });

  it("without Engineering Context, every context-derived requirement is confidence 0 with an honest reason", async () => {
    const { decisionRepository, geometryRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp",
      null
    );
    const bodyId = geometryRepository.getAllByType("Body")[0].id;
    const decision = decisionRepository.getDecisionByBody(bodyId)!;
    const contextSourced = decision.derivedRequirements.filter((r) => r.decisionSource === "EngineeringContext");
    expect(contextSourced.length).toBe(4);
    for (const req of contextSourced) {
      expect(req.confidence).toBe(0);
      expect(req.evidence.some((e) => e.includes("No Engineering Context"))).toBe(true);
    }
    expect(decision.decisionSources).not.toContain("EngineeringContext");
  });

  it("geometry-only run behavior is unchanged: real geometric evidence still produces a non-zero-confidence Good Machinability requirement", async () => {
    const { decisionRepository, geometryRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp"
    );
    const bodyId = geometryRepository.getAllByType("Body")[0].id;
    const decision = decisionRepository.getDecisionByBody(bodyId)!;
    const machinability = decision.derivedRequirements.find(
      (r) => r.requirementName === "Good Machinability" && r.decisionSource === "Geometry"
    )!;
    expect(machinability.confidence).toBeGreaterThan(0);
    expect(machinability.evidence.length).toBeGreaterThan(0);
    expect(decision.decisionSources).toContain("Geometry");
  });
});

describe("runEngineeringDecisionEngine — real Engineering Context integration", () => {
  it("with a realistic Engineering Context, the 4 dual-source requirements become genuinely evidenced", async () => {
    const context = realisticContext();
    const { decisionRepository, geometryRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp",
      context
    );
    const bodyId = geometryRepository.getAllByType("Body")[0].id;
    const decision = decisionRepository.getDecisionByBody(bodyId)!;

    for (const name of DUAL_SOURCE_NAMES) {
      const contextReq = decision.derivedRequirements.find(
        (r) => r.requirementName === name && r.decisionSource === "EngineeringContext"
      )!;
      expect(contextReq.confidence).toBeGreaterThan(0);
      expect(contextReq.evidence.length).toBeGreaterThan(0);
    }
    expect(decision.decisionSources).toContain("EngineeringContext");
    expect(decision.decisionSources).toContain("Geometry");
  });

  it("Geometry-sourced and EngineeringContext-sourced records for the same requirement name never overwrite each other", async () => {
    const context = realisticContext();
    const { decisionRepository, geometryRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp",
      context
    );
    const bodyId = geometryRepository.getAllByType("Body")[0].id;
    const decision = decisionRepository.getDecisionByBody(bodyId)!;

    for (const name of DUAL_SOURCE_NAMES) {
      const matching = decision.derivedRequirements.filter((r) => r.requirementName === name);
      expect(matching).toHaveLength(2);
      const sources = matching.map((r) => r.decisionSource).sort();
      expect(sources).toEqual(["EngineeringContext", "Geometry"]);
      // Distinct requirement IDs — genuinely separate records, not one merged object.
      expect(matching[0].requirementId).not.toBe(matching[1].requirementId);
    }
  });

  it("geometryEvidence and engineeringContextEvidence are independent, non-overlapping evidence lists", async () => {
    const context = realisticContext();
    const { decisionRepository, geometryRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp",
      context
    );
    const bodyId = geometryRepository.getAllByType("Body")[0].id;
    const decision = decisionRepository.getDecisionByBody(bodyId)!;

    expect(decision.geometryEvidence.length).toBeGreaterThan(0);
    expect(decision.engineeringContextEvidence.length).toBeGreaterThan(0);
    const overlap = decision.geometryEvidence.filter((e) => decision.engineeringContextEvidence.includes(e));
    expect(overlap).toEqual([]);
  });

  it("unknownInformation captures every insufficient-evidence reason across both sources", async () => {
    const context = realisticContext();
    const { decisionRepository, geometryRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp",
      context
    );
    const bodyId = geometryRepository.getAllByType("Body")[0].id;
    const decision = decisionRepository.getDecisionByBody(bodyId)!;
    // High Hardness has no context rule at all, so it remains insufficient evidence.
    const highHardness = decision.derivedRequirements.find((r) => r.requirementName === "High Hardness")!;
    expect(highHardness.confidence).toBe(0);
    expect(decision.unknownInformation.some((u) => u.includes("High Hardness"))).toBe(true);
  });

  it("the new RequirementRepository stores every requirement, queryable by body and by source", async () => {
    const context = realisticContext();
    const { requirementRepository, geometryRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp",
      context
    );
    const bodyId = geometryRepository.getAllByType("Body")[0].id;
    expect(requirementRepository.getRequirementsByBody(bodyId)).toHaveLength(14);
    expect(requirementRepository.getRequirementsBySource("Geometry").length).toBe(10);
    expect(requirementRepository.getRequirementsBySource("EngineeringContext").length).toBe(4);
    expect(requirementRepository.size()).toBe(14);
  });
});

describe("runEngineeringDecisionEngine — evidence traceability (unchanged guarantees)", () => {
  it("Fatigue Resistance is evidenced with real Hole feature IDs when holes exist, and insufficient-evidence otherwise", async () => {
    const { decisionRepository, geometryRepository, featureRepository } = await buildFullPipeline(
      "cube-10x10mm/Cube 10x10.stp",
      "Cube 10x10.stp"
    );
    const bodyId = geometryRepository.getAllByType("Body")[0].id;
    const decision = decisionRepository.getDecisionByBody(bodyId)!;
    const fatigue = decision.derivedRequirements.find((r) => r.requirementName === "Fatigue Resistance")!;
    const realHoles = featureRepository.getFeaturesByBody(bodyId).filter((f) => f.featureType === "Hole");

    if (realHoles.length === 0) {
      expect(fatigue.confidence).toBe(0);
      expect(fatigue.contributingFeatureIds).toEqual([]);
    } else {
      expect(fatigue.confidence).toBeGreaterThan(0);
      expect(fatigue.contributingFeatureIds).toEqual(realHoles.map((f) => f.featureId));
    }
  });

  it("every requirement's contributingFeatureIds reference real, existing features", async () => {
    const { decisionRepository, featureRepository } = await buildFullPipeline(
      "rounded-cube/rounded-cube.step",
      "rounded-cube.step",
      realisticContext()
    );
    for (const decision of decisionRepository.getAllDecisions()) {
      for (const requirement of decision.derivedRequirements) {
        for (const featureId of requirement.contributingFeatureIds) {
          expect(featureRepository.getFeature(featureId)).toBeDefined();
        }
      }
    }
  });

  it("every requirement's contributingGeometryIds reference real, existing geometry nodes", async () => {
    const { decisionRepository, geometryRepository } = await buildFullPipeline(
      "rounded-cube/rounded-cube.step",
      "rounded-cube.step",
      realisticContext()
    );
    for (const decision of decisionRepository.getAllDecisions()) {
      for (const requirement of decision.derivedRequirements) {
        for (const geomId of requirement.contributingGeometryIds) {
          expect(geometryRepository.getNode(geomId)).toBeDefined();
        }
      }
    }
  });

  it("futureMaterialCandidates is always an explicit empty placeholder in this phase", async () => {
    const { decisionRepository } = await buildFullPipeline("cube-10x10mm/Cube 10x10.stp", "Cube 10x10.stp", realisticContext());
    for (const decision of decisionRepository.getAllDecisions()) {
      expect(decision.futureMaterialCandidates).toEqual([]);
    }
  });

  it("every requirementId and decisionId is genuinely unique", async () => {
    const { decisionRepository } = await buildFullPipeline("rounded-cube/rounded-cube.step", "rounded-cube.step", realisticContext());
    const decisionIds = decisionRepository.getAllDecisions().map((d) => d.decisionId);
    expect(new Set(decisionIds).size).toBe(decisionIds.length);

    const requirementIds = decisionRepository.getAllDecisions().flatMap((d) => d.derivedRequirements.map((r) => r.requirementId));
    expect(new Set(requirementIds).size).toBe(requirementIds.length);
  });

  it("a throwing rule does not crash decision-making for other rules", async () => {
    const buffer = loadFixture("cube-10x10mm/Cube 10x10.stp");
    const importResult = await importStepFile(buffer, "Cube 10x10.stp");
    const geometryRepository = new GeometryRepository();
    const document = buildGeometryDocumentFromStepImport(importResult, geometryRepository);
    const featureRepository = runFeatureRecognition(document.id, geometryRepository);

    const brokenRule = {
      name: "BrokenRule",
      requirementName: "Manufacturability" as const,
      evaluate: () => {
        throw new Error("deliberate test failure");
      },
    };
    const { goodMachinabilityRule } = await import("../rules/goodMachinabilityRule");

    expect(() =>
      runEngineeringDecisionEngine(document.id, geometryRepository, featureRepository, null, [brokenRule, goodMachinabilityRule])
    ).not.toThrow();
  });
});
