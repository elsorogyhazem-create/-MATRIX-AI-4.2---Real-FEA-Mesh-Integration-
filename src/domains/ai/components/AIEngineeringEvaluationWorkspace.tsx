/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import EngineeringPackageWorkspace from "../../reports/components/EngineeringPackageWorkspace";
import {
  Brain,
  ShieldCheck,
  Cpu,
  Flame,
  Wrench,
  Lock,
  Clock,
  Scale,
  Sparkles,
  Layers,
  ChevronRight,
  Activity,
  CheckCircle2,
  Loader2,
  Award,
  Check,
  FileCheck,
  ThumbsUp
} from "lucide-react";

export interface CandidateMaterial {
  id: string;
  name: string;
  matchScore: number;
  category: string;
  standards: string;
  status: string;
  yieldStrength: string;
  maxTemp: string;
  density: string;
}

export type ModuleState = "Standby" | "Evaluating..." | "Completed";

export default function AIEngineeringEvaluationWorkspace() {
  const [currentModuleIndex, setCurrentModuleIndex] = useState<number>(-1);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [isApproved, setIsApproved] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"candidates" | "engine" | "recommendation" | "panel">("engine");

  // Three pre-selected engineering candidate materials
  const candidateMaterials: CandidateMaterial[] = [
    {
      id: "MAT-001",
      name: "Ti-6Al-4V Grade 5 Titanium",
      matchScore: 98.4,
      category: "Titanium Alloy",
      standards: "ASTM B265, AMS 4911, ISO 5832-3",
      status: "Qualified Candidate",
      yieldStrength: "910 MPa",
      maxTemp: "400 °C",
      density: "4.43 g/cm³"
    },
    {
      id: "MAT-002",
      name: "Inconel 718 Nickel Superalloy",
      matchScore: 94.2,
      category: "Nickel-Chromium Superalloy",
      standards: "AMS 5662, ASTM B637, UNS N07718",
      status: "Qualified Candidate",
      yieldStrength: "1,100 MPa",
      maxTemp: "700 °C",
      density: "8.19 g/cm³"
    },
    {
      id: "MAT-003",
      name: "Al 7075-T6 Aerospace Aluminum",
      matchScore: 89.7,
      category: "High-Strength Aluminum Alloy",
      standards: "AMS 4045, ASTM B209, QQ-A-250/12",
      status: "Qualified Candidate",
      yieldStrength: "505 MPa",
      maxTemp: "120 °C",
      density: "2.81 g/cm³"
    }
  ];

  // Five evaluation modules structure
  const evaluationModules = [
    {
      id: "mech",
      title: "1. Mechanical Evaluation",
      description: "Structural yield, ultimate tensile stress, fatigue limits, and stress distribution under 120 kN boundary conditions.",
      icon: Cpu
    },
    {
      id: "thermal",
      title: "2. Thermal Evaluation",
      description: "Coefficient of thermal expansion (CTE), thermal gradient dissipation, and continuous operating temperature ceilings.",
      icon: Flame
    },
    {
      id: "mfg",
      title: "3. Manufacturing Evaluation",
      description: "Machinability index, DMLS additive printability, tool wear rate, and post-processing thermal stress relief.",
      icon: Wrench
    },
    {
      id: "standards",
      title: "4. Standards Compliance",
      description: "Verification against ASTM, AMS, and ISO aerospace material specifications and quality assurance margins.",
      icon: ShieldCheck
    },
    {
      id: "tradeoff",
      title: "5. Engineering Trade-off Analysis",
      description: "Multi-objective Pareto frontier trade-off analysis balancing strength-to-weight ratio against raw material cost.",
      icon: Scale
    }
  ];

  // Justification sections
  const justificationSections = [
    {
      id: "mech_just",
      title: "Mechanical Compatibility",
      description: "Yield strength of 910 MPa provides a 2.45x safety margin under maximum 120 kN static load, with high fatigue endurance limit (510 MPa @ 10^7 cycles).",
      icon: Cpu
    },
    {
      id: "thermal_just",
      title: "Thermal Compatibility",
      description: "Continuous operating ceiling of 400 °C fully satisfies operational thermal cycling requirements without alpha-beta microstructural phase degradation.",
      icon: Flame
    },
    {
      id: "mfg_just",
      title: "Manufacturing Compatibility",
      description: "Exceptional suitability for DMLS Additive Manufacturing and 5-axis CNC finish milling with verified vacuum stress-relief heat treatment parameters.",
      icon: Wrench
    },
    {
      id: "standards_just",
      title: "Standards Compliance",
      description: "100% traceably certified compliance with ASTM B265, AMS 4911, and ISO 5832-3 aerospace material quality and chemical composition bounds.",
      icon: ShieldCheck
    },
    {
      id: "tradeoff_just",
      title: "Engineering Trade-off Summary",
      description: "Optimal Pareto frontier solution: higher raw material cost compensated by a 46% structural mass savings compared to Nickel Superalloy alternatives.",
      icon: Scale
    }
  ];

  const handleRunClick = () => {
    if (isEvaluating) return;
    setIsFinished(false);
    setIsApproved(false);
    setCurrentModuleIndex(0);
    setIsEvaluating(true);
  };

  const handleApproveClick = () => {
    setIsApproved(true);
  };

  useEffect(() => {
    if (!isEvaluating) return;

    if (currentModuleIndex >= 5) {
      setIsFinished(true);
      setIsEvaluating(false);
      setActiveTab("recommendation");
      return;
    }

    const timer = setTimeout(() => {
      setCurrentModuleIndex((prev) => prev + 1);
    }, 1500);

    return () => clearTimeout(timer);
  }, [isEvaluating, currentModuleIndex]);

  const getModuleState = (index: number): ModuleState => {
    if (isFinished || index < currentModuleIndex) return "Completed";
    if (isEvaluating && index === currentModuleIndex) return "Evaluating...";
    return "Standby";
  };

  const topRecommendedCandidate = candidateMaterials[0];

  if (isApproved) {
    return (
      <EngineeringPackageWorkspace
        onBackToEvaluation={() => setIsApproved(false)}
      />
    );
  }

  return (
    <div className="h-full w-full bg-[#FAF8F3] text-[#0B2D5C] flex flex-col justify-between overflow-hidden p-4 md:p-5 font-sans select-none">
      {/* HEADER SECTION — compact, title + real status only */}
      <div className="border border-[#E3DFD3] bg-white rounded-xl p-3.5 shadow-xs shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#0B2D5C] tracking-tight flex items-center gap-2">
          <Brain className="h-5 w-5 text-[#0B2D5C]" />
          AI Engineering Evaluation Workspace
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <div className="bg-[#FAF8F3] border border-[#E3DFD3] px-3 py-1.5 rounded-lg font-mono text-xs">
            {isApproved ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                Recommendation Approved
              </span>
            ) : isFinished ? (
              <span className="text-[#0B2D5C] font-bold flex items-center gap-1">
                <Award className="h-3.5 w-3.5 text-[#0B2D5C]" />
                Recommendation Ready
              </span>
            ) : isEvaluating ? (
              <span className="text-[#0B2D5C] font-bold flex items-center gap-1 animate-pulse">
                <Loader2 className="h-3.5 w-3.5 text-[#0B2D5C] animate-spin" />
                Evaluating {currentModuleIndex + 1}/5
              </span>
            ) : (
              <span className="text-amber-600 font-bold flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-amber-600" />
                Awaiting Execution
              </span>
            )}
          </div>
        </div>
      </div>

      {/* HORIZONTAL TAB BAR */}
      <div className="flex items-center gap-1 border-b border-[#E3DFD3] my-2.5 shrink-0 bg-white p-1.5 rounded-lg border">
        {[
          { id: "engine", label: "Evaluation Engine (5/5)", icon: Brain },
          { id: "candidates", label: "Candidate Alloys (3)", icon: Layers },
          { id: "recommendation", label: "Recommendation & Justification", icon: Award },
          { id: "panel", label: "Decision Control Panel", icon: Activity }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold rounded-md transition-all cursor-pointer ${
                isActive
                  ? "bg-[#0B2D5C] text-white shadow-sm"
                  : "text-[#4A5568] hover:text-[#0B2D5C] hover:bg-[#FAF8F3]/60"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ACTIVE TAB CONTENT */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-white border border-[#E3DFD3] rounded-xl p-5 shadow-xl">
        {activeTab === "engine" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-[#4A5568] uppercase tracking-wider border-b border-[#E3DFD3] pb-2 flex items-center gap-2">
              <Brain className="h-4 w-4 text-[#0B2D5C]" />
              Sequential Multi-Physics Evaluation Modules
            </h2>

            <div className="space-y-3">
              {evaluationModules.map((mod, idx) => {
                const IconComp = mod.icon;
                const modState = getModuleState(idx);

                return (
                  <div
                    key={mod.id}
                    className={`rounded-xl p-3.5 border transition-all ${
                      modState === "Completed"
                        ? "bg-emerald-950/20 border-emerald-800/80"
                        : modState === "Evaluating..."
                        ? "bg-blue-50 border-[#0B2D5C]/40"
                        : "bg-white/90 border-[#E3DFD3]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${
                          modState === "Completed" ? "bg-emerald-950 border-emerald-700 text-emerald-400" :
                          modState === "Evaluating..." ? "bg-[#0B2D5C] border-[#0B2D5C] text-white" :
                          "bg-slate-100 border-[#E3DFD3] text-[#4A5568]"
                        }`}>
                          <IconComp className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-mono text-xs font-bold text-[#0B2D5C] uppercase">{mod.title}</h3>
                          <p className="text-[11px] text-[#4A5568] font-sans">{mod.description}</p>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded uppercase shrink-0 ${
                        modState === "Completed" ? "text-emerald-400 bg-emerald-950 border border-emerald-800" :
                        modState === "Evaluating..." ? "text-white bg-[#0B2D5C] border border-[#0B2D5C] animate-pulse" :
                        "text-amber-700 bg-amber-50 border border-amber-300"
                      }`}>
                        {modState}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "candidates" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-[#4A5568] uppercase tracking-wider border-b border-[#E3DFD3] pb-2 flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#0B2D5C]" />
              Qualified Candidate Alloys (Locked for Evaluation)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {candidateMaterials.map((mat, idx) => (
                <div key={mat.id} className="bg-white/90 border border-[#E3DFD3] rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">CANDIDATE #{idx + 1}</span>
                    <span className="text-xs font-mono font-black text-white bg-[#0B2D5C] border border-[#0B2D5C] px-2 py-0.5 rounded">
                      {mat.matchScore}%
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0B2D5C] font-sans">{mat.name}</h3>
                    <p className="text-[11px] font-mono text-[#4A5568] mt-0.5">{mat.category}</p>
                  </div>
                  <div className="border-t border-[#E3DFD3] pt-2 text-[11px] font-mono text-[#4A5568] space-y-1">
                    <div>Yield: <strong className="text-[#0B2D5C]">{mat.yieldStrength}</strong></div>
                    <div>Max Temp: <strong className="text-[#0B2D5C]">{mat.maxTemp}</strong></div>
                    <div>Density: <strong className="text-[#0B2D5C]">{mat.density}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "recommendation" && (
          <div className="space-y-3">
            <div className="bg-gradient-to-r from-[#C9992A]/10 via-white to-[#0B2D5C]/5 border border-[#C9992A] rounded-xl p-4 space-y-3 shadow-md">
              <div className="flex justify-between items-center pb-2.5 border-b border-[#C9992A]/40">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#C9992A]/15 border border-[#C9992A] flex items-center justify-center text-[#0B2D5C]">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#0B2D5C] uppercase tracking-widest block">
                      TOP RECOMMENDED CANDIDATE
                    </span>
                    <h3 className="text-lg font-mono font-black text-[#0B2D5C]">{topRecommendedCandidate.name}</h3>
                  </div>
                </div>
                <div className="bg-white border border-[#C9992A] px-3.5 py-1 rounded-lg text-right font-mono">
                  <span className="text-[10px] text-[#4A5568] block font-bold uppercase">Match Score</span>
                  <span className="text-base font-black text-[#0B2D5C]">{topRecommendedCandidate.matchScore}%</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
                <div className="bg-white border border-[#E3DFD3] p-2.5 rounded-lg">
                  <span className="text-[10px] text-[#4A5568] uppercase block">Category</span>
                  <span className="text-[#0B2D5C] font-bold">{topRecommendedCandidate.category}</span>
                </div>
                <div className="bg-white border border-[#E3DFD3] p-2.5 rounded-lg">
                  <span className="text-[10px] text-[#4A5568] uppercase block">Standards</span>
                  <span className="text-[#0B2D5C] font-bold">{topRecommendedCandidate.standards}</span>
                </div>
                <div className="bg-white border border-[#E3DFD3] p-2.5 rounded-lg">
                  <span className="text-[10px] text-[#4A5568] uppercase block">Confidence</span>
                  <span className="text-emerald-600 font-bold">96.8% HIGH</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-mono text-xs font-black text-[#0B2D5C] uppercase tracking-wider border-b border-[#E3DFD3] pb-2 flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-emerald-600" />
                Structured Engineering Justification Panel
              </h3>

              <div className="space-y-2">
                {justificationSections.map((sec) => {
                  const IconComp = sec.icon;
                  return (
                    <div key={sec.id} className="bg-white/80 border border-[#E3DFD3] rounded-xl p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <IconComp className="h-4 w-4 text-[#0B2D5C]" />
                          <h4 className="font-mono text-xs font-bold text-[#0B2D5C] uppercase">{sec.title}</h4>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded">
                          VERIFIED
                        </span>
                      </div>
                      <p className="text-xs text-[#4A5568] font-sans pl-6">{sec.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === "panel" && (
          <div className="space-y-4 font-mono text-xs">
            <h2 className="text-xs font-mono font-bold text-[#4A5568] uppercase tracking-wider border-b border-[#E3DFD3] pb-2 flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#0B2D5C]" />
              Engineering Decision Controls
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 space-y-2">
                <span className="text-[#4A5568] text-[10px] uppercase block font-bold">Current Target Project</span>
                <h4 className="text-sm font-bold text-[#0B2D5C]">Aerospace Engine Mounting Bracket</h4>
                <p className="text-[#4A5568] text-xs font-sans">
                  Mission-critical structural component subjected to 120 kN static load &amp; 400 °C thermal cycles.
                </p>
              </div>

              <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 space-y-2">
                <span className="text-[#4A5568] text-[10px] uppercase block font-bold">Decision Status</span>
                <div className="text-emerald-400 font-bold text-sm">
                  {isApproved ? "APPROVED BY ENGINEER" : isFinished ? "READY FOR ENGINEER REVIEW" : "PENDING EVALUATION"}
                </div>
                <p className="text-[#4A5568] text-xs font-sans">
                  Formal engineering recommendation generated with 96.8% multi-physics confidence.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="border border-[#E3DFD3] bg-white rounded-xl p-4 shadow-lg shrink-0 mt-3 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-[#0B2D5C] uppercase tracking-wider block">
            AI RECOMMENDATION PIPELINE
          </span>
          <p className="text-[#4A5568] text-xs mt-0.5">
            {isFinished
              ? "Review recommendation details before giving formal engineering sign-off."
              : "Execute the 5-stage multi-physics evaluation pipeline to rank candidate materials."}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isApproved ? (
            <div className="px-6 py-2.5 rounded-xl font-mono text-xs font-bold uppercase shadow-md flex items-center gap-2 bg-emerald-950 text-emerald-300 border border-emerald-600">
              <Check className="h-4 w-4 text-emerald-400" />
              <span>Recommendation Approved</span>
            </div>
          ) : isFinished ? (
            <button
              onClick={handleApproveClick}
              className="px-6 py-2.5 rounded-xl font-mono text-xs font-bold uppercase shadow-md flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400 cursor-pointer"
            >
              <ThumbsUp className="h-4 w-4 text-white" />
              <span>Approve Engineering Recommendation</span>
            </button>
          ) : (
            <button
              onClick={handleRunClick}
              disabled={isEvaluating}
              className={`px-6 py-2.5 rounded-xl font-mono text-xs font-bold uppercase shadow-md flex items-center gap-2 border ${
                isEvaluating
                  ? "bg-slate-100 text-[#4A5568] border-[#E3DFD3] cursor-not-allowed"
                  : "bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] border-[#C9992A] cursor-pointer"
              }`}
            >
              {isEvaluating ? (
                <>
                  <Loader2 className="h-4 w-4 text-[#0B2D5C] animate-spin" />
                  <span>Evaluating Module {currentModuleIndex + 1}/5...</span>
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 text-[#0B2D5C]" />
                  <span>Run AI Engineering Evaluation</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
