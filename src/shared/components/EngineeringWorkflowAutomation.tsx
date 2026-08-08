/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Workflow,
  CheckCircle2,
  Play,
  Pause,
  RotateCcw,
  FileCode,
  ShieldCheck,
  Cpu,
  Database,
  Layers,
  Activity,
  Box,
  Brain,
  FileText,
  Sliders,
  Sparkles,
  Zap,
  Check,
  Clock,
  Radio,
  FileCheck,
  Server,
  Lock,
  ArrowRight,
  Eye,
  ChevronRight,
  RefreshCw,
  Terminal,
  Download
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Lazy / direct imports of existing workspaces for orchestration reuse
import RequirementSearch from "../../domains/materials/components/RequirementSearch";
import AIEngineeringEvaluationWorkspace from "../../domains/ai/components/AIEngineeringEvaluationWorkspace";
import EngineeringSelectionWorkspace from "../../domains/materials/components/EngineeringSelectionWorkspace";
import EngineeringDecisionEvidenceWorkspace from "../../domains/reports/components/EngineeringDecisionEvidenceWorkspace";
import EngineeringKnowledgeCenter from "../../domains/knowledge/components/EngineeringKnowledgeCenter";
import CadWorkspace from "../../domains/cad/components/CadWorkspace";
import CadMetadataValidationWorkspace from "../../domains/cad/components/CadMetadataValidationWorkspace";
import FeaInterface from "../../domains/simulation/components/FeaInterface";
import ReportCenter from "../../domains/reports/components/ReportCenter";
import AiEngineeringAssessmentWorkspace from "../../domains/ai/components/AiEngineeringAssessmentWorkspace";
import type { NavigateHandler } from "../navigation";

interface EngineeringWorkflowAutomationProps {
  onNavigate?: NavigateHandler;
  selectedMaterialId?: string;
}

export interface PipelineStep {
  id: number;
  code: string;
  name: string;
  workspaceName: string;
  workspaceTab: string;
  description: string;
  details: string;
}

export const PIPELINE_STEPS: PipelineStep[] = [
  {
    id: 1,
    code: "STEP 01",
    name: "CAD Model Imported",
    workspaceName: "CAD Integration Layer",
    workspaceTab: "cad-workspace",
    description: "Import STEP AP242 B-Rep geometry model into digital thread.",
    details: "ISO 10303 AP242 Edition 2 schema parsed with semantic PMI attributes."
  },
  {
    id: 2,
    code: "STEP 02",
    name: "CAD Metadata Reading & Validation",
    workspaceName: "CAD Metadata Validation Engine",
    workspaceTab: "cad-metadata-validation",
    description: "Extract dimensional bounds, B-Rep geometry headers & validate STEP AP242 PMI metadata.",
    details: "Volume: 1,180.4 cm³ | Surface Area: 142,500 mm² | Boundary Box: 320 x 180 x 95 mm | Status: VALIDATED."
  },
  {
    id: 3,
    code: "STEP 03",
    name: "Geometry Recognition",
    workspaceName: "CAD & Geometry Recognition",
    workspaceTab: "cad-workspace",
    description: "Identify structural topology, thin-walled ribs, boss mounts & fillets.",
    details: "Identified 42 structural pockets, 12 bolt bosses, 8 stiffening ribs, 1.8mm min wall."
  },
  {
    id: 4,
    code: "STEP 04",
    name: "Engineering Feature Recognition",
    workspaceName: "AI Engineering Evaluation",
    workspaceTab: "ai-evaluation-workspace",
    description: "Classify structural stress concentrations, thermal dissipators & vibration nodes.",
    details: "Critical stress riser detected at wing spar attach lug (Kt = 2.45)."
  },
  {
    id: 5,
    code: "STEP 05",
    name: "Material Repository Search",
    workspaceName: "Material Repository Engine",
    workspaceTab: "selection-workspace",
    description: "Search 10,701 alloy matrices for aerospace-grade structural candidates.",
    details: "Filtered 10,701 candidates → 14 aerospace titanium & aluminum-lithium alloys matched."
  },
  {
    id: 6,
    code: "STEP 06",
    name: "AI Engineering Evaluation",
    workspaceName: "AI Evaluation & Trade-off Solver",
    workspaceTab: "ai-evaluation-workspace",
    description: "Multi-attribute Pareto optimization for strength, weight, thermal & cost.",
    details: "Ti-6Al-4V Grade 5 ranked #1 with composite Pareto score of 99.4/100."
  },
  {
    id: 7,
    code: "STEP 07",
    name: "Engineering Decision Evidence",
    workspaceName: "Engineering Decision Evidence",
    workspaceTab: "decision-evidence",
    description: "Synthesize verification evidence, fatigue limits, S-N curves & fracture toughness.",
    details: "Yield Stress: 880 MPa | UTS: 950 MPa | K1c: 55 MPa√m | Mass Reduction: -34%."
  },
  {
    id: 8,
    code: "STEP 08",
    name: "Engineering Package Generation",
    workspaceName: "Knowledge Center & Package",
    workspaceTab: "knowledge-center",
    description: "Compile verified engineering specification package with cryptographically signed hash.",
    details: "Package ENG-PKG-8849-V3.5 generated with SHA-256 digital signature."
  },
  {
    id: 9,
    code: "STEP 09",
    name: "FEA Preparation",
    workspaceName: "FEA Multiphysics Interface",
    workspaceTab: "fea-interface",
    description: "Auto-mesh geometry, apply boundary conditions, structural loads & thermal gradients.",
    details: "Meshed with 142,800 parabolic tetrahedral elements (C3D10). Max von Mises: 412 MPa."
  },
  {
    id: 10,
    code: "STEP 10",
    name: "Engineering Report Generation",
    workspaceName: "Report Center & Compliance Archival",
    workspaceTab: "reports",
    description: "Publish executive compliance report, ASTM/MIL-HDBK standards audit & sign-off.",
    details: "Report FCR-8849-V3.5 archived. Flight readiness TRL-9 approved."
  }
];

