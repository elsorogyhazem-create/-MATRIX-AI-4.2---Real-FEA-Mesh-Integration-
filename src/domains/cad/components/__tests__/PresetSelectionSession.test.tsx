/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Version 4.2 diagnostic fix - end-to-end tests.
 *
 * TEST 2 (Model Change) and TEST 3 (Preset Change) from the task spec:
 * proves that selecting a preset in the REAL rendered UI updates the
 * shared Engineering Session with real, distinct geometry, and that no
 * stale data from a previous selection remains.
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { EngineeringSessionProvider, useEngineeringSession } from "../../session/EngineeringSessionContext";
import { LanguageProvider } from "../../../../shared/i18n/LanguageContext";
import CadWorkspace from "../CadWorkspace";

function SessionInspector() {
  const { documentRootId, cadFileName, geometryRepository } = useEngineeringSession();
  const bodyCount = geometryRepository ? geometryRepository.getAllByType("Body").length : 0;
  return (
    <div data-testid="session-inspector">
      <span data-testid="doc-id">{documentRootId ?? "none"}</span>
      <span data-testid="file-name">{cadFileName ?? "none"}</span>
      <span data-testid="body-count">{bodyCount}</span>
    </div>
  );
}

function Harness() {
  return (
    <LanguageProvider>
    <EngineeringSessionProvider>
      <SessionInspector />
      <CadWorkspace />
    </EngineeringSessionProvider>
    </LanguageProvider>
  );
}

describe("Preset selection updates the real shared session (TEST 3)", () => {
  afterEach(() => cleanup());

  it("selecting different presets produces different, real, non-stale session state", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.getByTestId("file-name").textContent).not.toBe("none"));

    const initialDocId = screen.getByTestId("doc-id").textContent;
    const initialFileName = screen.getByTestId("file-name").textContent;
    expect(initialFileName).not.toBe("none");

    const preset2Button = screen.getByText(/Main_Landing_Gear_Strut_A350/i).closest("button");
    expect(preset2Button).toBeTruthy();
    fireEvent.click(preset2Button!);

    const afterPreset2DocId = screen.getByTestId("doc-id").textContent;
    const afterPreset2FileName = screen.getByTestId("file-name").textContent;
    const afterPreset2BodyCount = screen.getByTestId("body-count").textContent;

    expect(afterPreset2DocId).not.toBe(initialDocId);
    expect(afterPreset2FileName).toContain("Landing_Gear_Strut");
    expect(afterPreset2FileName).not.toBe(initialFileName);
    expect(afterPreset2BodyCount).toBe("3");

    const preset4Button = screen.getByText(/Rocket_Nozzle_Extension_Regen/i).closest("button");
    fireEvent.click(preset4Button!);

    const afterPreset4DocId = screen.getByTestId("doc-id").textContent;
    const afterPreset4FileName = screen.getByTestId("file-name").textContent;

    expect(afterPreset4DocId).not.toBe(afterPreset2DocId);
    expect(afterPreset4FileName).toContain("Rocket_Nozzle");
    expect(afterPreset4FileName).not.toContain("Landing_Gear_Strut");
  });

  it("all 5 presets are clickable and each produces a real, distinct session state", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.getByTestId("file-name").textContent).not.toBe("none"));

    const presetFileFragments = [
      "Aerospace_Turbine_Blade",
      "Main_Landing_Gear_Strut",
      "Avionics_Cooling_Chassis",
      "Rocket_Nozzle_Extension",
      "Sabot_120mm_APFSDS",
    ];
    const seenFileNames = new Set<string>();

    for (const fragment of presetFileFragments) {
      const button = screen.getAllByText(new RegExp(fragment, "i")).find((el) => el.closest("button"))?.closest("button");
      expect(button).toBeTruthy();
      fireEvent.click(button!);
      const fileName = screen.getByTestId("file-name").textContent!;
      expect(fileName).toContain(fragment);
      seenFileNames.add(fileName);
    }

    expect(seenFileNames.size).toBe(5);
  });
});
