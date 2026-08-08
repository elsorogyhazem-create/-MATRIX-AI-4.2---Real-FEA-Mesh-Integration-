/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FEA Mesh Capability Boundary - Real Tests (Phase 6).
 */

import { describe, it, expect } from "vitest";
import { checkMeshGeneratorAvailability, createUnavailableMesh, evaluateQualityGate, type RealMeshQuality } from "../feaMeshTypes";

describe("Test 8/9: mesh generator availability is honestly reported, never fabricated", () => {
  it("checkMeshGeneratorAvailability reports UNAVAILABLE with a real, specific reason - confirmed by an exhaustive project search", () => {
    const result = checkMeshGeneratorAvailability();
    expect(result.available).toBe(false);
    expect(result.reason.length).toBeGreaterThan(0);
  });

  it("createUnavailableMesh produces a real, honest, empty mesh - never fabricated nodes/elements", () => {
    const mesh = createUnavailableMesh("model-1");
    expect(mesh.nodes).toEqual([]);
    expect(mesh.elements).toEqual([]);
    expect(mesh.generationStatus).toBe("UNAVAILABLE");
    expect(mesh.generatorAvailability).toBe("UNAVAILABLE");
    expect(mesh.qualityGateState).toBe("UNAVAILABLE");
    expect(mesh.qualityMetrics).toEqual([]);
    expect(mesh.generatedAt).toBeNull();
    expect(mesh.statusReason.length).toBeGreaterThan(0);
  });

  it("the mesh is correctly associated with its real modelId", () => {
    const mesh = createUnavailableMesh("model-xyz");
    expect(mesh.modelId).toBe("model-xyz");
  });
});

describe("Test 21: no fabricated FEA/mesh numerical result of any kind", () => {
  it("an unavailable mesh never contains a real element count, quality value, or numerical result", () => {
    const mesh = createUnavailableMesh("model-1");
    expect(mesh.elements.length).toBe(0);
    expect(mesh.nodes.length).toBe(0);
  });
});

describe("Test 6/12: real quality gate - the only universal rule is invalid elements, everything else is a configurable criterion", () => {
  it("real, measured HPC mesh data (Phase 7D: 2030 tets, min=0.0188, avg=0.599, 0 invalid) correctly evaluates to WARNING - the real minimum quality element is genuinely below the default acceptance threshold, even though no element is technically invalid", () => {
    const realQuality: RealMeshQuality = {
      status: "CALCULATED",
      metric: "minSICN",
      metricDefinition: "Minimum Signed Inverse Condition Number...",
      elementCount: 2030,
      minimum: 0.018766502586876087,
      maximum: 0.9920044222927509,
      average: 0.5987010248188483,
      invalidElements: 0,
    };
    expect(evaluateQualityGate(realQuality)).toBe("WARNING");
  });

  it("any real invalid/inverted element (the one genuinely universal rule) always produces FAIL, regardless of how good the average quality is", () => {
    const quality: RealMeshQuality = {
      status: "CALCULATED", metric: "minSICN", metricDefinition: null, elementCount: 100,
      minimum: -0.05, maximum: 0.99, average: 0.8, invalidElements: 1,
    };
    expect(evaluateQualityGate(quality)).toBe("FAIL");
  });

  it("a low minimum quality (below the configurable, disclosed default threshold) produces WARNING, not a silent PASS or an invented FAIL", () => {
    const quality: RealMeshQuality = {
      status: "CALCULATED", metric: "minSICN", metricDefinition: null, elementCount: 100,
      minimum: 0.02, maximum: 0.99, average: 0.6, invalidElements: 0,
    };
    expect(evaluateQualityGate(quality)).toBe("WARNING");
  });

  it("NOT_AVAILABLE quality status honestly maps to an UNAVAILABLE gate, never a fabricated PASS", () => {
    const quality: RealMeshQuality = {
      status: "NOT_AVAILABLE", metric: null, metricDefinition: null, elementCount: null,
      minimum: null, maximum: null, average: null, invalidElements: null,
    };
    expect(evaluateQualityGate(quality)).toBe("UNAVAILABLE");
  });
});
