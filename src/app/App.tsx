/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import AppErrorBoundary from "../shared/components/AppErrorBoundary";
import type { NavigateHandler, TabId } from "../shared/navigation";
import Navigation from "../shared/components/Navigation";
import LandingPage from "../shared/components/LandingPage";
import GlobalPrintHeader from "../domains/reports/components/GlobalPrintHeader";
import GlobalPrintFooter from "../domains/reports/components/GlobalPrintFooter";

// Helper function to retry dynamic imports if network or cold-start chunk load fails
function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return React.lazy(async () => {
    const hasReloaded = sessionStorage.getItem("matrix_chunk_reloaded");
    try {
      return await factory();
    } catch (error) {
      console.warn("Dynamic chunk import failed. Retrying...", error);
      try {
        await new Promise((resolve) => setTimeout(resolve, 600));
        return await factory();
      } catch (retryError) {
        console.error("Second chunk import attempt failed.", retryError);
        if (!hasReloaded) {
          sessionStorage.setItem("matrix_chunk_reloaded", "true");
          window.location.reload();
          return new Promise<{ default: T }>(() => {});
        }
        throw retryError;
      }
    }
  });
}

// Lazy-loaded enterprise modules (Phase 1 Code Splitting with Retry Resilience)
const Dashboard = lazyWithRetry(() => import("../shared/components/Dashboard"));
import { EngineeringSessionProvider } from "../domains/cad/session/EngineeringSessionContext";
import { LanguageProvider } from "../shared/i18n/LanguageContext";
const MaterialLookup = lazyWithRetry(() => import("../domains/materials/components/MaterialLookup"));
const RequirementSearch = lazyWithRetry(() => import("../domains/materials/components/RequirementSearch"));
const MaterialsCenter = lazyWithRetry(() => import("../domains/materials/components/MaterialsCenter"));
const CadCenter = lazyWithRetry(() => import("../domains/cad/components/CadCenter"));
const EngineeringAnalysisCenter = lazyWithRetry(() => import("../domains/ai/components/EngineeringAnalysisCenter"));
const ProjectRepositoryCenter = lazyWithRetry(() => import("../shared/components/ProjectRepositoryCenter"));
const MaterialComparison = lazyWithRetry(() => import("../domains/materials/components/MaterialComparison"));
const MaterialDetailsView = lazyWithRetry(() => import("../domains/materials/components/MaterialDetailsView"));
const AIAssistant = lazyWithRetry(() => import("../domains/ai/components/AIAssistant"));
const FutureRoadmap = lazyWithRetry(() => import("../shared/components/Roadmap"));
const ReportCenter = lazyWithRetry(() => import("../domains/reports/components/ReportCenter"));
const DeveloperConsole = lazyWithRetry(() => import("../shared/components/DeveloperConsole"));
const EngineeringDecisionEngine = lazyWithRetry(() => import("../domains/ai/components/EngineeringDecisionEngine"));
const CadWorkspace = lazyWithRetry(() => import("../domains/cad/components/CadWorkspace"));
const FeaInterface = lazyWithRetry(() => import("../domains/simulation/components/FeaInterface"));
const AIEngineeringEvaluationWorkspace = lazyWithRetry(() => import("../domains/ai/components/AIEngineeringEvaluationWorkspace"));
const ExecutiveDemonstrationCenter = lazyWithRetry(() => import("../shared/components/ExecutiveDemonstrationCenter"));
const EngineeringDecisionEvidenceWorkspace = lazyWithRetry(() => import("../domains/reports/components/EngineeringDecisionEvidenceWorkspace"));
const EngineeringWhatIfAnalysisWorkspace = lazyWithRetry(() => import("../domains/reports/components/EngineeringWhatIfAnalysisWorkspace"));
const EngineeringKnowledgeCenter = lazyWithRetry(() => import("../domains/knowledge/components/EngineeringKnowledgeCenter"));
const EngineeringWorkflowAutomation = lazyWithRetry(() => import("../shared/components/EngineeringWorkflowAutomation"));
const CadMetadataValidationWorkspace = lazyWithRetry(() => import("../domains/cad/components/CadMetadataValidationWorkspace"));
const EngineeringContextWorkspace = lazyWithRetry(() => import("../domains/materials/components/EngineeringContextWorkspace"));

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] space-y-4">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1565C0] border-t-transparent"></div>
      <p className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest animate-pulse">DECRYPTING ALLOY CHUNKS...</p>
    </div>
  );
}

