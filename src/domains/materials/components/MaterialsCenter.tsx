/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * MaterialsCenter
 *
 * A composition page that hosts four ALREADY-EXISTING, UNMODIFIED screens
 * as internal views, switched by four top-level navigation keys, without
 * ever leaving this page:
 *
 *   - Requirement Search
 *   - Material Lookup
 *   - Comparator (Material Comparison)
 *   - Spectra Specs (Material Details View)
 *
 * This component contains ZERO business logic of its own — it renders
 * the real, existing components directly and passes through their real,
 * existing props. A shared `selectedMaterialId` lets the four views
 * cross-reference the same material (e.g. selecting a candidate in
 * Requirement Search and switching to Spectra Specs shows that same
 * material), matching the cross-linking behavior these screens already
 * support individually.
 */

import React, { useState } from "react";
import { SlidersHorizontal, Search, GitCompare, Zap, Box, BookOpen } from "lucide-react";
import RequirementSearch from "./RequirementSearch";
import MaterialLookup from "./MaterialLookup";
import MaterialComparison from "./MaterialComparison";
import MaterialDetailsView from "./MaterialDetailsView";
import CrystalViewer from "../../simulation/components/CrystalViewer";
import EngineeringKnowledgeCenter from "../../knowledge/components/EngineeringKnowledgeCenter";
import { MATERIALS_DATABASE } from "../data/materialsRepository";

type MaterialsCenterView = "requirement" | "lookup" | "comparison" | "details" | "crystal" | "knowledge";

interface MaterialsCenterProps {
  onSetStatus?: (status: string) => void;
}

const VIEW_KEYS: {
  id: MaterialsCenterView;
  label: string;
  icon: typeof SlidersHorizontal;
  activeClass: string;
}[] = [
  {
    id: "requirement",
    label: "Requirement Search",
    icon: SlidersHorizontal,
    activeClass: "bg-[#0B2D5C] text-white border-[#0B2D5C]",
  },
  {
    id: "lookup",
    label: "Material Lookup",
    icon: Search,
    activeClass: "bg-[#1976D2] text-white border-[#1976D2]",
  },
  {
    id: "comparison",
    label: "Comparator",
    icon: GitCompare,
    activeClass: "bg-[#2E7D32] text-white border-[#2E7D32]",
  },
  {
    id: "details",
    label: "Spectra Specs",
    icon: Zap,
    activeClass: "bg-[#C9992A] text-[#0B2D5C] border-[#C9992A]",
  },
  {
    id: "crystal",
    label: "Crystal Viewer",
    icon: Box,
    activeClass: "bg-[#7B1FA2] text-white border-[#7B1FA2]",
  },
  {
    id: "knowledge",
    label: "Knowledge Center",
    icon: BookOpen,
    activeClass: "bg-[#00838F] text-white border-[#00838F]",
  },
];

export default function MaterialsCenter({ onSetStatus }: MaterialsCenterProps) {
  const [activeView, setActiveView] = useState<MaterialsCenterView>("requirement");
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(
    MATERIALS_DATABASE[0]?.id ?? ""
  );

  const goToDetails = (materialId: string) => {
    setSelectedMaterialId(materialId);
    setActiveView("details");
  };

  const noopStatus = (status: string) => {
    if (onSetStatus) onSetStatus(status);
  };

  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[#FAF8F3] p-4 space-y-3 font-sans">
      {/* Title */}
      <h1 className="text-xl font-bold tracking-tight text-[#0B2D5C] font-mono flex items-center gap-2 shrink-0">
        Materials Center
      </h1>

      {/* Four distinct-colored navigation keys */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 shrink-0">
        {VIEW_KEYS.map((key) => {
          const Icon = key.icon;
          const isActive = activeView === key.id;
          return (
            <button
              key={key.id}
              onClick={() => setActiveView(key.id)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border font-mono text-xs font-bold transition-colors cursor-pointer ${
                isActive
                  ? key.activeClass
                  : "bg-white border-[#E3DFD3] text-[#4A5568] hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {key.label}
            </button>
          );
        })}
      </div>

      {/* Active view — renders the real, existing, unmodified component */}
      <div className="flex-1 min-h-0 overflow-y-auto border border-[#E3DFD3] bg-white rounded-md">
        {activeView === "requirement" && (
          <RequirementSearch onNavigateToDetails={goToDetails} onSetStatus={noopStatus} />
        )}
        {activeView === "lookup" && (
          <MaterialLookup initialMaterialId={selectedMaterialId} onNavigateToDetails={goToDetails} />
        )}
        {activeView === "comparison" && <MaterialComparison />}
        {activeView === "details" && (
          <MaterialDetailsView initialMaterialId={selectedMaterialId} onSetStatus={noopStatus} />
        )}
        {activeView === "crystal" && (
          <div className="p-4">
            <CrystalViewer materialName={selectedMaterialId} />
          </div>
        )}
        {activeView === "knowledge" && (
          <EngineeringKnowledgeCenter selectedMaterialId={selectedMaterialId} />
        )}
      </div>
    </div>
  );
}
