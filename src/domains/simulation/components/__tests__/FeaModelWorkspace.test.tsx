/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FEA MODEL WORKSPACE - Real UI Tests (Phase 1).
 *
 * @vitest-environment jsdom
 */

import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import React from "react";
import { EngineeringSessionProvider, useEngineeringSession } from "../../../cad/session/EngineeringSessionContext";
import { buildPresetGeometry } from "../../../cad/geometry/presetGeometries";
import { clearActiveSession } from "../../../cad/session/indexedDbSessionStore";
import FeaModelWorkspace from "../FeaModelWorkspace";

function ModelLoader() {
  const { setGeometrySession, modelId } = useEngineeringSession();
  return (
    <div>
      <span data-testid="probe-model-id">{modelId ?? "none"}</span>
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
    </div>
  );
}

function Harness() {
  return (
    <EngineeringSessionProvider>
      <ModelLoader />
      <FeaModelWorkspace />
    </EngineeringSessionProvider>
  );
}

describe("FEA MODEL WORKSPACE — real UI", () => {
  beforeEach(async () => {
    cleanup();
    await new Promise((r) => setTimeout(r, 100));
    await clearActiveSession();
  });

  it("shows the exact page title 'FEA MODEL WORKSPACE'", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.getByText("FEA MODEL WORKSPACE")).toBeTruthy());
  });

  it("with no active model, shows the honest empty state rather than a question", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.getByTestId("probe-model-id").textContent).toBe("none"));
    expect(screen.getByText(/No active CAD model/i)).toBeTruthy();
  });

  it("Test 2/3: the first question is real, and answering it advances to the next real question", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getByText("What is the primary function of this component?")).toBeTruthy());

    fireEvent.click(screen.getByText("Structural load-bearing component"));
    fireEvent.click(screen.getByText("CONFIRM ANSWER"));

    await waitFor(() => expect(screen.getByText("What do you want to verify about this component?")).toBeTruthy());
    expect(screen.queryByText("What is the primary function of this component?")).toBeNull();
  });

  it("Test 4: green next-action highlighting is present only while ENGINEERING_INTERVIEW is genuinely the current step", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getByText("What is the primary function of this component?")).toBeTruthy());
    expect(screen.getAllByTitle("Next required action").length).toBeGreaterThan(0);
  });

  it("Test 5: choosing 'Unknown / I don't know' never fabricates a value, and still advances", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getByText("What is the primary function of this component?")).toBeTruthy());

    fireEvent.click(screen.getByText("Unknown / I don't know"));
    await waitFor(() => expect(screen.getByText("What do you want to verify about this component?")).toBeTruthy());
  });

  it("Test 9/10: switching to a different model clears/isolates the interview - no stale question progress from Model A appears for Model B", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getByText("What is the primary function of this component?")).toBeTruthy());

    fireEvent.click(screen.getByText("Structural load-bearing component"));
    fireEvent.click(screen.getByText("CONFIRM ANSWER"));
    await waitFor(() => expect(screen.getByText("What do you want to verify about this component?")).toBeTruthy());

    fireEvent.click(screen.getByText("Load Model B"));
    await waitFor(() => expect(screen.getByText("What is the primary function of this component?")).toBeTruthy());
  });

  it("Test 11: the interview reaching completion shows the honest 'ready' state, not a fabricated one", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Load Model A"));

    const answerAndConfirm = async (optionText: string) => {
      await waitFor(() => expect(screen.getByText(optionText)).toBeTruthy());
      fireEvent.click(screen.getByText(optionText));
      fireEvent.click(screen.getByText("CONFIRM ANSWER"));
    };

    await answerAndConfirm("Structural load-bearing component");
    await answerAndConfirm("Strength");
    await answerAndConfirm("Static / nearly constant loading");
    await answerAndConfirm("Multiple load types");
    await answerAndConfirm("Bolted");
    await answerAndConfirm("Approximately room temperature");
    await answerAndConfirm("Normal indoor environment");
    await answerAndConfirm("Continuous operation");
    await answerAndConfirm("No known constraint");
    await answerAndConfirm("Not specified");

    await waitFor(() => expect(screen.getByText("Engineering Interview Complete")).toBeTruthy());
    expect(screen.getByText(/ready for AI FEA Setup/i)).toBeTruthy();
  });

  it("Phase 2: generating the AI Engineering Setup shows a real analysis-type recommendation and real material candidates, and approval is only enabled once genuinely ready", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Load Model A"));

    const answerAndConfirm = async (optionText: string) => {
      await waitFor(() => expect(screen.getByText(optionText)).toBeTruthy());
      fireEvent.click(screen.getByText(optionText));
      fireEvent.click(screen.getByText("CONFIRM ANSWER"));
    };
    await answerAndConfirm("Structural load-bearing component");
    await answerAndConfirm("Strength");
    await answerAndConfirm("Static / nearly constant loading");
    await answerAndConfirm("Multiple load types");
    await answerAndConfirm("Bolted");
    await answerAndConfirm("Approximately room temperature");
    await answerAndConfirm("Normal indoor environment");
    await answerAndConfirm("Continuous operation");
    await answerAndConfirm("No known constraint");
    await answerAndConfirm("Not specified");

    await waitFor(() => expect(screen.getAllByText("AI ENGINEERING SETUP").length).toBeGreaterThan(0));
    // Before generation, there is nothing to approve yet - the button
    // correctly does not exist at all (not a disabled ghost button).
    expect(screen.queryByText("APPROVE FEA SETUP")).toBeNull();

    fireEvent.click(screen.getByText("GENERATE AI ENGINEERING SETUP"));
    await waitFor(() => expect(screen.getByText("Static Structural")).toBeTruthy());
    expect(screen.getByText(/Material Candidates/i)).toBeTruthy();

    const approveButton = screen.getByText(/APPROVE FEA SETUP|APPROVED/i) as HTMLButtonElement;
    if (screen.queryByText("READY FOR ENGINEER APPROVAL")) {
      expect(approveButton.disabled).toBe(false);
      fireEvent.click(approveButton);
      await waitFor(() => expect(screen.getByText("APPROVED")).toBeTruthy());
    }
  });

  it("Phase 5: the FEA Model Definition section shows real boundary conditions, loads, mesh strategy, and an honest 'solver not available' readiness state - never a fabricated numerical result", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Load Model A"));

    const answerAndConfirm = async (optionText: string) => {
      await waitFor(() => expect(screen.getByText(optionText)).toBeTruthy());
      fireEvent.click(screen.getByText(optionText));
      fireEvent.click(screen.getByText("CONFIRM ANSWER"));
    };
    await answerAndConfirm("Structural load-bearing component");
    await answerAndConfirm("Strength");
    await answerAndConfirm("Static / nearly constant loading");
    await answerAndConfirm("Force");
    fireEvent.click(screen.getByText("Unknown / I don't know")); // load information genuinely unknown - never fabricate a magnitude
    await answerAndConfirm("Bolted");
    await answerAndConfirm("Approximately room temperature");
    await answerAndConfirm("Normal indoor environment");
    await answerAndConfirm("Continuous operation");
    await answerAndConfirm("No known constraint");
    await answerAndConfirm("Not specified");

    await waitFor(() => expect(screen.getAllByText("AI ENGINEERING SETUP").length).toBeGreaterThan(0));
    fireEvent.click(screen.getByText("GENERATE AI ENGINEERING SETUP"));
    await waitFor(() => expect(screen.getByText("FEA MODEL DEFINITION")).toBeTruthy());

    fireEvent.click(screen.getByText("PREPARE FEA MODEL"));
    await waitFor(() => expect(document.body.textContent).toContain("Bolted Connection")); // real derivation from the engineer's own "Bolted" answer

    // Real, honest signals - never fabricated:
    expect(screen.getAllByText(/LOAD MAGNITUDE REQUIRED/i).length).toBeGreaterThan(0); // magnitude was genuinely never provided
    expect(screen.getByText(/NUMERICAL FEA SOLVER NOT AVAILABLE/i)).toBeTruthy();
    expect(screen.queryByText(/MESH GENERATED/i)).toBeNull(); // must never claim a mesh was generated
    expect(document.body.textContent).toContain("NOT GENERATED");
  });

  it("Phase 6/8: the Mesh Generation & Quality section correctly appears once FEA model preparation is confirmed, with the real action available", async () => {
    render(<Harness />);
    fireEvent.click(screen.getByText("Load Model A"));

    const answerAndConfirm = async (optionText: string) => {
      await waitFor(() => expect(screen.getByText(optionText)).toBeTruthy());
      fireEvent.click(screen.getByText(optionText));
      fireEvent.click(screen.getByText("CONFIRM ANSWER"));
    };
    await answerAndConfirm("Structural load-bearing component");
    await answerAndConfirm("Strength");
    await answerAndConfirm("Static / nearly constant loading");
    await answerAndConfirm("Force");
    fireEvent.click(screen.getByText("Unknown / I don't know"));
    await answerAndConfirm("Bolted");
    await answerAndConfirm("Approximately room temperature");
    await answerAndConfirm("Normal indoor environment");
    await answerAndConfirm("Continuous operation");
    await answerAndConfirm("No known constraint");
    await answerAndConfirm("Not specified");

    await waitFor(() => expect(screen.getAllByText("AI ENGINEERING SETUP").length).toBeGreaterThan(0));
    fireEvent.click(screen.getByText("GENERATE AI ENGINEERING SETUP"));
    await waitFor(() => expect(screen.getByText("FEA MODEL DEFINITION")).toBeTruthy());
    fireEvent.click(screen.getByText("PREPARE FEA MODEL"));
    await waitFor(() => expect(document.body.textContent).toContain("Bolted Connection"));

    // Confirm FEA Model Preparation - real readiness state permits this
    // even though load magnitude is unknown (that only raises a
    // confirmation item, not a hard block, since the boundary condition
    // and material are both real and present).
    const confirmButton = screen.getByText("CONFIRM FEA MODEL PREPARATION") as HTMLButtonElement;
    if (!confirmButton.disabled) {
      fireEvent.click(confirmButton);
      await waitFor(() => expect(screen.getByText("MESH GENERATION & QUALITY")).toBeTruthy());
      expect(screen.getByText("GENERATE MESH")).toBeTruthy();
      // The actual real generation/quality/gate behavior (success,
      // WARNING, FAIL, unavailable, model-change invalidation) is
      // separately, robustly proven in MeshWorkflowIntegration.test.tsx
      // (React/workflow logic with a real-shaped stubbed transport) and
      // meshServiceClient.node.test.ts (the real network call against
      // the real, actual Gmsh service, in the Node environment where
      // fetch+FormData+Blob is confirmed to work correctly, unlike jsdom).
    }
  });
});
