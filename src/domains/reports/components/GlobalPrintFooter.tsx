/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface GlobalPrintFooterProps {
  currentTab: string;
}

export default function GlobalPrintFooter({ currentTab }: GlobalPrintFooterProps) {
  return (
    <div className="hidden print:block w-full mt-8 pt-3 border-t border-slate-300 text-[10px] font-mono text-slate-500 bg-white">
      <div className="flex items-center justify-between">
        <div>
          <span className="font-bold text-[#0F172A]">MATRIX AI V2.0 Enterprise</span> — Official Platform View Export
        </div>
        <div>
          Page Module: <span className="font-bold text-[#1565C0] uppercase">{currentTab}</span>
        </div>
        <div>
          A4 Format • Scale Auto • System Verified
        </div>
      </div>
    </div>
  );
}
