/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringAnalysisCenter
 *
 * A composition page hosting the real, existing engineering analysis
 * workflow as internal views, switched by navigation keys, without
 * leaving this page. Contains ZERO analysis logic of its own - it
 * renders the real, existing components directly:
 *
 *   - FEA Interface
 *   - AI Engineering Evaluation
 *   - Engineering Decision Engine
 *
 * Matches the required workflow: CAD/STEP -> Geometry -> Metadata -> FEA
 * -> AI Engineering Evaluation -> Engineering Decision Engine.
 */

import React, { useState } from "react";
import { Layers, Brain, Cpu, GitBranch, FileCheck, ClipboardList, FileBarChart } from "lucide-react";
import FeaInterface from "../../simulation/components/FeaInterface";
import AIEngineeringEvaluationWorkspace from "./AIEngineeringEvaluationWorkspace";
import EngineeringDecisionEngine from "./EngineeringDecisionEngine";
import EngineeringWhatIfAnalysisWorkspace from "../../reports/components/EngineeringWhatIfAnalysisWorkspace";
import EngineeringDecisionEvidenceWorkspace from "../../reports/components/EngineeringDecisionEvidenceWorkspace";
import EngineeringContextWorkspace from "../../materials/components/EngineeringContextWorkspace";
import FeaModelWorkspace from "../../simulation/components/FeaModelWorkspace";
import ReportModal from "../../../shared/components/ReportModal";
import type { ReportData } from "../../../shared/reporting/reportData";
import { useEngineeringSession } from "../../cad/session/EngineeringSessionContext";
import { buildEngineeringAssessmentReport } from "../reporting/buildEngineeringAssessmentReport";
import type { NavigateHandler } from "../../../shared/navigation";

type AnalysisView = "fea-model-workspace" | "fea" | "ai-evaluation" | "decision-engine" | "engineering-context" | "what-if" | "decision-evidence";

interface EngineeringAnalysisCenterProps {
  onNavigate?: NavigateHandler;
  selectedMaterialId?: string;
}

const VIEW_KEYS: { id: AnalysisView; label: string; icon: typeof Layers; activeClass: string }[] = [
  { id: "fea-model-workspace", label: "FEA MODEL WORKSPACE", icon: ClipboardList, activeClass: "bg-emerald-600 text-white border-emerald-600" },
  { id: "engineering-context", label: "Engineering Context", icon: ClipboardList, activeClass: "bg-[#0B2D5C] text-white border-[#0B2D5C]" },
  { id: "fea", label: "FEA Interface", icon: Layers, activeClass: "bg-[#1976D2] text-white border-[#1976D2]" },
  { id: "ai-evaluation", label: "AI Engineering Evaluation", icon: Brain, activeClass: "bg-[#2E7D32] text-white border-[#2E7D32]" },
  { id: "decision-engine", label: "Engineering Decision Engine", icon: Cpu, activeClass: "bg-[#C9992A] text-[#0B2D5C] border-[#C9992A]" },
  { id: "what-if", label: "What-If Analysis", icon: GitBranch, activeClass: "bg-[#7B1FA2] text-white border-[#7B1FA2]" },
  { id: "decision-evidence", label: "Decision Evidence", icon: FileCheck, activeClass: "bg-[#00838F] text-white border-[#00838F]" },
];

export default function EngineeringAnalysisCenter({ onNavigate, selectedMaterialId }: EngineeringAnalysisCenterProps) {
  const [activeView, setActiveView] = useState<AnalysisView>("fea-model-workspace");
  const { runEngineeringAssessment, currentWorkflowStep } = useEngineeringSession();
  const isNextRequiredAction = currentWorkflowStep === "ENGINEERING_ASSESSMENT";
  const [assessmentReport, setAssessmentReport] = useState<ReportData | null>(null);

  const handleGenerateAssessment = () => {
    const result = runEngineeringAssessment();
    setAssessmentReport(buildEngineeringAssessmentReport(result));
  };

  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[#FAF8F3] p-4 space-y-3 font-sans">
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-xl font-bold tracking-tight text-[#0B2D5C] font-mono flex items-center gap-2">
          Engineering Analysis Center
        </h1>
        <button
          onClick={handleGenerateAssessment}
          title={isNextRequiredAction ? "This is the next required engineering action" : undefined}
          className={`flex items-center gap-2 font-mono text-xs font-bold px-3.5 py-2 rounded-md cursor-pointer shadow-xs transition-all ${
            isNextRequiredAction
              ? "bg-[#C9992A] text-[#0B2D5C] ring-2 ring-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.35)] border border-emerald-500"
              : "bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C]"
          }`}
        >
          <FileBarChart className={`h-4 w-4 text-[#0B2D5C]`} />
          GENERATE ENGINEERING ASSESSMENT
          {isNextRequiredAction && (
            <span className="ml-1 h-2 w-2 rounded-full bg-emerald-500 shrink-0" title="Next required action" />
          )}
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 shrink-0">
        {VIEW_KEYS.map((key) => {
          const Icon = key.icon;
          const isActive = activeView === key.id;
          return (
            <button
              key={key.id}
              onClick={() => setActiveView(key.id)}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-md border font-mono text-xs font-bold transition-colors cursor-pointer ${
                isActive ? key.activeClass : "bg-white border-[#E3DFD3] text-[#4A5568] hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {key.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto border border-[#E3DFD3] bg-white rounded-md">
        {activeView === "fea-model-workspace" && <FeaModelWorkspace />}
        {activeView === "engineering-context" && <EngineeringContextWorkspace onNavigate={onNavigate} />}
        {activeView === "fea" && (
          <FeaInterface
            onNavigate={(tab, materialId) => {
              // Stay within this Center for the two analysis stages that
              // belong here; only genuinely external targets (e.g. CAD
              // Workspace, Reports) go through the real parent onNavigate.
              if (tab === "ai-evaluation-workspace") setActiveView("ai-evaluation");
              else if (onNavigate) onNavigate(tab, materialId);
            }}
            initialMaterialId={selectedMaterialId}
          />
        )}
        {activeView === "ai-evaluation" && <AIEngineeringEvaluationWorkspace />}
        {activeView === "decision-engine" && (
          <EngineeringDecisionEngine
            onNavigateToReport={(materialId) => onNavigate && onNavigate("reports", materialId)}
          />
        )}
        {activeView === "what-if" && (
          <EngineeringWhatIfAnalysisWorkspace onNavigate={onNavigate} selectedMaterialId={selectedMaterialId} />
        )}
        {activeView === "decision-evidence" && (
          <EngineeringDecisionEvidenceWorkspace onNavigate={onNavigate} selectedMaterialId={selectedMaterialId} />
        )}
      </div>

      {assessmentReport && (
        <ReportModal title="Engineering Assessment Report" isOpen={!!assessmentReport} onClose={() => setAssessmentReport(null)} reportData={assessmentReport}>
          <div className="space-y-4 text-xs">
            {assessmentReport.subtitle && <p className="text-[#4A5568] italic">{assessmentReport.subtitle}</p>}
            {assessmentReport.sections.map((section, i) => (
              <div key={i}>
                <h3 className="font-mono font-bold text-[#0B2D5C] uppercase text-[10px] border-b border-[#E3DFD3] pb-1 mb-2">{section.heading}</h3>
                <div className="space-y-1 font-mono text-[11px] text-[#4A5568]">
                  {section.lines.length > 0 ? (
                    section.lines.map((line, j) => <div key={j}>{line}</div>)
                  ) : (
                    <div className="italic">No data available for this section.</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ReportModal>
      )}
    </div>
  );
}
