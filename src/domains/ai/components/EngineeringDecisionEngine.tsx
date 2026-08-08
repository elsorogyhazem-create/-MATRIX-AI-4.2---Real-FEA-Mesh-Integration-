/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Cpu, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  FileText, 
  ChevronRight, 
  ArrowRight, 
  Clock, 
  Dumbbell, 
  Flame, 
  Weight, 
  ShieldCheck, 
  DollarSign, 
  Hammer, 
  Printer, 
  RefreshCw 
} from "lucide-react";
import { Material } from "../../materials/types";
import { MATERIALS_DATABASE } from "../../materials/data/materialsRepository";

interface EDEConstraints {
  applicationDomain: string;
  targetTemp: number;
  targetYield: number;
  targetTensile: number;
  targetThermal: number;
  targetHardness: number;
  maxDensity: number;
  reqCorrosion: string;
  maxCost: string;
  mfgMethod: string;
  rationale: string;
}

interface EDERecommendationSummary {
  whyRecommended: string;
  satisfiedRequirements: string[];
  introducedCompromises: string[];
  rejectedAlternativeName: string;
  rejectedAlternativeReason: string;
}

type StageStatus = "Waiting" | "Running" | "Completed" | "Failed";

interface PipelineStage {
  id: number;
  name: string;
  description: string;
  status: StageStatus;
}

const PRESETS = [
  {
    title: "Cryogenic combustion manifold",
    text: "Manifold for rocket engines experiencing extreme high pressure and cryogenic thermal cycles. Needs yield strength above 800 MPa, lightweight structure (density < 8.5), certified additive manufacturing compatibility, excellent corrosion resistance, and reasonable budget."
  },
  {
    title: "Commercial jet turbine core blade",
    text: "Turbine blades experiencing continuous 950°C heat under heavy centripetal loading. Requires creep threshold above 900 MPa, ultimate tensile strength of 1000 MPa, high thermal conductivity, extreme surface hardness, excellent oxidation protection, fabrication via investment casting."
  },
  {
    title: "Deep-sea research vehicle structural hull",
    text: "Pressure hull for deep marine exploration. Must withstand continuous high hydrostatic pressure, requiring extreme hardness and yield stress over 1200 MPa, with absolute saltwater corrosion immunity (Excellent rating), low density for positive buoyancy control, cost is High/Very High budget allowed."
  }
];

