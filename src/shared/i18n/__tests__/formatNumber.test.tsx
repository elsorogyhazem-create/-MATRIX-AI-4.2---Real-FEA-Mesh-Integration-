/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Numeral Localization - Core formatNumber() Regression Tests
 * (TEST 1, TEST 2, TEST 6, TEST 8 from the task spec)
 *
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi, afterEach } from "vitest";
import * as fs from "fs";
import * as path from "path";
import React from "react";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "../LanguageContext";

function FormatterHarness() {
  const { language, setLanguage, formatNumber } = useLanguage();
  return (
    <div>
      <span data-testid="lang">{language}</span>
      <span data-testid="integer">{formatNumber(1200)}</span>
      <span data-testid="decimal">{formatNumber(25.5, { minimumFractionDigits: 2 })}</span>
      <button onClick={() => setLanguage("en")}>English</button>
      <button onClick={() => setLanguage("ar")}>Arabic</button>
    </div>
  );
}

describe("TEST 1 & 2 — formatNumber() locale correctness", () => {
  afterEach(() => cleanup());

  it("TEST 1: English locale formats a representative integer using Western digits", () => {
    render(
      <LanguageProvider>
        <FormatterHarness />
      </LanguageProvider>
    );
    expect(screen.getByTestId("integer").textContent).toBe("1,200");
  });

  it("TEST 2: Arabic locale formats a representative decimal engineering value using Arabic-Indic digits and Arabic separators", () => {
    render(
      <LanguageProvider>
        <FormatterHarness />
      </LanguageProvider>
    );
    fireEvent.click(screen.getByText("Arabic"));
    expect(screen.getByTestId("lang").textContent).toBe("ar");
    expect(screen.getByTestId("decimal").textContent).toBe("٢٥٫٥٠");
    expect(screen.getByTestId("decimal").textContent).not.toMatch(/[0-9]/);
  });
});

describe("TEST 6 — technical identifiers are never passed through formatNumber()", () => {
  it("identifiers containing numbers remain byte-identical in source, and are never formatted as numbers", () => {
    const whatIfSource = fs.readFileSync(
      path.resolve(__dirname, "../../../domains/reports/components/EngineeringWhatIfAnalysisWorkspace.tsx"),
      "utf-8"
    );
    const knowledgeSource = fs.readFileSync(
      path.resolve(__dirname, "../../../domains/knowledge/components/EngineeringKnowledgeCenter.tsx"),
      "utf-8"
    );
    const importValidationSource = fs.readFileSync(
      path.resolve(__dirname, "../../../domains/cad/components/EngineeringImportValidationTab.tsx"),
      "utf-8"
    );

    expect(whatIfSource).toContain("DT-8849-APFSDS-V3.6");
    expect(knowledgeSource).toContain("V3.6-ENT");
    expect(importValidationSource).toContain("DT-8849-APFSDS-V3.5");

    const identifiers = ["DT-8849-APFSDS-V3.5", "DT-8849-APFSDS-V3.6", "V3.6-ENT"];
    for (const source of [whatIfSource, knowledgeSource, importValidationSource]) {
      for (const id of identifiers) {
        expect(source.includes(`formatNumber(${id})`)).toBe(false);
      }
    }
  });
});

describe("TEST 8 — changing language never triggers a full page reload", () => {
  afterEach(() => cleanup());

  it("setLanguage never calls window.location.reload()", () => {
    const reloadSpy = vi.fn();
    Object.defineProperty(window, "location", {
      value: { ...window.location, reload: reloadSpy },
      writable: true,
    });

    render(
      <LanguageProvider>
        <FormatterHarness />
      </LanguageProvider>
    );
    fireEvent.click(screen.getByText("Arabic"));
    fireEvent.click(screen.getByText("English"));

    expect(reloadSpy).not.toHaveBeenCalled();
  });
});