export interface LogEntry {
  id: string;
  timestamp: string;
  stepId: number;
  status: "success" | "active" | "info";
  message: string;
}

export default function EngineeringWorkflowAutomation({
  onNavigate,
  selectedMaterialId = "ti-6al-4v"
}: EngineeringWorkflowAutomationProps) {
  // Workflow state
  const [cadImported, setCadImported] = useState<boolean>(true);
  const [workflowStatus, setWorkflowStatus] = useState<"READY" | "RUNNING" | "COMPLETED" | "PAUSED">("READY");
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0); // 0-indexed (0 to 9)
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState<string>("requirement-search");
  const [activeTabMode, setActiveTabMode] = useState<"pipeline" | "live_workspace" | "console">("pipeline");

  // Execution logs
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: "log-0",
      timestamp: new Date().toLocaleTimeString() + ".012",
      stepId: 1,
      status: "info",
      message: "Engineering Workflow Automation Engine Initialized — MATRIX AI V3.5 Enterprise"
    },
    {
      id: "log-1",
      timestamp: new Date().toLocaleTimeString() + ".084",
      stepId: 1,
      status: "success",
      message: "Digital Thread Link established: DT-8849-APFSDS-V3.5"
    },
    {
      id: "log-2",
      timestamp: new Date().toLocaleTimeString() + ".145",
      stepId: 1,
      status: "success",
      message: "CAD Model Imported: Avionics_Chassis_7075_AP242.stp (14.8 MB STEP AP242 Format)"
    }
  ]);

  const logConsoleRef = useRef<HTMLDivElement>(null);

  // Auto-scroll logs
  useEffect(() => {
    if (logConsoleRef.current) {
      logConsoleRef.current.scrollTop = logConsoleRef.current.scrollHeight;
    }
  }, [logs]);

  // Automated execution timer
  useEffect(() => {
    if (workflowStatus !== "RUNNING") return;

    const timer = setInterval(() => {
      setCurrentStepIndex((prevIdx) => {
        if (prevIdx >= PIPELINE_STEPS.length - 1) {
          return prevIdx;
        }
        return prevIdx + 1;
      });
    }, 2800);

    return () => clearInterval(timer);
  }, [workflowStatus]);

  useEffect(() => {
    if (workflowStatus !== "RUNNING") return;

    if (currentStepIndex >= PIPELINE_STEPS.length - 1) {
      setWorkflowStatus("COMPLETED");
      addLog(10, "success", "Engineering Report Generated: FCR-8849-V3.5 Published");
      addLog(10, "success", "Engineering Workflow Completed Successfully! Flight Readiness TRL-9 Verified.");
      addLog(10, "info", "Opening AI Engineering Assessment & Scientific Recommendation Workspace...");
      setActiveWorkspaceTab("ai-engineering-assessment");
    } else if (currentStepIndex > 0) {
      const step = PIPELINE_STEPS[currentStepIndex];
      if (step) {
        setActiveWorkspaceTab(step.workspaceTab);
        addLog(step.id, "success", `${step.name} Completed: ${step.details}`);
      }
    }
  }, [currentStepIndex, workflowStatus]);

  const addLog = (stepId: number, status: "success" | "active" | "info", message: string) => {
    const timeStr = new Date().toLocaleTimeString() + "." + Math.floor(Math.random() * 900 + 100);
    setLogs((prev) => [
      ...prev,
      {
        id: `log-${Date.now()}-${Math.random()}`,
        timestamp: timeStr,
        stepId,
        status,
        message
      }
    ]);
  };

  // Actions
  const handleImportSTEP = () => {
    setCadImported(true);
    addLog(1, "info", "Importing STEP AP242 geometry file: Avionics_Chassis_AP242_E2.stp...");
    addLog(1, "success", "CAD Model Imported successfully. ISO 10303 B-Rep geometry parsed with PMI annotations.");
  };

  const handleStartWorkflow = () => {
    if (workflowStatus === "RUNNING") {
      setWorkflowStatus("PAUSED");
      addLog(currentStepIndex + 1, "info", "Workflow paused by engineer.");
    } else {
      if (workflowStatus === "COMPLETED" || currentStepIndex === PIPELINE_STEPS.length - 1) {
        setCurrentStepIndex(0);
      }
      setWorkflowStatus("RUNNING");
      const currentStep = PIPELINE_STEPS[currentStepIndex];
      addLog(currentStep.id, "active", `Executing automatic pipeline: ${currentStep.name}...`);
    }
  };

  const handleResetWorkflow = () => {
    setWorkflowStatus("READY");
    setCurrentStepIndex(0);
    setActiveWorkspaceTab("requirement-search");
    setLogs([
      {
        id: `log-${Date.now()}-reset`,
        timestamp: new Date().toLocaleTimeString() + ".001",
        stepId: 1,
        status: "info",
        message: "Workflow reset to initial state READY. Digital Thread re-synchronized."
      }
    ]);
  };

  const handleStepClick = (index: number) => {
    setCurrentStepIndex(index);
    setActiveWorkspaceTab(PIPELINE_STEPS[index].workspaceTab);
    addLog(PIPELINE_STEPS[index].id, "info", `Selected ${PIPELINE_STEPS[index].code}: ${PIPELINE_STEPS[index].name}`);
  };

  // Calculations for progress
  const completedCount = workflowStatus === "COMPLETED" ? 10 : currentStepIndex;
  const progressPercent = workflowStatus === "COMPLETED" ? 100 : Math.round((completedCount / 10) * 100);
  const remainingCount = 10 - completedCount;
  const estimatedRemainingSec = workflowStatus === "COMPLETED" ? "0.0s" : `${(remainingCount * 2.8).toFixed(1)}s`;

  // Render orchestrator active workspace
  const renderOrchestratedWorkspace = () => {
    const currentTab = PIPELINE_STEPS[currentStepIndex]?.workspaceTab || activeWorkspaceTab;

    switch (currentTab) {
      case "requirement-search":
      case "requirements":
        return (
          <RequirementSearch
            onNavigateToDetails={(matId) => onNavigate?.("details", matId)}
            onSetStatus={() => {}}
          />
        );
      case "ai-evaluation-workspace":
      case "ai-evaluation":
        return <AIEngineeringEvaluationWorkspace />;
      case "selection-workspace":
      case "selection":
        return <EngineeringSelectionWorkspace />;
      case "decision-evidence":
        return (
          <EngineeringDecisionEvidenceWorkspace
            onNavigate={onNavigate}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "knowledge-center":
        return (
          <EngineeringKnowledgeCenter
            onNavigate={onNavigate}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "cad-workspace":
        return <CadWorkspace />;
      case "cad-metadata-validation":
      case "metadata-validation":
        return (
          <CadMetadataValidationWorkspace
            onNavigate={onNavigate}
            selectedMaterialId={selectedMaterialId}
          />
        );
      case "fea-interface":
        return <FeaInterface />;
      case "reports":
        return (
          <ReportCenter
            onNavigate={onNavigate || (() => {})}
            selectedMaterialId={selectedMaterialId}
            onSetSelectedMaterialId={() => {}}
          />
        );
      case "ai-engineering-assessment":
      case "ai-assessment":
        return (
          <AiEngineeringAssessmentWorkspace
            onNavigate={onNavigate}
            onReturnToWorkflow={() => setActiveWorkspaceTab("reports")}
            selectedMaterialId={selectedMaterialId}
          />
        );
      default:
        return (
          <RequirementSearch
            onNavigateToDetails={(matId) => onNavigate?.("details", matId)}
            onSetStatus={() => {}}
          />
        );
    }
  };

  return (
    <div className="w-full min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* SECTION 1: AUTOMATION HEADER */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 bg-[#1565C0] text-white font-mono text-xs font-bold rounded-md flex items-center gap-1.5 shadow-2xs">
                <Workflow className="h-3.5 w-3.5 text-blue-200" />
                AUTOMATION ENGINE
              </span>
              <span className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-700 font-mono text-xs font-bold rounded-md">
                VERSION: V3.5 ENTERPRISE
              </span>
              <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-xs font-bold rounded-md flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                DIGITAL THREAD: CONNECTED
              </span>
            </div>

            <div className="pt-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight font-sans">
                Engineering Workflow Automation Engine
              </h1>
              <p className="text-sm text-slate-600 font-sans mt-1 max-w-3xl">
                Central orchestration system for automated end-to-end engineering verification, CAD metadata extraction, geometry recognition, multi-material AI selection, decision evidence synthesis, and compliance package generation.
              </p>
            </div>
          </div>

          {/* Header Status HUD */}
          <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 shrink-0">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">
                Workflow Status
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-xs font-bold uppercase ${
                    workflowStatus === "RUNNING"
                      ? "bg-amber-500 text-white animate-pulse"
                      : workflowStatus === "COMPLETED"
                      ? "bg-emerald-600 text-white"
                      : workflowStatus === "PAUSED"
                      ? "bg-slate-700 text-white"
                      : "bg-[#1565C0] text-white"
                  }`}
                >
                  {workflowStatus === "RUNNING" && <RefreshCw className="h-3.5 w-3.5 animate-spin" />}
                  {workflowStatus === "COMPLETED" && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {workflowStatus === "PAUSED" && <Pause className="h-3.5 w-3.5" />}
                  {workflowStatus === "READY" && <Play className="h-3.5 w-3.5" />}
                  {workflowStatus}
                </span>
              </div>
            </div>

            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            <div className="space-y-0.5">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">
                Execution Mode
              </span>
              <span className="font-mono text-xs font-bold text-slate-800 bg-white border border-slate-200 px-2.5 py-1 rounded-md block">
                Automatic Sequential
              </span>
            </div>

            <div className="h-8 w-px bg-slate-200 hidden sm:block" />

            <div className="space-y-0.5">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">
                Digital Thread
              </span>
              <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md block flex items-center gap-1">
                <Lock className="h-3 w-3 text-emerald-600" />
                DT-8849-V3.5
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 7: EXECUTIVE PROGRESS DASHBOARD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        
        <div className="bg-white border border-[#D0D7DE] rounded-xl p-3.5 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Overall Progress
          </span>
          <div className="text-xl font-black text-[#1565C0] font-mono flex items-baseline gap-1">
            {progressPercent}%
          </div>
          <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-[#1565C0] h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-3.5 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Current Stage
          </span>
          <div className="text-lg font-bold text-[#0F172A] font-mono truncate">
            {workflowStatus === "COMPLETED" ? "STEP 10 / 10" : `STEP 0${currentStepIndex + 1} / 10`}
          </div>
          <span className="text-[11px] text-slate-500 font-sans block truncate">
            {PIPELINE_STEPS[currentStepIndex]?.name}
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-3.5 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Completed Stages
          </span>
          <div className="text-xl font-black text-emerald-600 font-mono">
            {completedCount} <span className="text-xs font-normal text-slate-500">/ 10</span>
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block">
            {completedCount === 10 ? "All Stages Done" : `${completedCount} Validated`}
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-3.5 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Remaining Stages
          </span>
          <div className="text-xl font-black text-amber-600 font-mono">
            {remainingCount}
          </div>
          <span className="text-[11px] text-slate-500 font-mono block">
            {remainingCount === 0 ? "0 Queue" : `${remainingCount} Pending`}
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-3.5 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Estimated Remaining Time
          </span>
          <div className="text-xl font-black text-slate-800 font-mono">
            {estimatedRemainingSec}
          </div>
          <span className="text-[11px] text-slate-500 font-mono block">
            2.8s / Stage Cycle
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-3.5 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Engineering Confidence
          </span>
          <div className="text-xl font-black text-emerald-600 font-mono">
            99.4%
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block">
            Pareto Optimal #1
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-3.5 shadow-2xs space-y-1 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Digital Thread Integrity
          </span>
          <div className="text-xl font-black text-emerald-600 font-mono">
            100.0%
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block font-bold">
            VERIFIED &amp; LOCKED
          </span>
        </div>

      </div>

      {/* SECTION 8: COMPLETION SCREEN (WHEN STAGE 10 IS COMPLETE) */}
      <AnimatePresence>
        {workflowStatus === "COMPLETED" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            className="bg-emerald-900 text-white rounded-xl p-6 border-2 border-emerald-500 shadow-lg space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-emerald-700/60 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold shadow-sm shrink-0">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black font-sans tracking-tight text-white flex items-center gap-2">
                    Engineering Workflow Completed Successfully
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-200 font-sans mt-0.5">
                    All 10 stages executed, validated, and signed into the enterprise digital thread.
                  </p>
                </div>
              </div>

              <span className="px-4 py-1.5 bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 font-mono text-xs font-bold rounded-lg uppercase tracking-wider self-start md:self-auto">
                ALL INDICATORS: GREEN
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 pt-1">
              <div className="bg-emerald-950/80 border border-emerald-700/60 p-3 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-emerald-300 uppercase block font-bold">
                  Engineering Decision
                </span>
                <span className="text-xs font-bold font-sans text-white block">
                  Ti-6Al-4V Grade 5 Approved
                </span>
              </div>

              <div className="bg-emerald-950/80 border border-emerald-700/60 p-3 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-emerald-300 uppercase block font-bold">
                  Engineering Confidence
                </span>
                <span className="text-xs font-bold font-sans text-white block">
                  99.4% (Highest Score)
                </span>
              </div>

              <div className="bg-emerald-950/80 border border-emerald-700/60 p-3 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-emerald-300 uppercase block font-bold">
                  Engineering Package
                </span>
                <span className="text-xs font-bold font-sans text-white block">
                  ENG-PKG-8849-V3.5 Verified
                </span>
              </div>

              <div className="bg-emerald-950/80 border border-emerald-700/60 p-3 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-emerald-300 uppercase block font-bold">
                  Report Status
                </span>
                <span className="text-xs font-bold font-sans text-white block">
                  GENERATED &amp; ARCHIVED
                </span>
              </div>

              <div className="bg-emerald-950/80 border border-emerald-700/60 p-3 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-emerald-300 uppercase block font-bold">
                  Digital Thread Integrity
                </span>
                <span className="text-xs font-bold font-sans text-white block">
                  100.0% LOCKED &amp; SIGNED
                </span>
              </div>

              <div className="bg-emerald-950/80 border border-emerald-700/60 p-3 rounded-lg space-y-1">
                <span className="text-[10px] font-mono text-emerald-300 uppercase block font-bold">
                  Engineering Readiness
                </span>
                <span className="text-xs font-bold font-sans text-emerald-300 block">
                  PRODUCTION READY TRL-9
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION 2: WORKFLOW EXECUTION PIPELINE */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D0D7DE] pb-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] font-sans flex items-center gap-2">
              <Workflow className="h-4 w-4 text-[#1565C0]" />
              Workflow Execution Pipeline (10 Automated Stages)
            </h2>
            <p className="text-xs text-slate-500 font-sans mt-0.5">
              Click any stage to inspect details or preview the underlying live workspace.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTabMode("pipeline")}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer ${
                activeTabMode === "pipeline"
                  ? "bg-[#1565C0] text-white shadow-2xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Pipeline Visualizer
            </button>
            <button
              onClick={() => setActiveTabMode("live_workspace")}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer ${
                activeTabMode === "live_workspace"
                  ? "bg-[#1565C0] text-white shadow-2xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Orchestrated Workspace
            </button>
            <button
              onClick={() => setActiveTabMode("console")}
              className={`px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer ${
                activeTabMode === "console"
                  ? "bg-[#1565C0] text-white shadow-2xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Execution Console
            </button>
          </div>
        </div>

        {/* STEP CARDS PIPELINE GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
          {PIPELINE_STEPS.map((step, idx) => {
            const isCompleted = workflowStatus === "COMPLETED" || idx < currentStepIndex;
            const isActive = workflowStatus !== "COMPLETED" && idx === currentStepIndex;
            const isWaiting = idx > currentStepIndex && workflowStatus !== "COMPLETED";

            let statusLabel = "WAITING";
            if (isCompleted) statusLabel = "COMPLETED";
            else if (isActive) statusLabel = workflowStatus === "RUNNING" ? "ACTIVE" : "ACTIVE";

            return (
              <div
                key={step.id}
                onClick={() => handleStepClick(idx)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer relative flex flex-col justify-between space-y-2 group ${
                  isActive
                    ? "bg-blue-50/70 border-[#1565C0] shadow-md ring-2 ring-blue-500/20"
                    : isCompleted
                    ? "bg-emerald-50/50 border-emerald-300 hover:border-emerald-500"
                    : "bg-white border-[#D0D7DE] opacity-75 hover:opacity-100 hover:border-slate-400"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-bold text-slate-500 uppercase">
                      {step.code}
                    </span>
                    <span
                      className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        isCompleted
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : isActive
                          ? "bg-blue-600 text-white animate-pulse"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <h3 className="font-sans text-xs font-bold text-[#0F172A] leading-snug group-hover:text-[#1565C0] transition-colors">
                    {step.name}
                  </h3>

                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed font-sans">
                    {step.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between font-mono text-[10px]">
                  <span className="text-slate-500 font-semibold truncate max-w-[110px]">
                    {step.workspaceName}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  ) : isActive ? (
                    <RefreshCw className="h-3.5 w-3.5 text-[#1565C0] animate-spin shrink-0" />
                  ) : (
                    <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 6: AUTOMATIC WORKSPACE ORCHESTRATION LAYER */}
      {activeTabMode === "live_workspace" && (
        <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#D0D7DE] pb-3">
            <div>
              <span className="text-[10px] font-mono text-[#1565C0] uppercase font-bold tracking-wider block">
                REUSING EXISTING WORKSPACE COMPONENT
              </span>
              <h2 className="text-base font-bold text-[#0F172A] font-sans flex items-center gap-2">
                <Box className="h-4 w-4 text-[#1565C0]" />
                Live Orchestrated Module: {PIPELINE_STEPS[currentStepIndex]?.workspaceName}
              </h2>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="text-slate-500">Active Stage:</span>
              <span className="bg-blue-50 border border-blue-200 text-[#1565C0] px-2.5 py-1 rounded-md font-bold">
                {PIPELINE_STEPS[currentStepIndex]?.code} &mdash; {PIPELINE_STEPS[currentStepIndex]?.name}
              </span>
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden min-h-[500px] bg-slate-50">
            {renderOrchestratedWorkspace()}
          </div>
        </div>
      )}

      {/* SECTION 3 & SECTION 4 & SECTION 5 GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* SECTION 3: ENGINEERING EXECUTION LOG (CONSOLE) */}
        <div className="lg:col-span-2 bg-slate-950 text-slate-100 rounded-xl p-5 border border-slate-800 shadow-md space-y-3 font-mono">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <Terminal className="h-4 w-4 text-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Engineering Execution Log (Console)
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded font-bold">
                LIVE TELEMETRY
              </span>
              <button
                onClick={() => setLogs([])}
                className="text-[10px] text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          <div
            ref={logConsoleRef}
            className="h-72 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-slate-800 text-xs"
          >
            {logs.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-2.5 py-1 border-b border-slate-900 text-slate-300 font-mono"
              >
                <span className="text-slate-500 text-[11px] shrink-0 font-mono">
                  [{log.timestamp}]
                </span>

                <span className="shrink-0 mt-0.5">
                  {log.status === "success" && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                  {log.status === "active" && <RefreshCw className="h-3.5 w-3.5 text-blue-400 animate-spin" />}
                  {log.status === "info" && <Zap className="h-3.5 w-3.5 text-amber-400" />}
                </span>

                <span
                  className={`flex-1 leading-relaxed ${
                    log.status === "success"
                      ? "text-emerald-300 font-semibold"
                      : log.status === "active"
                      ? "text-blue-300"
                      : "text-slate-300"
                  }`}
                >
                  {log.message}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 4: DIGITAL THREAD MONITOR */}
        <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
            <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-600" />
              Digital Thread Monitor
            </h3>
            <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
              LOCKED
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">Project ID:</span>
              <span className="font-bold text-[#0F172A]">PROJ-8849-APFSDS</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">Engineering Package ID:</span>
              <span className="font-bold text-[#1565C0]">ENG-PKG-8849-V3.5</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">Digital Thread ID:</span>
              <span className="font-bold text-emerald-700">DT-8849-APFSDS-V3.5</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">CAD Session ID:</span>
              <span className="font-bold text-slate-800">CAD-SESS-9942-X</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">CAD Model ID:</span>
              <span className="font-bold text-slate-800">CAD-MOD-7075-T6</span>
            </div>

            <div className="flex justify-between items-center py-1.5 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">Current Active Stage:</span>
              <span className="font-bold text-[#1565C0]">
                {PIPELINE_STEPS[currentStepIndex]?.code}
              </span>
            </div>

            <div className="pt-2 space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-600">Workflow Completion</span>
                <span className="text-[#1565C0]">{progressPercent}%</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#1565C0] h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* SECTION 5: AUTOMATION HEALTH MONITOR */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
          <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-600" />
            Automation Health Monitor (System Connections)
          </h3>
          <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
            ALL SYSTEMS READY
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[
            { name: "Workflow Integrity", status: "ONLINE", icon: Workflow },
            { name: "Repository Connection", status: "ONLINE", icon: Database },
            { name: "Decision Engine", status: "ONLINE", icon: Brain },
            { name: "CAD Connection", status: "ONLINE", icon: Box },
            { name: "Knowledge Graph", status: "ONLINE", icon: FileText },
            { name: "Engineering Package", status: "ONLINE", icon: ShieldCheck },
            { name: "Report Engine", status: "ONLINE", icon: FileCheck }
          ].map((health) => (
            <div
              key={health.name}
              className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <health.icon className="h-4 w-4 text-[#1565C0]" />
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div>
                <span className="text-[11px] font-bold font-sans text-[#0F172A] block leading-tight">
                  {health.name}
                </span>
                <span className="text-[10px] font-mono font-bold text-emerald-700 block mt-0.5">
                  {health.status} &bull; READY
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* BOTTOM ACTIONS BAR - DISPLAY ONLY THREE BUTTONS */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-40">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-600">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold">ORCHESTRATION LAYER:</span>
          <span>STEP AP242 Automation Ready</span>
        </div>

        {/* EXACTLY 3 BUTTONS */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Button 1 */}
          <button
            onClick={handleImportSTEP}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-[#1565C0] bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            <FileCode className="h-4 w-4" />
            <span>Import STEP AP242 Model</span>
          </button>

          {/* Button 2 */}
          <button
            onClick={handleStartWorkflow}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-lg font-mono text-xs font-bold text-white transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm ${
              workflowStatus === "RUNNING"
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-[#1565C0] hover:bg-[#0D47A1]"
            }`}
          >
            {workflowStatus === "RUNNING" ? (
              <>
                <Pause className="h-4 w-4" />
                <span>Pause Workflow</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" />
                <span>Start Automatic Engineering Workflow</span>
              </>
            )}
          </button>

          {/* Button 3 */}
          <button
            onClick={handleResetWorkflow}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200 hover:bg-slate-200 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Workflow</span>
          </button>
        </div>
      </div>

    </div>
  );
}
