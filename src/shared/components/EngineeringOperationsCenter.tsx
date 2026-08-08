/*
 * Copyright 2026 MATRIX AI Enterprise
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { 
  Box, 
  Cpu, 
  Brain, 
  Database, 
  Activity, 
  Sparkles, 
  Layers, 
  Workflow, 
  CheckCircle2, 
  BookOpen, 
  Zap, 
  Play, 
  Pause, 
  RotateCcw, 
  ShieldCheck, 
  FileText,
  Users,
  Radio,
  Settings,
  Target,
  Filter,
  BarChart2,
  Check,
  TrendingDown,
  ArrowRight,
  Hammer,
  Award,
  FileCheck,
  GitCompare,
  Trophy
} from "lucide-react";

export interface PipelineStage {
  id: string;
  code: string;
  name: string;
  shortName: string;
  icon: React.ElementType;
  category: "ai" | "digital_twin" | "mfg" | "research" | "standard";
  description: string;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  { 
    id: "step_import", 
    code: "01", 
    name: "STEP File Import", 
    shortName: "1. STEP Import", 
    icon: FileText, 
    category: "mfg", 
    description: "Import a real CAD/STEP file — the starting point of the engineering session" 
  },
  { 
    id: "cad_geometry", 
    code: "02", 
    name: "CAD / Geometry Processing", 
    shortName: "2. CAD / Geometry", 
    icon: Box, 
    category: "mfg", 
    description: "Parse real B-Rep geometry: bodies, faces, edges & vertices from the imported model" 
  },
  { 
    id: "feature_recognition", 
    code: "03", 
    name: "Feature Recognition", 
    shortName: "3. Feature Recognition", 
    icon: Database, 
    category: "digital_twin", 
    description: "Classify recognized geometry: planar, cylindrical, conical & topology-dependent features" 
  },
  { 
    id: "engineering_context", 
    code: "04", 
    name: "Engineering Context / Design Requirements", 
    shortName: "4. Engineering Context", 
    icon: Activity, 
    category: "research", 
    description: "Capture service conditions, loads, environment & performance requirements" 
  },
  { 
    id: "engineering_analysis", 
    code: "05", 
    name: "Engineering Analysis / Evaluation", 
    shortName: "5. Engineering Analysis", 
    icon: Layers, 
    category: "digital_twin", 
    description: "FEA Interface & AI Engineering Evaluation against the recognized geometry and context" 
  },
  { 
    id: "material_search", 
    code: "06", 
    name: "Material Requirement Search / Candidate Selection", 
    shortName: "6. Material Search", 
    icon: Sparkles, 
    category: "ai", 
    description: "Identify material candidates from the real database against derived requirements" 
  },
  { 
    id: "decision_engine", 
    code: "07", 
    name: "Engineering Decision Engine", 
    shortName: "7. Decision Engine", 
    icon: Cpu, 
    category: "ai", 
    description: "Combine geometry evidence and engineering context into a traceable engineering decision" 
  },
  { 
    id: "material_recommendation", 
    code: "08", 
    name: "Material Recommendation / Comparison", 
    shortName: "8. Recommendation", 
    icon: Settings, 
    category: "mfg", 
    description: "Score and rank candidate materials, with side-by-side comparison evidence" 
  },
  { 
    id: "decision_evidence", 
    code: "09", 
    name: "Engineering Decision Evidence", 
    shortName: "9. Decision Evidence", 
    icon: ShieldCheck, 
    category: "standard", 
    description: "Expose the evidence and rationale supporting the recommendation — known data, assumptions & missing information" 
  },
  { 
    id: "final_report", 
    code: "10", 
    name: "Final Engineering Report", 
    shortName: "10. Engineering Report", 
    icon: FileCheck, 
    category: "research", 
    description: "Consolidate the traceable engineering assessment into one report, ready for print / PDF / Word export" 
  },
  { 
    id: "material_decision", 
    code: "11", 
    name: "Material Selection Decision", 
    shortName: "11. Material Decision", 
    icon: CheckCircle2, 
    category: "standard", 
    description: "Selected material + scientific/engineering reasons, supporting evidence, design considerations & required verification — not a certification of safety" 
  }
];

interface EngineeringOperationsCenterProps {
  /** When true, hides the header bar, view-mode toggles, and the
   *  metrics/compliance summary row — showing only the live animated
   *  engineering-workflow canvas. Used for the Home page per the Final
   *  Information Architecture directive ("keep only the animated
   *  engineering-process visual"). All underlying state/logic (stage
   *  progression, play/pause, view modes) is completely unchanged and
   *  still runs — only this specific surrounding chrome is conditionally
   *  not rendered, nothing is deleted. */
  minimal?: boolean;
}

