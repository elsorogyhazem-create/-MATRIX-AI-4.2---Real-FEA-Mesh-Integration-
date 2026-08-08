/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  Award,
  FileText,
  Layers,
  Cpu,
  ArrowRight,
  Database,
  Brain,
  Workflow,
  Check,
  FileCheck,
  BookOpen,
  Activity
} from "lucide-react";
import type { NavigateHandler } from "../../../shared/navigation";

export interface EngineeringDecisionEvidenceWorkspaceProps {
  onNavigate?: NavigateHandler;
  selectedMaterialId?: string;
}

export default function EngineeringDecisionEvidenceWorkspace({
  onNavigate,
  selectedMaterialId = "MAT-000001"
}: EngineeringDecisionEvidenceWorkspaceProps) {
  const [approvedStatus, setApprovedStatus] = useState(false);
  const [activeTab, setActiveTab] = useState<"summary" | "evidence" | "standards" | "traceability" | "review">("summary");

  // Benchmarked selected material details (Ti-6Al-4V Grade 5 Titanium)
  const decisionSummary = {
    selectedMaterial: "Ti-6Al-4V Grade 5 Titanium",
    materialId: selectedMaterialId || "MAT-000001",
    matchScore: "98.4%",
    recommendationConfidence: "96.8% (HIGH CONFIDENCE)",
    decisionStatus: approvedStatus ? "APPROVED // SIGNED FOR PACKAGE" : "VERIFIED // PENDING DECISION APPROVAL",
    decisionTimestamp: "2026-07-29 06:37:04 UTC",
    decisionId: "DEC-2026-TITANIUM-8849"
  };

  // Evidence Matrix Criteria
  const evidenceMatrix = [
    {
      criterion: "Mechanical Requirements",
      requirement: "Yield Strength > 900 MPa | Tensile > 980 MPa",
      materialValue: "1,100 MPa Yield | 1,170 MPa Tensile",
      result: "Exceeds minimum yield threshold by +22.2%",
      status: "PASS"
    },
    {
      criterion: "Thermal Requirements",
      requirement: "Melting Point > 1,600 °C | Service Temp > 400 °C",
      materialValue: "1,660 °C Melting | 600 °C Max Continuous Temp",
      result: "Thermal dissipation capacity verified under atmospheric friction",
      status: "PASS"
    },
    {
      criterion: "Manufacturing Compatibility",
      requirement: "CNC 5-Axis Milling & SLM Additive Manufacturing",
      materialValue: "Machinability Index 78% | SLM Powder Certified Grade",
      result: "Full tool-path compatibility & zero porosity print profiles",
      status: "PASS"
    },
    {
      criterion: "Standards Compliance",
      requirement: "ASTM B348 / AMS 4928 Grade 5 Aerospace Spec",
      materialValue: "Fully Conforming Batch Certificates (Heat #TI-9982)",
      result: "100% compliance across mechanical & chemical specifications",
      status: "PASS"
    },
    {
      criterion: "Density",
      requirement: "Density ≤ 4.50 g/cm³ (High Velocity Kinetic Mass)",
      materialValue: "4.43 g/cm³",
      result: "Optimal structural weight-saving profile achieved",
      status: "PASS"
    },
    {
      criterion: "Strength-to-Weight Ratio",
      requirement: "Specific Strength > 200 kN·m/kg",
      materialValue: "248.3 kN·m/kg",
      result: "Superior kinetic energy retention & mass velocity ratio",
      status: "PASS"
    },
    {
      criterion: "Safety Margin",
      requirement: "Structural Safety Factor ≥ 1.50 under maximum load",
      materialValue: "Safety Factor = 1.82 (at 120 kN Peak Kinetic Shock)",
      result: "Safety margin verified with zero micro-fracture risk",
      status: "PASS"
    }
  ];

  // Standards References
  const standardsReferences = [
    {
      agency: "ASTM International",
      code: "ASTM B348 / ASTM F136",
      title: "Standard Specification for Titanium and Titanium Alloy Bars and Billets"
    },
    {
      agency: "SAE Aerospace",
      code: "AMS 4928 / AMS 4965",
      title: "Titanium Alloy Bars, Wire, Forgings, and Rings (6Al-4V Annealed)"
    },
    {
      agency: "International ISO",
      code: "ISO 5832-3",
      title: "Implants for Surgery — Metallic Materials — Wrought Titanium 6-Aluminium 4-Vanadium Alloy"
    },
    {
      agency: "Military Specification",
      code: "MIL-STD-1901A / MIL-DTL-46077",
      title: "Titanium Armor & Aerodynamic Ordnance Structural Material Requirements"
    }
  ];

  // Traceability Reasoning Chain
  const reasoningChain = [
    {
      step: "01",
      title: "Requirement",
      subtitle: "Sabot 120mm APFSDS Load Constraints",
      desc: "Yield > 900 MPa, Temp > 400°C, Weight < 4.5 g/cm³"
    },
    {
      step: "02",
      title: "Evaluation Module",
      subtitle: "Multi-Criteria Property Matcher",
      desc: "Scored 1,420 alloy compositions across Pareto frontier"
    },
    {
      step: "03",
      title: "Engineering Rule",
      subtitle: "Aerospace Structural & Fatigue Rule Engine",
      desc: "Verified high-cycle fatigue limit at 510 MPa"
    },
    {
      step: "04",
      title: "Evidence",
      subtitle: "Verified Batch Test Data (Heat #TI-9982)",
      desc: "Tensile 1,170 MPa, Yield 1,100 MPa, 4.43 g/cm³"
    },
    {
      step: "05",
      title: "Recommendation",
      subtitle: "Ti-6Al-4V Grade 5 Selected",
      desc: "Rank #1 Candidate with 98.4% Engineering Match Score"
    },
    {
      step: "06",
      title: "Engineering Package",
      subtitle: "Digital Thread Payload Generation",
      desc: "Signed STEP models, FEA mesh & cryptographic hash"
    }
  ];

  // Confidence Breakdown
  const confidenceBreakdown = [
    { category: "Mechanical", score: "99.2%", detail: "Yield, Tensile & Fracture Toughness Margin", status: "HIGH" },
    { category: "Thermal", score: "97.5%", detail: "Frictional Heating & Melting Resistance", status: "HIGH" },
    { category: "Manufacturing", score: "95.8%", detail: "5-Axis Milling & Additive Toolpath Score", status: "HIGH" },
    { category: "Standards", score: "100.0%", detail: "100% ASTM, AMS & MIL Spec Compliance", status: "OPTIMAL" },
    { category: "Overall Confidence", score: "96.8%", detail: "Integrated Pareto Multi-Objective Score", status: "VERIFIED" }
  ];

  // Review Cards
  const reviewCards = [
    {
      title: "Engineering Review",
      reviewer: "Chief Metallurgist Review Board",
      status: "VERIFIED",
      detail: "Approved mechanical safety factor & fatigue curve"
    },
    {
      title: "AI Review",
      reviewer: "MATRIX Pareto Multi-Objective Model",
      status: "CONFIRMED",
      detail: "Zero constraint violations detected in simulation"
    },
    {
      title: "Standards Review",
      reviewer: "Compliance Standards Engine",
      status: "COMPLIANT",
      detail: "Passed ASTM B348, AMS 4928 & MIL-STD-1901A"
    },
    {
      title: "Digital Thread Verification",
      reviewer: "Cryptographic Audit Ledger",
      status: "SYNCHRONIZED",
      detail: "SHA-256 Thread Hash: 0x8F9A42...C7E1 Verified"
    },
    {
      title: "Ready for Engineering Approval",
      reviewer: "System Decision Authority",
      status: "READY",
      detail: "Awaiting final sign-off for package generation"
    }
  ];

  const handleApprove = () => {
    setApprovedStatus(true);
    if (onNavigate) {
      onNavigate("package", selectedMaterialId);
    }
  };

  return (
    <div className="h-full w-full bg-[#0B0F19] text-slate-100 flex flex-col justify-between overflow-hidden p-4 md:p-6 font-sans select-none">
      {/* HEADER BAR */}
      <div className="border border-slate-800 bg-[#0F172A] rounded-xl p-4 shadow-lg shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-cyan-950 border border-cyan-500/50 text-cyan-400 text-[10px] font-mono font-bold rounded-full flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-cyan-400" />
              TRACEABILITY ENGINE
            </span>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
              MATRIX AI V4.2 Enterprise
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Engineering Decision Evidence
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Verifiable rationale matrix, standards compliance, and cryptographic digital thread evidence.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono bg-cyan-950 text-cyan-400 px-3 py-1.5 rounded border border-cyan-800 font-bold">
            {decisionSummary.decisionStatus}
          </span>
        </div>
      </div>

      {/* HORIZONTAL TAB BAR */}
      <div className="flex items-center gap-1 border-b border-slate-800 my-3 shrink-0 bg-[#0F172A] p-1.5 rounded-lg border">
        {[
          { id: "summary", label: "Overview & Summary", icon: Award },
          { id: "evidence", label: "Evidence Matrix (7/7)", icon: FileCheck },
          { id: "standards", label: "Standards Compliance", icon: BookOpen },
          { id: "traceability", label: "Traceability Chain", icon: Workflow },
          { id: "review", label: "Review Verification", icon: CheckCircle2 }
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
        {activeTab === "summary" && (
          <div className="space-y-6">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
              <Award className="h-4 w-4 text-cyan-400" />
              Decision Summary &amp; Confidence Intervals
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Selected Material</span>
                <span className="text-amber-300 font-bold text-base block mt-1">{decisionSummary.selectedMaterial}</span>
                <span className="text-slate-500 text-[10px]">ID: {decisionSummary.materialId}</span>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Engineering Match Score</span>
                <span className="text-cyan-400 font-black text-2xl block mt-1">{decisionSummary.matchScore}</span>
                <span className="text-slate-400 text-[10px]">Multi-Criteria Pareto Score</span>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Recommendation Confidence</span>
                <span className="text-emerald-400 font-bold text-base block mt-1">{decisionSummary.recommendationConfidence}</span>
                <span className="text-slate-400 text-[10px]">Statistical Reliability Interval</span>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Decision Status</span>
                <span className="text-white font-bold block mt-1 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  {decisionSummary.decisionStatus}
                </span>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Decision Timestamp</span>
                <span className="text-slate-200 font-bold block mt-1">{decisionSummary.decisionTimestamp}</span>
                <span className="text-slate-500 text-[10px]">UTC Time Verified</span>
              </div>

              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Decision ID</span>
                <span className="text-cyan-300 font-bold block mt-1">{decisionSummary.decisionId}</span>
                <span className="text-slate-500 text-[10px]">Immutable Identifier</span>
              </div>
            </div>

            <div className="space-y-3 pt-3">
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Brain className="h-4 w-4 text-cyan-400" />
                Confidence Breakdown
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xs">
                {confidenceBreakdown.map((conf, idx) => (
                  <div key={idx} className="bg-slate-900/90 p-3.5 rounded-lg border border-slate-800">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-slate-400 text-[10px] uppercase">{conf.category}</span>
                      <span className="text-emerald-400 font-bold text-[10px]">{conf.status}</span>
                    </div>
                    <div className="text-lg font-bold text-white mb-1">{conf.score}</div>
                    <p className="text-slate-400 text-[10px] font-sans">{conf.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "evidence" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-emerald-400" />
                Verifiable Criteria Rationale Matrix
              </h2>
              <span className="text-xs font-mono text-emerald-400 font-bold">7 / 7 CRITERIA PASSED</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-sans text-xs">
                <thead>
                  <tr className="bg-slate-900/90 text-slate-400 font-mono text-[11px] uppercase tracking-wider border-b border-slate-800">
                    <th className="p-3">Criterion</th>
                    <th className="p-3">Engineering Requirement</th>
                    <th className="p-3">Material Tested Value</th>
                    <th className="p-3">Verification Result</th>
                    <th className="p-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {evidenceMatrix.map((item, index) => (
                    <tr key={index} className="hover:bg-slate-900/50 transition-colors">
                      <td className="p-3 font-bold text-white flex items-center gap-2">
                        <Check className="h-4 w-4 text-emerald-400 shrink-0" />
                        {item.criterion}
                      </td>
                      <td className="p-3 text-slate-300">{item.requirement}</td>
                      <td className="p-3 text-cyan-300 font-semibold">{item.materialValue}</td>
                      <td className="p-3 text-slate-300 font-sans">{item.result}</td>
                      <td className="p-3 text-center">
                        <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-500/60 text-emerald-400 text-[10px] font-bold rounded">
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "standards" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-cyan-400" />
              Engineering Standards References
            </h2>

            <div className="space-y-3 font-mono text-xs">
              {standardsReferences.map((std, idx) => (
                <div key={idx} className="bg-slate-900/90 p-4 rounded-lg border border-slate-800 hover:border-cyan-500/40 transition-all">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-amber-400 font-bold text-xs">{std.code}</span>
                    <span className="text-[10px] text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded">{std.agency}</span>
                  </div>
                  <p className="text-slate-300 text-xs font-sans mt-1">{std.title}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "traceability" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Workflow className="h-4 w-4 text-emerald-400" />
              Engineering Decision Traceability Rationale
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
              {reasoningChain.map((chain, i) => (
                <div key={i} className="flex items-start gap-3 bg-slate-900/90 p-3.5 rounded-lg border border-slate-800">
                  <div className="h-6 w-6 rounded bg-cyan-950 border border-cyan-500 text-cyan-400 font-bold text-[10px] flex items-center justify-center shrink-0">
                    {chain.step}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{chain.title}</span>
                      <span className="text-[10px] text-cyan-400 font-semibold">{chain.subtitle}</span>
                    </div>
                    <p className="text-slate-400 text-[11px] font-sans mt-0.5">{chain.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "review" && (
          <div className="space-y-4">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Engineering Review Status Verification
            </h2>

            <div className="space-y-2.5 font-mono text-xs">
              {reviewCards.map((rev, idx) => (
                <div key={idx} className="bg-slate-900/90 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white text-xs">{rev.title}</div>
                    <div className="text-[11px] text-slate-400 font-sans mt-0.5">{rev.reviewer} — <span className="text-slate-300">{rev.detail}</span></div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-500/50 text-emerald-400 text-[10px] font-bold rounded shrink-0">
                    {rev.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM ACTIONS BAR */}
      <div className="border border-slate-800 bg-[#0F172A] rounded-xl p-4 shadow-lg shrink-0 mt-3 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider block">
            VERIFICATION COMPLETE // READY FOR PACKAGE
          </span>
          <p className="text-slate-400 text-xs mt-0.5">
            Proceeding to the Engineering Package Workspace will seal the digital thread payload.
          </p>
        </div>

        <button
          id="btn-approve-decision"
          onClick={handleApprove}
          className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 border border-emerald-400 text-white font-mono font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer shrink-0"
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Approve Verified Engineering Decision</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