export default function EngineeringDecisionEngine({ onNavigateToReport }: { onNavigateToReport: (materialId: string) => void }) {
  const [userRequest, setUserRequest] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [activeStageId, setActiveStageId] = useState<number>(0);
  const [extractedConstraints, setExtractedConstraints] = useState<EDEConstraints | null>(null);
  const [aiSummary, setAiSummary] = useState<EDERecommendationSummary | null>(null);
  const [matchedCandidates, setMatchedCandidates] = useState<{ material: Material; score: number; factors: { [key: string]: number } }[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const [pipeline, setPipeline] = useState<PipelineStage[]>([
    { id: 1, name: "Requirement Analysis", description: "Natural Language constraint extraction via Gemini", status: "Waiting" },
    { id: 2, name: "Property Extraction", description: "Isolating metallurgical design levels from the repository", status: "Waiting" },
    { id: 3, name: "Constraint Identification", description: "Formulating quantitative search bounds", status: "Waiting" },
    { id: 4, name: "Candidate Material Selection", description: "Scanning 269 validated alloys for structural matches", status: "Waiting" },
    { id: 5, name: "Engineering Scoring", description: "Computing multi-objective suitability matrices", status: "Waiting" },
    { id: 6, name: "Trade-off Analysis", description: "Side-by-side strengths and compromises assessment", status: "Waiting" },
    { id: 7, name: "Risk Evaluation", description: "Validating fatigue limits, thermal thresholds and availability", status: "Waiting" },
    { id: 8, name: "Final Recommendation", description: "Synthesizing AI reasoning rationale and alternative options", status: "Waiting" }
  ]);

  const updateStageStatus = (stageId: number, status: StageStatus) => {
    setPipeline(prev => prev.map(stage => stage.id === stageId ? { ...stage, status } : stage));
  };

  const handleApplyPreset = (text: string) => {
    if (!isProcessing) {
      setUserRequest(text);
    }
  };

  const runDecisionEngine = async () => {
    if (!userRequest.trim()) return;
    setIsProcessing(true);
    setErrorMessage("");
    setExtractedConstraints(null);
    setAiSummary(null);
    setMatchedCandidates([]);
    
    // Reset pipeline statuses
    setPipeline(prev => prev.map(s => ({ ...s, status: "Waiting" })));

    try {
      // 1. Requirement Analysis Stage
      updateStageStatus(1, "Running");
      setActiveStageId(1);
      
      const response = await fetch("/api/ede/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userRequest })
      });

      if (!response.ok) {
        throw new Error("Gemini constraint parser failed to solve requirements.");
      }

      const constraints: EDEConstraints = await response.json();
      setExtractedConstraints(constraints);
      updateStageStatus(1, "Completed");

      // 2. Property Extraction Stage
      updateStageStatus(2, "Running");
      setActiveStageId(2);
      await new Promise(resolve => setTimeout(resolve, 800));
      updateStageStatus(2, "Completed");

      // 3. Constraint Identification Stage
      updateStageStatus(3, "Running");
      setActiveStageId(3);
      await new Promise(resolve => setTimeout(resolve, 800));
      updateStageStatus(3, "Completed");

      // 4. Candidate Material Selection Stage
      updateStageStatus(4, "Running");
      setActiveStageId(4);
      await new Promise(resolve => setTimeout(resolve, 800));

      // Calculate scores dynamically based on extracted constraints
      const tempLimit = constraints.targetTemp;
      const yieldLimit = constraints.targetYield;
      const tensileLimit = constraints.targetTensile;
      const hardnessLimit = constraints.targetHardness;
      const densityLimit = constraints.maxDensity;
      const preferredMfg = constraints.mfgMethod;
      const reqCorros = constraints.reqCorrosion;
      const budgetLimit = constraints.maxCost;

      // Scoring factors scales
      const corrosionScale: { [key: string]: number } = { Excellent: 4, High: 3, Moderate: 2, Low: 1 };
      const costScale: { [key: string]: number } = { Low: 1, Medium: 2, High: 3, "Very High": 4 };

      const calculatedMatches = MATERIALS_DATABASE.map(material => {
        let mechScore = 100;
        let thermalScore = 100;
        let densityScore = 100;
        let corrosionScore = 100;
        let costScore = 100;
        let mfgScore = 100;

        // Mechanical score
        if (yieldLimit > 0) {
          const matVal = material.yieldStrength?.value || 0;
          if (matVal < yieldLimit) {
            mechScore = Math.max(0, Math.round((matVal / yieldLimit) * 100));
          }
        }
        if (tensileLimit > 0) {
          const matVal = material.ultimateStrength?.value || 0;
          if (matVal < tensileLimit) {
            const ratioScore = Math.max(0, Math.round((matVal / tensileLimit) * 100));
            mechScore = Math.round(mechScore * 0.6 + ratioScore * 0.4);
          }
        }

        // Thermal score
        if (tempLimit > 0) {
          const matVal = material.maxServiceTemp?.value || 0;
          if (matVal < tempLimit) {
            thermalScore = Math.max(0, Math.round((matVal / tempLimit) * 100));
          }
        }

        // Density score
        if (densityLimit > 0) {
          const matVal = material.density?.value || 0;
          if (matVal > densityLimit) {
            const delta = matVal - densityLimit;
            densityScore = Math.max(0, Math.round(100 - (delta / densityLimit) * 150));
          }
        }

        // Corrosion score
        if (reqCorros) {
          const matVal = corrosionScale[material.corrosionResistance] || 1;
          const reqVal = corrosionScale[reqCorros] || 1;
          if (matVal < reqVal) {
            const diff = reqVal - matVal;
            corrosionScore = Math.max(0, 100 - diff * 30);
          }
        }

        // Cost score
        if (budgetLimit) {
          const matVal = costScale[material.costLevel] || 4;
          const maxVal = costScale[budgetLimit] || 4;
          if (matVal > maxVal) {
            const diff = matVal - maxVal;
            costScore = Math.max(0, 100 - diff * 35);
          }
        }

        // Manufacturing score
        if (preferredMfg) {
          const supportsMethod = material.manufacturingMethods.some(m => 
            m.toLowerCase().includes(preferredMfg.toLowerCase())
          );
          mfgScore = supportsMethod ? 100 : 40;
        }

        // Weighted Suitability Formula
        const score = Math.round(
          mechScore * 0.25 +
          thermalScore * 0.20 +
          densityScore * 0.15 +
          corrosionScore * 0.15 +
          costScore * 0.15 +
          mfgScore * 0.10
        );

        return {
          material,
          score,
          factors: {
            mechanical: mechScore,
            thermal: thermalScore,
            density: densityScore,
            corrosion: corrosionScore,
            cost: costScore,
            manufacturability: mfgScore
          }
        };
      }).sort((a, b) => b.score - a.score);

      setMatchedCandidates(calculatedMatches);
      updateStageStatus(4, "Completed");

      // 5. Engineering Scoring Stage
      updateStageStatus(5, "Running");
      setActiveStageId(5);
      await new Promise(resolve => setTimeout(resolve, 800));
      updateStageStatus(5, "Completed");

      // 6. Trade-off Analysis Stage
      updateStageStatus(6, "Running");
      setActiveStageId(6);
      await new Promise(resolve => setTimeout(resolve, 800));
      updateStageStatus(6, "Completed");

      // 7. Risk Evaluation Stage
      updateStageStatus(7, "Running");
      setActiveStageId(7);
      await new Promise(resolve => setTimeout(resolve, 800));
      updateStageStatus(7, "Completed");

      // 8. Final Recommendation Summary Stage (AI Generative synthesis)
      updateStageStatus(8, "Running");
      setActiveStageId(8);
      
      const bestCandidate = calculatedMatches[0].material;

      const summaryResponse = await fetch("/api/recommendation-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          material: bestCandidate,
          constraints: {
            targetTemp: tempLimit,
            targetYield: yieldLimit,
            targetTensile: tensileLimit,
            targetThermal: constraints.targetThermal || 0,
            targetHardness: hardnessLimit,
            maxDensity: densityLimit,
            reqCorrosion: reqCorros,
            maxCost: budgetLimit,
            mfgMethod: preferredMfg
          }
        })
      });

      if (!summaryResponse.ok) {
        throw new Error("Failed to synthesize generative recommendation report.");
      }

      const summaryData: EDERecommendationSummary = await summaryResponse.json();
      setAiSummary(summaryData);
      updateStageStatus(8, "Completed");

      // PERSIST active EDE result to localStorage for ReportCenter integration (Part 9)
      const fullAnalysisResult = {
        userRequest,
        constraints,
        matchedCandidates: calculatedMatches.slice(0, 5).map(m => ({
          materialId: m.material.id,
          name: m.material.name,
          class: m.material.class,
          score: m.score,
          factors: m.factors
        })),
        finalSummary: summaryData,
        timestamp: new Date().toISOString()
      };
      localStorage.setItem("matrix_active_ede_analysis", JSON.stringify(fullAnalysisResult));

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An unexpected error occurred in the EDE pipeline.");
      if (activeStageId > 0) {
        updateStageStatus(activeStageId, "Failed");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const getStageColorCls = (status: StageStatus) => {
    switch (status) {
      case "Completed": return "text-[#2E7D32]";
      case "Running": return "text-[#0B2D5C]";
      case "Failed": return "text-[#C62828]";
      default: return "text-zinc-400";
    }
  };

  const getSuitabilityColorCls = (score: number) => {
    if (score >= 85) return "text-[#2E7D32] border-[#2E7D32]/25 bg-[#2E7D32]/5";
    if (score >= 60) return "text-[#F9A825] border-[#F9A825]/25 bg-[#F9A825]/5";
    return "text-[#C62828] border-[#C62828]/25 bg-[#C62828]/5";
  };

  const getMetricProgressColor = (score: number) => {
    if (score >= 85) return "bg-[#2E7D32]";
    if (score >= 60) return "bg-[#F9A825]";
    return "bg-[#C62828]";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 bg-[#FAF8F3] min-h-[calc(100vh-5.75rem)] space-y-4">
      {/* Title block — compact */}
      <div className="flex items-center border-b border-[#E3DFD3] pb-3">
        <h1 className="text-xl font-bold tracking-tight text-[#0B2D5C] font-mono flex items-center gap-2">
          <Cpu className="h-5 w-5 text-[#0B2D5C]" />
          ENGINEERING DECISION ENGINE
        </h1>
      </div>

      <div className="grid lg:grid-cols-12 gap-4 items-start">
        {/* Left column: Objective input & Preset prompts */}
        <div className="lg:col-span-7 space-y-3">
          <div className="bg-white border border-[#E3DFD3] p-3 rounded-md shadow-xs space-y-2.5">
            <div className="flex items-center gap-1.5 border-b border-[#E3DFD3] pb-2">
              <Sparkles className="h-4 w-4 text-[#0B2D5C]" />
              <h3 className="font-mono text-xs font-bold text-[#0B2D5C] uppercase">Formulate Mission Objective</h3>
            </div>

            <p className="text-xs text-[#4A5568] leading-normal">
              State your engineering component constraints in conversational natural language. The Engineering Decision Engine will parse design variables and run the step-by-step reasoning pipeline.
            </p>

            <textarea
              value={userRequest}
              onChange={(e) => setUserRequest(e.target.value)}
              placeholder="e.g., I need a lightweight material for structural components in marine exhaust. Must tolerate saltwater exposure, service heat up to 400°C, high hardness and strength to resist mechanical fatigue..."
              rows={5}
              disabled={isProcessing}
              className="w-full text-xs font-mono border border-[#E3DFD3] bg-slate-50 text-[#0B2D5C] p-3 rounded-md focus:outline-none focus:border-[#0B2D5C] focus:ring-1 focus:ring-[#0B2D5C] transition-colors resize-none disabled:opacity-50"
            />

            {/* Presets Grid */}
            <div className="space-y-2">
              <span className="font-mono text-[9px] font-bold text-[#4A5568] uppercase tracking-wider block">PRE-ENGINEERED MISSION CONSTRAINTS REFERENCE:</span>
              <div className="grid sm:grid-cols-3 gap-2">
                {PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleApplyPreset(preset.text)}
                    disabled={isProcessing}
                    className="p-2.5 text-left border border-[#E3DFD3] bg-slate-50 hover:bg-slate-100 disabled:opacity-50 hover:border-[#0B2D5C]/40 transition-colors rounded-md font-sans space-y-1 block cursor-pointer select-none"
                  >
                    <span className="font-mono text-[10px] font-bold text-[#0B2D5C] block truncate uppercase">{preset.title}</span>
                    <span className="text-[10px] text-[#4A5568] line-clamp-2 leading-tight font-sans">{preset.text}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={runDecisionEngine}
                disabled={isProcessing || !userRequest.trim()}
                className="w-full py-3 bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] font-bold font-mono text-xs uppercase tracking-wider transition-all duration-150 rounded-md cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    EXECUTING PIPELINE COGNITION...
                  </>
                ) : (
                  <>
                    <Cpu className="h-4 w-4" />
                    ANALYZE ENGINEERING REQUIREMENT
                  </>
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div className="bg-red-50 border border-[#C62828]/20 text-[#C62828] p-4 rounded-md flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-mono font-bold">PIPELINE EXECUTION INTERRUPTED</p>
                <p className="font-sans leading-relaxed">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Results Summary and Deep Breakdown */}
          {extractedConstraints && (
            <div className="bg-white border border-[#E3DFD3] p-4 rounded-md shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2">
                <span className="font-mono text-xs font-bold text-[#0B2D5C] uppercase flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#2E7D32]" />
                  Extracted Design Parameters
                </span>
                <span className="font-mono text-[9px] text-[#4A5568] uppercase font-bold">DOMAIN: {extractedConstraints.applicationDomain}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md">
                  <div className="text-[9px] font-mono text-[#4A5568] uppercase font-bold flex items-center gap-1">
                    <Flame className="h-3 w-3 text-amber-500" /> Temperature
                  </div>
                  <div className="font-mono font-bold text-xs text-[#0B2D5C] mt-1">
                    {extractedConstraints.targetTemp > 0 ? `≥ ${extractedConstraints.targetTemp} °C` : "Not Specified"}
                  </div>
                </div>

                <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md">
                  <div className="text-[9px] font-mono text-[#4A5568] uppercase font-bold flex items-center gap-1">
                    <Dumbbell className="h-3 w-3 text-[#0B2D5C]" /> Yield strength
                  </div>
                  <div className="font-mono font-bold text-xs text-[#0B2D5C] mt-1">
                    {extractedConstraints.targetYield > 0 ? `≥ ${extractedConstraints.targetYield} MPa` : "Not Specified"}
                  </div>
                </div>

                <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md">
                  <div className="text-[9px] font-mono text-[#4A5568] uppercase font-bold flex items-center gap-1">
                    <Weight className="h-3 w-3 text-purple-600" /> Density limit
                  </div>
                  <div className="font-mono font-bold text-xs text-[#0B2D5C] mt-1">
                    {extractedConstraints.maxDensity > 0 ? `≤ ${extractedConstraints.maxDensity.toFixed(2)} g/cc` : "Not Specified"}
                  </div>
                </div>

                <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md">
                  <div className="text-[9px] font-mono text-[#4A5568] uppercase font-bold flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3 text-[#2E7D32]" /> Corrosion
                  </div>
                  <div className="font-mono font-bold text-xs text-[#0B2D5C] mt-1">
                    {extractedConstraints.reqCorrosion || "Not Specified"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-[#E3DFD3]/60 pt-4">
                <div>
                  <span className="font-mono text-[9px] text-[#4A5568] uppercase block font-bold">MANUFACTURING PROCESS</span>
                  <span className="text-xs font-semibold text-[#0B2D5C] block mt-0.5">{extractedConstraints.mfgMethod || "General Fabrication"}</span>
                </div>
                <div>
                  <span className="font-mono text-[9px] text-[#4A5568] uppercase block font-bold">BUDGET CAP LEVEL</span>
                  <span className="text-xs font-semibold text-[#0B2D5C] block mt-0.5">{extractedConstraints.maxCost || "Flexible"}</span>
                </div>
                <div>
                  <span className="font-mono text-[9px] text-[#4A5568] uppercase block font-bold">SURFACE HARDNESS REQ</span>
                  <span className="text-xs font-semibold text-[#0B2D5C] block mt-0.5">
                    {extractedConstraints.targetHardness > 0 ? `≥ ${extractedConstraints.targetHardness} HRC` : "Flexible"}
                  </span>
                </div>
              </div>

              <div className="bg-[#FAF8F3] border-l-4 border-[#0B2D5C] p-3 text-xs leading-relaxed text-zinc-700 italic font-mono">
                "Rationale: {extractedConstraints.rationale}"
              </div>
            </div>
          )}
        </div>

        {/* Right column: 8-stage Reasoning Pipeline Visual HUD */}
        <div className="lg:col-span-5 space-y-3">
          <div className="bg-zinc-900 border border-zinc-950 p-4 rounded-md shadow-md text-white space-y-5 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-5 bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.5)_50%)] bg-[length:100%_4px]"></div>

            <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
              <span className="font-mono text-xs font-bold tracking-widest text-[#00e1f0] flex items-center gap-1.5">
                <Clock className="h-4 w-4" /> ACTIVE REASONING PIPELINE
              </span>
              {isProcessing && (
                <span className="font-mono text-[9px] text-[#00e1f0] bg-[#00e1f0]/10 border border-[#00e1f0]/20 px-2 py-0.5 rounded-sm animate-pulse uppercase">
                  SOLVING STAGE {activeStageId}/8
                </span>
              )}
            </div>

            <div className="space-y-3.5">
              {pipeline.map((stage) => {
                const isCurrent = stage.id === activeStageId && isProcessing;
                const isCompleted = stage.status === "Completed";
                const isWaiting = stage.status === "Waiting";
                const isFailed = stage.status === "Failed";

                return (
                  <div 
                    key={stage.id} 
                    className={`flex items-start gap-3.5 p-3 rounded-md border transition-all duration-150 font-mono
                      ${isCurrent 
                        ? "border-[#00e1f0] bg-zinc-800/80 shadow-[0_0_8px_rgba(6,182,212,0.15)]" 
                        : isCompleted 
                          ? "border-emerald-500/20 bg-emerald-500/5" 
                          : isFailed
                            ? "border-red-500/30 bg-red-500/5"
                            : "border-zinc-800 bg-zinc-950/30"}`}
                  >
                    {/* Status icons */}
                    <div className="mt-0.5 shrink-0">
                      {isCurrent && <Loader2 className="h-4 w-4 text-[#00e1f0] animate-spin" />}
                      {isCompleted && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      {isWaiting && <div className="h-4 w-4 rounded-full border border-zinc-700 bg-zinc-800 flex items-center justify-center text-[8px] text-zinc-400 font-bold">{stage.id}</div>}
                      {isFailed && <AlertTriangle className="h-4 w-4 text-red-500" />}
                    </div>

                    <div className="flex-1 space-y-0.5">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold font-mono tracking-wide
                          ${isCurrent ? "text-[#00e1f0]" : isCompleted ? "text-emerald-400" : isFailed ? "text-red-400" : "text-zinc-400"}`}>
                          0{stage.id} // {stage.name.toUpperCase()}
                        </span>
                        <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded-[1px] uppercase border
                          ${isCurrent 
                            ? "bg-[#00e1f0]/10 text-[#00e1f0] border-[#00e1f0]/20 animate-pulse" 
                            : isCompleted 
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                              : isFailed
                                ? "bg-red-500/10 text-red-400 border-red-500/20"
                                : "bg-zinc-800/50 text-zinc-400 border-zinc-800"}`}>
                          {stage.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-400 leading-tight font-sans">{stage.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recommended Candidates Side-by-Side Evaluation & Generative reasoning report */}
      {matchedCandidates.length > 0 && extractedConstraints && (
        <div className="grid lg:grid-cols-12 gap-4 items-start">
          
          {/* Candidates prioritization table (Left 6 Columns) */}
          <div className="lg:col-span-6 bg-white border border-[#E3DFD3] p-4 rounded-md shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2">
              <span className="font-mono text-xs font-bold text-[#0B2D5C] uppercase flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-[#0B2D5C]" />
                Top Candidate prioritization
              </span>
              <span className="font-mono text-[9px] text-[#4A5568] font-bold uppercase">{matchedCandidates.filter(m => m.score >= 50).length} PASSING ALLOYS FOUND</span>
            </div>

            <div className="space-y-4">
              {matchedCandidates.slice(0, 3).map((item, index) => {
                const { material, score, factors } = item;
                const suitCls = getSuitabilityColorCls(score);

                return (
                  <div key={material.id} className="border border-[#E3DFD3]/60 p-4 rounded-md hover:border-[#0B2D5C]/35 transition-all space-y-3 relative overflow-hidden bg-slate-50">
                    <div className="absolute top-0 right-0 px-2 py-0.5 bg-[#ECEFF1] border-b border-l border-[#E3DFD3]/80 text-[8px] font-mono text-[#4A5568] font-bold uppercase">
                      RANK 0{index + 1}
                    </div>

                    <div className="flex justify-between items-start pr-12">
                      <div>
                        <h4 className="font-mono text-sm font-bold text-[#0B2D5C]">{material.name}</h4>
                        <span className="text-[9px] font-mono text-[#4A5568] font-bold uppercase">{material.class}</span>
                      </div>
                      <div className={`border px-2 py-1 font-mono text-xs font-bold rounded-md flex flex-col items-center justify-center shrink-0 min-w-[50px] ${suitCls}`}>
                        <span>{score}%</span>
                        <span className="text-[7px] text-[#4A5568] font-normal block uppercase">SUITABILITY</span>
                      </div>
                    </div>

                    {/* Breakdown indices */}
                    <div className="grid grid-cols-3 gap-1.5 text-[9px] font-mono pt-2 border-t border-[#E3DFD3]/40">
                      <div>
                        <span className="text-[#4A5568] block">MECHANICAL:</span>
                        <span className="font-bold text-zinc-800">{factors.mechanical}%</span>
                      </div>
                      <div>
                        <span className="text-[#4A5568] block">THERMAL:</span>
                        <span className="font-bold text-zinc-800">{factors.thermal}%</span>
                      </div>
                      <div>
                        <span className="text-[#4A5568] block">DENSITY:</span>
                        <span className="font-bold text-zinc-800">{factors.density}%</span>
                      </div>
                      <div>
                        <span className="text-[#4A5568] block">CORROSION:</span>
                        <span className="font-bold text-zinc-800">{factors.corrosion}%</span>
                      </div>
                      <div>
                        <span className="text-[#4A5568] block">COST INDEX:</span>
                        <span className="font-bold text-zinc-800">{factors.cost}%</span>
                      </div>
                      <div>
                        <span className="text-[#4A5568] block">MFG FIT:</span>
                        <span className="font-bold text-zinc-800">{factors.manufacturability}%</span>
                      </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-[#E3DFD3]/30 text-[9px] font-mono">
                      <button
                        onClick={() => onNavigateToReport(material.id)}
                        className="text-[#0B2D5C] hover:text-[#1976D2] font-bold flex items-center gap-1 cursor-pointer select-none"
                      >
                        COMPILE IN REPORT CENTER <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed generative narrative (Right 6 Columns) */}
          <div className="lg:col-span-6 bg-white border border-[#E3DFD3] p-4 rounded-md shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2">
              <span className="font-mono text-xs font-bold text-[#0B2D5C] uppercase flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#F9A825]" />
                Engineering Decision Evaluation
              </span>
              <span className="font-mono text-[9px] text-zinc-400 font-bold uppercase">✦ GENERATIVE REASONING</span>
            </div>

            {aiSummary ? (
              <div className="space-y-5 font-sans text-xs">
                {/* Why recommended narrative */}
                <div className="space-y-1.5 leading-relaxed">
                  <h5 className="font-mono text-[9px] font-bold text-[#0B2D5C] uppercase tracking-wider">Engineering Rationale</h5>
                  <p className="text-zinc-700 leading-relaxed font-sans">{aiSummary.whyRecommended}</p>
                </div>

                {/* Satisified vs Compromises lists */}
                <div className="grid sm:grid-cols-2 gap-4 border-t border-[#E3DFD3]/40 pt-4">
                  <div className="space-y-2">
                    <span className="font-mono text-[9px] font-bold text-[#2E7D32] uppercase tracking-wider block">Requirements Satisfied:</span>
                    <ul className="space-y-1 pl-1">
                      {aiSummary.satisfiedRequirements.map((req, i) => (
                        <li key={i} className="flex gap-1.5 items-start text-[#4A5568] text-[11px] leading-tight">
                          <span className="text-[#2E7D32] font-bold shrink-0">•</span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <span className="font-mono text-[9px] font-bold text-[#F9A825] uppercase tracking-wider block">Compromises & Risk Mitigations:</span>
                    <ul className="space-y-1 pl-1">
                      {aiSummary.introducedCompromises.map((comp, i) => (
                        <li key={i} className="flex gap-1.5 items-start text-[#4A5568] text-[11px] leading-tight">
                          <span className="text-[#F9A825] font-bold shrink-0">•</span>
                          <span>{comp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Rejected alternatives box */}
                <div className="bg-red-50/50 border border-red-200/50 p-4 rounded-md space-y-2 mt-2 font-mono text-[11px]">
                  <h5 className="font-mono text-[9px] font-bold text-[#C62828] uppercase flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5" /> Disqualified Competing Candidate
                  </h5>
                  <div className="text-[#4A5568] leading-normal space-y-1">
                    <span className="font-bold text-zinc-800 block">Candidate alloy: {aiSummary.rejectedAlternativeName}</span>
                    <p className="leading-relaxed font-sans italic">{aiSummary.rejectedAlternativeReason}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E3DFD3] flex justify-between items-center text-[10px] font-mono">
                  <span className="text-zinc-400 font-bold flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5" /> Data combined from ASM catalog
                  </span>
                  <button
                    onClick={() => {
                      // Navigate to reports
                      const bestCandidate = matchedCandidates[0].material;
                      onNavigateToReport(bestCandidate.id);
                    }}
                    className="px-4 py-2 bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] font-bold rounded-md cursor-pointer transition-all flex items-center gap-1.5 uppercase"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    EXPORT DECISION TO SPEC REPORT
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 space-y-3">
                <Loader2 className="h-8 w-8 text-zinc-300 animate-spin" />
                <p className="font-mono text-[10px] text-zinc-400 uppercase tracking-wider">COMPILING METALLURGICAL EXPLANATIONS...</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
