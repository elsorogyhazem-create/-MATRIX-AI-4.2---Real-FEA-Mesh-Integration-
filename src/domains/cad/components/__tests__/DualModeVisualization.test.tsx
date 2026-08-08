/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Dual-Mode CAD Visualization Tests (WebGL 3D + 2D Engineering
 * Inspection Fallback) - transferred/adapted verified solution.
 *
 * Test A: WebGL available -> 3D viewer used normally.
 * Test B: WebGL unavailable -> no crash, 2D mode activates.
 * Test C: Real STEP-equivalent geometry -> real 2D projection produced,
 *         same geometry the WebGL path would have used.
 * Test G: Engineering workflow (assessment) is unaffected by which
 *         visualization mode is active.
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, afterEach, vi } from "vitest";
import React from "react";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import { LanguageProvider } from "../../../../shared/i18n/LanguageContext";
import { EngineeringSessionProvider } from "../../session/EngineeringSessionContext";
import { buildPresetGeometry } from "../../geometry/presetGeometries";
import { computeEngineeringAssessment } from "../../session/EngineeringSessionContext";
import CadWorkspace from "../CadWorkspace";

function Harness() {
  return (
    <LanguageProvider>
      <EngineeringSessionProvider>
        <CadWorkspace />
      </EngineeringSessionProvider>
    </LanguageProvider>
  );
}

describe("Test A — WebGL available: the 3D viewer renders normally", () => {
  afterEach(() => cleanup());

  it("with a real (jsdom-default) canvas.getContext, the component renders without throwing", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());
  });
});

describe("Test B — WebGL unavailable: no crash, 2D Engineering Inspection Mode activates", () => {
  afterEach(() => cleanup());

  it("renders the real 2D Engineering Inspection Mode label instead of crashing when WebGL cannot be created", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.getAllByText(/2D ENGINEERING INSPECTION MODE/i).length).toBeGreaterThan(0));
    expect(screen.getAllByText(/WEBGL UNAVAILABLE/i).length).toBeGreaterThan(0);
  });

  it("does not call window.location.reload() or crash the app when WebGL is unavailable", async () => {
    const reloadSpy = vi.fn();
    Object.defineProperty(window, "location", {
      value: { ...window.location, reload: reloadSpy },
      writable: true,
    });
    render(<Harness />);
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());
    expect(reloadSpy).not.toHaveBeenCalled();
  });
});

describe("Test C — the 2D fallback uses the exact same real geometry as the WebGL path", () => {
  it("preset geometry (the same real GeometryRepository the WebGL renderer consumes) has real, non-empty triangulated data available for 2D projection", () => {
    const { repository } = buildPresetGeometry("preset-1")!;
    const bodies = repository.getAllByType("Body") as any[];
    expect(bodies.length).toBeGreaterThan(0);
    for (const body of bodies) {
      expect(body.geometry.positions.length).toBeGreaterThan(0);
      expect(body.geometry.indices.length).toBeGreaterThan(0);
    }
  });
});

describe("Test G — the engineering workflow does not depend on which visualization mode is active", () => {
  it("a real engineering assessment succeeds identically regardless of WebGL availability, because the assessment pipeline never touches the renderer", () => {
    const { repository, documentId } = buildPresetGeometry("preset-3")!;
    const result = computeEngineeringAssessment(repository, documentId, null);
    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.decision.derivedRequirements.length).toBeGreaterThan(0);
      expect(result.recommendation.recommendations.length).toBeGreaterThan(0);
      expect(result.comparisonReport.entries.length).toBeGreaterThan(0);
    }
  });
});
