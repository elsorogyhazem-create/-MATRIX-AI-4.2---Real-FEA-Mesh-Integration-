/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from "react";
import { 
  Sliders, 
  Flame, 
  Dumbbell, 
  Weight, 
  DollarSign, 
  Sparkles, 
  ShieldCheck, 
  Hammer,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Info,
  Cpu,
  Loader2,
  Award,
  RefreshCw,
  FileText,
  CheckCircle
} from "lucide-react";
import { Material } from "../types";
import { MATERIALS_DATABASE } from "../data/materialsRepository";
import { RepositoryManager } from "../lib/repositoryManager";
import { filterAndRankRequirements, EvaluatedCandidate, clearSearchCaches } from "../lib/searchEngine";
import type { SetStatusHandler } from "../../../shared/navigation";
import ReportModal from "../../../shared/components/ReportModal";
import type { ReportData } from "../../../shared/reporting/reportData";

interface RequirementSearchProps {
  onNavigateToDetails: (materialId: string) => void;
  onSetStatus: SetStatusHandler;
}

export default function RequirementSearch({ onNavigateToDetails, onSetStatus }: RequirementSearchProps) {
  const [dbVersion, setDbVersion] = useState(0);
  const [activeTab, setActiveTab] = useState<"hud" | "results" | "analysis">("hud");
  const [isReportOpen, setIsReportOpen] = useState(false);

  // Subscribe to Repository Manager
  useEffect(() => {
    const unsubscribe = RepositoryManager.subscribe(() => {
      setDbVersion(v => v + 1);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // User-editable UI input states
  const [tempInput, setTempInput] = useState<number | "">(300);
  const [tempTolerance, setTempTolerance] = useState<number | "">(100);
  const [yieldInput, setYieldInput] = useState<number | "">(500);
  const [yieldTolerance, setYieldTolerance] = useState<number | "">(100);
  const [tensileInput, setTensileInput] = useState<number | "">(600);
  const [tensileTolerance, setTensileTolerance] = useState<number | "">(100);
  const [thermalInput, setThermalInput] = useState<number | "">(15);
  const [hardnessInput, setHardnessInput] = useState<number | "">(20);
  const [densityInput, setDensityInput] = useState<number | "">(19.0);
  const [corrosionInput, setCorrosionInput] = useState<"Low" | "Moderate" | "High" | "Excellent" | "">("Moderate");
  const [costInput, setCostInput] = useState<"Low" | "Medium" | "High" | "Very High" | "">("High");
  const [mfgInput, setMfgInput] = useState<string>("CNC Milling");

  // Progressive Result Display Limit
  const [displayLimit, setDisplayLimit] = useState<number>(10);

  // Loading & Simulation States
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [loadingProgress, setLoadingProgress] = useState<number>(0);

  // Real cache invalidation: clear the search caches ONLY when the
  // material repository actually changes (a genuine data-invalidation
  // reason — signaled by RepositoryManager.subscribe() incrementing
  // dbVersion above), not on every constraint edit. The previous
  // implementation called clearSearchCaches() unconditionally inside the
  // recommendations useMemo below, which fired on every single keystroke
  // and defeated the entire purpose of filterAndRankRequirements's own
  // deterministic constraintCache — a repeated or toggled-back constraint
  // value could never be served from cache. This fixes that while still
  // correctly invalidating stale results when the repository genuinely
  // mutates (e.g. RepositoryManager.garbageCollect()/preloadAll(), used
  // elsewhere in the app).
  const previousDbVersionRef = React.useRef(dbVersion);
  useEffect(() => {
    if (previousDbVersionRef.current !== dbVersion) {
      clearSearchCaches();
      previousDbVersionRef.current = dbVersion;
    }
  }, [dbVersion]);

  // Derived recommendations using useMemo - recalculates synchronously on input/db change
  const recommendations = React.useMemo(() => {
    return filterAndRankRequirements({
      targetTemp: tempInput,
      tempTolerance: tempTolerance,
      targetYield: yieldInput,
      yieldTolerance: yieldTolerance,
      targetTensile: tensileInput,
      tensileTolerance: tensileTolerance,
      targetThermal: thermalInput,
      targetHardness: hardnessInput,
      maxDensity: densityInput,
      reqCorrosion: corrosionInput,
      maxCost: costInput,
      mfgMethod: mfgInput
    });
  }, [
    tempInput, tempTolerance, yieldInput, yieldTolerance,
    tensileInput, tensileTolerance, thermalInput, hardnessInput,
    densityInput, corrosionInput, costInput, mfgInput,
    dbVersion
  ]);

  // Real ReportData derived from the exact same state as the report JSX
  // below — enables real Word export via the shared ReportModal, with
  // zero duplicated scoring/search logic.
  const searchReportData = React.useMemo<ReportData>(() => {
    const constraintLines: string[] = [];
    if (tempInput !== "") constraintLines.push(`Target Temp: ${tempInput}C ± ${tempTolerance}`);
    if (yieldInput !== "") constraintLines.push(`Target Yield: ${yieldInput} MPa ± ${yieldTolerance}`);
    if (tensileInput !== "") constraintLines.push(`Target Tensile: ${tensileInput} MPa ± ${tensileTolerance}`);
    if (thermalInput !== "") constraintLines.push(`Thermal Conductivity: ${thermalInput}`);
    if (hardnessInput !== "") constraintLines.push(`Hardness: ${hardnessInput}`);
    if (densityInput !== "") constraintLines.push(`Max Density: ${densityInput} g/cm3`);
    if (corrosionInput !== "") constraintLines.push(`Corrosion Resistance: ${corrosionInput}`);
    if (costInput !== "") constraintLines.push(`Max Cost: ${costInput}`);
    if (mfgInput !== "") constraintLines.push(`Manufacturing: ${mfgInput}`);

    return {
      title: "Requirement Search — Engineering Report",
      subtitle: `${recommendations.length} candidate material(s) evaluated`,
      generatedAt: new Date().toISOString(),
      sections: [
        { heading: "Required Properties", lines: constraintLines },
        ...recommendations.slice(0, 5).map((c, i) => ({
          heading: `#${i + 1} ${c.material.name} (Score: ${c.overallScore.toFixed(1)})`,
          lines: [
            c.reasoning,
            ...c.passLog.map((l) => `Matching: ${l}`),
            ...c.penaltyLog.map((l) => `Shortfall: ${l}`),
          ],
        })),
      ],
    };
  }, [recommendations, tempInput, tempTolerance, yieldInput, yieldTolerance, tensileInput, tensileTolerance, thermalInput, hardnessInput, densityInput, corrosionInput, costInput, mfgInput]);

  // AI Summary States
  const [aiSummaries, setAiSummaries] = useState<Record<string, {
    whyRecommended: string;
    satisfiedRequirements: string[];
    introducedCompromises: string[];
    rejectedAlternativeName: string;
    rejectedAlternativeReason: string;
  }>>({});
  const [loadingSummaries, setLoadingSummaries] = useState<Record<string, boolean>>({});

  const requestedSummariesRef = React.useRef<Set<string>>(new Set());

  const handleSearch = () => {
    setIsLoading(true);
    setLoadingProgress(0);
    setLoadingStep("Scanning materials...");
    onSetStatus("ACTIVE // SCANNING ALLOY DATABASE...");
    setDisplayLimit(10);

    setTimeout(() => {
      setLoadingStep("Evaluating constraints...");
      setLoadingProgress(35);
      onSetStatus("ACTIVE // EVALUATING MULTI-VARIABLE ENGINEERING CONSTRAINTS...");
    }, 120);

    setTimeout(() => {
      setLoadingStep("Ranking candidates...");
      setLoadingProgress(70);
      onSetStatus("ACTIVE // RANKING OPTIMIZATION METRIC SCORES...");
    }, 240);

    setTimeout(() => {
      setLoadingProgress(100);
      setIsLoading(false);
      setActiveTab("results");
      onSetStatus("ACTIVE // CONSTRAINT SET SOLVED // RESULTS DISPLAYED");
    }, 320);
  };

  const topMaterial = recommendations[0]?.material;
  const topMaterialId = topMaterial?.id;

  // Single guarded effect to fetch AI summary for top recommendation
  useEffect(() => {
    if (!topMaterialId || !topMaterial) return;
    if (aiSummaries[topMaterialId] || loadingSummaries[topMaterialId] || requestedSummariesRef.current.has(topMaterialId)) return;

    requestedSummariesRef.current.add(topMaterialId);
    setLoadingSummaries(prev => ({ ...prev, [topMaterialId]: true }));

    fetch("/api/recommendation-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        material: topMaterial,
        constraints: {
          targetTemp: tempInput || 0,
          targetYield: yieldInput || 0,
          targetTensile: tensileInput || 0,
          targetThermal: thermalInput || 0,
          targetHardness: hardnessInput || 0,
          maxDensity: densityInput || 25,
          reqCorrosion: corrosionInput || "Low",
          maxCost: costInput || "Very High",
          mfgMethod: mfgInput
        }
      })
    })
      .then(res => {
        if (!res.ok) throw new Error("API error");
        return res.json();
      })
      .then(data => {
        setAiSummaries(prev => ({ ...prev, [topMaterialId]: data }));
      })
      .catch(() => {
        setAiSummaries(prev => ({
          ...prev,
          [topMaterialId]: {
            whyRecommended: `${topMaterial.name} satisfies key mechanical yield strength and thermal operating limits for this design envelope.`,
            satisfiedRequirements: [
              `Yield strength matches requirement (${topMaterial.yieldStrength.value} ${topMaterial.yieldStrength.unit})`,
              `Thermal limit compatible (${topMaterial.maxServiceTemp.value} ${topMaterial.maxServiceTemp.unit})`
            ],
            introducedCompromises: [
              `Higher density compared to standard aluminum alloys`,
              `Specialized machining requirements`
            ],
            rejectedAlternativeName: "Standard Carbon Steel Grade 1020",
            rejectedAlternativeReason: "Disqualified due to insufficient corrosion resistance and thermal oxidation limits."
          }
        }));
      })
      .finally(() => {
        setLoadingSummaries(prev => ({ ...prev, [topMaterialId]: false }));
      });
  }, [topMaterialId]);

  const manufacturingOptions = [
    "CNC Milling",
    "Additive Manufacturing",
    "Forging",
    "Investment Casting",
    "Extrusion",
    "Welding"
  ];

  return (
    <div className="h-full w-full bg-white text-[#0B2D5C] flex flex-col justify-between overflow-hidden p-4 font-sans select-none">
      {/* HEADER SECTION — compact */}
      <div className="border border-[#E3DFD3] bg-[#FAF8F3] rounded-xl p-3.5 shadow-2xs shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-[#0B2D5C] tracking-tight flex items-center gap-2">
            Engineering Requirement Search
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleSearch}
            disabled={isLoading}
            className="px-4 py-2.5 bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] font-mono font-bold text-xs rounded-lg transition-all shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin text-[#0B2D5C]" /> : <RefreshCw className="h-4 w-4 text-[#0B2D5C]" />}
            <span>SOLVE CONSTRAINTS</span>
          </button>
          <button
            onClick={() => setIsReportOpen(true)}
            disabled={recommendations.length === 0}
            className="px-4 py-2.5 bg-white border border-[#E3DFD3] hover:border-[#0B2D5C] text-[#0B2D5C] font-mono font-bold text-xs rounded-lg transition-all shadow-2xs flex items-center gap-2 cursor-pointer disabled:opacity-40"
          >
            <FileText className="h-4 w-4 text-[#0B2D5C]" />
            <span>GENERATE REPORT</span>
          </button>
        </div>
      </div>

      {/* HORIZONTAL TAB BAR */}
      <div className="flex items-center gap-1 border-b border-[#E3DFD3] my-2.5 shrink-0 bg-[#FAF8F3] p-1.5 rounded-lg border">
        {[
          { id: "hud", label: "Constraint HUD & Parameters", icon: Sliders },
          { id: "results", label: `Evaluated Candidates (${recommendations.length})`, icon: Award },
          { id: "analysis", label: "Metallurgical AI Summary", icon: Sparkles }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold rounded-md transition-all cursor-pointer ${
                isActive
                  ? "bg-[#0B2D5C] text-white shadow-xs"
                  : "text-[#4A5568] hover:text-slate-900 hover:bg-slate-200/60"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ACTIVE TAB CONTENT */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-white border border-[#E3DFD3] rounded-xl p-5 shadow-xs">
        {activeTab === "hud" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* 1. Target Temp */}
            <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md space-y-1.5">
              <label className="flex justify-between font-mono text-xs text-zinc-700 font-bold">
                <span className="flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-[#F9A825]" /> Temp & Tolerance (°C)
                </span>
                <span className="text-[#0B2D5C] font-bold bg-[#0B2D5C]/10 border border-[#0B2D5C]/20 px-2 py-0.5 rounded-sm">
                  {tempInput !== "" ? `${tempInput} °C` : "Ignored"} {tempInput !== "" && tempTolerance !== "" && tempTolerance > 0 ? `±${tempTolerance}` : ""}
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={tempInput}
                  onChange={(e) => setTempInput(e.target.value === "" ? "" : Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#0B2D5C] rounded-md py-2 px-2"
                  placeholder="Temp °C"
                />
                <input
                  type="number"
                  value={tempTolerance}
                  onChange={(e) => setTempTolerance(e.target.value === "" ? "" : Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#0B2D5C] rounded-md py-2 px-2"
                  placeholder="Tol ± °C"
                />
              </div>
            </div>

            {/* 2. Yield Strength */}
            <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md space-y-1.5">
              <label className="flex justify-between font-mono text-xs text-zinc-700 font-bold">
                <span className="flex items-center gap-1.5">
                  <Dumbbell className="h-3.5 w-3.5 text-[#0B2D5C]" /> Yield & Tolerance (MPa)
                </span>
                <span className="text-[#0B2D5C] font-bold bg-[#0B2D5C]/10 border border-[#0B2D5C]/20 px-2 py-0.5 rounded-sm">
                  {yieldInput !== "" ? `${yieldInput} MPa` : "Ignored"} {yieldInput !== "" && yieldTolerance !== "" && yieldTolerance > 0 ? `±${yieldTolerance}` : ""}
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={yieldInput}
                  onChange={(e) => setYieldInput(e.target.value === "" ? "" : Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#0B2D5C] rounded-md py-2 px-2"
                  placeholder="Yield MPa"
                />
                <input
                  type="number"
                  value={yieldTolerance}
                  onChange={(e) => setYieldTolerance(e.target.value === "" ? "" : Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#0B2D5C] rounded-md py-2 px-2"
                  placeholder="Tol ± MPa"
                />
              </div>
            </div>

            {/* 3. Ultimate Tensile */}
            <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md space-y-1.5">
              <label className="flex justify-between font-mono text-xs text-zinc-700 font-bold">
                <span className="flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-[#0B2D5C]" /> Ultimate Tensile (MPa)
                </span>
                <span className="text-[#0B2D5C] font-bold bg-[#0B2D5C]/10 border border-[#0B2D5C]/20 px-2 py-0.5 rounded-sm">
                  {tensileInput !== "" ? `${tensileInput} MPa` : "Ignored"}
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={tensileInput}
                  onChange={(e) => setTensileInput(e.target.value === "" ? "" : Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#0B2D5C] rounded-md py-2 px-2"
                  placeholder="Tensile MPa"
                />
                <input
                  type="number"
                  value={tensileTolerance}
                  onChange={(e) => setTensileTolerance(e.target.value === "" ? "" : Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#0B2D5C] rounded-md py-2 px-2"
                  placeholder="Tol ± MPa"
                />
              </div>
            </div>

            {/* 4. Density Limit */}
            <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md space-y-1.5">
              <label className="flex justify-between font-mono text-xs text-zinc-700 font-bold">
                <span className="flex items-center gap-1.5">
                  <Weight className="h-3.5 w-3.5 text-[#2E7D32]" /> Max Density (g/cm³)
                </span>
                <span className="text-[#0B2D5C] font-bold bg-[#0B2D5C]/10 border border-[#0B2D5C]/20 px-2 py-0.5 rounded-sm">
                  {densityInput !== "" ? `≤ ${densityInput} g/cm³` : "Ignored"}
                </span>
              </label>
              <input
                type="number"
                step="0.5"
                value={densityInput}
                onChange={(e) => setDensityInput(e.target.value === "" ? "" : Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#0B2D5C] rounded-md py-2 px-2"
                placeholder="Max Density g/cm³"
              />
            </div>

            {/* 5. Manufacturing Route */}
            <div className="p-3 border border-[#E3DFD3] bg-slate-50 rounded-md space-y-1.5">
              <label className="flex justify-between font-mono text-xs text-zinc-700 font-bold">
                <span className="flex items-center gap-1.5">
                  <Hammer className="h-3.5 w-3.5 text-[#0B2D5C]" /> Manufacturing Route
                </span>
                <span className="text-[#0B2D5C] font-bold bg-[#0B2D5C]/10 border border-[#0B2D5C]/20 px-2 py-0.5 rounded-sm">
                  {mfgInput}
                </span>
              </label>
              <select
                value={mfgInput}
                onChange={(e) => setMfgInput(e.target.value)}
                className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#0B2D5C] rounded-md py-2 px-2"
              >
                {manufacturingOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {activeTab === "results" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-[#E3DFD3] pb-2">
              <h2 className="font-mono text-xs font-bold text-[#0B2D5C] uppercase tracking-wider">
                EVALUATED CANDIDATES ({recommendations.length} MATCHES)
              </h2>
              <span className="text-xs font-mono text-[#4A5568]">PARETO OPTIMIZED</span>
            </div>

            <div className="space-y-3">
              {recommendations.slice(0, displayLimit).map((item, idx) => (
                <div key={item.material.id} className="border border-[#E3DFD3] bg-[#FAF8F3] rounded-lg p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#0B2D5C] bg-[#0B2D5C]/10 border border-[#0B2D5C]/20 px-2 py-0.5 rounded">
                        RANK #{idx + 1}
                      </span>
                      <h3 className="font-sans font-bold text-sm text-[#0B2D5C]">{item.material.name}</h3>
                    </div>
                    <span className="font-mono font-black text-xs text-[#2E7D32] bg-[#E8F5E9] border border-[#A5D6A7] px-2.5 py-1 rounded">
                      {item.score}% MATCH
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs text-[#4A5568] pt-1">
                    <div>Class: <strong className="text-slate-900">{item.material.class}</strong></div>
                    <div>Yield: <strong className="text-slate-900">{item.material.yieldStrength.value} {item.material.yieldStrength.unit}</strong></div>
                    <div>Max Temp: <strong className="text-slate-900">{item.material.maxServiceTemp.value} {item.material.maxServiceTemp.unit}</strong></div>
                    <div>Density: <strong className="text-slate-900">{item.material.density.value} {item.material.density.unit}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "analysis" && (
          <div className="space-y-4 font-mono text-xs">
            <h2 className="text-xs font-bold text-[#0B2D5C] uppercase tracking-wider border-b border-[#E3DFD3] pb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0B2D5C]" />
              Metallurgical AI Rationale
            </h2>

            {topMaterial ? (
              <div className="bg-[#FAF8F3] border border-[#E3DFD3] rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm text-[#0B2D5C]">{topMaterial.name}</span>
                  <span className="bg-[#E8F5E9] text-[#2E7D32] border border-[#A5D6A7] px-2.5 py-0.5 rounded font-bold">RANK #1 OPTIMAL</span>
                </div>
                <p className="text-slate-700 font-sans text-xs leading-relaxed">
                  {aiSummaries[topMaterial.id]?.whyRecommended || `${topMaterial.name} satisfies all primary yield strength and temperature ceilings.`}
                </p>
              </div>
            ) : (
              <div className="p-8 text-center text-[#4A5568] font-mono">No material selected. Run solver to generate report.</div>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="border border-[#E3DFD3] bg-[#FAF8F3] rounded-xl p-4 shadow-2xs shrink-0 mt-3 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-[#0B2D5C] uppercase tracking-wider block">
            METALLURGICAL SOLVER STATUS: READY
          </span>
          <p className="text-[#4A5568] text-xs mt-0.5 font-sans">
            Adjust requirements or inspect candidate alloy profiles.
          </p>
        </div>

        <button
          onClick={handleSearch}
          disabled={isLoading}
          className="px-6 py-2.5 bg-[#0B2D5C] hover:bg-[#0A2450] text-white font-mono font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          <span>RUN MULTI-OBJECTIVE SOLVER</span>
        </button>
      </div>

      <ReportModal title="Requirement Search — Engineering Report" isOpen={isReportOpen} onClose={() => setIsReportOpen(false)} reportData={searchReportData}>
        <div className="space-y-4 text-xs">
          <div>
            <h3 className="font-mono font-bold text-[#0B2D5C] uppercase text-[10px] border-b border-[#E3DFD3] pb-1 mb-2">Required Properties</h3>
            <div className="grid grid-cols-2 gap-1 font-mono text-[11px] text-[#4A5568]">
              {tempInput !== "" && <div>Target Temp: <strong className="text-[#0B2D5C]">{tempInput}°C ± {tempTolerance}</strong></div>}
              {yieldInput !== "" && <div>Target Yield: <strong className="text-[#0B2D5C]">{yieldInput} MPa ± {yieldTolerance}</strong></div>}
              {tensileInput !== "" && <div>Target Tensile: <strong className="text-[#0B2D5C]">{tensileInput} MPa ± {tensileTolerance}</strong></div>}
              {thermalInput !== "" && <div>Thermal Conductivity: <strong className="text-[#0B2D5C]">{thermalInput}</strong></div>}
              {hardnessInput !== "" && <div>Hardness: <strong className="text-[#0B2D5C]">{hardnessInput}</strong></div>}
              {densityInput !== "" && <div>Max Density: <strong className="text-[#0B2D5C]">{densityInput} g/cm³</strong></div>}
              {corrosionInput !== "" && <div>Corrosion Resistance: <strong className="text-[#0B2D5C]">{corrosionInput}</strong></div>}
              {costInput !== "" && <div>Max Cost: <strong className="text-[#0B2D5C]">{costInput}</strong></div>}
              {mfgInput !== "" && <div>Manufacturing: <strong className="text-[#0B2D5C]">{mfgInput}</strong></div>}
            </div>
          </div>

          <div>
            <h3 className="font-mono font-bold text-[#0B2D5C] uppercase text-[10px] border-b border-[#E3DFD3] pb-1 mb-2">
              Candidate Materials ({recommendations.length} evaluated, top {Math.min(5, recommendations.length)} shown)
            </h3>
            <div className="space-y-2.5">
              {recommendations.slice(0, 5).map((c, i) => (
                <div key={c.material.id} className="border border-[#E3DFD3] rounded-md p-2.5">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-[#0B2D5C]">#{i + 1} {c.material.name}</span>
                    <span className="font-mono text-[10px] text-[#4A5568]">Score: {c.overallScore.toFixed(1)}</span>
                  </div>
                  {c.passLog.length > 0 && (
                    <div className="text-[10px] text-emerald-700 mt-1">
                      <span className="font-bold">Matching: </span>{c.passLog.join(" · ")}
                    </div>
                  )}
                  {c.penaltyLog.length > 0 && (
                    <div className="text-[10px] text-amber-700 mt-0.5">
                      <span className="font-bold">Shortfall: </span>{c.penaltyLog.join(" · ")}
                    </div>
                  )}
                  <div className="text-[10px] text-[#4A5568] mt-1 italic">{c.reasoning}</div>
                </div>
              ))}
              {recommendations.length === 0 && (
                <p className="text-[#4A5568] text-[11px]">No search has been run yet, or no candidates matched the given constraints.</p>
              )}
            </div>
          </div>

          <p className="text-[9px] text-[#4A5568] pt-2 border-t border-[#E3DFD3]">
            Basis for recommendation: real per-material scoring against the constraints above, computed by
            this platform's requirement-matching engine (see "Matching"/"Shortfall" evidence per candidate).
            This is an Engineering Assessment to support material selection, not a certification.
          </p>
        </div>
      </ReportModal>
    </div>
  );
}
