/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ReportModal
 *
 * A reusable floating report window, per the "do not create duplicate
 * report engines" directive - this is the ONE shared modal every screen
 * requesting a "professional report window with a printer icon" should
 * use, rather than each screen building its own.
 *
 * EXPORT CAPABILITY:
 *   - Print / Save as PDF: reuses the same real mechanism already used
 *     throughout this app (`window.print()`, the browser's native
 *     print/print-to-PDF dialog).
 *   - Save as Word: REAL when the caller supplies structured `reportData`
 *     (the `docx` npm package generates an actual, valid .docx file
 *     client-side — see exportWord.ts). Callers that only render
 *     `children` (JSX) without structured data keep the original,
 *     honest "unavailable" disabled state — no caller's existing
 *     behavior changes unless it opts in by passing `reportData`.
 */

import React, { useState } from "react";
import { X, Printer, FileDown, FileText } from "lucide-react";
import type { ReportData } from "../reporting/reportData";
import { exportReportAsWord } from "../reporting/exportWord";

interface ReportModalProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Optional: when supplied, enables a REAL "Save as Word" export built
   *  from this exact structured data (not a screenshot of `children`). */
  reportData?: ReportData;
}

export default function ReportModal({ title, isOpen, onClose, children, reportData }: ReportModalProps) {
  const [isExportingWord, setIsExportingWord] = useState(false);
  if (!isOpen) return null;

  const handlePrintOrPdf = () => {
    window.print();
  };

  const handleWord = async () => {
    if (!reportData) return;
    setIsExportingWord(true);
    try {
      await exportReportAsWord(reportData);
    } finally {
      setIsExportingWord(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 print:bg-white print:p-0 print:static">
      <div className="bg-white border border-[#E3DFD3] rounded-lg shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col print:max-h-none print:shadow-none print:border-0 print:max-w-none">
        {/* Header - hidden when printing */}
        <div className="flex items-center justify-between border-b border-[#E3DFD3] px-4 py-3 shrink-0 print:hidden">
          <h2 className="font-mono text-sm font-bold text-[#0B2D5C] uppercase tracking-wide flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#0B2D5C]" />
            {title}
          </h2>
          <div className="flex items-center gap-2">
            {/* Printer icon / export actions */}
            <div className="relative group">
              <button
                onClick={handlePrintOrPdf}
                title="Print or Save as PDF"
                className="flex items-center gap-1.5 bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] font-mono text-xs font-bold px-3 py-1.5 rounded-md transition-colors cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5 text-[#0B2D5C]" />
                PRINT / SAVE PDF
              </button>
              <div className="absolute right-0 top-full mt-1 hidden group-hover:block bg-white border border-[#E3DFD3] rounded-md shadow-lg p-2 w-56 text-[10px] text-[#4A5568] font-sans z-10">
                Uses your browser's print dialog - choose your printer for
                "Print," or choose "Save as PDF" as the destination.
              </div>
            </div>
            {reportData ? (
              <button
                onClick={handleWord}
                disabled={isExportingWord}
                title="Save this report as a real .docx Word file"
                className="flex items-center gap-1.5 bg-white border border-[#0B2D5C] hover:bg-[#FAF8F3] text-[#0B2D5C] font-mono text-xs font-bold px-3 py-1.5 rounded-md cursor-pointer disabled:opacity-50"
              >
                <FileDown className="h-3.5 w-3.5" />
                {isExportingWord ? "GENERATING..." : "SAVE WORD (.DOCX)"}
              </button>
            ) : (
              <button
                disabled
                title="Word export is not currently supported for this report - no structured report data was supplied"
                className="flex items-center gap-1.5 bg-slate-100 text-[#4A5568] font-mono text-xs font-bold px-3 py-1.5 rounded-md cursor-not-allowed opacity-60"
              >
                <FileDown className="h-3.5 w-3.5" />
                SAVE WORD (UNAVAILABLE)
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-md hover:bg-slate-100 text-[#4A5568] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Report content */}
        <div className="flex-1 overflow-y-auto p-5 font-sans text-[#0B2D5C] print:overflow-visible print:p-0">
          {children}
        </div>
      </div>
    </div>
  );
}
