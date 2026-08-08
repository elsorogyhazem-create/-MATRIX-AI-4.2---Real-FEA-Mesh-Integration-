/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Brain,
  CheckCircle2,
  FileCheck,
  Lock,
  ShieldCheck,
  FileText,
  Award,
  Layers,
  Activity,
  AlertTriangle,
  TrendingUp,
  BookOpen,
  Languages,
  Download,
  ArrowLeft,
  Package,
  Check,
  Scale,
  Cpu,
  Database,
  ExternalLink
} from "lucide-react";
import type { NavigateHandler } from "../../../shared/navigation";

interface AiEngineeringAssessmentWorkspaceProps {
  onNavigate?: NavigateHandler;
  onReturnToWorkflow?: () => void;
  selectedMaterialId?: string;
}

export default function AiEngineeringAssessmentWorkspace({
  onNavigate,
  onReturnToWorkflow,
  selectedMaterialId = "ti-6al-4v"
}: AiEngineeringAssessmentWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<
    "summary" | "findings" | "recommendations" | "evidence" | "bilingual" | "export"
  >("summary");

  const [isPackageUpdating, setIsPackageUpdating] = useState(false);
  const [packageUpdated, setPackageUpdated] = useState(false);
  const [isApproved, setIsApproved] = useState(false);

  // TAB 1: EXECUTIVE CARDS
  const executiveMetrics = [
    { label: "Project ID", value: "PROJ-8849-APFSDS", desc: "Hypersonic Sabot & Structural Wing", icon: Database },
    { label: "Engineering Package ID", value: "ENG-PKG-8849-V3.5", desc: "Cryptographically Signed Spec", icon: Package },
    { label: "Digital Thread ID", value: "DT-8849-APFSDS-V3.5", desc: "100% Linked & Verified", icon: Lock },
    { label: "CAD Model ID", value: "CAD-MOD-7075-T6", desc: "Normalized Multi-CAD Geometry", icon: Layers },
    { label: "Selected Material", value: "Ti-6Al-4V Grade 5", desc: "Aerospace Titanium Alloy", icon: Cpu },
    { label: "Engineering Match Score", value: "99.4 / 100", desc: "Top Pareto Optimal Candidate", icon: Award },
    { label: "Recommendation Confidence", value: "98.7%", desc: "High Multi-physics Certainty", icon: ShieldCheck },
    { label: "Workflow Completion Status", value: "COMPLETED", desc: "10 / 10 Stages Executed", icon: CheckCircle2 },
    { label: "Executive Decision", value: "APPROVED", desc: "Flight Hardware Qualification", icon: FileCheck },
    { label: "Overall Engineering Readiness", value: "TRL-9 READY", desc: "Flight & Space Mission Ready", icon: Activity }
  ];

  // TAB 2: FINDINGS
  const engineeringFindings = [
    {
      category: "Geometry Findings",
      observation: "Sharp internal fillet radius (R = 1.2 mm) detected at bulkhead mounting flange.",
      impact: "Elevated local stress concentration factor (Kt = 2.41) under cyclic bending.",
      severity: "MEDIUM-HIGH",
      confidence: "97.8%"
    },
    {
      category: "Mechanical Findings",
      observation: "Von Mises peak stress (412 MPa) is below 880 MPa yield limit; safety margin = 2.14.",
      impact: "Sufficient yield margin under 150% ultimate limit load conditions.",
      severity: "LOW",
      confidence: "99.4%"
    },
    {
      category: "Thermal Findings",
      observation: "Thermal expansion delta (1.2 mm at +350°C) compliant with titanium-aluminum mating tolerances.",
      impact: "Zero thermal buckling risk across -55°C to +350°C envelope.",
      severity: "OPTIMAL",
      confidence: "98.2%"
    },
    {
      category: "Manufacturing Findings",
      observation: "Thin wall web (2.1 mm) requires high-precision 5-axis CNC high-speed machining.",
      impact: "Tool vibration chatter risk if feeds exceed 850 mm/min during deep cavity profiling.",
      severity: "MODERATE",
      confidence: "96.5%"
    },
    {
      category: "Material Findings",
      observation: "Ti-6Al-4V Annealed provides superior strength-to-weight ratio (204 kN·m/kg).",
      impact: "34% weight reduction vs 17-4 PH stainless steel while maintaining structural rigidity.",
      severity: "OPTIMAL",
      confidence: "99.1%"
    },
    {
      category: "Standards Findings",
      observation: "Material specification conforms strictly to ASTM B265 & AMS 4928 aerospace standards.",
      impact: "Full traceability and qualification audit readiness for FAA/DoD certification.",
      severity: "COMPLIANT",
      confidence: "100.0%"
    },
    {
      category: "Risk Findings",
      observation: "High-cycle fatigue limit at 10^7 cycles is 510 MPa; max operational stress is 412 MPa.",
      impact: "Fatigue life prediction exceeds 25,000 flight hours with 1.35 endurance factor.",
      severity: "LOW",
      confidence: "97.5%"
    }
  ];

  // TAB 3: RECOMMENDATIONS
  const engineeringRecommendations = [
    {
      recommendation: "Increase internal fillet radius from R=1.2 mm to R=2.5 mm.",
      reason: "Mitigate geometric notch sensitivity and redistribute principal stress concentrations.",
      improvement: "18.5% reduction in peak Kt stress & +40% fatigue life extension.",
      priority: "HIGH",
      confidence: "98.6%"
    },
    {
      recommendation: "Increase pocket web wall thickness from 2.1 mm to 2.8 mm.",
      reason: "Prevent thin-wall deflection and machining chatter under 5-axis milling forces.",
      improvement: "25% decrease in machining chatter risk & improved dimensional stability.",
      priority: "MEDIUM",
      confidence: "96.2%"
    },
    {
      recommendation: "Reduce unsupported cantilever flange length by 8.5 mm.",
      reason: "Shift fundamental structural natural frequency away from engine vibration harmonic (180 Hz).",
      improvement: "First mode resonance frequency increased from 162 Hz to 215 Hz (Clearance > 20%).",
      priority: "HIGH",
      confidence: "97.9%"
    },
    {
      recommendation: "Apply Vacuum Stress Relief Heat Treatment per AMS 2801.",
      reason: "Eliminate residual machining stresses prior to final precision boring.",
      improvement: "Near-zero distortion (< 0.02 mm) post-machining.",
      priority: "MEDIUM",
      confidence: "99.0%"
    },
    {
      recommendation: "Optimize Ti-6Al-4V Grade 5 heat treatment to Solution Treated & Aged (STA).",
      reason: "Elevate yield strength to 1,030 MPa for high-g maneuvering margin.",
      improvement: "+17% yield strength improvement without weight penalty.",
      priority: "OPTIMAL",
      confidence: "98.4%"
    }
  ];

  // TAB 4: SCIENTIFIC EVIDENCE
  const scientificEvidence = [
    {
      recommendation: "Fillet Radius Optimization (R=2.5 mm)",
      explanation: "Stress concentration factor (Kt) in stepped flat bars under tension/bending follows Peterson's Stress Concentration Factors. Increasing radius reduces stress gradient peak.",
      principle: "Theory of Elasticity & Geometric Stress Gradients",
      standard: "ASTM E8 / Peterson's Stress Concentration",
      refType: "ASTM"
    },
    {
      recommendation: "Web Thickness Reinforcement (2.8 mm)",
      explanation: "Regenerative chatter in end milling thin webs occurs when cutting frequency matches structural natural frequency. Increasing wall stiffness prevents chatter vibration.",
      principle: "Machining Dynamics & Stability Lobe Diagrams",
      standard: "ASME B107.41 / Machining Standards",
      refType: "ASME"
    },
    {
      recommendation: "Cantilever Resonant Shift (215 Hz)",
      explanation: "Euler-Bernoulli beam theory dictates natural frequency scales proportionally with section modulus and inversely with squared length (f_n ∝ √(EI/m) / L²).",
      principle: "Structural Dynamics & Modal Analysis",
      standard: "NASA-STD-5001 Structural Design Requirements",
      refType: "NASA Technical Publications"
    },
    {
      recommendation: "Vacuum Stress Relief (AMS 2801)",
      explanation: "Sub-critical annealing relaxes dislocation pile-ups induced by heavy CNC roughing, preventing post-release springback distortion.",
      principle: "Dislocation Metallurgy & Thermal Relaxation",
      standard: "SAE AMS 2801 / AMS 4928",
      refType: "SAE"
    },
    {
      recommendation: "Ti-6Al-4V STA Heat Treatment",
      explanation: "Precipitation of fine alpha-phase particles within beta matrix during aging at 538°C hinders dislocation movement, elevating yield stress.",
      principle: "Phase Transformation Kinetics & Aging Hardening",
      standard: "ISO 6892-1 / Metallic Materials Testing",
      refType: "ISO"
    },
    {
      recommendation: "Digital Thread Provenance Cryptographic Audit",
      explanation: "Immutable record linking STEP AP242 PMI metadata directly to finite element mesh nodes and material properties database entries.",
      principle: "Digital Thread Traceability & Verification",
      standard: "MATRIX Knowledge Base Engine V3.5",
      refType: "MATRIX Knowledge Base"
    }
  ];

  // TAB 5: BILINGUAL REPORT
  const bilingualItems = [
    {
      enFinding: "Sharp internal corner detected (R = 1.2 mm).",
      arFinding: "تم اكتشاف زاوية داخلية حادة (نصف قطر 1.2 مم).",
      enRec: "Increase fillet radius to 2.5 mm.",
      arRec: "زيادة نصف قطر الوصلة إلى 2.5 مم.",
      enReason: "Reduce stress concentration factor from Kt=2.41 to Kt=1.85.",
      arReason: "تقليل معامل تركيز الإجهاد من 2.41 إلى 1.85."
    },
    {
      enFinding: "Peak von Mises stress of 412 MPa under max aerodynamic load.",
      arFinding: "أقصى إجهاد فون ميزس يبلغ 412 ميجاباسكال تحت أقصى حمل أيروديناميكي.",
      enRec: "Maintain Ti-6Al-4V Grade 5 material selection.",
      arRec: "الحفاظ على اختيار مادة التيتانيوم Ti-6Al-4V الدرجة 5.",
      enReason: "Ensures safety margin of 2.14 against 880 MPa yield limit.",
      arReason: "يضمن هامش أمان يبلغ 2.14 مقابل حد الخضوع 880 ميجاباسكال."
    },
    {
      enFinding: "Thin wall web (2.1 mm) subject to dynamic chatter risk.",
      arFinding: "جدار رقيق (2.1 مم) معرض لخطر الاهتزاز الديناميكي أثناء التصنيع.",
      enRec: "Increase wall thickness to 2.8 mm.",
      arRec: "زيادة سمك الجدار إلى 2.8 مم.",
      enReason: "Enhances machining stability and structural stiffness.",
      arReason: "يعزز استقرار التصنيع والصلابة الهيكلية."
    },
    {
      enFinding: "First structural natural frequency at 162 Hz close to engine harmonic.",
      arFinding: "التردد الطبيعي الهيكلي الأول عند 162 هرتز قريب من التوافقية للمحرك.",
      enRec: "Shorten cantilever flange length by 8.5 mm.",
      arRec: "تقصير طول الحافة المعلقة بمقدار 8.5 مم.",
      enReason: "Shift resonance frequency to 215 Hz (>20% clearance margin).",
      arReason: "إزاحة تردد الرنين إلى 215 هرتز (هامش أمان أكثر من 20%)."
    },
    {
      enFinding: "Residual machining stress after high-speed CNC milling.",
      arFinding: "إجهادات تصنيع متبقية بعد التفريز عالي السرعة.",
      enRec: "Perform vacuum stress relief treatment per AMS 2801.",
      arRec: "إجراء معالجة التخفيف من الإجهادات في الفراغ وفقاً لـ AMS 2801.",
      enReason: "Prevents post-machining warping and structural distortion.",
      arReason: "يمنع التواء الهيكل والتشوه بعد التصنيع."
    }
  ];

  // TAB 6: EXPORT CARDS
  const exportCards = [
    { name: "Engineering PDF Report", format: "PDF (32 Pages)", status: "READY", desc: "Full technical audit, FEA plots & ASTM compliance certificates" },
    { name: "Executive Summary Report", format: "PDF (4 Pages)", status: "READY", desc: "High-level summary, budget impact & flight readiness approval" },
    { name: "Engineering Package (ENG-PKG-8849-V3.5)", format: "ZIP / STEP / JSON", status: "READY", desc: "Complete CAD, PMI, Material Data & Cryptographic Signature" },
    { name: "Decision Evidence Bundle", format: "JSON / XML", status: "READY", desc: "Raw fatigue curves, S-N data, and Pareto optimization arrays" },
    { name: "Digital Thread Provenance Ledger", format: "SHA-256 Chain", status: "READY", desc: "Immutable digital thread ledger for FAA/DoD certification audit" }
  ];

  const handleUpdatePackage = () => {
    setIsPackageUpdating(true);
    setTimeout(() => {
      setIsPackageUpdating(false);
      setPackageUpdated(true);
    }, 1000);
  };

  const handleApproveDecision = () => {
    setIsApproved(true);
  };

  return (
    <div className="w-full min-h-screen bg-[#0F172A] text-slate-100 font-sans p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* WORKSPACE HEADER */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 bg-[#1565C0] text-white font-mono text-xs font-bold rounded-md flex items-center gap-1.5 shadow-2xs">
                <Brain className="h-3.5 w-3.5 text-blue-200" />
                AI ENGINEERING ASSESSMENT
              </span>
              <span className="px-3 py-1 bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs font-bold rounded-md">
                MATRIX AI V3.5 ENTERPRISE
              </span>
              <span className="px-3 py-1 bg-emerald-950 border border-emerald-700 text-emerald-300 font-mono text-xs font-bold rounded-md flex items-center gap-1.5 font-mono">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                AUTOMATED WORKFLOW COMPLETED
              </span>
            </div>

            <div className="pt-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight font-sans">
                AI Engineering Assessment &amp; Scientific Recommendation Workspace
              </h1>
              <p className="text-sm text-slate-400 font-sans mt-1 max-w-3xl">
                Comprehensive engineering review, scientific evidence synthesis, bilingual report generation, and executive decision authorization center.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-4 shrink-0">
            <div className="space-y-0.5 text-left w-full sm:w-auto">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">
                Digital Thread Verification
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-xs font-bold uppercase bg-emerald-600 text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                100% LINKED &amp; VERIFIED
              </span>
            </div>
            <div className="h-8 w-px bg-slate-800 hidden sm:block" />
            <div className="space-y-0.5 text-left w-full sm:w-auto">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block font-bold">
                Package ID
              </span>
              <span className="font-mono text-xs font-bold text-blue-400 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-md block">
                ENG-PKG-8849-V3.5
              </span>
            </div>
          </div>
        </div>

        {/* ENTERPRISE TABS NAVIGATION */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-800 pt-4 mt-6">
          {[
            { id: "summary", label: "Executive Summary", icon: Award },
            { id: "findings", label: "AI Engineering Findings", icon: Brain },
            { id: "recommendations", label: "AI Recommendations", icon: TrendingUp },
            { id: "evidence", label: "Scientific Evidence", icon: BookOpen },
            { id: "bilingual", label: "Bilingual Report (EN / AR)", icon: Languages },
            { id: "export", label: "Export Center", icon: Download }
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  isActive
                    ? "bg-[#1565C0] text-white shadow-md ring-1 ring-blue-400/50"
                    : "bg-slate-800/80 text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <tab.icon className={`h-4 w-4 ${isActive ? "text-white" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: EXECUTIVE SUMMARY */}
      {activeTab === "summary" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Award className="h-5 w-5 text-[#1565C0]" />
              Executive Summary &amp; Key Performance Indicators
            </h2>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded-md">
              ALL 10 VERIFICATION CHECKS PASSED
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {executiveMetrics.map((metric) => (
              <div
                key={metric.label}
                className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 hover:border-slate-700 transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                    {metric.label}
                  </span>
                  <metric.icon className="h-4 w-4 text-[#1565C0]" />
                </div>
                <div className="text-lg font-black font-mono text-white truncate">
                  {metric.value}
                </div>
                <p className="text-[11px] text-slate-400 font-sans leading-snug">
                  {metric.desc}
                </p>
              </div>
            ))}
          </div>

          {/* SUMMARY OVERVIEW BOARD */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              Executive Assessment Synthesis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-300 font-sans">
              <div className="space-y-2 bg-slate-950 p-4 rounded-lg border border-slate-800">
                <span className="font-mono text-emerald-400 font-bold block uppercase text-[11px]">
                  1. Structural Integrity &amp; Safety
                </span>
                <p className="leading-relaxed text-slate-300">
                  Ti-6Al-4V Grade 5 demonstrated an exceptional von Mises safety margin of 2.14 against yielding under 150% ultimate limit load. Fatigue life is calculated at &gt;25,000 flight hours.
                </p>
              </div>

              <div className="space-y-2 bg-slate-950 p-4 rounded-lg border border-slate-800">
                <span className="font-mono text-blue-400 font-bold block uppercase text-[11px]">
                  2. Digital Thread Continuity
                </span>
                <p className="leading-relaxed text-slate-300">
                  Full multi-CAD interoperability verified. STEP AP242 PMI metadata and boundary geometry normalized with 100% cryptographic ledger traceability across all 10 workflow stages.
                </p>
              </div>

              <div className="space-y-2 bg-slate-950 p-4 rounded-lg border border-slate-800">
                <span className="font-mono text-purple-400 font-bold block uppercase text-[11px]">
                  3. Flight Readiness Approval
                </span>
                <p className="leading-relaxed text-slate-300">
                  All ASTM B265, AMS 4928, and NASA-STD-5001 compliance audits successfully cleared. Component achieves TRL-9 flight hardware readiness approval.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FINDINGS */}
      {activeTab === "findings" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Brain className="h-5 w-5 text-[#1565C0]" />
              AI Engineering Findings by Domain
            </h2>
            <span className="text-xs font-mono font-bold text-slate-400 bg-slate-800 px-3 py-1 rounded-md">
              7 CATEGORIES AUDITED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {engineeringFindings.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-sm hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-mono text-xs font-bold text-[#1565C0] uppercase tracking-wide">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        item.severity === "OPTIMAL" || item.severity === "LOW" || item.severity === "COMPLIANT"
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          : "bg-amber-950 text-amber-300 border border-amber-800"
                      }`}
                    >
                      SEVERITY: {item.severity}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                      CONF: {item.confidence}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                      Observation:
                    </span>
                    <p className="text-slate-100 font-sans font-medium mt-0.5">
                      {item.observation}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                      Engineering Impact:
                    </span>
                    <p className="text-slate-300 font-sans mt-0.5">
                      {item.impact}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: RECOMMENDATIONS */}
      {activeTab === "recommendations" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              Structured AI Engineering Recommendations
            </h2>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded-md">
              5 ACTIONABLE OPTIMIZATIONS
            </span>
          </div>

          <div className="space-y-4">
            {engineeringRecommendations.map((rec, idx) => (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-sm hover:border-slate-700 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="h-6 w-6 rounded-full bg-[#1565C0] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <h3 className="font-sans font-bold text-sm text-white">
                      {rec.recommendation}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <span
                      className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold uppercase ${
                        rec.priority === "HIGH"
                          ? "bg-red-950 text-red-300 border border-red-800"
                          : rec.priority === "OPTIMAL"
                          ? "bg-purple-950 text-purple-300 border border-purple-800"
                          : "bg-blue-950 text-blue-300 border border-blue-800"
                      }`}
                    >
                      PRIORITY: {rec.priority}
                    </span>
                    <span className="px-2 py-1 rounded text-[10px] font-mono text-slate-300 bg-slate-950 border border-slate-800">
                      CONFIDENCE: {rec.confidence}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                      Engineering Reason:
                    </span>
                    <p className="text-slate-300">{rec.reason}</p>
                  </div>

                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase block">
                      Expected Improvement:
                    </span>
                    <p className="text-emerald-300 font-semibold">{rec.improvement}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SCIENTIFIC EVIDENCE */}
      {activeTab === "evidence" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#1565C0]" />
              Scientific &amp; Technical Reference Evidence Table
            </h2>
            <span className="text-xs font-mono font-bold text-slate-400 bg-slate-800 px-3 py-1 rounded-md">
              VERIFIED STANDARDS EVIDENCE
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 font-mono text-[11px] uppercase tracking-wider border-b border-slate-800">
                    <th className="p-3.5">Recommendation Focus</th>
                    <th className="p-3.5">Scientific Explanation</th>
                    <th className="p-3.5">Engineering Principle</th>
                    <th className="p-3.5">Engineering Standard</th>
                    <th className="p-3.5">Reference Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {scientificEvidence.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-3.5 font-bold text-white font-mono">{row.recommendation}</td>
                      <td className="p-3.5 text-slate-300 leading-relaxed max-w-xs">{row.explanation}</td>
                      <td className="p-3.5 font-mono text-blue-300">{row.principle}</td>
                      <td className="p-3.5 font-mono text-emerald-400 font-bold">{row.standard}</td>
                      <td className="p-3.5 font-mono">
                        <span className="px-2 py-0.5 bg-slate-950 border border-slate-700 rounded text-[10px] text-slate-300 font-bold">
                          {row.refType}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: BILINGUAL ENGINEERING REPORT */}
      {activeTab === "bilingual" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Languages className="h-5 w-5 text-purple-400" />
              Bilingual Engineering Audit Report (English &amp; Arabic)
            </h2>
            <span className="text-xs font-mono font-bold text-purple-300 bg-purple-950 border border-purple-800 px-3 py-1 rounded-md">
              تقرير الهندسة الثنائي اللغة (إنجليزي / عربي)
            </span>
          </div>

          <div className="space-y-4">
            {bilingualItems.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-sm"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-mono text-xs font-bold text-purple-400">
                    AUDIT ITEM 0{idx + 1}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                    VERIFIED DUAL LANG
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  {/* ENGLISH COLUMN */}
                  <div className="space-y-3 bg-slate-950 p-4 rounded-lg border border-slate-800 text-left font-sans">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                        Finding (EN):
                      </span>
                      <p className="text-white font-semibold">{item.enFinding}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase block">
                        Recommendation (EN):
                      </span>
                      <p className="text-emerald-300">{item.enRec}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-blue-400 uppercase block">
                        Engineering Reason (EN):
                      </span>
                      <p className="text-slate-300">{item.enReason}</p>
                    </div>
                  </div>

                  {/* ARABIC COLUMN */}
                  <div className="space-y-3 bg-slate-950 p-4 rounded-lg border border-slate-800 text-right font-sans" dir="rtl">
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">
                        النتيجة (عربي):
                      </span>
                      <p className="text-white font-semibold">{item.arFinding}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase block">
                        التوصية (عربي):
                      </span>
                      <p className="text-emerald-300">{item.arRec}</p>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-blue-400 uppercase block">
                        السبب الهندسي (عربي):
                      </span>
                      <p className="text-slate-300">{item.arReason}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: EXPORT CENTER */}
      {activeTab === "export" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Download className="h-5 w-5 text-emerald-400" />
              Enterprise Package &amp; Compliance Export Center
            </h2>
            <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded-md">
              EXPORT READINESS: 100% READY
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {exportCards.map((card, idx) => (
              <div
                key={idx}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 flex flex-col justify-between shadow-sm hover:border-slate-700 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-white">
                      {card.name}
                    </span>
                    <span className="px-2 py-0.5 bg-emerald-950 border border-emerald-800 text-emerald-300 text-[10px] font-mono font-bold rounded">
                      {card.status}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-blue-400 block font-semibold">
                    Format: {card.format}
                  </span>
                  <p className="text-xs text-slate-300 font-sans leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span>Signed SHA-256 Ledger</span>
                  <span className="text-emerald-400 font-bold">READY</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* BOTTOM ACTIONS (EXACTLY THREE BUTTONS) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-40">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold text-white">DIGITAL THREAD:</span>
          <span className="text-emerald-400 font-bold">DT-8849-APFSDS-V3.5 (100% CONTINUITY)</span>
        </div>

        {/* EXACTLY THREE BUTTONS */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Button 1 */}
          <button
            onClick={() => {
              if (onReturnToWorkflow) {
                onReturnToWorkflow();
              } else if (onNavigate) {
                onNavigate("workflow-automation");
              }
            }}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-slate-300 bg-slate-800 border border-slate-700 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Return to Engineering Workflow</span>
          </button>

          {/* Button 2 */}
          <button
            onClick={handleUpdatePackage}
            disabled={isPackageUpdating}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-white bg-blue-900/80 border border-blue-700 hover:bg-blue-800 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            <Package className="h-4 w-4 text-blue-300" />
            <span>
              {isPackageUpdating
                ? "Updating..."
                : packageUpdated
                ? "Package Updated (ENG-PKG-8849-V3.5)"
                : "Generate Updated Engineering Package"}
            </span>
          </button>

          {/* Button 3 */}
          <button
            onClick={handleApproveDecision}
            className={`flex-1 sm:flex-none px-5 py-2.5 rounded-lg font-mono text-xs font-bold text-white transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm ${
              isApproved
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-[#1565C0] hover:bg-[#0D47A1]"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {isApproved ? "Engineering Decision Approved (TRL-9)" : "Approve Engineering Decision"}
            </span>
          </button>
        </div>
      </div>

    </div>
  );
}
