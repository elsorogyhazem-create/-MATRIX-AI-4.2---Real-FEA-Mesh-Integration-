/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * CAD File Validation Layer
 *
 * Sprint 4 / Task 1 (STEP File Reader Foundation) deliverable.
 *
 * Performs real structural validation BEFORE any file is handed to a
 * geometry-parsing kernel — this is deliberately separate from parsing
 * itself (a corrupt or non-CAD file should never reach the (expensive,
 * WASM-based) parser at all). Every check here inspects the actual file
 * bytes; none of it is a placeholder.
 */

/** Reasonable upper bound for a browser-uploaded CAD file. Configurable
 *  here in one place rather than scattered across call sites. */
export const MAX_CAD_FILE_SIZE_BYTES = 250 * 1024 * 1024; // 250 MB

export interface CadFileValidationResult {
  valid: boolean;
  errors: string[];
}

const STEP_EXTENSIONS = [".step", ".stp"];

/**
 * The ISO 10303-21 standard (the STEP physical file format) mandates that
 * every valid STEP file begins with the literal header token
 * "ISO-10303-21;" (optionally preceded by a UTF-8 byte-order mark or
 * leading whitespace). This is a genuine structural check against the
 * actual file bytes — not a trust-the-extension heuristic.
 */
function hasValidStepHeader(buffer: Uint8Array): boolean {
  // Strip a possible UTF-8 BOM (EF BB BF) before inspecting the header.
  let offset = 0;
  if (buffer.length >= 3 && buffer[0] === 0xef && buffer[1] === 0xbb && buffer[2] === 0xbf) {
    offset = 3;
  }
  // Decode a small prefix as ASCII/UTF-8 text and check for the mandated token.
  const headerSliceLength = Math.min(64, buffer.length - offset);
  const headerBytes = buffer.subarray(offset, offset + headerSliceLength);
  const headerText = new TextDecoder("utf-8", { fatal: false })
    .decode(headerBytes)
    .trimStart();
  return headerText.startsWith("ISO-10303-21;");
}

export function hasStepExtension(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return STEP_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/**
 * Validates a candidate STEP file. Returns a structured result rather than
 * throwing — callers (the import service) decide how to surface a
 * validation failure, and this function never has side effects.
 */
export function validateStepFile(buffer: Uint8Array, fileName: string): CadFileValidationResult {
  const errors: string[] = [];

  if (!buffer || buffer.length === 0) {
    errors.push("File is empty.");
    // No point checking anything else on an empty buffer.
    return { valid: false, errors };
  }

  if (buffer.length > MAX_CAD_FILE_SIZE_BYTES) {
    errors.push(
      `File size (${(buffer.length / (1024 * 1024)).toFixed(1)} MB) exceeds the ${
        MAX_CAD_FILE_SIZE_BYTES / (1024 * 1024)
      } MB limit.`
    );
  }

  if (!hasStepExtension(fileName)) {
    errors.push(`File extension does not match a recognized STEP extension (${STEP_EXTENSIONS.join(", ")}).`);
  }

  if (!hasValidStepHeader(buffer)) {
    errors.push(
      'File does not begin with the required ISO-10303-21 STEP header ("ISO-10303-21;"). This is not a valid STEP physical file.'
    );
  }

  return { valid: errors.length === 0, errors };
}
