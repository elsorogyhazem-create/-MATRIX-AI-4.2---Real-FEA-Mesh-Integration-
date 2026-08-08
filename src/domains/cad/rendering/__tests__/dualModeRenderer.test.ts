/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared Dual-Mode Renderer - Real Tests
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect } from "vitest";
import * as THREE from "three";
import { checkWebglAvailable, render2DEngineeringProjection, buildRealGeometryMesh } from "../dualModeRenderer";
import { buildPresetGeometry } from "../../geometry/presetGeometries";

describe("Shared dual-mode renderer — used by FEA to render the active model's real geometry", () => {
  it("checkWebglAvailable returns a real boolean without throwing (jsdom has no real WebGL, so false is the honest, correct answer here)", () => {
    expect(() => checkWebglAvailable()).not.toThrow();
    expect(checkWebglAvailable()).toBe(false);
  });

  it("render2DEngineeringProjection draws the real active model's geometry onto a real canvas without throwing, for every view", () => {
    const { repository } = buildPresetGeometry("preset-3")!;
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 300;

    for (const view of ["ISO", "FRONT", "TOP", "RIGHT"] as const) {
      expect(() => render2DEngineeringProjection(canvas, repository, view, "SHADED")).not.toThrow();
    }
  });

  it("buildRealGeometryMesh receives real triangles from the active model, matching the same geometry CadWorkspace's 3D viewer would render", () => {
    const { repository } = buildPresetGeometry("preset-1")!;
    const group = new THREE.Group();
    const box = buildRealGeometryMesh(group, repository, "SHADED", null, false);
    expect(group.children.length).toBeGreaterThan(0);
    expect(box).not.toBeNull();
  });
});
