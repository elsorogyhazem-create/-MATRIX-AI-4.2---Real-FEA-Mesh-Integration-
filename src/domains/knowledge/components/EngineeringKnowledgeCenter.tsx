/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Database,
  Workflow,
  Layers,
  Award,
  ArrowRight,
  Sparkles,
  Zap,
  Cpu,
  FileText,
  Network,
  GitBranch,
  Check
} from "lucide-react";
import type { NavigateHandler } from "../../../shared/navigation";

export interface EngineeringKnowledgeCenterProps {
  onNavigate?: NavigateHandler;
  selectedMaterialId?: string;
}

export default function EngineeringKnowledgeCenter({
  onNavigate,
  selectedMaterialId = "MAT-000001"
}: EngineeringKnowledgeCenterProps) {
  const [activeTab, setActiveTab] = useState<"profile" | "standards" | "alternatives" | "constraints" | "graph" | "verification">("profile");

  // SECTION 1: Material Knowledge Profile Data
  const knowledgeProfile = {
    materialName: "Ti-6Al-4V Grade 5 Titanium",
    materialCategory: "Non-Ferrous Alpha-Beta Titanium Alloy",
    materialFamily: "Structural Aerospace Alloys",
    engineeringClassification: "Class I Ordnance & Kinetic Penetrator Grade",
    engineeringStatus: "QUALIFIED // PRODUCTION APPROVED",
    knowledgeProfileID: "KP-TI-6AL4V-8849-V3",
    verificationStatus: "100% AUDITED & VERIFIED"
  };

  // SECTION 2: Engineering Standards & References Data
  const standardsReferences = [
    {
      standardNumber: "ASTM B348 / F136",
      agency: "ASTM International",
      revision: "2024-Rev-A",
      verificationStatus: "VERIFIED",
      availability: "Full Text PDF & Spec Sheets Available"
    },
    {
      standardNumber: "SAE AMS 4928 / 4965",
      agency: "SAE Aerospace",
      revision: "AMS-4928R (2023)",
      verificationStatus: "VERIFIED",
      availability: "Certified AMS Heat #TI-9982 Specs"
    },
    {
      standardNumber: "ISO 5832-3",
      agency: "ISO International",
      revision: "ISO-2022-ED4",
      verificationStatus: "VERIFIED",
      availability: "Global Mechanical Conformance Cert"
    },
    {
      standardNumber: "MIL-STD-1901A / MIL-DTL-46077",
      agency: "US Military Spec",
      revision: "MIL-REV-2021",
      verificationStatus: "VERIFIED",
      availability: "Classified Kinetic Penetrator Specification"
    },
    {
      standardNumber: "MATRIX-REF-AERO-8842",
      agency: "Internal MATRIX Engineering",
      revision: "V3.6-ENT",
      verificationStatus: "VERIFIED",
      availability: "Digital Thread Cryptographic Ledger Entry"
    }
  ];

  // SECTION 3: Material Traceability Data
  const traceabilityData = {
    knowledgeSource: "MATRIX Certified Aerospace Materials Ontology (MAM-DB-2026)",
    verificationDate: "2026-07-29 06:45:12 UTC",
    lastReviewDate: "2026-07-29 06:58:00 UTC",
    engineeringAuthority: "Chief Aerospace Materials Certification Board",
    verificationConfidence: "99.4% (CRYPTO-VERIFIED)",
    digitalReferenceID: "REF-DIG-THREAD-99421-TITANIUM"
  };

  // SECTION 4: Alternative Materials Data
  const alternativeMaterials = [
    {
      name: "Ti-6Al-4V ELI (Extra Low Interstitial)",
      similarityScore: "96.4%",
      advantages: "Higher fracture toughness (+15%), enhanced cryogenic ductility",
      limitations: "Slightly lower ultimate tensile strength (-3%), higher raw billet cost (+8%)",
      recommendation: "SECONDARY PREFERRED",
      reasonNotSelected: "Grade 5 satisfies all yield requirements with superior cost-to-performance ratio."
    },
    {
      name: "7075-T651 Aluminum Alloy",
      similarityScore: "78.2%",
      advantages: "Low density (2.81 g/cm³), highly economical machining feed rates",
      limitations: "Melting ceiling 475°C, catastrophic strength degradation above 160°C",
      recommendation: "UNSUITABLE FOR Sabot Kinetic Thermal Loads",
      reasonNotSelected: "Thermal friction ceiling caps exceed 7075-T651 continuous operating envelope."
    },
    {
      name: "Inconel 718 Superalloy",
      similarityScore: "84.5%",
      advantages: "Extreme operating temp (> 700°C), superior creep resistance",
      limitations: "Excessive mass density (8.19 g/cm³), severe tooling wear during milling",
      recommendation: "MASS PENALTY HIGH",
      reasonNotSelected: "Violates maximum sabot payload mass constraint of 4.50 g/cm³."
    }
  ];

  // SECTION 5: Engineering Constraints Data
  const engineeringConstraints = [
    { constraint: "Maximum Temperature Ceiling", value: "600 °C Continuous / 900 °C Transient", status: "VERIFIED" },
    { constraint: "Minimum Operating Temperature", value: "-200 °C Cryogenic Grade", status: "VERIFIED" },
    { constraint: "Maximum Stress / Tensile Strength", value: "1,170 MPa Tensile / 1,100 MPa Yield", status: "VERIFIED" },
    { constraint: "Corrosion Resistance Index", value: "Class A (PREN > 45, Seawater Immune)", status: "VERIFIED" },
    { constraint: "Manufacturing Complexity Score", value: "Moderate-Advanced (5-Axis Milling Certified)", status: "VERIFIED" },
    { constraint: "Machinability Rating", value: "78% (ISO 513 Group S)", status: "VERIFIED" },
    { constraint: "Weldability Certification", value: "Certified Electron Beam & SLM Laser Additive", status: "VERIFIED" },
    { constraint: "Aerospace Certification Status", value: "FAA / EASA / DoD Class 1 Approved", status: "VERIFIED" }
  ];

  // SECTION 6: Engineering Applications Data
  const applicationReadiness = [
    { domain: "Aerospace Structural & Jet Engine Fan Blades", readiness: "100% CERTIFIED READINESS", level: "OPTIMAL" },
    { domain: "Defense & Kinetic Sabot Ordnance (APFSDS 120mm)", readiness: "100% CERTIFIED READINESS", level: "PRIMARY TARGET" },
    { domain: "Marine Sub-Surface High-Pressure Hull Piping", readiness: "95% APPROVED", level: "HIGH" },
    { domain: "Automotive High-Performance Racing Rods & Valves", readiness: "98% APPROVED", level: "HIGH" },
    { domain: "Medical Biocompatible Implants & Prosthetics", readiness: "99% CERTIFIED (ASTM F136)", level: "OPTIMAL" },
    { domain: "Industrial Heavy Machinery Thermal Barrier Sleeves", readiness: "92% APPROVED", level: "HIGH" }
  ];

  // SECTION 7: Knowledge Graph Nodes Definition
  const graphNodes = [
    { title: "Material Node", name: "Ti-6Al-4V Grade 5", subtitle: "Alpha-Beta Titanium", icon: Database, color: "text-amber-300 border-amber-500/50 bg-amber-950/40" },
    { title: "Standards Node", name: "ASTM B348 / AMS 4928", subtitle: "5 Global Specs", icon: BookOpen, color: "text-cyan-300 border-cyan-500/50 bg-cyan-950/40" },
    { title: "Properties Node", name: "Yield 1,100 MPa | 4.43 g/cm³", subtitle: "Mechanical & Thermal", icon: Cpu, color: "text-emerald-300 border-emerald-500/50 bg-emerald-950/40" },
    { title: "Applications Node", name: "Sabot 120mm APFSDS", subtitle: "Kinetic Armor Ordnance", icon: Award, color: "text-indigo-300 border-indigo-500/50 bg-indigo-950/40" },
    { title: "Manufacturing Node", name: "5-Axis Milling & SLM", subtitle: "Aerospace Machining", icon: Layers, color: "text-purple-300 border-purple-500/50 bg-purple-950/40" },
    { title: "Evidence Node", name: "Traceability DEC-8849", subtitle: "Pareto Match 98.4%", icon: ShieldCheck, color: "text-emerald-400 border-emerald-400/60 bg-emerald-950/50" },
    { title: "Package Node", name: "Digital Thread PKG-120", subtitle: "Signed STEP & FEA Payload", icon: FileText, color: "text-[#1565C0] border-cyan-400 bg-cyan-950/60" }
  ];

  // SECTION 8: Knowledge Verification Cards Data
  const verificationCards = [
    { title: "Engineering Knowledge Verified", detail: "Multi-disciplinary metallurgy & thermal properties validated", status: "GREEN VERIFIED" },
    { title: "Standards Verified", detail: "All ASTM, AMS, ISO & MIL spec references verified conforming", status: "GREEN VERIFIED" },
    { title: "Material Traceability Complete", detail: "Full digital thread lineage linked to certified batch heat #TI-9982", status: "GREEN VERIFIED" },
    { title: "Digital Thread Connected", detail: "SHA-256 Cryptographic hash signed for engineering package payload", status: "GREEN VERIFIED" },
    { title: "Knowledge Ready", detail: "Ready for transition to final Engineering Package generation", status: "GREEN VERIFIED" }
  ];

  return (
    <div className="h-full w-full bg-[#0B0F19] text-slate-100 flex flex-col justify-between overflow-hidden p-4 md:p-6 font-sans select-none">
      {/* PAGE HEADER */}
      <div className="border border-slate-800 bg-[#0F172A] rounded-xl p-4 shadow-lg shrink-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-purple-950 border border-purple-500/50 text-purple-400 text-[10px] font-mono font-bold rounded-full flex items-center gap-1">
              <BookOpen className="h-3 w-3 text-purple-400" />
              ONTOLOGY &amp; TRACEABILITY
            </span>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
              MATRIX AI V4.2 Enterprise
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Engineering Knowledge &amp; Traceability Center
          </h1>
          <p className="text-slate-400 text-xs mt-0.5">
            Material ontology, standards compliance references, alternative evaluations, and knowledge graph mapping.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onNavigate?.("package", selectedMaterialId)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 border border-emerald-400 text-white font-mono font-bold text-xs rounded-lg transition-all shadow-md flex items-center gap-2 cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>Open Engineering Package</span>
          </button>
        </div>
      </div>

      {/* HORIZONTAL TAB BAR */}
      <div className="flex items-center gap-1 border-b border-slate-800 my-3 shrink-0 bg-[#0F172A] p-1.5 rounded-lg border">
        {[
          { id: "profile", label: "Knowledge Profile", icon: Database },
          { id: "standards", label: "Standards & Traceability", icon: BookOpen },
          { id: "alternatives", label: "Alternative Trade-Offs", icon: Layers },
          { id: "constraints", label: "Constraints & Applications", icon: Cpu },
          { id: "graph", label: "Knowledge Graph", icon: Network },
          { id: "verification", label: "Verification Status", icon: CheckCircle2 }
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
        {activeTab === "profile" && (
          <div className="space-y-6 font-mono text-xs">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Database className="h-4 w-4 text-cyan-400" />
              Material Knowledge Profile
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Material Name</span>
                <span className="text-amber-300 font-bold text-sm block mt-1">{knowledgeProfile.materialName}</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Material Category</span>
                <span className="text-slate-200 font-bold text-xs block mt-1">{knowledgeProfile.materialCategory}</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Material Family</span>
                <span className="text-cyan-300 font-bold text-xs block mt-1">{knowledgeProfile.materialFamily}</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Classification</span>
                <span className="text-purple-300 font-bold text-xs block mt-1">{knowledgeProfile.engineeringClassification}</span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Engineering Status</span>
                <span className="text-emerald-400 font-bold text-xs block mt-1 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  {knowledgeProfile.engineeringStatus}
                </span>
              </div>
              <div className="bg-slate-900/90 p-4 rounded-lg border border-slate-800">
                <span className="text-slate-400 text-[10px] block uppercase">Profile ID</span>
                <span className="text-cyan-300 font-bold text-xs block mt-1">{knowledgeProfile.knowledgeProfileID}</span>
              </div>
            </div>

            <div className="pt-2">
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-400" />
                Knowledge Completeness Summary
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-900/90 p-3 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block uppercase">Completeness</span>
                  <span className="text-emerald-400 font-bold text-sm block mt-0.5">100% COMPLETE</span>
                </div>
                <div className="bg-slate-900/90 p-3 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block uppercase">Reliability</span>
                  <span className="text-cyan-400 font-bold text-sm block mt-0.5">99.4% VERIFIED</span>
                </div>
                <div className="bg-slate-900/90 p-3 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block uppercase">Traceability</span>
                  <span className="text-emerald-400 font-bold text-xs block mt-0.5">CONNECTED</span>
                </div>
                <div className="bg-slate-900/90 p-3 rounded border border-slate-800">
                  <span className="text-slate-400 text-[10px] block uppercase">Confidence</span>
                  <span className="text-amber-300 font-bold text-xs block mt-0.5">99.4% (HIGHEST)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "standards" && (
          <div className="space-y-5 font-mono text-xs">
            <div>
              <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-cyan-400" />
                Engineering Standards &amp; References
              </h2>

              <div className="space-y-2.5 mt-3">
                {standardsReferences.map((std, idx) => (
                  <div key={idx} className="bg-slate-900/90 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-amber-400 font-bold text-xs">{std.standardNumber}</span>
                        <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">{std.agency}</span>
                      </div>
                      <div className="text-slate-400 text-[11px] font-sans mt-0.5">
                        Revision: <span className="text-slate-200">{std.revision}</span> | {std.availability}
                      </div>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-600 text-emerald-400 text-[10px] font-bold rounded shrink-0">
                      {std.verificationStatus}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Material Traceability Metadata
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
                <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Knowledge Source</span>
                  <span className="text-cyan-300 font-bold text-xs block mt-0.5">{traceabilityData.knowledgeSource}</span>
                </div>
                <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Verification Date</span>
                  <span className="text-slate-200 font-bold text-xs block mt-0.5">{traceabilityData.verificationDate}</span>
                </div>
                <div className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Engineering Authority</span>
                  <span className="text-amber-300 font-bold text-xs block mt-0.5">{traceabilityData.engineeringAuthority}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "alternatives" && (
          <div className="space-y-4 font-mono text-xs">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Layers className="h-4 w-4 text-amber-400" />
              Alternative Materials Trade-Off Analysis
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {alternativeMaterials.map((alt, idx) => (
                <div key={idx} className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-white text-xs leading-snug">{alt.name}</h3>
                      <span className="px-2 py-0.5 bg-cyan-950 border border-cyan-600 text-cyan-300 text-[10px] font-bold rounded shrink-0">
                        {alt.similarityScore}
                      </span>
                    </div>

                    <div className="space-y-2 mt-3 font-sans text-[11px]">
                      <div>
                        <span className="text-emerald-400 font-mono font-bold text-[10px] block">ADVANTAGES:</span>
                        <p className="text-slate-300">{alt.advantages}</p>
                      </div>
                      <div>
                        <span className="text-amber-400 font-mono font-bold text-[10px] block">LIMITATIONS:</span>
                        <p className="text-slate-400">{alt.limitations}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800">
                    <span className="text-slate-500 font-mono text-[9px] block uppercase">Reason Not Selected:</span>
                    <p className="text-slate-300 font-sans text-[10px] mt-0.5 italic">{alt.reasonNotSelected}</p>
                    <div className="mt-2 text-right">
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-400 font-mono text-[9px] rounded font-bold">
                        {alt.recommendation}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "constraints" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
            <div className="space-y-3">
              <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
                <Cpu className="h-4 w-4 text-purple-400" />
                Engineering Constraints &amp; Limits
              </h2>
              <div className="space-y-2">
                {engineeringConstraints.map((item, i) => (
                  <div key={i} className="bg-slate-900/90 p-3 rounded-lg border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-slate-400 text-[10px] block uppercase">{item.constraint}</span>
                      <span className="text-white font-bold text-xs mt-0.5 block">{item.value}</span>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-950 border border-emerald-600 text-emerald-400 text-[10px] font-bold rounded">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
                <Award className="h-4 w-4 text-cyan-400" />
                Engineering Applications Readiness
              </h2>
              <div className="space-y-2.5">
                {applicationReadiness.map((app, i) => (
                  <div key={i} className="bg-slate-900/90 p-3 rounded-lg border border-slate-800">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-white text-xs">{app.domain}</span>
                      <span className="text-emerald-400 font-bold text-[10px]">{app.readiness}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>Application Suitability</span>
                      <span className="text-cyan-300 font-semibold">{app.level}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "graph" && (
          <div className="space-y-4 font-mono text-xs">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <Network className="h-4 w-4 text-indigo-400 animate-pulse" />
              Engineering Knowledge Graph (Digital Ontology Mapping)
            </h2>

            <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 overflow-x-auto">
              <div className="flex flex-col md:flex-row items-center justify-between gap-3 min-w-[800px]">
                {graphNodes.map((node, i) => {
                  const Icon = node.icon;
                  return (
                    <React.Fragment key={i}>
                      <div className={`p-3.5 rounded-xl border flex-1 w-full md:w-auto text-center font-mono ${node.color} shadow-lg`}>
                        <div className="flex items-center justify-center mb-1">
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">{node.title}</span>
                        <span className="text-xs font-bold text-white block mt-0.5 leading-snug">{node.name}</span>
                        <span className="text-[9px] text-slate-400 block mt-1">{node.subtitle}</span>
                      </div>
                      {i < graphNodes.length - 1 && (
                        <div className="text-cyan-400 shrink-0 rotate-90 md:rotate-0 my-1 md:my-0">
                          <ArrowRight className="h-4 w-4" />
                        </div>
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === "verification" && (
          <div className="space-y-4 font-mono text-xs">
            <h2 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider border-b border-slate-800 pb-2 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Executive Knowledge Verification Checklist
            </h2>

            <div className="space-y-2.5">
              {verificationCards.map((v, i) => (
                <div key={i} className="bg-slate-900/90 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white text-xs">{v.title}</div>
                    <div className="text-[10px] text-slate-400 font-sans mt-0.5">{v.detail}</div>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-950 border border-emerald-500 text-emerald-400 text-[10px] font-bold rounded shrink-0">
                    {v.status}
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
          <span className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider block">
            KNOWLEDGE &amp; TRACEABILITY COMPLETE
          </span>
          <p className="text-slate-400 text-xs mt-0.5">
            Proceed to the Engineering Package Workspace or return to the What-If Analysis.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            id="btn-return-whatif"
            onClick={() => onNavigate?.("what-if", selectedMaterialId)}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-mono font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <GitBranch className="h-4 w-4" />
            <span>Return to What-If</span>
          </button>

          <button
            id="btn-open-pkg"
            onClick={() => onNavigate?.("package", selectedMaterialId)}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 border border-emerald-400 text-white font-mono font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>Open Engineering Package</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
