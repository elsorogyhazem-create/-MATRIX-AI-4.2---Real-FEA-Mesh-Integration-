/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * CAD File Validation — Tests
 *
 * Sprint 4 / Task 1 deliverable. Verifies that invalid STEP files are
 * safely rejected before ever reaching the geometry-parsing kernel, and
 * that a genuine, real STEP file (bundled as a test fixture with
 * occt-import-js itself) passes validation.
 */

import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";
import { validateStepFile, hasStepExtension, MAX_CAD_FILE_SIZE_BYTES } from "../cadFileValidation";

const REAL_STEP_FIXTURE = path.resolve(
  __dirname,
  "../../../../../node_modules/occt-import-js/test/testfiles/cube-10x10mm/Cube 10x10.stp"
);

describe("hasStepExtension", () => {
  it.each([
    ["part.step", true],
    ["part.stp", true],
    ["PART.STP", true],
    ["part.STEP", true],
    ["part.iges", false],
    ["part.stl", false],
    ["part", false],
  ])("classifies '%s' as %s", (name, expected) => {
    expect(hasStepExtension(name)).toBe(expected);
  });
});

describe("validateStepFile — safe rejection of invalid files", () => {
  it("rejects an empty file", () => {
    const result = validateStepFile(new Uint8Array(0), "empty.step");
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(expect.arrayContaining([expect.stringContaining("empty")]));
  });

  it("rejects a file with the wrong extension, even with a valid-looking header", () => {
    const fakeContent = new TextEncoder().encode("ISO-10303-21;\nHEADER;\nENDSEC;\nEND-ISO-10303-21;");
    const result = validateStepFile(fakeContent, "part.iges");
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("extension"))).toBe(true);
  });

  it("rejects a file with the right extension but no valid STEP header (e.g. a renamed text file)", () => {
    const notStepContent = new TextEncoder().encode("This is just a plain text file, not a STEP file at all.");
    const result = validateStepFile(notStepContent, "not-a-real-step-file.step");
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("ISO-10303-21"))).toBe(true);
  });

  it("rejects a file exceeding the maximum size limit", () => {
    // Construct a buffer that starts with a valid header (so this test
    // isolates the SIZE check specifically) but exceeds the limit.
    const header = new TextEncoder().encode("ISO-10303-21;\n");
    const oversized = new Uint8Array(MAX_CAD_FILE_SIZE_BYTES + 1);
    oversized.set(header, 0);
    const result = validateStepFile(oversized, "huge.step");
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes("exceeds"))).toBe(true);
  });

  it("rejects a file with a valid header but corrupted by a leading null byte before it", () => {
    const corrupted = new Uint8Array([0x00, ...new TextEncoder().encode("ISO-10303-21;\nHEADER;")]);
    const result = validateStepFile(corrupted, "corrupted.step");
    expect(result.valid).toBe(false);
  });
});

describe("validateStepFile — accepts a genuine, real STEP file", () => {
  it("accepts the real 'Cube 10x10.stp' fixture bundled with occt-import-js", () => {
    const realFileBuffer = new Uint8Array(fs.readFileSync(REAL_STEP_FIXTURE));
    const result = validateStepFile(realFileBuffer, "Cube 10x10.stp");
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });
});
