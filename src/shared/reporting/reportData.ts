/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared Report Data Model
 *
 * Version 4.2 deliverable — a single, reusable structure for every report
 * this platform generates (Engineering Assessment, Requirement Search /
 * Material Selection, AI Copilot). Each section's `lines` are the real,
 * actual report content (not a UI screenshot) — the exact same data
 * drives the on-screen modal, the print/PDF output, and the real .docx
 * Word export, so there is only ever one source of truth per report.
 */

export interface ReportSection {
  heading: string;
  /** Real content lines for this section. Use `"-"` as a visual
   *  separator marker for advantage/limitation-style lists if needed by
   *  the caller — kept as plain strings so the exact same array can
   *  render as JSX <p> tags or as real .docx paragraphs. */
  lines: string[];
}

export interface ReportData {
  title: string;
  subtitle?: string;
  generatedAt: string; // ISO 8601 timestamp, always real (Date.now()-derived)
  sections: ReportSection[];
}