export default function App() {
  const [currentTab, setCurrentTab] = useState<TabId | string>("landing");
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>("MAT-000001");
  const [systemStatus, setSystemStatus] = useState<string>("ACTIVE // FULL INTEGRITY");

  // Clear transient reload recovery guards once successfully mounted
  useEffect(() => {
    sessionStorage.removeItem("matrix_chunk_reloaded");
    sessionStorage.removeItem("matrix_auto_recovered");
    sessionStorage.removeItem("matrix_unhandled_reload");
    sessionStorage.removeItem("matrix_silent_recovered");
  }, [currentTab]);

  // Router handler that allows cross-tab jumps
  const handleNavigateAndSelect: NavigateHandler = (tab, materialId) => {
    if (materialId) {
      setSelectedMaterialId(materialId);
    }
    setCurrentTab(tab);
    setSystemStatus(`ACTIVE // VIEWING SECTION: ${tab.toUpperCase()}`);
    
    // Auto restore normal status after brief transition
    setTimeout(() => {
      setSystemStatus("ACTIVE // FULL INTEGRITY");
    }, 1500);
  };

  const handleSetTab: NavigateHandler = (tab) => {
    setCurrentTab(tab);
    setSystemStatus(`ACTIVE // ROUTING: ${tab.toUpperCase()}`);
    setTimeout(() => {
      setSystemStatus("ACTIVE // FULL INTEGRITY");
    }, 1500);
  };

  const renderActiveScreen = () => {
    switch (currentTab) {
      case "landing":
        return <LandingPage onStartSearch={(tab) => handleNavigateAndSelect(tab)} selectedMaterialId={selectedMaterialId} />;
      case "dashboard":
        return (
          <Dashboard 
            onNavigate={(tab, materialId) => handleNavigateAndSelect(tab, materialId)} 
            onSetStatus={(status) => setSystemStatus(status)}
          />
        );
      case "cad-workspace":
        return (
          <CadWorkspace 
            onNavigate={(tab, materialId) => handleNavigateAndSelect(tab, materialId)}
          />
        );
      case "materials-center":
        return <MaterialsCenter onSetStatus={setSystemStatus} />;
      case "cad-center":
        return <CadCenter onNavigate={(tab, materialId) => handleNavigateAndSelect(tab, materialId)} />;
      case "engineering-analysis-center":
        return (
          <EngineeringAnalysisCenter
            onNavigate={(tab, materialId) => handleNavigateAndSelect(tab, materialId)}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "project-repository":
        return <ProjectRepositoryCenter />;
      case "cad-metadata-validation":
      case "metadata-validation":
        return (
          <CadMetadataValidationWorkspace
            onNavigate={(tab, matId) => handleNavigateAndSelect(tab, matId)}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "fea-interface":
        return (
          <FeaInterface
            onNavigate={(tab, materialId) => handleNavigateAndSelect(tab, materialId)}
            initialMaterialId={selectedMaterialId}
          />
        );
      case "lookup":
        return (
          <MaterialLookup 
            initialMaterialId={selectedMaterialId}
            onNavigateToDetails={(materialId) => handleNavigateAndSelect("details", materialId)}
          />
        );
      case "requirement":
        return (
          <RequirementSearch 
            onNavigateToDetails={(materialId) => handleNavigateAndSelect("details", materialId)}
            onSetStatus={(status) => setSystemStatus(status)}
          />
        );
      case "ai-evaluation":
      case "ai-evaluation-workspace":
        return <AIEngineeringEvaluationWorkspace />;
      case "executive-demo":
      case "demo-center":
        return <ExecutiveDemonstrationCenter onNavigate={(tab, matId) => handleNavigateAndSelect(tab, matId)} />;
      case "decision-evidence":
      case "decision-evidence-workspace":
        return (
          <EngineeringDecisionEvidenceWorkspace
            onNavigate={(tab, matId) => handleNavigateAndSelect(tab, matId)}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "what-if":
      case "whatif-workspace":
        return (
          <EngineeringWhatIfAnalysisWorkspace
            onNavigate={(tab, matId) => handleNavigateAndSelect(tab, matId)}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "knowledge-center":
      case "engineering-knowledge":
        return (
          <EngineeringKnowledgeCenter
            onNavigate={(tab, matId) => handleNavigateAndSelect(tab, matId)}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "workflow-automation":
      case "automation":
      case "workflow":
        return (
          <EngineeringWorkflowAutomation
            onNavigate={(tab, matId) => handleNavigateAndSelect(tab, matId)}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "comparison":
        return <MaterialComparison />;
      case "reports":
        return (
          <ReportCenter 
            onNavigate={(tab, materialId) => handleNavigateAndSelect(tab, materialId)}
            selectedMaterialId={selectedMaterialId}
            onSetSelectedMaterialId={setSelectedMaterialId}
          />
        );
      case "details":
        return (
          <MaterialDetailsView 
            initialMaterialId={selectedMaterialId}
            onSetStatus={(status) => setSystemStatus(status)}
          />
        );
      case "ai-assistant":
        return <AIAssistant onNavigate={(tab, matId) => handleNavigateAndSelect(tab, matId)} />;
      case "ede":
        return <EngineeringDecisionEngine onNavigateToReport={(materialId) => handleNavigateAndSelect("reports", materialId)} />;
      case "roadmap":
        return <FutureRoadmap />;
      case "developer":
        return <DeveloperConsole />;
      case "engineering-context":
        return <EngineeringContextWorkspace onNavigate={handleNavigateAndSelect} />;
      default:
        return <LandingPage onStartSearch={(tab) => handleNavigateAndSelect(tab)} />;
    }
  };

  return (
    <LanguageProvider>
    <EngineeringSessionProvider>
    <div className="h-screen max-h-screen overflow-hidden bg-[#FAF8F3] text-[#0B2D5C] flex flex-col font-sans antialiased selection:bg-[#0B2D5C]/20 selection:text-[#0B2D5C] print:bg-white print:text-black print:p-4 print:h-auto print:overflow-visible">
      {/* Dedicated Global PDF Print Header (Only visible on print) */}
      <GlobalPrintHeader currentTab={currentTab} />

      {/* Navigation HUD Shell */}
      <Navigation 
        currentTab={currentTab} 
        setCurrentTab={handleSetTab} 
        systemStatus={systemStatus} 
      />

      {/* Main View Area with custom dot/grid styling */}
      <main className="flex-1 bg-[#FAF8F3] overflow-y-auto overflow-x-hidden flex flex-col min-h-0 print:overflow-visible print:p-0 print:bg-white">
        <AppErrorBoundary>
          <React.Suspense fallback={<LoadingSpinner />}>
            {renderActiveScreen()}
          </React.Suspense>
        </AppErrorBoundary>
      </main>

      {/* Dedicated Global PDF Print Footer (Only visible on print) */}
      <GlobalPrintFooter currentTab={currentTab} />

      {/* Global Dark Enterprise Status Footer */}
      {(currentTab === "landing" || currentTab === "home") && (
        <footer className="border-t border-[#D0D7DE] bg-[#0F172A] text-slate-300 print:hidden select-none">
          {/* Live Status Bar Line */}
          <div className="mx-auto max-w-[1600px] px-6 py-2.5 font-mono text-[10px] flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-slate-400">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Repository Ready
              </span>
              <span className="text-slate-700">|</span>

              <span className="flex items-center gap-1.5 text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                AI Engine Online
              </span>
              <span className="text-slate-700">|</span>

              <span className="flex items-center gap-1.5 text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Engineering Database Verified
              </span>
              <span className="text-slate-700">|</span>

              <span className="flex items-center gap-1.5 text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                GPU Enabled
              </span>
              <span className="text-slate-700">|</span>

              <span className="flex items-center gap-1.5 text-emerald-300 font-bold bg-indigo-950/60 border border-indigo-800/60 px-2 py-0.5 rounded">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Decision Engine Active
              </span>
            </div>

            <div className="flex items-center gap-4 text-slate-400 text-[10px]">
              <span className="font-semibold text-slate-300">SYSTEM NODE: READY</span>
              <span className="text-slate-700">|</span>
              <span>© 2026 MATRIX AI Platform</span>
            </div>
          </div>
        </footer>
      )}
    </div>
    </EngineeringSessionProvider>
    </LanguageProvider>
  );
}

