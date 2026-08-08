/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ShieldCheck, Printer, Cpu, FileCheck } from "lucide-react";

interface GlobalPrintHeaderProps {
  currentTab: string;
}

const TAB_TITLE_MAP: Record<string, { title: string; category: string; description: string }> = {
  landing: {
    title: "Home",
    category: "Executive Engineering Landing Page",
    description: "Enterprise Overview, Materials Intelligence & Digital Twin Operations Center"
  },
  dashboard: {
    title: "Dashboard",
    category: "System Telemetry & Performance Analytics",
    description: "Real-time Metrics, Alloy Repositories, GPU Processing & Search Cache"
  },
  "cad-workspace": {
    title: "CAD Workspace",
    category: "Parametric B-Rep 3D Assembly & Geometry Engine",
    description: "Solid Geometry Modeling, Mechanical Feature Inspection & Toolpathing"
  },
  "fea-interface": {
    title: "Simulation Hub (FEA)",
    category: "Finite Element Stress Solver & Thermal Analysis",
    description: "von Mises Stress Distribution, Factor of Safety & Mesh Convergence"
  },
  lookup: {
    title: "Material Lookup",
    category: "10,701 Alloy Engineering Database",
    description: "Comprehensive Mechanical, Thermal & Chemical Property Specifications"
  },
  requirement: {
    title: "Requirements",
    category: "Structural Property Matching & Constraint Filtering",
    description: "Multi-parameter Alloy Filtering for Aerospace, Defense & Industrial Applications"
  },
  comparison: {
    title: "Comparator",
    category: "Multi-Alloy Trade-off Matrix & Pareto Frontier",
    description: "Side-by-side Property Radar Analysis & Structural Alloy Benchmarking"
  },
  reports: {
    title: "Report Center",
    category: "ASTM & ISO Audit Compliance Dossiers",
    description: "Official Engineering Qualification Certificates & Technical Documentation"
  },
  details: {
    title: "Spectra Specs",
    category: "Microstructural Phase Analysis & XRD Fingerprinting",
    description: "Spectral Diffraction Peak Identification & Crystallographic Grain Analysis"
  },
  ede: {
    title: "AEKB / Decision Engine",
    category: "Multi-Objective Engineering Decision Solver",
    description: "Pareto Weight Optimization, Risk Assessment & Synthesis Strategy"
  },
  "ai-assistant": {
    title: "AI Engineering Assistant",
    category: "Metallurgical Copilot & Decision Support",
    description: "Generative AI Technical Reasoning, Alloy Recommendations & AEKB Context"
  },
  roadmap: {
    title: "Roadmap",
    category: "Platform Architecture & Strategic Capabilities",
    description: "Enterprise System Evolution, Module Integration & Future Specifications"
  },
  developer: {
    title: "Developer Console",
    category: "System Diagnostics & Logs",
    description: "Runtime Memory State, API Status & Operations Debugging"
  }
};

export default function GlobalPrintHeader({ currentTab }: GlobalPrintHeaderProps) {
  const [exportTime, setExportTime] = useState("");

  useEffect(() => {
    const updateTimestamp = () => {
      const now = new Date();
      setExportTime(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    };
    updateTimestamp();
    window.addEventListener("beforeprint", updateTimestamp);
    return () => window.removeEventListener("beforeprint", updateTimestamp);
  }, []);

  const tabInfo = TAB_TITLE_MAP[currentTab] || {
    title: "Enterprise Page",
    category: "Platform Module View",
    description: "MATRIX AI V2.0 Enterprise Engineering Workspace Export"
  };

  return (
    <div className="hidden print:block w-full mb-6 font-sans border-b-2 border-[#1565C0] pb-4 bg-white text-[#0F172A]">
      
      {/* HEADER TOP BAR */}
      <div className="flex items-center justify-between border-b border-slate-300 pb-3 mb-3">
        {/* Left: Brand Title */}
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-md bg-[#1565C0] text-white flex items-center justify-center font-black text-sm font-mono">
            M
          </div>
          <div>
            <h1 className="text-xl font-black text-[#0F172A] tracking-tight font-sans uppercase leading-none">
              MATRIX AI V2.0 Enterprise
            </h1>
            <p className="text-[11px] font-bold text-[#1565C0] font-mono mt-0.5 uppercase tracking-wide">
              Engineering Materials Intelligence &amp; Decision Support Platform
            </p>
          </div>
        </div>

        {/* Right: Security & Date Badge */}
        <div className="text-right font-mono text-[10px] space-y-0.5">
          <div className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5 rounded font-bold uppercase">
            <ShieldCheck className="h-3 w-3 text-emerald-700" />
            CONFIDENTIAL // OFFICIAL EXPORT
          </div>
          <div className="text-slate-600 font-semibold">
            EXPORT DATE: <span className="text-[#0F172A] font-bold">{exportTime}</span>
          </div>
        </div>
      </div>

      {/* CURRENT PAGE TITLE BAR */}
      <div className="flex items-center justify-between bg-slate-50 border border-slate-300 rounded-lg p-3 font-mono">
        <div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            EXPORTED VIEW MODULE
          </div>
          <h2 className="text-lg font-black text-[#1565C0] tracking-tight uppercase flex items-center gap-2">
            <span>{tabInfo.title}</span>
            <span className="text-slate-400 text-sm font-normal">|</span>
            <span className="text-slate-700 text-xs font-bold">{tabInfo.category}</span>
          </h2>
          <p className="text-[11px] text-slate-600 font-sans mt-0.5 font-medium">
            {tabInfo.description}
          </p>
        </div>

        <div className="text-right border-l border-slate-300 pl-4 space-y-1">
          <span className="inline-block text-[10px] bg-blue-100 text-[#1565C0] border border-blue-300 px-2 py-0.5 rounded font-bold">
            A4 PORTRAIT
          </span>
          <div className="text-[10px] text-slate-500 font-bold">
            PLATFORM: BUILD 2.0.0
          </div>
        </div>
      </div>

    </div>
  );
}
