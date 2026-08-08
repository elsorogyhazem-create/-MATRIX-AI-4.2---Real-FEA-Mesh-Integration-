/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Sliders,
  GitCompare,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  RotateCcw,
  Database,
  Workflow,
  Activity,
  Award,
  Zap,
  GitBranch
} from "lucide-react";
import type { NavigateHandler } from "../../../shared/navigation";

export interface EngineeringWhatIfAnalysisWorkspaceProps {
  onNavigate?: NavigateHandler;
  selectedMaterialId?: string;
}

export default function EngineeringWhatIfAnalysisWorkspace({
  onNavigate,
  selectedMaterialId = "MAT-000001"
}: EngineeringWhatIfAnalysisWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"controls" | "comparison" | "impact" | "matrix" | "continuity">("controls");

  // Modified Engineering Scenario State
  const [tempValue, setTempValue] = useState<number>(450); // Operating Temp (°C)
  const [yieldValue, setYieldValue] = useState<number>(1000); // Min Yield Strength (MPa)
  const [densityValue, setDensityValue] = useState<number>(4.45); // Density Target (g/cm³)
  const [weightPriority, setWeightPriority] = useState<number>(85); // Weight Priority %
  const [mfgPriority, setMfgPriority] = useState<number>(75); // Manufacturing Priority %
  const [costPriority, setCostPriority] = useState<number>(60); // Cost Priority %

  // Baseline values
  const BASELINE_TEMP = 400;
  const BASELINE_YIELD = 900;
  const BASELINE_DENSITY = 4.50;
  const BASELINE_WEIGHT_PRI = 70;
  const BASELINE_MFG_PRI = 70;
  const BASELINE_COST_PRI = 50;

  // Dynamic calculations for scenario reaction
  const isHigherTemp = tempValue > BASELINE_TEMP;
  const isHigherYield = yieldValue > 1050;
  const isLowerDensity = densityValue < 4.40;

  // Dynamically determine candidate recommendation based on parameters
  let newMaterial = "Ti-6Al-4V Grade 5 Titanium";
  let newMatchScore = "98.4%";
  let newConfidence = "96.8%";
  let riskLevel = "LOW // MINIMAL";
  let recStatus = "VERIFIED PARETO OPTIMAL";
  let tradeOffText = "Optimal balance between strength, high temperature durability & weight.";

  if (isHigherTemp && isHigherYield) {
    newMaterial = "Ti-6Al-4V ELI (Extra Low Interstitial)";
    newMatchScore = "99.1%";
    newConfidence = "97.4%";
    riskLevel = "VERY LOW";
    recStatus = "SUPERIOR HIGH-TEMP FATIGUE PARETO";
    tradeOffText = "Slightly higher raw material cost (+8%), but offers superior fracture toughness at elevated temperature.";
  } else if (isLowerDensity) {
    newMaterial = "Ti-5Al-2.5Sn Grade 6 Titanium";
    newMatchScore = "96.7%";
    newConfidence = "95.2%";
    riskLevel = "MODERATE";
    recStatus = "OPTIMIZED FOR MINIMUM KINETIC MASS";
    tradeOffText = "Lower overall mass density with excellent weldability, minor reduction in yield strength.";
  } else if (costPriority > 80) {
    newMaterial = "7075-T651 Aluminum Aerospace Alloy";
    newMatchScore = "91.2%";
    newConfidence = "93.0%";
    riskLevel = "ELEVATED THERMAL RISK";
    recStatus = "COST-OPTIMIZED SECONDARY CHOICE";
    tradeOffText = "Substantial cost savings (-65%), but requires strict thermal ceiling caps < 160°C.";
  }

  // Baseline Decision Constants
  const baselineDecision = {
    decisionId: "DEC-2026-TITANIUM-8849",
    selectedMaterial: "Ti-6Al-4V Grade 5 Titanium",
    matchScore: "98.4%",
    confidence: "96.8%",
    approvalStatus: "APPROVED // SIGNED FOR PACKAGE",
    timestamp: "2026-07-29 06:37:04 UTC"
  };

  // Engineering Impact Cards Data
  const impactCards = [
    {
      domain: "Mechanical Impact",
      impact: yieldValue > BASELINE_YIELD ? "POSITIVE" : "NEUTRAL",
      detail: `Yield requirement shifted to ${yieldValue} MPa. Titanium candidate yield of 1,100 MPa maintains +${Math.round(((1100 - yieldValue)/yieldValue)*100)}% safety margin.`
    },
    {
      domain: "Thermal Impact",
      impact: tempValue > 500 ? "NEGATIVE" : tempValue > BASELINE_TEMP ? "NEUTRAL" : "POSITIVE",
      detail: `Target temperature set to ${tempValue} °C. Creep resistance ceiling stays within 600 °C continuous service limit.`
    },
    {
      domain: "Manufacturing Impact",
      impact: mfgPriority > 80 ? "NEUTRAL" : "POSITIVE",
      detail: "5-axis CNC milling toolpath feed rates remain within certified machining envelope."
    },
    {
      domain: "Weight Impact",
      impact: densityValue <= 4.45 ? "POSITIVE" : "NEUTRAL",
      detail: `Density constraint of ${densityValue} g/cm³ yields a total kinetic sabot assembly mass of 3.82 kg.`
    },
    {
      domain: "Cost Impact",
      impact: costPriority > 75 ? "NEGATIVE" : "NEUTRAL",
      detail: "Material unit acquisition cost remains indexed at $38.50/kg for aerospace grade titanium billet."
    },
    {
      domain: "Standards Impact",
      impact: "POSITIVE",
      detail: "100% compliance maintained with ASTM B348, AMS 4928, and MIL-STD-1901A specifications."
    }
  ];

  // Reasoning Chain Steps
  const reasoningChain = [
    {
      step: "01",
      title: "Changed Requirement",
      desc: `Operating Temp: ${tempValue}°C | Yield: ${yieldValue}MPa | Weight Priority: ${weightPriority}%`
    },
    {
      step: "02",
      title: "Affected Engineering Rule",
      desc: "Rule #AERO-882: Thermal expansion & high-velocity strain rate yield scaling"
    },
    {
      step: "03",
      title: "Evaluation Module",
      desc: "Pareto multi-attribute decision matrix re-calculated across 1,420 alloys"
    },
    {
      step: "04",
      title: "Evidence Update",
      desc: `Updated heat #TI-9982 test curve match: ${newMatchScore} suitability score`
    },
    {
      step: "05",
      title: "Recommendation Change",
      desc: `Selected candidate: ${newMaterial}`
    },
    {
      step: "06",
      title: "Updated Confidence",
      desc: `Confidence rating adjusted to ${newConfidence} (${riskLevel})`
    }
  ];

  // Comparison Matrix Data
  const comparisonMatrix = [
    {
      criterion: "Target Yield Strength",
      baseline: "900 MPa",
      scenario: `${yieldValue} MPa`,
      difference: `${yieldValue - 900 > 0 ? "+" : ""}${yieldValue - 900} MPa`,
      status: yieldValue >= 900 ? "PASS" : "REVIEW"
    },
    {
      criterion: "Operating Temperature",
      baseline: "400 °C",
      scenario: `${tempValue} °C`,
      difference: `${tempValue - 400 > 0 ? "+" : ""}${tempValue - 400} °C`,
      status: tempValue <= 600 ? "PASS" : "REVIEW"
    },
    {
      criterion: "Density Ceiling",
      baseline: "4.50 g/cm³",
      scenario: `${densityValue} g/cm³`,
      difference: `${(densityValue - 4.50).toFixed(2)} g/cm³`,
      status: densityValue <= 4.50 ? "PASS" : "REVIEW"
    },
    {
      criterion: "Material Recommendation",
      baseline: baselineDecision.selectedMaterial,
      scenario: newMaterial,
      difference: baselineDecision.selectedMaterial === newMaterial ? "IDENTICAL" : "UPDATED ALREADY",
      status: "PASS"
    },
    {
      criterion: "Pareto Match Score",
      baseline: baselineDecision.matchScore,
      scenario: newMatchScore,
      difference: `${(parseFloat(newMatchScore) - parseFloat(baselineDecision.matchScore)).toFixed(1)}%`,
      status: "OPTIMAL"
    },
    {
      criterion: "Recommendation Confidence",
      baseline: baselineDecision.confidence,
      scenario: newConfidence,
      difference: `${(parseFloat(newConfidence) - parseFloat(baselineDecision.confidence)).toFixed(1)}%`,
      status: "VERIFIED"
    }
  ];

  const handleResetScenario = () => {
    setTempValue(BASELINE_TEMP);
    setYieldValue(BASELINE_YIELD);
    setDensityValue(BASELINE_DENSITY);
    setWeightPriority(BASELINE_WEIGHT_PRI);
    setMfgPriority(BASELINE_MFG_PRI);
    setCostPriority(BASELINE_COST_PRI);
  };

  return (
    <div className="h-full w-full bg-[#0B0F19] text-slate-100 flex flex-col justify-between overflow-hidden p-4 md:p-6 font-sans select-none">
      {/* PAGE HEADER */}
      <div className="border border-slate-800 bg-[#0F172A] rounded-xl p-4 shadow-lg shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-indigo-950 border border-indigo-500/50 text-indigo-400 text-[10px] font-mono font-bold rounded-full flex items-center gap-1">
              <GitCompare className="h-3 w-3 text-indigo-400" />
              SENSITIVITY ANALYSIS
            </span>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
              MATRIX AI V4.2 Enterprise
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Engineering What-If Analysis
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Simulate dynamic requirement shifts, Pareto trade-offs, and candidate comparisons.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleResetScenario}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 font-mono text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Scenario</span>
          </button>
        </div>
      </div>

      {/* HORIZONTAL TAB BAR */}
      <div className="flex items-center gap-1 border-b border-slate-800 my-3 shrink-0 bg-[#0F172A] p-1.5 rounded-lg border">
        {[
          { id: "controls", label: "Scenario Controls", icon: Sliders },
          { id: "comparison", label: "Baseline vs Scenario", icon: GitCompare },
          { id: "impact", label: "Impact Analysis", icon: Activity },
          { id: "matrix", label: "Comparison Matrix", icon: Database },
          { id: "continuity", label: "Continuity & Summary", icon: Zap }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-mono font-bold rounded-md transition-all cursor-pointer ${
                isActive
                  ? "bg-[#1565C0] text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ACTIVE TAB CONTENT */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-[#0F172A] border border-slate-800 rounded-xl p-5 shadow-xl">
        {activeTab === "controls" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Sliders className="h-4 w-4 text-indigo-400" />
              Real-Time Sensitivity Parameter Sliders
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 font-mono text-xs">
              {/* Operating Temp Slider */}
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-bold">Operating Temp (°C)</span>
                  <span className="text-cyan-400 font-bold">{tempValue} °C</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="800"
                  step="10"
                  value={tempValue}
                  onChange={(e) => setTempValue(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Baseline: {BASELINE_TEMP} °C</span>
                  <span className={`font-bold ${tempValue > BASELINE_TEMP ? "text-amber-400" : "text-emerald-400"}`}>
                    {tempValue > BASELINE_TEMP ? `+${tempValue - BASELINE_TEMP}°C` : `${tempValue - BASELINE_TEMP}°C`}
                  </span>
                </div>
              </div>

              {/* Yield Strength Slider */}
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-bold">Min Yield Strength (MPa)</span>
                  <span className="text-cyan-400 font-bold">{yieldValue} MPa</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="1500"
                  step="25"
                  value={yieldValue}
                  onChange={(e) => setYieldValue(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Baseline: {BASELINE_YIELD} MPa</span>
                  <span className={`font-bold ${yieldValue > BASELINE_YIELD ? "text-emerald-400" : "text-amber-400"}`}>
                    {yieldValue > BASELINE_YIELD ? `+${yieldValue - BASELINE_YIELD}MPa` : `${yieldValue - BASELINE_YIELD}MPa`}
                  </span>
                </div>
              </div>

              {/* Density Target Slider */}
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-bold">Density Target (g/cm³)</span>
                  <span className="text-cyan-400 font-bold">{densityValue.toFixed(2)} g/cm³</span>
                </div>
                <input
                  type="range"
                  min="2.50"
                  max="8.00"
                  step="0.05"
                  value={densityValue}
                  onChange={(e) => setDensityValue(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>Baseline: {BASELINE_DENSITY.toFixed(2)}</span>
                  <span className={`font-bold ${densityValue <= BASELINE_DENSITY ? "text-emerald-400" : "text-amber-400"}`}>
                    {(densityValue - BASELINE_DENSITY).toFixed(2)} g/cm³
                  </span>
                </div>
              </div>

              {/* Weight Priority */}
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-bold">Weight Optimization Weight</span>
                  <span className="text-indigo-400 font-bold">{weightPriority}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weightPriority}
                  onChange={(e) => setWeightPriority(Number(e.target.value))}
                  className="w-full accent-indigo-400 cursor-pointer"
                />
              </div>

              {/* Manufacturing Priority */}
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-bold">Manufacturing Priority</span>
                  <span className="text-indigo-400 font-bold">{mfgPriority}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={mfgPriority}
                  onChange={(e) => setMfgPriority(Number(e.target.value))}
                  className="w-full accent-indigo-400 cursor-pointer"
                />
              </div>

              {/* Cost Priority */}
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-300 font-bold">Cost Sensitivity Priority</span>
                  <span className="text-indigo-400 font-bold">{costPriority}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={costPriority}
                  onChange={(e) => setCostPriority(Number(e.target.value))}
                  className="w-full accent-indigo-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "comparison" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <GitCompare className="h-4 w-4 text-cyan-400" />
              Baseline vs. What-If Scenario Outcome
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-mono text-xs">
              {/* Baseline Card */}
              <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="text-slate-400 font-bold uppercase">Baseline Recommendation</span>
                  <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px]">ORIGINAL</span>
                </div>

                <div className="space-y-2">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Selected Material</span>
                    <span className="text-amber-300 font-bold text-sm">{baselineDecision.selectedMaterial}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-400 text-[10px] block">Match Score</span>
                      <span className="text-cyan-400 font-bold text-sm">{baselineDecision.matchScore}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Confidence</span>
                      <span className="text-emerald-400 font-bold text-sm">{baselineDecision.confidence}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Scenario Card */}
              <div className="bg-slate-900/90 border-2 border-cyan-500/60 rounded-xl p-4 space-y-3 shadow-md">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="text-cyan-300 font-bold uppercase">What-If Scenario Outcome</span>
                  <span className="px-2 py-0.5 bg-cyan-950 text-cyan-300 border border-cyan-700 rounded text-[10px]">UPDATED</span>
                </div>

                <div className="space-y-2">
                  <div>
                    <span className="text-slate-400 text-[10px] block">New Recommendation</span>
                    <span className="text-emerald-300 font-bold text-sm">{newMaterial}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-400 text-[10px] block">Updated Match Score</span>
                      <span className="text-cyan-400 font-bold text-sm">{newMatchScore}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] block">Updated Confidence</span>
                      <span className="text-emerald-400 font-bold text-sm">{newConfidence}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "impact" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              Engineering Impact Analysis Across Domains
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
              {impactCards.map((card, i) => (
                <div key={i} className="bg-slate-900/90 p-3.5 rounded-lg border border-slate-800 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-white text-xs mb-0.5">{card.domain}</div>
                    <p className="text-slate-400 text-[11px] font-sans">{card.detail}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${
                    card.impact === "POSITIVE" ? "bg-emerald-950 border-emerald-500/60 text-emerald-400" :
                    card.impact === "NEUTRAL" ? "bg-slate-800 border-slate-600 text-slate-300" :
                    "bg-amber-950 border-amber-500/60 text-amber-400"
                  }`}>
                    {card.impact}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "matrix" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Database className="h-4 w-4 text-cyan-400" />
              Decision Comparison Matrix Table
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 text-[11px] uppercase border-b border-slate-800">
                    <th className="p-3">Criteria</th>
                    <th className="p-3">Baseline</th>
                    <th className="p-3">What-If Scenario</th>
                    <th className="p-3">Difference</th>
                    <th className="p-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {comparisonMatrix.map((row, i) => (
                    <tr key={i} className="hover:bg-slate-900/50 transition-colors">
                      <td className="p-3 font-bold text-white">{row.criterion}</td>
                      <td className="p-3 text-slate-400">{row.baseline}</td>
                      <td className="p-3 text-cyan-300 font-semibold">{row.scenario}</td>
                      <td className="p-3 text-amber-300 font-bold">{row.difference}</td>
                      <td className="p-3 text-center">
                        <span className="px-2 py-0.5 bg-emerald-950 border border-emerald-600 text-emerald-400 text-[10px] font-bold rounded">
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "continuity" && (
          <div className="space-y-5">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-400" />
              Digital Thread Continuity &amp; Trade-Off Summary
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 space-y-2">
                <span className="text-slate-400 text-[10px] uppercase block">Trade-Off Analysis</span>
                <p className="text-slate-200 text-xs font-sans leading-relaxed">{tradeOffText}</p>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 space-y-2">
                <span className="text-slate-400 text-[10px] uppercase block">Thread Verification</span>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Digital Thread ID:</span>
                  <span className="text-emerald-400 font-bold">DT-8849-APFSDS-V3.6</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Traceability:</span>
                  <span className="text-emerald-400 font-bold">100% CONTINUOUS</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM ACTIONS BAR */}
      <div className="border border-slate-800 bg-[#0F172A] rounded-xl p-4 shadow-lg shrink-0 mt-3 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider block">
            WHAT-IF ANALYSIS COMPLETE
          </span>
          <p className="text-slate-400 text-xs mt-0.5">
            Finalize the updated scenario package or return to the evidence dashboard.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            id="btn-return-evidence"
            onClick={() => onNavigate?.("decision-evidence", selectedMaterialId)}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-mono font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Return to Evidence</span>
          </button>

          <button
            id="btn-generate-updated-pkg"
            onClick={() => onNavigate?.("package", selectedMaterialId)}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 border border-emerald-400 text-white font-mono font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Generate Package</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
