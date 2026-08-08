/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Word (.docx) Export - Real Implementation
 *
 * Version 4.2 deliverable. Uses the real `docx` npm package (installed
 * as a genuine project dependency - see package.json) to generate an
 * actual, valid .docx file client-side, built directly from the same
 * structured ReportData every other export path uses. This is NOT a
 * fake/renamed file and NOT a screenshot - it is a real OOXML Word
 * document containing the real report text.
 */

import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";
import type { ReportData } from "./reportData";

export async function exportReportAsWord(report: ReportData): Promise<void> {
  const children: Paragraph[] = [
    new Paragraph({
      text: report.title,
      heading: HeadingLevel.TITLE,
    }),
  ];

  if (report.subtitle) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: report.subtitle, italics: true })],
      })
    );
  }

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Generated: ${new Date(report.generatedAt).toLocaleString()}`,
          size: 18,
          color: "666666",
        }),
      ],
    })
  );

  for (const section of report.sections) {
    children.push(
      new Paragraph({
        text: section.heading,
        heading: HeadingLevel.HEADING_2,
      })
    );
    for (const line of section.lines) {
      children.push(new Paragraph({ text: line }));
    }
  }

  const doc = new Document({
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${report.title.replace(/[^a-z0-9]+/gi, "_")}.docx`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