export default function EngineeringOperationsCenter({ minimal = false }: EngineeringOperationsCenterProps = {}) {
  const { t, formatNumber } = useLanguage();
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [viewMode, setViewMode] = useState<"workflow" | "cad" | "fea" | "report">("workflow");
  const isVisibleRef = useRef(true);

  // 4.0s active hold per stage + 0.4s transition between stages (11 stages = 10 transitions of 0.4s)
  // + 2.0s final pause after Stage 11 (Stage 10 index) before auto-restarting from Stage 01
  const STAGE_HOLD_DURATION = 4.0;
  const TRANSITION_DURATION = 0.4;
  const STAGE_STEP_TIME = STAGE_HOLD_DURATION + TRANSITION_DURATION; // 4.4s
  const FINAL_PAUSE = 2.0;
  const TOTAL_DURATION = 10 * STAGE_STEP_TIME + STAGE_HOLD_DURATION + FINAL_PAUSE; // 44.0 + 4.0 + 2.0 = 50.0s

  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      if (isVisibleRef.current && !document.hidden) {
        setElapsedTime((prev) => {
          const next = prev + 0.1;
          return next >= TOTAL_DURATION ? 0 : next;
        });
      }
    }, 100);

    return () => clearInterval(timer);
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      const calculated = Math.min(
        PIPELINE_STAGES.length - 1,
        Math.floor(elapsedTime / STAGE_STEP_TIME)
      );
      const idx = Math.max(0, isNaN(calculated) ? 0 : calculated);
      setActiveStageIndex((prev) => (prev !== idx ? idx : prev));
    }
  }, [elapsedTime, isPlaying]);

  const handleSelectStage = (index: number) => {
    const validIdx = Math.max(0, Math.min(PIPELINE_STAGES.length - 1, index));
    setActiveStageIndex(validIdx);
    setElapsedTime(validIdx * STAGE_STEP_TIME);
  };

  const currentStage = PIPELINE_STAGES[activeStageIndex] || PIPELINE_STAGES[0];

  // Continuous pipeline node progress for line illumination and packet pulse position
  let pipelineNodeProgress = 0;
  if (elapsedTime >= 10 * STAGE_STEP_TIME + STAGE_HOLD_DURATION) {
    // During 2.0s final pause after Stage 11
    pipelineNodeProgress = 10;
  } else {
    const currentStageNum = Math.floor(elapsedTime / STAGE_STEP_TIME);
    const timeInStage = elapsedTime - currentStageNum * STAGE_STEP_TIME;
    if (timeInStage <= STAGE_HOLD_DURATION) {
      // Hold phase (4.0s) - completely stable at current node
      pipelineNodeProgress = currentStageNum;
    } else {
      // Transition phase (0.4s) - moving smoothly to next node
      const transitionRatio = (timeInStage - STAGE_HOLD_DURATION) / TRANSITION_DURATION;
      pipelineNodeProgress = currentStageNum + Math.min(1, Math.max(0, transitionRatio));
    }
  }

  const illuminatedLineX2 = 45 + (pipelineNodeProgress / 10) * 830;
  const packetCx = illuminatedLineX2;

  return (
    <div className="w-full h-full flex flex-col justify-between bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs hover:border-[#1565C0]/40 transition-all duration-150 relative overflow-hidden select-none">
      
      {/* HEADER BAR — hidden in minimal (Home) mode */}
      {!minimal && (
      <div className="w-full flex flex-wrap items-center justify-between border-b border-[#D0D7DE] pb-3 mb-3 gap-2">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-md bg-[#1565C0] text-white flex items-center justify-center font-black text-xs shadow-xs">
            EVX
          </div>
          <div>
            <h2 className="font-mono text-sm font-black text-[#0F172A] uppercase tracking-wider flex items-center gap-2 leading-none">
              ENGINEERING OPERATIONS CENTER
            </h2>
            <span className="font-mono text-[10px] font-bold text-[#1565C0] uppercase tracking-wide">
              Scientific Engineering Workflow // Real-Time Execution Engine
            </span>
          </div>
        </div>

        {/* CONTROLS & VIEW TOGGLES */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="hidden sm:flex items-center bg-slate-100 border border-slate-200 rounded-md p-0.5 font-mono text-[11px] font-bold">
            <button
              onClick={() => setViewMode("workflow")}
              className={`px-2.5 py-1 rounded-sm transition-all ${
                viewMode === "workflow" 
                  ? "bg-[#1565C0] text-white shadow-2xs" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              WORKFLOW
            </button>
            <button
              onClick={() => setViewMode("cad")}
              className={`px-2.5 py-1 rounded-sm transition-all ${
                viewMode === "cad" 
                  ? "bg-[#1565C0] text-white shadow-2xs" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              CAD OPTIMIZATION
            </button>
            <button
              onClick={() => setViewMode("fea")}
              className={`px-2.5 py-1 rounded-sm transition-all ${
                viewMode === "fea" 
                  ? "bg-[#1565C0] text-white shadow-2xs" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              FEA ANALYSIS
            </button>
          </div>

          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#1565C0] bg-blue-50 border border-blue-200 px-3 py-1 rounded-md hover:bg-blue-100 transition-colors cursor-pointer shadow-2xs"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? "PAUSE" : "PLAY"}</span>
          </button>

          <button 
            onClick={() => handleSelectStage(0)}
            className="flex items-center gap-1.5 font-mono text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md hover:bg-slate-200 transition-colors cursor-pointer shadow-2xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>RESET</span>
          </button>

          <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-emerald-600 animate-ping" />
            60 FPS
          </span>
        </div>
      </div>
      )}

      {/* CENTRAL SCIENTIFIC ENGINEERING WORKFLOW CANVAS VIEWPORT */}
      <div className="relative bg-[#0B132B] text-white rounded-xl p-5 border border-slate-800 overflow-hidden shadow-inner min-h-[460px] xl:min-h-[520px] flex flex-col justify-between mb-4">
        
        {/* Precision Engineering Grid Lines */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage: `linear-gradient(to right, #00D2FF 1px, transparent 1px), linear-gradient(to bottom, #00D2FF 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}
        />

        {/* HUD Overlay Top Metrics Bar */}
        <div className="relative z-10 flex items-center justify-between border-b border-slate-800/80 pb-2.5">
          <div className="flex items-center gap-3 font-mono text-xs font-bold">
            <span className="text-cyan-400 flex items-center gap-1.5 uppercase tracking-wider">
              <Workflow className="h-4 w-4 text-cyan-400 animate-pulse" />
              SCIENTIFIC ENGINEERING WORKFLOW ENGINE
            </span>
            <span className="hidden md:inline-block text-[11px] bg-cyan-950 text-cyan-300 border border-cyan-800 px-2.5 py-0.5 rounded font-bold uppercase">
              ACTIVE STAGE: {currentStage.code}/11 — {currentStage.name}
            </span>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11.5px] text-slate-300">
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <Users className="h-4 w-4" />
              3 ENGINEERS SYNCED
            </span>
            <span className="flex items-center gap-1 text-cyan-400 font-bold">
              <Radio className="h-4 w-4 animate-pulse" />
              DATA TELEMETRY: 1,200 Hz
            </span>
          </div>
        </div>

        {/* MAIN ANIMATED SVG SCIENTIFIC WORKFLOW ENGINE SCENE */}
        <div className="relative z-10 my-auto py-2 w-full h-[320px] sm:h-[360px] xl:h-[400px] flex items-center justify-center">
          <svg viewBox="0 0 920 310" className="w-full h-full overflow-visible">
            
            {/* Background Structural Circuit Paths & Interconnecting Nodes (11 Stages Horizontal Bus Grid) */}
            <defs>
              <linearGradient id="pipeActiveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1565C0" />
                <stop offset="50%" stopColor="#0284C7" />
                <stop offset="100%" stopColor="#00D2FF" />
              </linearGradient>
            </defs>

            {/* TOP 11-STAGE PIPELINE FLOW BUS TRACK (x: 45 to 875, y: 42) */}
            <g>
              {/* Connector line behind all nodes */}
              <line x1="45" y1="42" x2="875" y2="42" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
              
              {/* Illuminated active path up to current stage */}
              <line 
                x1="45" 
                y1="42" 
                x2={illuminatedLineX2} 
                y2="42" 
                stroke="url(#pipeActiveGrad)" 
                strokeWidth="4" 
                strokeLinecap="round" 
              />

              {/* Data Packet pulse moving along pipeline line */}
              {isPlaying && (
                <circle 
                  cx={packetCx} 
                  cy="42" 
                  r="5" 
                  fill="#00D2FF" 
                  className="shadow-[0_0_12px_#00D2FF]"
                >
                  <animate attributeName="r" values="3;6;3" dur="0.6s" repeatCount="indefinite" />
                </circle>
              )}

              {/* 11 Pipeline Stage Circles & Labels */}
              {PIPELINE_STAGES.map((st, i) => {
                const cx = 45 + i * 83;
                const isPassed = activeStageIndex > i;
                const isCurrent = activeStageIndex === i;

                let fillColor = "#0F172A";
                let strokeColor = "#1E293B";
                let textColor = "#475569";

                if (isPassed) {
                  fillColor = "#0284C7";
                  strokeColor = "#00D2FF";
                  textColor = "#E0F2FE";
                } else if (isCurrent) {
                  fillColor = "#1565C0";
                  strokeColor = "#00D2FF";
                  textColor = "#FFFFFF";
                }

                return (
                  <g key={st.id} transform={`translate(${cx}, 42)`} className="cursor-pointer" onClick={() => handleSelectStage(i)}>
                    {/* Node Active Pulse Ring */}
                    {isCurrent && (
                      <circle cx="0" cy="0" r="16" fill="none" stroke="#00D2FF" strokeWidth="2.5" opacity="0.9">
                        <animate attributeName="r" values="12;24;12" dur="1.2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.9;0.1;0.9" dur="1.2s" repeatCount="indefinite" />
                      </circle>
                    )}

                    <circle cx="0" cy="0" r="12" fill={fillColor} stroke={strokeColor} strokeWidth={isCurrent ? "2.5" : "1.5"} />

                    {/* Step Number inside Circle */}
                    <text x="0" y="3.5" fill={isCurrent ? "#FFFFFF" : isPassed ? "#E0F2FE" : "#475569"} fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                      {st.code}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* CENTRAL DYNAMIC WORKFLOW EXECUTION DISPLAY VIEWPORT (y: 90 to 280) */}
            <g transform="translate(460, 185)">
              
              {/* Outer Viewport Frame */}
              <rect x="-380" y="-95" width="760" height="185" fill="#0F172A" stroke="#1E293B" strokeWidth="1.5" rx="8" />

              {/* STAGE 01: MISSION DEFINITION */}
              {activeStageIndex === 0 && (
                <g>
                  <text x="0" y="-65" fill="#00D2FF" fontSize="17.6" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(1, { minimumIntegerDigits: 2 })}] {t("workflow.stage1")}
                  </text>
                  
                  {/* Mission Specs Card */}
                  <g transform="translate(-260, -35)">
                    <rect x="0" y="0" width="240" height="100" fill="#1E293B" stroke="#0284C7" strokeWidth="1" rx="5" />
                    <text x="15" y="22" fill="#38BDF8" fontSize="11" fontFamily="monospace" fontWeight="bold">MISSION SPEC: AEROSPACE BRACKET</text>
                    <text x="15" y="42" fill="#CBD5E1" fontSize="10" fontFamily="monospace">• Target Payload: 120 kN Structural Load</text>
                    <text x="15" y="60" fill="#CBD5E1" fontSize="10" fontFamily="monospace">• Max Operating Temp: 650°C</text>
                    <text x="15" y="78" fill="#CBD5E1" fontSize="10" fontFamily="monospace">• Mass Limit: ≤ 4.25 kg</text>
                  </g>

                  {/* Target Constraints Visual */}
                  <g transform="translate(140, 15)">
                    <circle r="40" fill="none" stroke="#00D2FF" strokeWidth="1.5" strokeDasharray="3 3" />
                    <circle r="25" fill="none" stroke="#38BDF8" strokeWidth="1" />
                    <circle r="10" fill="#1565C0" opacity="0.8" />
                    <line x1="-50" y1="0" x2="50" y2="0" stroke="#00D2FF" strokeWidth="1" opacity="0.5" />
                    <line x1="0" y1="-50" x2="0" y2="50" stroke="#00D2FF" strokeWidth="1" opacity="0.5" />
                    <circle cx="12" cy="-15" r="4" fill="#10B981">
                      <animate attributeName="r" values="3;6;3" dur="0.8s" repeatCount="indefinite" />
                    </circle>
                    <text x="0" y="58" fill="#10B981" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">MISSION DEFINED ✓</text>
                  </g>
                </g>
              )}

              {/* STAGE 02: ENGINEERING REQUIREMENTS */}
              {activeStageIndex === 1 && (
                <g>
                  <text x="0" y="-65" fill="#00D2FF" fontSize="17.6" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(2, { minimumIntegerDigits: 2 })}] {t("workflow.stage2")}
                  </text>

                  {/* Parameter sliders / bounds visual */}
                  <g transform="translate(-280, -30)">
                    {[
                      { label: "Yield Strength (σ_y)", val: "≥ 850 MPa", percent: 82, color: "#00D2FF" },
                      { label: "Thermal Limit (T_max)", val: "650 °C", percent: 75, color: "#10B981" },
                      { label: "Density Bound (ρ)", val: "≤ 4.5 g/cm³", percent: 60, color: "#F59E0B" },
                      { label: "Fatigue Life (N_cycles)", val: "10^7 cycles", percent: 90, color: "#38BDF8" }
                    ].map((item, idx) => (
                      <g key={item.label} transform={`translate(0, ${idx * 26})`}>
                        <text x="0" y="12" fill="#E2E8F0" fontSize="10" fontFamily="monospace">{item.label}: <tspan fill={item.color} fontWeight="bold">{item.val}</tspan></text>
                        <rect x="220" y="3" width="180" height="10" fill="#1E293B" rx="3" stroke="#334155" strokeWidth="1" />
                        <rect x="220" y="3" width={(item.percent / 100) * 180} height="10" fill={item.color} rx="3" />
                      </g>
                    ))}
                  </g>

                  {/* Force Vector Schematic */}
                  <g transform="translate(220, 10)">
                    <rect x="-60" y="-40" width="120" height="80" fill="#1E293B" stroke="#00D2FF" strokeWidth="1" rx="4" />
                    <text x="0" y="-20" fill="#38BDF8" fontSize="9.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">FORCE VECTORS</text>
                    <path d="M -40 0 L 0 0 L -10 -8 M 0 0 L -10 8" stroke="#EF4444" strokeWidth="2" fill="none" />
                    <text x="-20" y="15" fill="#EF4444" fontSize="9" fontFamily="monospace" textAnchor="middle">F_x = 45 kN</text>
                    <path d="M 0 -30 L 0 20 L -8 10 M 0 20 L 8 10" stroke="#10B981" strokeWidth="2" fill="none" />
                    <text x="25" y="0" fill="#10B981" fontSize="9" fontFamily="monospace">F_z = 120 kN</text>
                  </g>
                </g>
              )}

              {/* STAGE 03: AI MATERIAL SEARCH */}
              {activeStageIndex === 2 && (
                <g>
                  <text x="0" y="-65" fill="#00D2FF" fontSize="17.6" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(3, { minimumIntegerDigits: 2 })}] {t("workflow.stage3")}
                  </text>

                  {/* Query Grid Table */}
                  <g transform="translate(-320, -35)">
                    <rect x="0" y="0" width="640" height="105" fill="#1E293B" stroke="#0284C7" strokeWidth="1" rx="4" />
                    {/* Header */}
                    <rect x="0" y="0" width="640" height="22" fill="#0F172A" rx="4" />
                    <text x="15" y="15" fill="#38BDF8" fontSize="10" fontFamily="monospace" fontWeight="bold">ALLOY GRADE</text>
                    <text x="160" y="15" fill="#38BDF8" fontSize="10" fontFamily="monospace" fontWeight="bold">YIELD STRENGTH</text>
                    <text x="310" y="15" fill="#38BDF8" fontSize="10" fontFamily="monospace" fontWeight="bold">DENSITY</text>
                    <text x="440" y="15" fill="#38BDF8" fontSize="10" fontFamily="monospace" fontWeight="bold">MAX TEMP</text>
                    <text x="560" y="15" fill="#38BDF8" fontSize="10" fontFamily="monospace" fontWeight="bold">MATCH %</text>

                    {/* Records */}
                    {[
                      { name: "Ti-6Al-4V Grade 5", yield: "910 MPa", density: "4.43 g/cm³", temp: "400 °C", match: "98.4%", pass: true },
                      { name: "Inconel 718 Nickel", yield: "1,100 MPa", density: "8.19 g/cm³", temp: "700 °C", match: "96.2%", pass: true },
                      { name: "Al 7075-T6 Aerospace", yield: "505 MPa", density: "2.81 g/cm³", temp: "120 °C", match: "82.1%", pass: false }
                    ].map((row, idx) => (
                      <g key={row.name} transform={`translate(0, ${28 + idx * 24})`}>
                        <text x="15" y="12" fill={row.pass ? "#FFFFFF" : "#94A3B8"} fontSize="10" fontFamily="monospace" fontWeight={row.pass ? "bold" : "normal"}>{row.name}</text>
                        <text x="160" y="12" fill="#CBD5E1" fontSize="10" fontFamily="monospace">{row.yield}</text>
                        <text x="310" y="12" fill="#CBD5E1" fontSize="10" fontFamily="monospace">{row.density}</text>
                        <text x="440" y="12" fill="#CBD5E1" fontSize="10" fontFamily="monospace">{row.temp}</text>
                        <text x="560" y="12" fill={row.pass ? "#10B981" : "#F59E0B"} fontSize="10" fontFamily="monospace" fontWeight="bold">{row.match}</text>
                      </g>
                    ))}
                  </g>
                </g>
              )}

              {/* STAGE 04: AI ENGINEERING EVALUATION & SELECTION */}
              {activeStageIndex === 3 && (
                <g>
                  <text x="0" y="-68" fill="#00D2FF" fontSize="16.9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(4, { minimumIntegerDigits: 2 })}] {t("workflow.stage4")}
                  </text>

                  {/* 4 QUADRANTS INTEGRATED VIEW */}
                  <g transform="translate(-360, -48)">
                    <rect x="0" y="0" width="345" height="60" fill="#1E293B" stroke="#0284C7" strokeWidth="1" rx="4" />
                    <foreignObject x="12" y="6" width="16" height="16">
                      <Filter className="h-3.5 w-3.5 text-[#38BDF8]" />
                    </foreignObject>
                    <text x="32" y="18" fill="#38BDF8" fontSize="9.5" fontFamily="monospace" fontWeight="bold">1. MATERIAL FILTERING</text>
                    <text x="12" y="34" fill="#E2E8F0" fontSize="8.5" fontFamily="monospace">Criteria: σ_y ≥ 850 MPa | T_max ≥ 650°C | ρ ≤ 4.5 g/cm³</text>
                    <text x="12" y="48" fill="#10B981" fontSize="8.5" fontFamily="monospace" fontWeight="bold">Result: 261 → 3 Candidate Alloys Retained (98.8% Filtered)</text>
                  </g>

                  <g transform="translate(15, -48)">
                    <rect x="0" y="0" width="345" height="60" fill="#1E293B" stroke="#0284C7" strokeWidth="1" rx="4" />
                    <foreignObject x="12" y="6" width="16" height="16">
                      <GitCompare className="h-3.5 w-3.5 text-[#38BDF8]" />
                    </foreignObject>
                    <text x="32" y="18" fill="#38BDF8" fontSize="9.5" fontFamily="monospace" fontWeight="bold">2. MATERIAL COMPARISON</text>
                    <g transform="translate(12, 26)">
                      <text x="0" y="8" fill="#CBD5E1" fontSize="8" fontFamily="monospace">Ti-6Al-4V:</text>
                      <rect x="65" y="1" width="100" height="7" fill="#334155" rx="1" />
                      <rect x="65" y="1" width="92" height="7" fill="#10B981" rx="1" />
                      <text x="172" y="8" fill="#10B981" fontSize="8" fontFamily="monospace" fontWeight="bold">Optimal Mass/Strength</text>

                      <text x="0" y="20" fill="#CBD5E1" fontSize="8" fontFamily="monospace">Inconel 718:</text>
                      <rect x="65" y="13" width="100" height="7" fill="#334155" rx="1" />
                      <rect x="65" y="13" width="75" height="7" fill="#3B82F6" rx="1" />
                      <text x="172" y="20" fill="#3B82F6" fontSize="8" fontFamily="monospace">+150°C Heat Limit</text>
                    </g>
                  </g>

                  <g transform="translate(-360, 20)">
                    <rect x="0" y="0" width="345" height="60" fill="#1E293B" stroke="#10B981" strokeWidth="1" rx="4" />
                    <foreignObject x="12" y="6" width="16" height="16">
                      <BarChart2 className="h-3.5 w-3.5 text-[#10B981]" />
                    </foreignObject>
                    <text x="32" y="18" fill="#10B981" fontSize="9.5" fontFamily="monospace" fontWeight="bold">3. PARETO MATERIAL RANKING</text>
                    <text x="12" y="34" fill="#FFFFFF" fontSize="8.5" fontFamily="monospace" fontWeight="bold">#1 Ti-6Al-4V Grade 5 Titanium <tspan fill="#10B981">[Score: 99.2/100]</tspan></text>
                    <text x="12" y="48" fill="#94A3B8" fontSize="8.5" fontFamily="monospace">#2 Inconel 718 (Score: 96.2)  |  #3 Al 7075-T6 (Score: 82.1)</text>
                  </g>

                  <g transform="translate(15, 20)">
                    <rect x="0" y="0" width="345" height="60" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" rx="4" />
                    <foreignObject x="12" y="6" width="16" height="16">
                      <Trophy className="h-3.5 w-3.5 text-[#34D399]" />
                    </foreignObject>
                    <text x="32" y="18" fill="#34D399" fontSize="9.5" fontFamily="monospace" fontWeight="bold">4. BEST CANDIDATE SELECTION</text>
                    <text x="12" y="34" fill="#FFFFFF" fontSize="9.5" fontFamily="monospace" fontWeight="bold">SELECTED: Ti-6Al-4V Grade 5 Titanium</text>
                    <text x="12" y="48" fill="#A7F3D0" fontSize="8.5" fontFamily="monospace" fontWeight="bold">✓ CANDIDATE MATCH // Confidence: 99.8% (verification required)</text>
                  </g>
                </g>
              )}

              {/* STAGE 05: CAD MODEL GENERATION (Wireframe → Solid Model → Assembly) */}
              {activeStageIndex === 4 && (
                <g>
                  <text x="0" y="-68" fill="#00D2FF" fontSize="16.9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(5, { minimumIntegerDigits: 2 })}] {t("workflow.stage5")}
                  </text>

                  {/* 3 STEPS HORIZONTAL FLOW: Wireframe → Solid Model → Assembly */}
                  <g transform="translate(-360, -45)">
                    {/* STEP 1: Wireframe */}
                    <g transform="translate(0, 0)">
                      <rect x="0" y="0" width="220" height="125" fill="#1E293B" stroke="#38BDF8" strokeWidth="1" rx="6" />
                      <text x="110" y="22" fill="#38BDF8" fontSize="11" fontFamily="monospace" textAnchor="middle" fontWeight="bold">1. WIREFRAME</text>
                      
                      {/* Wireframe Box Cube Graphic */}
                      <g transform="translate(110, 68)">
                        <polygon points="-30,-15 0,-30 30,-15 0,0" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="2 2" />
                        <polygon points="-30,-15 -30,20 0,35 0,0" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="2 2" />
                        <polygon points="0,0 0,35 30,20 30,-15" fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="2 2" />
                        <circle cx="0" cy="0" r="3" fill="#00D2FF">
                          <animate attributeName="r" values="2;4;2" dur="0.8s" repeatCount="indefinite" />
                        </circle>
                      </g>
                      <text x="110" y="112" fill="#CBD5E1" fontSize="9" fontFamily="monospace" textAnchor="middle">2,480 Parametric Nodes</text>
                    </g>

                    {/* Arrow 1 */}
                    <g transform="translate(225, 50)">
                      <text x="10" y="5" fill="#00D2FF" fontSize="16" fontFamily="monospace" textAnchor="middle" fontWeight="bold">→</text>
                    </g>

                    {/* STEP 2: Solid Model */}
                    <g transform="translate(250, 0)">
                      <rect x="0" y="0" width="220" height="125" fill="#1E293B" stroke="#0284C7" strokeWidth="1" rx="6" />
                      <text x="110" y="22" fill="#0284C7" fontSize="11" fontFamily="monospace" textAnchor="middle" fontWeight="bold">2. SOLID MODEL</text>
                      
                      {/* Solid Shaded Cube Graphic */}
                      <g transform="translate(110, 68)">
                        <polygon points="-30,-15 0,-30 30,-15 0,0" fill="#0284C7" stroke="#38BDF8" strokeWidth="1.5" opacity="0.9" />
                        <polygon points="-30,-15 -30,20 0,35 0,0" fill="#0369A1" stroke="#38BDF8" strokeWidth="1.5" opacity="0.9" />
                        <polygon points="0,0 0,35 30,20 30,-15" fill="#075985" stroke="#38BDF8" strokeWidth="1.5" opacity="0.9" />
                      </g>
                      <text x="110" y="112" fill="#CBD5E1" fontSize="9" fontFamily="monospace" textAnchor="middle">NURBS Volume Mesh</text>
                    </g>

                    {/* Arrow 2 */}
                    <g transform="translate(475, 50)">
                      <text x="10" y="5" fill="#00D2FF" fontSize="16" fontFamily="monospace" textAnchor="middle" fontWeight="bold">→</text>
                    </g>

                    {/* STEP 3: Assembly */}
                    <g transform="translate(500, 0)">
                      <rect x="0" y="0" width="220" height="125" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" rx="6" />
                      <text x="110" y="22" fill="#34D399" fontSize="11" fontFamily="monospace" textAnchor="middle" fontWeight="bold">3. ASSEMBLY</text>
                      
                      {/* Assembly Multi-Part Graphic */}
                      <g transform="translate(110, 68)">
                        <rect x="-35" y="-15" width="70" height="30" fill="#047857" stroke="#34D399" strokeWidth="1.5" rx="3" />
                        <circle cx="-20" cy="0" r="7" fill="#065F46" stroke="#A7F3D0" strokeWidth="1.5" />
                        <circle cx="20" cy="0" r="7" fill="#065F46" stroke="#A7F3D0" strokeWidth="1.5" />
                        <line x1="-35" y1="0" x2="35" y2="0" stroke="#10B981" strokeWidth="1" strokeDasharray="2 2" />
                      </g>
                      <text x="110" y="112" fill="#A7F3D0" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">✓ Multi-Part Mated</text>
                    </g>
                  </g>
                </g>
              )}

              {/* STAGE 06: FEA & MULTIPHYSICS SIMULATION (Stress Analysis, Thermal Analysis, Fatigue Analysis, Safety Factor) */}
              {activeStageIndex === 5 && (
                <g>
                  <text x="0" y="-68" fill="#00D2FF" fontSize="16.9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(6, { minimumIntegerDigits: 2 })}] {t("workflow.stage6")}
                  </text>

                  {/* 4 SIMULATION PANELS GRID */}
                  <g transform="translate(-360, -48)">
                    {/* PANEL 1: STRESS ANALYSIS */}
                    <g transform="translate(0, 0)">
                      <rect x="0" y="0" width="170" height="125" fill="#1E293B" stroke="#EF4444" strokeWidth="1" rx="5" />
                      <text x="85" y="20" fill="#F87171" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">1. STRESS ANALYSIS</text>
                      
                      {/* Stress Contour Graph */}
                      <g transform="translate(25, 32)">
                        <rect x="0" y="0" width="120" height="40" fill="url(#pipeActiveGrad)" opacity="0.8" rx="3" />
                        <text x="60" y="24" fill="#FFFFFF" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">342 MPa Peak</text>
                      </g>
                      <text x="85" y="92" fill="#E2E8F0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">Von Mises Stress</text>
                      <text x="85" y="110" fill="#10B981" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Below Yield Threshold ✓</text>
                    </g>

                    {/* PANEL 2: THERMAL ANALYSIS */}
                    <g transform="translate(185, 0)">
                      <rect x="0" y="0" width="170" height="125" fill="#1E293B" stroke="#F59E0B" strokeWidth="1" rx="5" />
                      <text x="85" y="20" fill="#FBBF24" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">2. THERMAL ANALYSIS</text>
                      
                      <g transform="translate(25, 32)">
                        <rect x="0" y="0" width="120" height="40" fill="#7C2D12" stroke="#F59E0B" strokeWidth="1" rx="3" />
                        <text x="60" y="24" fill="#FDE68A" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">485 °C Gradient</text>
                      </g>
                      <text x="85" y="92" fill="#E2E8F0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">Flux: 1.2 kW/m²</text>
                      <text x="85" y="110" fill="#10B981" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Stable Dissipation ✓</text>
                    </g>

                    {/* PANEL 3: FATIGUE ANALYSIS */}
                    <g transform="translate(370, 0)">
                      <rect x="0" y="0" width="170" height="125" fill="#1E293B" stroke="#3B82F6" strokeWidth="1" rx="5" />
                      <text x="85" y="20" fill="#60A5FA" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">3. FATIGUE ANALYSIS</text>
                      
                      <g transform="translate(25, 32)">
                        <rect x="0" y="0" width="120" height="40" fill="#1E3A8A" stroke="#3B82F6" strokeWidth="1" rx="3" />
                        <text x="60" y="24" fill="#93C5FD" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">10^7 Cycles</text>
                      </g>
                      <text x="85" y="92" fill="#E2E8F0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">S-N Curve Life</text>
                      <text x="85" y="110" fill="#10B981" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Infinite Fatigue Life ✓</text>
                    </g>

                    {/* PANEL 4: SAFETY FACTOR */}
                    <g transform="translate(555, 0)">
                      <rect x="0" y="0" width="165" height="125" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" rx="5" />
                      <text x="82" y="20" fill="#34D399" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">4. SAFETY FACTOR</text>
                      
                      <g transform="translate(22, 32)">
                        <rect x="0" y="0" width="120" height="40" fill="#065F46" stroke="#10B981" strokeWidth="1" rx="3" />
                        <text x="60" y="25" fill="#A7F3D0" fontSize="14" fontFamily="monospace" textAnchor="middle" fontWeight="black">2.65x SF</text>
                      </g>
                      <text x="82" y="92" fill="#A7F3D0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">ASME Limit: ≥ 1.5x</text>
                      <text x="82" y="110" fill="#34D399" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">✓ MARGIN PASSED</text>
                    </g>
                  </g>
                </g>
              )}

              {/* STAGE 07: AI OPTIMIZATION */}
              {activeStageIndex === 6 && (
                <g>
                  <text x="0" y="-68" fill="#00D2FF" fontSize="16.9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(7, { minimumIntegerDigits: 2 })}] {t("workflow.stage7")}
                  </text>

                  {/* 4 AI OPTIMIZATION METRICS CARDS */}
                  <g transform="translate(-360, -48)">
                    <g transform="translate(0, 0)">
                      <rect x="0" y="0" width="170" height="125" fill="#1E293B" stroke="#10B981" strokeWidth="1" rx="5" />
                      <text x="85" y="20" fill="#34D399" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">WEIGHT REDUCTION</text>
                      <circle cx="85" cy="55" r="22" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" />
                      <text x="85" y="59" fill="#A7F3D0" fontSize="13" fontFamily="monospace" textAnchor="middle" fontWeight="black">-34%</text>
                      <text x="85" y="92" fill="#E2E8F0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">Mass: 4.25 → 2.80 kg</text>
                      <text x="85" y="110" fill="#10B981" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Generative Lattice ✓</text>
                    </g>

                    <g transform="translate(185, 0)">
                      <rect x="0" y="0" width="170" height="125" fill="#1E293B" stroke="#00D2FF" strokeWidth="1" rx="5" />
                      <text x="85" y="20" fill="#38BDF8" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">STRENGTH IMPROV.</text>
                      <circle cx="85" cy="55" r="22" fill="#0284C7" stroke="#00D2FF" strokeWidth="1.5" />
                      <text x="85" y="59" fill="#E0F2FE" fontSize="13" fontFamily="monospace" textAnchor="middle" fontWeight="black">+18%</text>
                      <text x="85" y="92" fill="#E2E8F0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">Yield: 910 → 1,074 MPa</text>
                      <text x="85" y="110" fill="#38BDF8" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Load Optimized ✓</text>
                    </g>

                    <g transform="translate(370, 0)">
                      <rect x="0" y="0" width="170" height="125" fill="#1E293B" stroke="#F59E0B" strokeWidth="1" rx="5" />
                      <text x="85" y="20" fill="#FBBF24" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">COST OPTIMIZATION</text>
                      <circle cx="85" cy="55" r="22" fill="#78350F" stroke="#F59E0B" strokeWidth="1.5" />
                      <text x="85" y="59" fill="#FEF3C7" fontSize="13" fontFamily="monospace" textAnchor="middle" fontWeight="black">-22%</text>
                      <text x="85" y="92" fill="#E2E8F0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">Tooling &amp; Material Cut</text>
                      <text x="85" y="110" fill="#FBBF24" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Mfg Economized ✓</text>
                    </g>

                    <g transform="translate(555, 0)">
                      <rect x="0" y="0" width="165" height="125" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" rx="5" />
                      <text x="82" y="20" fill="#34D399" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">PERFORMANCE ENH.</text>
                      <circle cx="82" cy="55" r="22" fill="#065F46" stroke="#34D399" strokeWidth="1.5" />
                      <text x="82" y="59" fill="#A7F3D0" fontSize="13" fontFamily="monospace" textAnchor="middle" fontWeight="black">+28%</text>
                      <text x="82" y="92" fill="#A7F3D0" fontSize="8.5" fontFamily="monospace" textAnchor="middle">Overall Efficiency</text>
                      <text x="82" y="110" fill="#34D399" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">✓ OPTIMAL SOLUTION</text>
                    </g>
                  </g>
                </g>
              )}

              {/* STAGE 08: MANUFACTURING PLANNING (Casting, Forging, Machining, Additive Mfg, Production Planning, Inspection) */}
              {activeStageIndex === 7 && (
                <g>
                  <text x="0" y="-68" fill="#00D2FF" fontSize="16.9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(8, { minimumIntegerDigits: 2 })}] {t("workflow.stage8")}
                  </text>

                  {/* 6 ANIMATED MANUFACTURING PROCESS PANELS */}
                  <g transform="translate(-360, -48)">
                    {/* Panel 1: Casting */}
                    <g transform="translate(0, 0)">
                      <rect x="0" y="0" width="112" height="125" fill="#1E293B" stroke="#F59E0B" strokeWidth="1" rx="5" />
                      <text x="56" y="18" fill="#FBBF24" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">1. CASTING</text>
                      <g transform="translate(26, 30)">
                        <rect x="0" y="0" width="60" height="35" fill="#0F172A" stroke="#F59E0B" strokeWidth="1" rx="2" />
                        <rect x="5" y="15" width="50" height="15" fill="#B45309" rx="1">
                          <animate attributeName="height" values="5;18;5" dur="1.2s" repeatCount="indefinite" />
                        </rect>
                      </g>
                      <text x="56" y="88" fill="#CBD5E1" fontSize="8" fontFamily="monospace" textAnchor="middle">Investment Mold</text>
                      <text x="56" y="106" fill="#10B981" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Cast Ready ✓</text>
                    </g>

                    {/* Panel 2: Forging */}
                    <g transform="translate(120, 0)">
                      <rect x="0" y="0" width="112" height="125" fill="#1E293B" stroke="#EF4444" strokeWidth="1" rx="5" />
                      <text x="56" y="18" fill="#F87171" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">2. FORGING</text>
                      <g transform="translate(26, 30)">
                        <rect x="10" y="0" width="40" height="35" fill="#0F172A" stroke="#EF4444" strokeWidth="1" rx="2" />
                        <rect x="15" y="5" width="30" height="12" fill="#DC2626" rx="1">
                          <animateTransform attributeName="transform" type="translate" values="0,0; 0,10; 0,0" dur="0.8s" repeatCount="indefinite" />
                        </rect>
                      </g>
                      <text x="56" y="88" fill="#CBD5E1" fontSize="8" fontFamily="monospace" textAnchor="middle">Die Pressing</text>
                      <text x="56" y="106" fill="#10B981" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Forged ✓</text>
                    </g>

                    {/* Panel 3: Machining */}
                    <g transform="translate(240, 0)">
                      <rect x="0" y="0" width="112" height="125" fill="#1E293B" stroke="#00D2FF" strokeWidth="1" rx="5" />
                      <text x="56" y="18" fill="#38BDF8" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">3. MACHINING</text>
                      <g transform="translate(26, 30)">
                        <rect x="0" y="0" width="60" height="35" fill="#0F172A" stroke="#00D2FF" strokeWidth="1" rx="2" />
                        <line x1="10" y1="5" x2="50" y2="30" stroke="#38BDF8" strokeWidth="2">
                          <animate attributeName="x1" values="10;40;10" dur="0.9s" repeatCount="indefinite" />
                        </line>
                      </g>
                      <text x="56" y="88" fill="#CBD5E1" fontSize="8" fontFamily="monospace" textAnchor="middle">5-Axis CNC Mill</text>
                      <text x="56" y="106" fill="#10B981" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Milled ✓</text>
                    </g>

                    {/* Panel 4: Additive Manufacturing */}
                    <g transform="translate(360, 0)">
                      <rect x="0" y="0" width="112" height="125" fill="#1E293B" stroke="#8B5CF6" strokeWidth="1" rx="5" />
                      <text x="56" y="18" fill="#C084FC" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">4. ADDITIVE MFG</text>
                      <g transform="translate(26, 30)">
                        <rect x="0" y="0" width="60" height="35" fill="#0F172A" stroke="#8B5CF6" strokeWidth="1" rx="2" />
                        <line x1="5" y1="25" x2="55" y2="25" stroke="#C084FC" strokeWidth="2" strokeDasharray="3 2">
                          <animate attributeName="x1" values="5;55;5" dur="1s" repeatCount="indefinite" />
                        </line>
                      </g>
                      <text x="56" y="88" fill="#CBD5E1" fontSize="8" fontFamily="monospace" textAnchor="middle">DMLS Laser Bed</text>
                      <text x="56" y="106" fill="#10B981" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">3D Printed ✓</text>
                    </g>

                    {/* Panel 5: Production Planning */}
                    <g transform="translate(480, 0)">
                      <rect x="0" y="0" width="112" height="125" fill="#1E293B" stroke="#3B82F6" strokeWidth="1" rx="5" />
                      <text x="56" y="18" fill="#60A5FA" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">5. PROD. PLAN</text>
                      <g transform="translate(16, 32)">
                        <rect x="0" y="0" width="80" height="6" fill="#1E3A8A" rx="1" />
                        <rect x="0" y="0" width="50" height="6" fill="#60A5FA" rx="1" />
                        <rect x="0" y="12" width="80" height="6" fill="#1E3A8A" rx="1" />
                        <rect x="0" y="12" width="70" height="6" fill="#10B981" rx="1" />
                        <rect x="0" y="24" width="80" height="6" fill="#1E3A8A" rx="1" />
                        <rect x="0" y="24" width="60" height="6" fill="#F59E0B" rx="1" />
                      </g>
                      <text x="56" y="88" fill="#CBD5E1" fontSize="8" fontFamily="monospace" textAnchor="middle">Route Scheduled</text>
                      <text x="56" y="106" fill="#10B981" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">Planned ✓</text>
                    </g>

                    {/* Panel 6: Inspection */}
                    <g transform="translate(600, 0)">
                      <rect x="0" y="0" width="120" height="125" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" rx="5" />
                      <text x="60" y="18" fill="#34D399" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">6. INSPECTION</text>
                      <g transform="translate(35, 30)">
                        <circle cx="25" cy="18" r="16" fill="#065F46" stroke="#34D399" strokeWidth="1.5" />
                        <path d="M 17 18 L 22 23 L 33 12" stroke="#A7F3D0" strokeWidth="2.5" fill="none" />
                      </g>
                      <text x="60" y="88" fill="#A7F3D0" fontSize="8" fontFamily="monospace" textAnchor="middle">CMM Metrology</text>
                      <text x="60" y="106" fill="#34D399" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">✓ 100% Passed</text>
                    </g>
                  </g>
                </g>
              )}

              {/* STAGE 09: VERIFICATION & STANDARDS COMPLIANCE (ASTM, ISO, AMS, MIL, Quality Validation, Compliance Check) */}
              {activeStageIndex === 8 && (
                <g>
                  <text x="0" y="-68" fill="#00D2FF" fontSize="16.9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(9, { minimumIntegerDigits: 2 })}] {t("workflow.stage9")}
                  </text>

                  {/* STANDARDS COMPLIANCE CARDS & APPROVAL INDICATORS */}
                  <g transform="translate(-360, -48)">
                    {/* 4 Standards Cards */}
                    {[
                      { code: "ASTM F3001", name: "Additive Mfg Titanium Spec", color: "#10B981" },
                      { code: "ISO 13485", name: "Aerospace Quality System", color: "#00D2FF" },
                      { code: "AMS 4928", name: "Titanium Alloy Structural Bar", color: "#3B82F6" },
                      { code: "MIL-HDBK-5", name: "Metallic Materials Design", color: "#F59E0B" }
                    ].map((std, idx) => (
                      <g key={std.code} transform={`translate(${(idx % 2) * 365}, ${Math.floor(idx / 2) * 36})`}>
                        <rect x="0" y="0" width="350" height="30" fill="#1E293B" stroke={std.color} strokeWidth="1" rx="4" />
                        <text x="12" y="19" fill={std.color} fontSize="10" fontFamily="monospace" fontWeight="bold">{std.code}</text>
                        <text x="110" y="19" fill="#CBD5E1" fontSize="9" fontFamily="monospace">{std.name}</text>
                        <text x="330" y="19" fill="#10B981" fontSize="10" fontFamily="monospace" textAnchor="end" fontWeight="bold">PASSED ✓</text>
                      </g>
                    ))}

                    {/* Bottom row: Quality Validation & Compliance Check */}
                    <g transform="translate(0, 80)">
                      <rect x="0" y="0" width="350" height="42" fill="#1E293B" stroke="#00D2FF" strokeWidth="1" rx="4" />
                      <text x="12" y="18" fill="#38BDF8" fontSize="9.5" fontFamily="monospace" fontWeight="bold">QUALITY VALIDATION MATRIX</text>
                      <text x="12" y="32" fill="#A7F3D0" fontSize="8.5" fontFamily="monospace">Tensile Stress: 100% | NDT X-Ray: Zero Defects | Porosity ≤ 0.01%</text>
                    </g>

                    <g transform="translate(365, 80)">
                      <rect x="0" y="0" width="350" height="42" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" rx="4" />
                      <text x="12" y="18" fill="#34D399" fontSize="9.5" fontFamily="monospace" fontWeight="bold">COMPLIANCE AUDIT CHECK</text>
                      <text x="12" y="32" fill="#FFFFFF" fontSize="9" fontFamily="monospace" fontWeight="bold">✓ EVIDENCE REVIEWED // VERIFICATION REQUIRED BEFORE USE</text>
                    </g>
                  </g>
                </g>
              )}

              {/* STAGE 10: EXECUTIVE ENGINEERING REPORT (Engineering Report, Technical Summary, AI Recommendation, PDF Gen, Decision Package) */}
              {activeStageIndex === 9 && (
                <g>
                  <text x="0" y="-68" fill="#00D2FF" fontSize="16.9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
                    [{t("workflow.stageLabel")} {formatNumber(10, { minimumIntegerDigits: 2 })}] {t("workflow.stage10")}
                  </text>

                  <g transform="translate(-360, -48)">
                    {/* Panel 1: Engineering Report & Technical Summary */}
                    <g transform="translate(0, 0)">
                      <rect x="0" y="0" width="230" height="125" fill="#1E293B" stroke="#0284C7" strokeWidth="1" rx="5" />
                      <text x="15" y="20" fill="#38BDF8" fontSize="10" fontFamily="monospace" fontWeight="bold">TECHNICAL SUMMARY</text>
                      <text x="15" y="38" fill="#CBD5E1" fontSize="8.5" fontFamily="monospace">• Material: Ti-6Al-4V Titanium</text>
                      <text x="15" y="54" fill="#CBD5E1" fontSize="8.5" fontFamily="monospace">• Mass Reduction: -34% (2.80 kg)</text>
                      <text x="15" y="70" fill="#CBD5E1" fontSize="8.5" fontFamily="monospace">• Safety Factor: 2.65x ASME</text>
                      <text x="15" y="86" fill="#CBD5E1" fontSize="8.5" fontFamily="monospace">• Est. Production Cost: -$420/unit</text>
                      <text x="15" y="108" fill="#10B981" fontSize="8.5" fontFamily="monospace" fontWeight="bold">✓ Summary Generated</text>
                    </g>

                    {/* Panel 2: AI Recommendation & Decision Package */}
                    <g transform="translate(245, 0)">
                      <rect x="0" y="0" width="240" height="125" fill="#1E293B" stroke="#8B5CF6" strokeWidth="1" rx="5" />
                      <text x="15" y="20" fill="#C084FC" fontSize="10" fontFamily="monospace" fontWeight="bold">AI RECOMMENDATION</text>
                      <rect x="12" y="28" width="216" height="42" fill="#0F172A" stroke="#8B5CF6" strokeWidth="1" rx="3" />
                      <text x="20" y="45" fill="#E0E7FF" fontSize="8.5" fontFamily="monospace" fontWeight="bold">PROCEED TO PRODUCTION</text>
                      <text x="20" y="60" fill="#10B981" fontSize="8" fontFamily="monospace">Confidence: 99.8% | Optimal Trade-off</text>
                      
                      <text x="15" y="90" fill="#38BDF8" fontSize="8.5" fontFamily="monospace" fontWeight="bold">DECISION PACKAGE:</text>
                      <text x="15" y="106" fill="#A7F3D0" fontSize="8" fontFamily="monospace" fontWeight="bold">Package Sealed &amp; Signed ✓</text>
                    </g>

                    {/* Panel 3: PDF Generation Animation */}
                    <g transform="translate(500, 0)">
                      <rect x="0" y="0" width="215" height="125" fill="#064E3B" stroke="#10B981" strokeWidth="1.5" rx="5" />
                      <text x="107" y="20" fill="#34D399" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">PDF GENERATION</text>
                      
                      {/* Document Graphic with Progress Fill */}
                      <g transform="translate(75, 32)">
                        <rect x="0" y="0" width="65" height="50" fill="#0F172A" stroke="#34D399" strokeWidth="1.5" rx="3" />
                        <line x1="10" y1="12" x2="55" y2="12" stroke="#38BDF8" strokeWidth="2" />
                        <line x1="10" y1="22" x2="45" y2="22" stroke="#CBD5E1" strokeWidth="1.5" />
                        <line x1="10" y1="32" x2="50" y2="32" stroke="#CBD5E1" strokeWidth="1.5" />
                        <rect x="0" y="45" width="65" height="5" fill="#10B981" rx="1">
                          <animate attributeName="width" values="0;65;65" dur="1.5s" repeatCount="indefinite" />
                        </rect>
                      </g>
                      <text x="107" y="106" fill="#A7F3D0" fontSize="8.5" fontFamily="monospace" textAnchor="middle" fontWeight="bold">✓ PDF EXPORTED</text>
                    </g>
                  </g>
                </g>
              )}

              {/* STAGE 11: MATERIAL SELECTION DECISION (Selected Material, Evidence, Design Considerations, Required Verification) */}
              {activeStageIndex === 10 && (
                <g>
                  <text x="0" y="-68" fill="#10B981" fontSize="17.6" fontFamily="monospace" textAnchor="middle" fontWeight="black">
                    [{t("workflow.stageLabel")} {formatNumber(11, { minimumIntegerDigits: 2 })}] {t("workflow.stage11")}
                  </text>

                  {/* GREEN FINAL CONFIRMATION DASHBOARD */}
                  <g transform="translate(-360, -48)">
                    <rect x="0" y="0" width="720" height="125" fill="#064E3B" stroke="#10B981" strokeWidth="2" rx="6" />
                    
                    {/* Big Pulsing Green Check */}
                    <g transform="translate(60, 62)">
                      <circle cx="0" cy="0" r="32" fill="#065F46" stroke="#34D399" strokeWidth="2">
                        <animate attributeName="r" values="28;34;28" dur="1s" repeatCount="indefinite" />
                      </circle>
                      <path d="M -12 0 L -4 8 L 14 -10" stroke="#A7F3D0" strokeWidth="4" fill="none" strokeLinecap="round" />
                    </g>

                    <g transform="translate(120, 25)">
                      <text x="0" y="18" fill="#FFFFFF" fontSize="15" fontFamily="monospace" fontWeight="black">
                        SELECTED MATERIAL + ENGINEERING EVIDENCE
                      </text>
                      <text x="0" y="38" fill="#A7F3D0" fontSize="10.5" fontFamily="monospace" fontWeight="bold">
                        Recommendation, design considerations &amp; required verification // Aerospace Ti-6Al-4V Bracket
                      </text>
                    </g>

                    {/* Assessment Completeness Bar */}
                    <g transform="translate(120, 72)">
                      <text x="0" y="12" fill="#34D399" fontSize="9.5" fontFamily="monospace" fontWeight="bold">ENGINEERING ASSESSMENT: TRACEABLE TO REAL EVIDENCE</text>
                      <rect x="0" y="18" width="420" height="12" fill="#065F46" rx="3" stroke="#10B981" strokeWidth="1" />
                      <rect x="0" y="18" width="420" height="12" fill="#34D399" rx="3" />
                      <text x="430" y="28" fill="#A7F3D0" fontSize="10" fontFamily="monospace" fontWeight="bold">EVIDENCED</text>
                    </g>

                    {/* Completion Indicator */}
                    <g transform="translate(570, 22)">
                      <rect x="0" y="0" width="135" height="82" fill="#065F46" stroke="#34D399" strokeWidth="1" rx="4" />
                      <text x="67" y="22" fill="#34D399" fontSize="9" fontFamily="monospace" textAnchor="middle" fontWeight="bold">STATUS</text>
                      <text x="67" y="42" fill="#FFFFFF" fontSize="11" fontFamily="monospace" textAnchor="middle" fontWeight="black">ASSESSED</text>
                      <text x="67" y="65" fill="#A7F3D0" fontSize="8" fontFamily="monospace" textAnchor="middle">Verification required</text>
                    </g>
                  </g>
                </g>
              )}

            </g>

          </svg>
        </div>

        {/* HUD Bottom Status Banner */}
        <div className="relative z-10 flex flex-wrap items-center justify-between font-mono text-xs text-slate-300 border-t border-slate-800/80 pt-2.5 gap-2">
          <div className="flex items-center gap-4">
            <span className="text-cyan-400 font-bold flex items-center gap-1.5">
              <Settings className="h-4 w-4 animate-spin" />
              ENGINEERING ROUTE: SCIENTIFIC WORKFLOW PIPELINE
            </span>
            <span className="text-slate-400 hidden sm:inline font-semibold">
              TOLERANCE: ±0.0025 mm
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-emerald-400 font-bold bg-emerald-950/80 border border-emerald-800 px-2.5 py-1 rounded">
              STATE: {currentStage.name.toUpperCase()} ({activeStageIndex + 1}/11)
            </span>
          </div>
        </div>

      </div>

      {/* METRICS & COMPLIANCE 3-PANEL ROW, and BOTTOM PIPELINE STAGE BAR
          below — both hidden in minimal (Home) mode; this wraps to the
          end of the component with zero change to any content inside. */}
      {!minimal && (
      <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-3">
        
        {/* Panel 1: AI Confidence & Inference */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
            <span className="font-mono text-xs font-bold text-[#1565C0] uppercase flex items-center gap-1.5">
              <Brain className="h-4 w-4 text-[#1565C0]" />
              AI SOLVER INFERENCE
            </span>
            <span className="font-mono text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-bold border border-emerald-200">
              SUB-MS
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono">
            <div>
              <span className="text-[11px] text-slate-500 block font-semibold">AI CONFIDENCE</span>
              <span className="text-lg font-black text-[#1565C0]">99.8%</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block font-semibold">MATCH RATE</span>
              <span className="text-lg font-black text-cyan-700">99.4%</span>
            </div>
          </div>
        </div>

        {/* Panel 2: Digital Twin Telemetry */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
            <span className="font-mono text-xs font-bold text-[#0F172A] uppercase flex items-center gap-1.5">
              <Workflow className="h-4 w-4 text-cyan-700" />
              DIGITAL TWIN TELEMETRY
            </span>
            <span className="font-mono text-[11px] text-cyan-800 bg-cyan-50 px-2 py-0.5 rounded font-bold border border-cyan-200">
              LIVE SYNC
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono">
            <div>
              <span className="text-[11px] text-slate-500 block font-semibold">WORKFLOW STEP</span>
              <span className="text-lg font-black text-[#0F172A]">{activeStageIndex + 1} / 11</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 block font-semibold">STRESS MARGIN</span>
              <span className="text-lg font-black text-emerald-700">+2.65x SF</span>
            </div>
          </div>
        </div>

        {/* Panel 3: Standards & Audit Compliance */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-2">
            <span className="font-mono text-xs font-bold text-emerald-800 uppercase flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              STANDARDS COMPLIANCE
            </span>
            <span className="font-mono text-[11px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-bold border border-emerald-200">
              AUDIT READY
            </span>
          </div>
          <div className="flex items-center justify-between gap-1 font-mono text-[11px] font-bold pt-1">
            <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-1 rounded">ASTM F3001</span>
            <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-1 rounded">ISO 13485</span>
            <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-1 rounded">AMS 4928</span>
            <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-1 rounded">MIL-HDBK-5</span>
          </div>
        </div>

      </div>

      {/* BOTTOM PIPELINE STAGE BAR & PROGRESS SCRUBBER */}
      <div className="pt-2 border-t border-[#D0D7DE]">
        
        {/* Progress Bar Header */}
        <div className="flex items-center justify-between text-xs font-mono mb-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0F172A] uppercase">
              STAGE {currentStage.code}/11:
            </span>
            <span className="font-bold text-[#1565C0] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
              {currentStage.name}
            </span>
            <span className="text-slate-600 hidden sm:inline text-[11px]">
              — {currentStage.description}
            </span>
          </div>

          <div className="text-slate-600 font-semibold text-[11px]">
            <span>ELAPSED: </span>
            <span className="text-[#1565C0] font-bold">{elapsedTime.toFixed(1)}s</span>
            <span> / {TOTAL_DURATION.toFixed(1)}s</span>
          </div>
        </div>

        {/* 11 Interactive Pipeline Stages Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-1">
          {PIPELINE_STAGES.map((st, idx) => {
            const Icon = st.icon;
            const isCurrent = activeStageIndex === idx;
            const isCompleted = activeStageIndex > idx;

            let badgeStyle = "bg-slate-100/60 border-slate-200 text-slate-400 opacity-60";
            if (isCurrent) {
              badgeStyle = "bg-cyan-100 border-cyan-400 text-cyan-950 font-black shadow-[0_0_12px_rgba(6,182,212,0.5)] animate-pulse ring-2 ring-cyan-400/50";
            } else if (isCompleted) {
              badgeStyle = "bg-blue-50 border-blue-300 text-[#1565C0] font-bold shadow-2xs";
            }

            return (
              <button
                key={st.id}
                onClick={() => handleSelectStage(idx)}
                title={`${st.code} ${st.name}: ${st.description}`}
                className={`flex items-center gap-1 p-1 rounded-md border text-left transition-all cursor-pointer ${badgeStyle}`}
              >
                <Icon className="h-3 w-3 shrink-0" />
                <span className="font-mono text-[9.5px] font-bold leading-tight truncate">
                  {st.shortName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Continuous Flow Timeline Bar */}
        <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2.5 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-[#1565C0] via-cyan-500 to-emerald-500 h-full transition-all duration-100 ease-linear"
            style={{ width: `${(Math.min(1, elapsedTime / TOTAL_DURATION)) * 100}%` }}
          />
        </div>

      </div>
      </>
      )}

    </div>
  );
}
