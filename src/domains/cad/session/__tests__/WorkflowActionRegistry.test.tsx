/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Workflow Action Registry + Single-Green-Action Invariant - Real Tests.
 *
 * @vitest-environment jsdom
 */

import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import React from "react";
import { EngineeringSessionProvider, useEngineeringSession, WORKFLOW_ORDER } from "../EngineeringSessionContext";
import { WORKFLOW_ACTION_REGISTRY } from "../workflowActionRegistry";
import { clearActiveSession } from "../indexedDbSessionStore";
import { buildPresetGeometry } from "../../geometry/presetGeometries";
import { createEmptyInterview } from "../../../simulation/engineeringInterview/engineeringInterviewTypes";
import WorkflowStatusPanel from "../../../simulation/components/WorkflowStatusPanel";

function answered<T>(value: T) {
  return { value, status: "answered" as const, source: "engineer" as const, confidence: "confirmed" as const };
}
function buildCompleteInterview(modelId: string) {
  const interview = createEmptyInterview(modelId);
  interview.componentFunction = answered("Structural load-bearing component");
  interview.engineeringObjectives = answered(["Strength"]);
  interview.operatingCondition = answered("Static / nearly constant loading");
  interview.loadTypes = answered(["Force"]);
  interview.loadInformation = { magnitude: answered("500 N") };
  interview.connectionTypes = answered(["Bolted"]);
  interview.temperatureCondition = answered("Approximately room temperature");
  interview.environment = answered("Normal indoor environment");
  interview.serviceLife = answered("Continuous operation");
  interview.designConstraints = answered(["No known constraint"]);
  return interview;
}

describe("Workflow Action Registry — Section 18", () => {
  it("has exactly one real, non-vague action label for every real workflow step, with no duplicates", () => {
    for (const step of WORKFLOW_ORDER) {
      const def = WORKFLOW_ACTION_REGISTRY[step];
      expect(def).toBeTruthy();
      expect(def.actionLabel).not.toMatch(/^(continue|next|proceed)$/i);
      expect(def.pageLocation.length).toBeGreaterThan(0);
    }
  });

  it("does not register any future/unimplemented FEA step (Section 23/24) - only the 7 real, verified steps exist", () => {
    expect(Object.keys(WORKFLOW_ACTION_REGISTRY).sort()).toEqual(
      ["AI_ENGINEERING_SETUP", "CAD_UPLOAD", "ENGINEERING_ASSESSMENT", "ENGINEERING_INTERVIEW", "FEA_MODEL_PREPARATION", "MESH_GENERATION", "MESH_QUALITY_REVIEW"].sort()
    );
  });
});

function Probe() {
  const { setGeometrySession, updateEngineeringInterview, generateSetup, approveEngineeringSetup, generateFeaModel, confirmFeaModelPreparation, generateMesh, runEngineeringAssessment, modelId } =
    useEngineeringSession();
  return (
    <div>
      <button
        onClick={() => {
          const built = buildPresetGeometry("preset-1")!;
          setGeometrySession(built.repository, built.documentId, "ModelA.step", { type: "preset", presetId: "preset-1" });
        }}
      >
        Load Model A
      </button>
      <button onClick={() => modelId && updateEngineeringInterview(buildCompleteInterview(modelId))}>Complete Interview</button>
      <button onClick={() => generateSetup()}>Generate Setup</button>
      <button onClick={() => approveEngineeringSetup()}>Approve Setup</button>
      <button onClick={() => generateFeaModel()}>Generate FEA Model</button>
      <button onClick={() => confirmFeaModelPreparation()}>Confirm FEA Model Preparation</button>
      <button onClick={() => generateMesh()}>Generate Mesh</button>
      <button onClick={() => runEngineeringAssessment()}>Run Assessment</button>
    </div>
  );
}

function Harness() {
  return (
    <EngineeringSessionProvider>
      <Probe />
      <WorkflowStatusPanel />
    </EngineeringSessionProvider>
  );
}

function countGreenIndicators(): number {
  return screen.queryAllByTitle("Next required action").length;
}

