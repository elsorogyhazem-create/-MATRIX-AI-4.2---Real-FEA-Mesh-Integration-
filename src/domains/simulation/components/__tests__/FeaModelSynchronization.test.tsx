/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FEA Model Synchronization - Real Tests (Phase 2).
 *
 * @vitest-environment jsdom
 */

import "fake-indexeddb/auto";
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { LanguageProvider } from "../../../../shared/i18n/LanguageContext";
import { EngineeringSessionProvider, useEngineeringSession } from "../../../cad/session/EngineeringSessionContext";
import { buildPresetGeometry } from "../../../cad/geometry/presetGeometries";
import { clearActiveSession } from "../../../cad/session/indexedDbSessionStore";
import FeaInterface from "../FeaInterface";

beforeEach(async () => {
  await clearActiveSession();
});

function ModelSwitcher() {
  const { setGeometrySession } = useEngineeringSession();
  return (
    <div>
      <button
        onClick={() => {
          const built = buildPresetGeometry("preset-1")!;
          setGeometrySession(built.repository, built.documentId, "Aerospace_Turbine_Blade_v4.step", { type: "preset", presetId: "preset-1" });
        }}
      >
        Load Model A
      </button>
      <button
        onClick={() => {
          const built = buildPresetGeometry("preset-4")!;
          setGeometrySession(built.repository, built.documentId, "Rocket_Nozzle_Extension_Regen.CATPart", { type: "preset", presetId: "preset-4" });
        }}
      >
        Load Model B
      </button>
    </div>
  );
}

function Harness() {
  return (
    <LanguageProvider>
      <EngineeringSessionProvider>
        <ModelSwitcher />
        <FeaInterface onNavigate={() => {}} />
      </EngineeringSessionProvider>
    </LanguageProvider>
  );
}

describe("FEA Model Synchronization — Model A → Model B", () => {
  afterEach(() => cleanup());

  it("TEST 1/2: FEA receives the active model and its geometry changes when the model changes", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());

    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getAllByText(/Aerospace_Turbine_Blade_v4/i).length).toBeGreaterThan(0));

    fireEvent.click(screen.getByText("Load Model B"));
    await waitFor(() => expect(screen.getAllByText(/Rocket_Nozzle_Extension_Regen/i).length).toBeGreaterThan(0));
    expect(screen.queryAllByText(/Aerospace_Turbine_Blade_v4/i).length).toBe(0);
  });

  it("TEST 3/4: switching models shows 'ANALYSIS REQUIRED' and never a stale/fabricated contour", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());

    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getAllByText(/NEW MODEL — FEA ANALYSIS REQUIRED/i).length).toBeGreaterThan(0));

    fireEvent.click(screen.getByText("Load Model B"));
    await waitFor(() => expect(screen.getAllByText(/NEW MODEL — FEA ANALYSIS REQUIRED/i).length).toBeGreaterThan(0));
  });
});

describe("FEA Model Synchronization — no fake results", () => {
  afterEach(() => cleanup());

  it("running the solver's progress animation never claims a real result was computed", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());
    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getAllByText(/Aerospace_Turbine_Blade_v4/i).length).toBeGreaterThan(0));

    const solverButton = screen.getByText(/RUN FEA SOLVER/i);
    fireEvent.click(solverButton);

    await waitFor(() => expect(screen.getByText(/RUN FEA SOLVER/i)).toBeTruthy(), { timeout: 3000 });
    expect(screen.getAllByText(/NEW MODEL — FEA ANALYSIS REQUIRED|SOLVING/i).length).toBeGreaterThan(0);
  });
});

describe("FEA Model Synchronization — return to FEA after leaving (Part 14)", () => {
  afterEach(() => cleanup());

  it("leaving FEA (unmounting FeaInterface, e.g. navigating to CAD Workspace) and returning preserves the same active model, since the model lives in the shared session, not in FeaInterface's own state", async () => {
    function HarnessWithToggle() {
      const [showFea, setShowFea] = React.useState(true);
      return (
        <LanguageProvider>
          <EngineeringSessionProvider>
            <ModelSwitcher />
            <button onClick={() => setShowFea((v) => !v)}>Toggle FEA Mounted</button>
            {showFea && <FeaInterface onNavigate={() => {}} />}
          </EngineeringSessionProvider>
        </LanguageProvider>
      );
    }

    render(<HarnessWithToggle />);
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());

    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getAllByText(/Aerospace_Turbine_Blade_v4/i).length).toBeGreaterThan(0));

    // "Leave" FEA — unmount FeaInterface entirely (as a real SPA
    // navigation to a different Center would).
    fireEvent.click(screen.getByText("Toggle FEA Mounted"));
    expect(screen.queryByText(/Aerospace_Turbine_Blade_v4/i)).toBeNull();

    // "Return" to FEA — remount it. The shared session (not FeaInterface's
    // own local state) is the single source of truth, so the same active
    // model must still be there.
    fireEvent.click(screen.getByText("Toggle FEA Mounted"));
    await waitFor(() => expect(screen.getAllByText(/Aerospace_Turbine_Blade_v4/i).length).toBeGreaterThan(0));
  });
});

describe("FEA Model Synchronization — refresh while FEA is open (Part 15)", () => {
  afterEach(() => cleanup());

  it("a simulated full refresh (unmount the entire Provider tree, remount fresh) restores the same active model into FEA, with no stale geometry from another model", async () => {
    const { unmount } = render(<Harness />);
    await waitFor(() => expect(screen.queryByText(/Checking for a previous engineering session/i)).toBeNull());

    fireEvent.click(screen.getByText("Load Model A"));
    await waitFor(() => expect(screen.getAllByText(/Aerospace_Turbine_Blade_v4/i).length).toBeGreaterThan(0));

    // Simulate a full page refresh: unmount the ENTIRE React tree,
    // including EngineeringSessionProvider - all in-memory state is
    // genuinely gone, exactly like a real page reload.
    unmount();

    // "Reopen": a completely fresh Provider tree, with FEA Interface
    // already mounted, exactly as if the user had FEA Workspace open
    // when they refreshed.
    render(<Harness />);

    // Once restore completes, the SAME real model must be active in FEA
    // - never Model B or no model, and never a stale contour.
    await waitFor(() => expect(screen.getAllByText(/Aerospace_Turbine_Blade_v4/i).length).toBeGreaterThan(0), { timeout: 3000 });
    expect(screen.queryAllByText(/Rocket_Nozzle_Extension_Regen/i).length).toBe(0);
    // Honest: no FEA result was persisted, so "Analysis Required" must
    // still be shown for the restored model - never a fabricated contour.
    expect(screen.getAllByText(/NEW MODEL — FEA ANALYSIS REQUIRED/i).length).toBeGreaterThan(0);
  });
});
