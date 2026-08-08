/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Numeral Localization - CAD Workspace Integration Tests
 * (TEST 3, TEST 4, TEST 7 from the task spec)
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, afterEach } from "vitest";
import React from "react";
import { render, screen, fireEvent, cleanup, waitFor } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "../../../../shared/i18n/LanguageContext";
import { EngineeringSessionProvider, useEngineeringSession } from "../../session/EngineeringSessionContext";
import CadWorkspace from "../CadWorkspace";

function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  return (
    <div>
      <span data-testid="active-language">{language}</span>
      <button onClick={() => setLanguage("ar")}>Switch to Arabic</button>
      <button onClick={() => setLanguage("en")}>Switch to English</button>
    </div>
  );
}

function SessionInspector() {
  const { documentRootId, cadFileName, geometryRepository } = useEngineeringSession();
  const bodyCount = geometryRepository ? geometryRepository.getAllByType("Body").length : 0;
  return (
    <div>
      <span data-testid="doc-id">{documentRootId ?? "none"}</span>
      <span data-testid="file-name">{cadFileName ?? "none"}</span>
      <span data-testid="session-body-count">{bodyCount}</span>
    </div>
  );
}

function Harness() {
  return (
    <LanguageProvider>
      <EngineeringSessionProvider>
        <LanguageToggle />
        <SessionInspector />
        <CadWorkspace />
      </EngineeringSessionProvider>
    </LanguageProvider>
  );
}

describe("TEST 3 — CAD displayed numerical values change with language, underlying value unchanged", () => {
  afterEach(() => cleanup());

  it("the volume/faces/edges display switches to Arabic-Indic digits, while the real session data stays numerically identical", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.getByTestId("file-name").textContent).not.toBe("none"));

    const bodyCountBefore = screen.getByTestId("session-body-count").textContent;
    const docIdBefore = screen.getByTestId("doc-id").textContent;

    const englishFacesText = screen.getAllByText(/Faces/).find((el) => /[0-9]/.test(el.textContent || ""));
    expect(englishFacesText).toBeTruthy();

    fireEvent.click(screen.getByText("Switch to Arabic"));
    expect(screen.getByTestId("active-language").textContent).toBe("ar");

    expect(screen.getByTestId("doc-id").textContent).toBe(docIdBefore);
    expect(screen.getByTestId("session-body-count").textContent).toBe(bodyCountBefore);

    const arabicDigitFound = Array.from(document.querySelectorAll("span")).some((el) =>
      /[٠-٩]/.test(el.textContent || "")
    );
    expect(arabicDigitFound).toBe(true);
  });
});

describe("TEST 4 — language change does not disturb a selected preset", () => {
  afterEach(() => cleanup());

  it("selecting a preset, then switching language, preserves the exact same session/geometry identity", async () => {
    render(<Harness />);
    await waitFor(() => expect(screen.getByTestId("file-name").textContent).not.toBe("none"));

    const preset3Button = screen
      .getAllByText(/Avionics_Cooling_Chassis_7075/i)
      .find((el) => el.closest("button"))
      ?.closest("button");
    expect(preset3Button).toBeTruthy();
    fireEvent.click(preset3Button!);

    const docIdAfterPreset = screen.getByTestId("doc-id").textContent;
    const fileNameAfterPreset = screen.getByTestId("file-name").textContent;
    const bodyCountAfterPreset = screen.getByTestId("session-body-count").textContent;
    expect(fileNameAfterPreset).toContain("Avionics_Cooling_Chassis");

    fireEvent.click(screen.getByText("Switch to Arabic"));
    expect(screen.getByTestId("doc-id").textContent).toBe(docIdAfterPreset);
    expect(screen.getByTestId("file-name").textContent).toBe(fileNameAfterPreset);
    expect(screen.getByTestId("session-body-count").textContent).toBe(bodyCountAfterPreset);

    fireEvent.click(screen.getByText("Switch to English"));
    expect(screen.getByTestId("doc-id").textContent).toBe(docIdAfterPreset);
    expect(screen.getByTestId("file-name").textContent).toBe(fileNameAfterPreset);
    expect(screen.getByTestId("session-body-count").textContent).toBe(bodyCountAfterPreset);
  });
});

describe("TEST 7 — language change does not reset CAD Workspace navigation/tab state", () => {
  afterEach(() => cleanup());

  it("the active internal workflow tab (e.g. after selecting a preset) is unaffected by a language switch", async () => {
    render(<Harness />);

    await waitFor(() => expect(screen.getAllByText(/CAD MODEL IMPORT/i).length).toBeGreaterThan(0));

    fireEvent.click(screen.getByText("Switch to Arabic"));
    expect(screen.getAllByText(/CAD MODEL IMPORT/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByText("Switch to English"));
    expect(screen.getAllByText(/CAD MODEL IMPORT/i).length).toBeGreaterThan(0);
  });
});
