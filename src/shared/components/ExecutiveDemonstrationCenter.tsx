/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Clock,
  Activity,
  Layers,
  Cpu,
  ArrowRight,
  ShieldCheck,
  Zap,
  Box,
  Workflow,
  Sparkles,
  Database,
  Target,
  FileText,
  Brain,
  Award,
  Radio,
  Lock,
  Eye,
  Check
} from "lucide-react";

// Import existing workspaces for orchestration
import RequirementSearch from "../../domains/materials/components/RequirementSearch";
import AIEngineeringEvaluationWorkspace from "../../domains/ai/components/AIEngineeringEvaluationWorkspace";
import EngineeringSelectionWorkspace from "../../domains/materials/components/EngineeringSelectionWorkspace";
import EngineeringPackageWorkspace from "../../domains/reports/components/EngineeringPackageWorkspace";
import CadIntegrationLayerWorkspace from "../../domains/cad/components/CadIntegrationLayerWorkspace";
import CadWorkspace from "../../domains/cad/components/CadWorkspace";
import CadWorkspaceActivation from "../../domains/cad/components/CadWorkspaceActivation";
import GeometryRecognitionWorkspace from "../../domains/cad/components/GeometryRecognitionWorkspace";
import FeaInterface from "../../domains/simulation/components/FeaInterface";
import ReportCenter from "../../domains/reports/components/ReportCenter";
import type { NavigateHandler } from "../navigation";

export interface ExecutiveDemonstrationCenterProps {
  onNavigate?: NavigateHandler;
}

export interface WorkflowStage {
  id: number;
  key: string;
  name: string;
  shortName: string;
  description: string;
  icon: React.ElementType;
}

const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 1,
    key: "requirements",
    name: "Requirements",
    shortName: "Reqs",
    description: "Scan & parse multi-attribute engineering performance constraints",
    icon: Target
  },
  {
    id: 2,
    key: "ai-evaluation",
    name: "AI Engineering Evaluation",
    shortName: "AI Eval",
    description: "Multi-criteria decision analysis & alloy property matching engine",
    icon: Brain
  },
  {
    id: 3,
    key: "recommendation",
    name: "Engineering Recommendation",
    shortName: "Recommend",
    description: "Alloy candidate ranking & Pareto optimization for kinetic penetrator",
    icon: Award
  },
  {
    id: 4,
    key: "package",
    name: "Engineering Package",
    shortName: "Package",
    description: "Generate signed material specifications & digital thread payload",
    icon: ShieldCheck
  },
  {
    id: 5,
    key: "cad-integration",
    name: "CAD Integration Layer",
    shortName: "CAD Layer",
    description: "Bidirectional parameter binding to enterprise CAD systems",
    icon: Layers
  },
  {
    id: 6,
    key: "cad-workspace",
    name: "CAD Workspace",
    shortName: "CAD",
    description: "Parametric geometry visualization & thermal barrier surface modeling",
    icon: Box
  },
  {
    id: 7,
    key: "cad-registration",
    name: "CAD Model Registration",
    shortName: "CAD Reg",
    description: "Digital thread binding & STEP / IGES metadata verification",
    icon: Database
  },
  {
    id: 8,
    key: "geometry-recognition",
    name: "Geometry Recognition",
    shortName: "Geo Rec",
    description: "AI shape classification, wall-thickness & structural feature detection",
    icon: Workflow
  },
  {
    id: 9,
    key: "fea-prep",
    name: "FEA Preparation",
    shortName: "FEA Prep",
    description: "Boundary condition formulation & tetra-mesh convergence analysis",
    icon: Cpu
  },
  {
    id: 10,
    key: "report",
    name: "Engineering Report",
    shortName: "Report",
    description: "Compile executive demonstration package & final sign-off audit",
    icon: FileText
  }
];