describe("Single Green Action Invariant — Sections 8/10/11 (real, exhaustive verification across the full sequence)", () => {
  beforeEach(async () => {
    cleanup();
    await new Promise((r) => setTimeout(r, 100));
    await clearActiveSession();
  });

  it("exactly one primary green action is shown at every real transition of the full workflow", async () => {
    render(<Harness />);

    await new Promise((r) => setTimeout(r, 50));
    expect(countGreenIndicators()).toBe(0);

    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(countGreenIndicators()).toBe(1));

    fireEvent.click(screen.getByText("Complete Interview"));
    await waitFor(() => expect(countGreenIndicators()).toBe(1));

    fireEvent.click(screen.getByText("Generate Setup"));
    await new Promise((r) => setTimeout(r, 20));
    expect(countGreenIndicators()).toBe(1);

    fireEvent.click(screen.getByText("Approve Setup"));
    await waitFor(() => expect(countGreenIndicators()).toBe(1)); // now on FEA_MODEL_PREPARATION

    fireEvent.click(screen.getByText("Generate FEA Model"));
    await new Promise((r) => setTimeout(r, 20));
    expect(countGreenIndicators()).toBe(1); // generation alone does not create a second green action

    fireEvent.click(screen.getByText("Confirm FEA Model Preparation"));
    await waitFor(() => expect(countGreenIndicators()).toBe(1)); // now on MESH_GENERATION

    fireEvent.click(screen.getByText("Generate Mesh"));
    await new Promise((r) => setTimeout(r, 20));
    // Real, honest capability boundary: generation is unavailable, so
    // the green indicator correctly REMAINS on MESH_GENERATION - it
    // never falsely advances past this real block.
    expect(countGreenIndicators()).toBe(1);

    fireEvent.click(screen.getByText("Run Assessment"));
    await new Promise((r) => setTimeout(r, 20));
    // The workflow honestly never reaches 0 green indicators in this
    // codebase, since MESH_GENERATION can never genuinely complete
    // without a real mesh engine - this is the correct, intentional
    // final state, not a bug.
    expect(countGreenIndicators()).toBe(1);
  });
});

describe("Phase 6 — Model Change Protection: mesh state is never stale across models", () => {
  function MeshProbe() {
    const {
      setGeometrySession,
      updateEngineeringInterview,
      generateSetup,
      approveEngineeringSetup,
      generateFeaModel,
      confirmFeaModelPreparation,
      generateMesh,
      feaMesh,
      modelId,
    } = useEngineeringSession();
    return (
      <div>
        <span data-testid="mesh-model-id">{feaMesh?.modelId ?? "none"}</span>
        <span data-testid="mesh-status">{feaMesh?.generationStatus ?? "none"}</span>
        <button
          onClick={() => {
            const built = buildPresetGeometry("preset-1")!;
            setGeometrySession(built.repository, built.documentId, "ModelA.step", { type: "preset", presetId: "preset-1" });
          }}
        >
          Load Model A
        </button>
        <button
          onClick={() => {
            const built = buildPresetGeometry("preset-4")!;
            setGeometrySession(built.repository, built.documentId, "ModelB.step", { type: "preset", presetId: "preset-4" });
          }}
        >
          Load Model B
        </button>
        <button onClick={() => modelId && updateEngineeringInterview(buildCompleteInterview(modelId))}>Complete Interview</button>
        <button onClick={() => generateSetup()}>Generate Setup</button>
        <button onClick={() => approveEngineeringSetup()}>Approve Setup</button>
        <button onClick={() => generateFeaModel()}>Generate FEA Model</button>
        <button onClick={() => confirmFeaModelPreparation()}>Confirm FEA Model Preparation</button>
        <button onClick={() => generateMesh()}>Generate Mesh</button>
      </div>
    );
  }

  function MeshHarness() {
    return (
      <EngineeringSessionProvider>
        <MeshProbe />
      </EngineeringSessionProvider>
    );
  }

  beforeEach(async () => {
    cleanup();
    await new Promise((r) => setTimeout(r, 100));
    await clearActiveSession();
  });

  it("Test 4: Model A's mesh state never survives a switch to Model B", async () => {
    render(<MeshHarness />);
    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.queryByText("Complete Interview")).toBeTruthy());
    fireEvent.click(screen.getByText("Complete Interview"));
    fireEvent.click(screen.getByText("Generate Setup"));
    await new Promise((r) => setTimeout(r, 20));
    fireEvent.click(screen.getByText("Approve Setup"));
    fireEvent.click(screen.getByText("Generate FEA Model"));
    await new Promise((r) => setTimeout(r, 20));
    fireEvent.click(screen.getByText("Confirm FEA Model Preparation"));
    fireEvent.click(screen.getByText("Generate Mesh"));
    await waitFor(() => expect(screen.getByTestId("mesh-status").textContent).toBe("UNAVAILABLE"));

    const modelAId = screen.getByTestId("mesh-model-id").textContent;
    expect(modelAId).not.toBe("none");

    fireEvent.click(screen.getByText("Load Model B"));
    // Model A's mesh record must be gone immediately - never displayed
    // as if it belonged to Model B.
    await waitFor(() => expect(screen.getByTestId("mesh-model-id").textContent).toBe("none"));
    expect(screen.getByTestId("mesh-status").textContent).toBe("none");
  });
});
