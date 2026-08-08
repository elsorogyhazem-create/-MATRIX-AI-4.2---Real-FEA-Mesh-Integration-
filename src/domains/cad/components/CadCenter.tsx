/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * CadCenter
 *
 * A composition page hosting the real, existing CAD engineering workflow
 * as internal views, switched by navigation keys, without leaving this
 * page. Contains ZERO CAD/STEP business logic of its own - it renders
 * the real, existing components directly:
 *
 *   - CAD Workspace (CAD Import / STEP Upload + its own internal
 *     Geometry Recognition and Metadata/Import-Validation tabs - already
 *     built as part of CadWorkspace itself)
 *   - CAD Metadata Validation (the standalone deeper validation screen)
 *   - CAD Integration Layer (digital-thread/external-CAD bridge screen)
 *
 * Matches the required workflow: CAD / STEP -> Geometry Recognition ->
 * CAD Metadata Validation -> CAD Integration Layer -> CAD Workspace,
 * presented as one Center rather than four disconnected pages.
 */

import React, { useState } from "react";
import { Upload, ShieldCheck, Link2, ClipboardList } from "lucide-react";
import CadWorkspace from "./CadWorkspace";
import CadMetadataValidationWorkspace from "./CadMetadataValidationWorkspace";
import CadIntegrationLayerWorkspace from "./CadIntegrationLayerWorkspace";
import EngineeringContextWorkspace from "../../materials/components/EngineeringContextWorkspace";
import type { NavigateHandler } from "../../../shared/navigation";

type CadCenterView = "import" | "metadata" | "integration" | "engineering-workspace";

interface CadCenterProps {
  onNavigate?: NavigateHandler;
}

const VIEW_KEYS: { id: CadCenterView; label: string; icon: typeof Upload; activeClass: string }[] = [
  { id: "import", label: "CAD Import / STEP Upload", icon: Upload, activeClass: "bg-[#0B2D5C] text-white border-[#0B2D5C]" },
  { id: "metadata", label: "CAD Metadata Validation", icon: ShieldCheck, activeClass: "bg-[#1976D2] text-white border-[#1976D2]" },
  { id: "integration", label: "CAD Integration Layer", icon: Link2, activeClass: "bg-[#2E7D32] text-white border-[#2E7D32]" },
  { id: "engineering-workspace", label: "Engineering Workspace", icon: ClipboardList, activeClass: "bg-[#C9992A] text-[#0B2D5C] border-[#C9992A]" },
];

export default function CadCenter({ onNavigate }: CadCenterProps) {
  const [activeView, setActiveView] = useState<CadCenterView>("import");

  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[#FAF8F3] p-4 space-y-3 font-sans">
      <h1 className="text-xl font-bold tracking-tight text-[#0B2D5C] font-mono flex items-center gap-2 shrink-0">
        CAD Workspace Center
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 shrink-0">
        {VIEW_KEYS.map((key) => {
          const Icon = key.icon;
          const isActive = activeView === key.id;
          return (
            <button
              key={key.id}
              onClick={() => setActiveView(key.id)}
              /* Typography increase (12px -> 14px, ~1.17x) with the
                 button's original ~38px height explicitly locked via
                 h-[38px] + overflow-hidden, per the strict "existing
                 dimensions over exact 2x" requirement. Full 2x (24px)
                 was computed to be physically incompatible with this
                 button's fixed height once font-weight/line-height are
                 accounted for (24px alone needs ~32px line-height,
                 already exceeding the 38px budget once padding/border
                 are included) — 14px with tightened padding (py-1.5
                 instead of py-2.5) and leading-tight is the verified
                 largest safe size that keeps total height at 34px,
                 under the original 38px. Width is unaffected (grid-
                 determined, unchanged); overflow-hidden guarantees the
                 height constraint holds even for the longest label. */
              className={`flex items-center justify-center gap-2 px-3 py-1.5 h-[38px] overflow-hidden rounded-md border font-mono text-sm font-bold leading-tight transition-colors cursor-pointer ${
                isActive ? key.activeClass : "bg-white border-[#E3DFD3] text-[#4A5568] hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{key.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto border border-[#E3DFD3] bg-white rounded-md">
        {activeView === "import" && <CadWorkspace onNavigate={onNavigate} />}
        {activeView === "metadata" && <CadMetadataValidationWorkspace onNavigate={onNavigate} />}
        {activeView === "integration" && (
          <CadIntegrationLayerWorkspace onLaunchCadWorkspace={() => setActiveView("import")} />
        )}
        {activeView === "engineering-workspace" && <EngineeringContextWorkspace onNavigate={onNavigate} />}
      </div>
    </div>
  );
}