export default function ExecutiveDemonstrationCenter({ onNavigate }: ExecutiveDemonstrationCenterProps) {
  // State for demonstration orchestration
  const [currentStageId, setCurrentStageId] = useState<number>(1);
  const [presentationState, setPresentationState] = useState<"WAITING" | "RUNNING" | "PAUSED" | "COMPLETED">("WAITING");
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [stageProgressPercent, setStageProgressPercent] = useState<number>(0);

  // Auto-advance timer refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null);

  const STAGE_DURATION_MS = 10000; // 10 seconds per stage for executive presentation

  // Elapsed time counter
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (presentationState === "RUNNING") {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [presentationState]);

  // Orchestration progress and stage auto-advancement
  useEffect(() => {
    if (presentationState !== "RUNNING") {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    setStageProgressPercent(0);
    const updateInterval = 100;
    const increment = (updateInterval / STAGE_DURATION_MS) * 100;

    progressTimerRef.current = setInterval(() => {
      setStageProgressPercent((prev) => {
        if (prev >= 100) return 100;
        return prev + increment;
      });
    }, updateInterval);

    timerRef.current = setInterval(() => {
      setCurrentStageId((prev) => {
        if (prev >= WORKFLOW_STAGES.length) {
          return prev;
        }
        return prev + 1;
      });
    }, STAGE_DURATION_MS);

    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [presentationState]);

  useEffect(() => {
    if (presentationState !== "RUNNING") return;

    if (currentStageId >= WORKFLOW_STAGES.length) {
      setPresentationState("COMPLETED");
    } else {
      setStageProgressPercent(0);
    }
  }, [currentStageId, presentationState]);

  // Control panel actions
  const handleStart = () => {
    setCurrentStageId(1);
    setElapsedSeconds(0);
    setStageProgressPercent(0);
    setPresentationState("RUNNING");
  };

  const handlePause = () => {
    setPresentationState("PAUSED");
  };

  const handleResume = () => {
    setPresentationState("RUNNING");
  };

  const handleReset = () => {
    setPresentationState("WAITING");
    setCurrentStageId(1);
    setElapsedSeconds(0);
    setStageProgressPercent(0);
  };

  const formatTime = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const currentStageObj = WORKFLOW_STAGES.find((s) => s.id === currentStageId) || WORKFLOW_STAGES[0];
  const completedCount = presentationState === "COMPLETED" 
    ? WORKFLOW_STAGES.length 
    : presentationState === "WAITING" 
      ? 0 
      : currentStageId - 1;
  const remainingCount = WORKFLOW_STAGES.length - completedCount;
  const totalProgressPercent = Math.min(
    100,
    Math.round(
      presentationState === "COMPLETED"
        ? 100
        : presentationState === "WAITING"
          ? 0
          : ((completedCount + stageProgressPercent / 100) / WORKFLOW_STAGES.length) * 100
    )
  );

  // Helper to render the actual workspace corresponding to active stage
  const renderActiveWorkspaceView = () => {
    switch (currentStageObj.key) {
      case "requirements":
        return (
          <RequirementSearch
            onNavigateToDetails={(matId) => onNavigate?.("details", matId)}
            onSetStatus={() => {}}
          />
        );
      case "ai-evaluation":
        return <AIEngineeringEvaluationWorkspace />;
      case "recommendation":
        return <EngineeringSelectionWorkspace />;
      case "package":
        return <EngineeringPackageWorkspace />;
      case "cad-integration":
        return <CadIntegrationLayerWorkspace />;
      case "cad-workspace":
        return <CadWorkspace />;
      case "cad-registration":
        return <CadWorkspaceActivation />;
      case "geometry-recognition":
        return <GeometryRecognitionWorkspace />;
      case "fea-prep":
        return <FeaInterface initialMaterialId="MAT-000001" />;
      case "report":
        return (
          <ReportCenter
            selectedMaterialId="MAT-000001"
            onNavigate={(tab, matId) => onNavigate?.(tab, matId)}
            onSetSelectedMaterialId={() => {}}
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
    <div className="w-full bg-[#0B0F19] text-slate-100 min-h-screen p-4 md:p-6 lg:p-8 font-sans selection:bg-[#1565C0]/30 selection:text-white">
      {/* SECTION 1: PRESENTATION HEADER */}
      <header className="border border-slate-800 bg-[#0F172A] rounded-xl p-6 shadow-2xl mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-[#1565C0]/20 border border-[#1565C0]/50 text-cyan-400 text-xs font-mono font-bold rounded-full flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
                V3.5 ENTERPRISE
              </span>
              <span className="text-xs font-mono text-slate-400">EXECUTIVE COMMITTEE DEMONSTRATION MODE</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-3">
              MATRIX AI Enterprise
              <span className="text-slate-400 font-normal text-lg">|</span>
              <span className="text-cyan-400 font-bold text-xl md:text-2xl">Engineering Demonstration Workflow</span>
            </h1>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg">
              <span className="text-slate-400 text-[10px] block uppercase tracking-wider mb-1">Presentation Status</span>
              <span className={`font-bold flex items-center gap-1.5 ${
                presentationState === "RUNNING" ? "text-emerald-400" :
                presentationState === "PAUSED" ? "text-amber-400" :
                presentationState === "COMPLETED" ? "text-cyan-400" : "text-slate-300"
              }`}>
                <span className={`h-2 w-2 rounded-full ${
                  presentationState === "RUNNING" ? "bg-emerald-400 animate-ping" :
                  presentationState === "PAUSED" ? "bg-amber-400" :
                  presentationState === "COMPLETED" ? "bg-cyan-400" : "bg-slate-500"
                }`} />
                {presentationState === "RUNNING" ? "ACTIVE // DEMO" :
                 presentationState === "PAUSED" ? "PAUSED" :
                 presentationState === "COMPLETED" ? "FINISHED" : "READY"}
              </span>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg">
              <span className="text-slate-400 text-[10px] block uppercase tracking-wider mb-1">Current Stage</span>
              <span className="text-white font-bold truncate block">
                {presentationState === "WAITING" ? "Waiting to Start" : `${currentStageObj.id}. ${currentStageObj.shortName}`}
              </span>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg">
              <span className="text-slate-400 text-[10px] block uppercase tracking-wider mb-1">Elapsed Time</span>
              <span className="text-cyan-300 font-bold block">{formatTime(elapsedSeconds)}</span>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-lg">
              <span className="text-slate-400 text-[10px] block uppercase tracking-wider mb-1">Est. Duration</span>
              <span className="text-slate-300 font-bold block">Estimated 2–3 Min</span>
            </div>
          </div>
        </div>
      </header>

      {/* SECTION 6: EXECUTIVE CONTROL PANEL */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 mb-6 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Radio className="h-4 w-4 text-cyan-400 animate-pulse" />
            Executive Controls:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* 1. Start Demonstration */}
          <button
            id="exec-ctrl-start"
            onClick={handleStart}
            disabled={presentationState === "RUNNING"}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-xs font-bold transition-all shadow-md cursor-pointer ${
              presentationState === "RUNNING"
                ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                : "bg-emerald-600 hover:bg-emerald-500 border border-emerald-400 text-white hover:shadow-emerald-900/50"
            }`}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Demonstration</span>
          </button>

          {/* 2. Pause Demonstration */}
          <button
            id="exec-ctrl-pause"
            onClick={handlePause}
            disabled={presentationState !== "RUNNING"}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-xs font-bold transition-all shadow-md cursor-pointer ${
              presentationState !== "RUNNING"
                ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                : "bg-amber-600 hover:bg-amber-500 border border-amber-400 text-white hover:shadow-amber-900/50"
            }`}
          >
            <Pause className="h-4 w-4 fill-current" />
            <span>Pause Demonstration</span>
          </button>

          {/* 3. Resume Demonstration */}
          <button
            id="exec-ctrl-resume"
            onClick={handleResume}
            disabled={presentationState !== "PAUSED"}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-xs font-bold transition-all shadow-md cursor-pointer ${
              presentationState !== "PAUSED"
                ? "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
                : "bg-cyan-600 hover:bg-cyan-500 border border-cyan-400 text-white hover:shadow-cyan-900/50"
            }`}
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Resume Demonstration</span>
          </button>

          {/* 4. Reset Demonstration */}
          <button
            id="exec-ctrl-reset"
            onClick={handleReset}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono text-xs font-bold bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 transition-all shadow-md cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset Demonstration</span>
          </button>
        </div>
      </div>

      {/* SECTION 2: ENGINEERING WORKFLOW TIMELINE */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 mb-6 shadow-xl">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
          <h2 className="text-sm font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Activity className="h-4 w-4 text-cyan-400" />
            Engineering Workflow Timeline (10 Stages)
          </h2>
          <span className="text-xs font-mono text-cyan-400 font-semibold">
            {presentationState === "COMPLETED" ? "10 / 10 COMPLETED" : `${completedCount} Completed | ${remainingCount} Remaining`}
          </span>
        </div>

        {/* Timeline Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {WORKFLOW_STAGES.map((stage) => {
            const Icon = stage.icon;
            let status: "WAITING" | "ACTIVE" | "COMPLETED" = "WAITING";
            if (presentationState === "COMPLETED") {
              status = "COMPLETED";
            } else if (presentationState === "WAITING") {
              status = "WAITING";
            } else {
              if (stage.id < currentStageId) status = "COMPLETED";
              else if (stage.id === currentStageId) status = "ACTIVE";
              else status = "WAITING";
            }

            return (
              <div
                key={stage.id}
                onClick={() => {
                  if (presentationState !== "WAITING") {
                    setCurrentStageId(stage.id);
                  }
                }}
                className={`relative p-3 rounded-lg border transition-all flex flex-col justify-between h-28 cursor-pointer ${
                  status === "ACTIVE"
                    ? "bg-[#1565C0]/20 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)] ring-1 ring-cyan-400"
                    : status === "COMPLETED"
                      ? "bg-slate-900/90 border-emerald-500/40 opacity-90"
                      : "bg-slate-900/40 border-slate-800/80 opacity-60"
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className={`font-bold ${status === "ACTIVE" ? "text-cyan-400" : "text-slate-400"}`}>
                    0{stage.id}
                  </span>
                  <Icon className={`h-3.5 w-3.5 ${
                    status === "ACTIVE" ? "text-cyan-400 animate-pulse" :
                    status === "COMPLETED" ? "text-emerald-400" : "text-slate-500"
                  }`} />
                </div>

                <div className="my-1">
                  <p className="font-sans font-bold text-xs text-white leading-tight line-clamp-2">
                    {stage.shortName}
                  </p>
                </div>

                {/* Stage Badge */}
                <div className="mt-auto">
                  <span className={`inline-block w-full text-center px-1.5 py-0.5 text-[9px] font-mono font-bold rounded ${
                    status === "ACTIVE"
                      ? "bg-cyan-950 border border-cyan-500 text-cyan-300 animate-pulse"
                      : status === "COMPLETED"
                        ? "bg-emerald-950/80 border border-emerald-700/60 text-emerald-400"
                        : "bg-slate-800 text-slate-500 border border-slate-700"
                  }`}>
                    {status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 3 & 4: DASHBOARDS (LIVE STATUS & DIGITAL THREAD MONITOR) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        {/* SECTION 3: Live Demonstration Status */}
        <div className="lg:col-span-6 bg-[#0F172A] border border-slate-800 rounded-xl p-5 shadow-xl">
          <h2 className="text-sm font-mono font-bold text-slate-300 uppercase tracking-wider mb-4 pb-2 border-b border-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-emerald-400" />
              Live Demonstration Status
            </span>
            <span className="text-xs text-slate-400">{totalProgressPercent}% Workflow Progress</span>
          </h2>

          <div className="space-y-4 font-mono text-xs">
            {/* Progress Bar */}
            <div>
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Overall Execution Progress</span>
                <span className="text-cyan-400 font-bold">{totalProgressPercent}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2.5 border border-slate-800 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-300"
                  style={{ width: `${totalProgressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Current Active Stage</span>
                <span className="text-cyan-300 font-bold block text-sm mt-0.5 truncate">
                  {currentStageObj.id}. {currentStageObj.name}
                </span>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Completed / Remaining</span>
                <span className="text-white font-bold block text-sm mt-0.5">
                  {completedCount} Completed / {remainingCount} Remaining
                </span>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Digital Thread Status</span>
                <span className="text-emerald-400 font-bold block text-sm mt-0.5 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  SYNCHRONIZED // 100%
                </span>
              </div>

              <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Engineering Confidence</span>
                <span className="text-cyan-400 font-bold block text-sm mt-0.5">
                  98.4% (HIGHEST GRADE)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: Digital Thread Monitor */}
        <div className="lg:col-span-6 bg-[#0F172A] border border-slate-800 rounded-xl p-5 shadow-xl">
          <h2 className="text-sm font-mono font-bold text-slate-300 uppercase tracking-wider mb-4 pb-2 border-b border-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Database className="h-4 w-4 text-cyan-400" />
              Digital Thread Monitor (Persistent Identifiers)
            </span>
            <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800 font-mono">
              VERIFIED PERSISTENT
            </span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">Project ID</span>
              <span className="text-white font-bold">PRJ-2026-APFSDS-120</span>
            </div>

            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">Engineering Package ID</span>
              <span className="text-cyan-300 font-bold">PKG-120-TITANIUM-009</span>
            </div>

            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">Digital Thread ID</span>
              <span className="text-emerald-400 font-bold">DT-8849-APFSDS-V3.5</span>
            </div>

            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">CAD Session ID</span>
              <span className="text-slate-200 font-bold">CAD-SESS-9921-A</span>
            </div>

            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">CAD Model ID</span>
              <span className="text-slate-200 font-bold">MD-SABOT-120-V2</span>
            </div>

            <div className="bg-slate-900/90 p-2.5 rounded border border-slate-800">
              <span className="text-slate-400 text-[10px] block">Approved Material</span>
              <span className="text-amber-300 font-bold">Ti-6Al-4V Grade 5 Titanium</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 5: DEMONSTRATION SCENARIO BENCHMARK INFO */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 mb-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-slate-800">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">BENCHMARK DEMONSTRATION SCENARIO</span>
            <h3 className="text-lg font-bold text-white flex items-center gap-2 mt-0.5">
              Sabot 120 mm APFSDS Engineering Optimization
              <span className="text-xs font-mono font-normal text-slate-400">(Ti-6Al-4V Grade 5 Titanium)</span>
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-3 py-1 bg-slate-900 text-slate-300 border border-slate-700 rounded-md">
              Target Load: High Thermal &amp; Mechanical Kinetic Stress
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-xs">
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-mono text-[10px] uppercase block mb-1">Project Objective</span>
            <p className="text-slate-200">
              Validate Ti-6Al-4V Grade 5 alloy for 120mm kinetic energy sabot penetrators, satisfying yield strength &gt; 900 MPa &amp; operating thermal resilience.
            </p>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-mono text-[10px] uppercase block mb-1">Current Engineering Phase</span>
            <p className="text-cyan-300 font-semibold">
              Stage {currentStageObj.id}: {currentStageObj.name} — {currentStageObj.description}
            </p>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
            <span className="text-slate-400 font-mono text-[10px] uppercase block mb-1">Expected Result</span>
            <p className="text-emerald-300 font-semibold">
              Certified digital package, CAD parameter registration, valid tetrahedral mesh FEA analysis, and signed report.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 8: PRESENTATION COMPLETION SCREEN (WHEN FINISHED) */}
      {presentationState === "COMPLETED" && (
        <div className="bg-gradient-to-br from-emerald-950/80 via-[#0F172A] to-slate-900 border-2 border-emerald-500 rounded-xl p-8 mb-6 shadow-2xl relative overflow-hidden animate-in fade-in duration-500">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto relative z-10 space-y-4">
            <div className="h-16 w-16 bg-emerald-500/20 rounded-full border border-emerald-400 flex items-center justify-center text-emerald-400 shadow-lg mb-1">
              <CheckCircle2 className="h-10 w-10 animate-pulse" />
            </div>

            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
              Engineering Workflow Completed Successfully
            </h2>
            <p className="text-slate-300 text-sm max-w-xl font-sans">
              The MATRIX AI Enterprise engineering pipeline has executed all 10 stages sequentially for the Sabot 120 mm APFSDS project with 100% digital thread integrity.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full my-4 font-mono text-xs">
              <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-lg text-left">
                <span className="text-slate-400 text-[10px] block">Overall Workflow</span>
                <span className="text-emerald-400 font-bold text-sm">100% VERIFIED</span>
              </div>
              <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-lg text-left">
                <span className="text-slate-400 text-[10px] block">Digital Thread</span>
                <span className="text-emerald-400 font-bold text-sm">100% UNBROKEN</span>
              </div>
              <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-lg text-left">
                <span className="text-slate-400 text-[10px] block">Engineering Package</span>
                <span className="text-cyan-300 font-bold text-sm">APPROVED</span>
              </div>
              <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-lg text-left">
                <span className="text-slate-400 text-[10px] block">CAD Status</span>
                <span className="text-cyan-300 font-bold text-sm">REGISTERED</span>
              </div>
              <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-lg text-left">
                <span className="text-slate-400 text-[10px] block">Geometry Status</span>
                <span className="text-cyan-300 font-bold text-sm">RECOGNIZED</span>
              </div>
              <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-lg text-left">
                <span className="text-slate-400 text-[10px] block">FEA Readiness</span>
                <span className="text-emerald-400 font-bold text-sm">CONVERGED</span>
              </div>
              <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-lg text-left">
                <span className="text-slate-400 text-[10px] block">Report Status</span>
                <span className="text-emerald-400 font-bold text-sm">GENERATED</span>
              </div>
              <div className="bg-slate-900/90 border border-emerald-500/40 p-3 rounded-lg text-left">
                <span className="text-slate-400 text-[10px] block">Confidence</span>
                <span className="text-amber-300 font-bold text-sm">98.4% HIGH</span>
              </div>
            </div>

            <div className="pt-2">
              <span className="px-5 py-2.5 bg-emerald-500 text-slate-950 font-mono font-black text-sm rounded-lg tracking-widest uppercase shadow-xl border border-emerald-300 inline-flex items-center gap-2">
                <ShieldCheck className="h-5 w-5" />
                FINAL SYSTEM STATUS: READY FOR ENGINEERING DECISION
              </span>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 7: AUTOMATIC WORKFLOW ORCHESTRATION STAGE VIEWPORT */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
        <div className="bg-slate-900 px-5 py-3 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="h-3 w-3 rounded-full bg-cyan-400 animate-pulse" />
            <span className="font-bold text-white uppercase tracking-wider">
              Live Stage Preview Window — Stage {currentStageObj.id}: {currentStageObj.name}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
            <span>Progress: {Math.round(stageProgressPercent)}%</span>
            <div className="w-24 bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-cyan-400 h-full transition-all duration-100"
                style={{ width: `${stageProgressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Live Workspace Container */}
        <div className="p-4 bg-white/95 text-slate-900 min-h-[500px] rounded-b-xl overflow-x-auto">
          {renderActiveWorkspaceView()}
        </div>
      </div>
    </div>
  );
}
