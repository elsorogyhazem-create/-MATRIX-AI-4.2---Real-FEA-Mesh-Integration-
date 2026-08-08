import React, { useState } from "react";
import {
  FolderGit2,
  Award,
  Sliders,
  CheckCircle2,
  Network,
  Box,
  ChevronRight,
  ShieldCheck,
  Cpu,
  Flame,
  Wrench,
  FileCheck,
  Layers,
  ArrowLeft,
  Check,
  Sparkles
} from "lucide-react";

import CadIntegrationLayerWorkspace from "../../cad/components/CadIntegrationLayerWorkspace";

interface EngineeringPackageWorkspaceProps {
  onBackToEvaluation?: () => void;
  onOpenCadWorkspace?: () => void;
}

export default function EngineeringPackageWorkspace({
  onBackToEvaluation,
  onOpenCadWorkspace
}: EngineeringPackageWorkspaceProps) {
  const [showCadIntegration, setShowCadIntegration] = useState(false);

  const handleCadClick = () => {
    setShowCadIntegration(true);
  };

  if (showCadIntegration) {
    return (
      <CadIntegrationLayerWorkspace
        onBackToPackage={() => setShowCadIntegration(false)}
        onLaunchCadWorkspace={onOpenCadWorkspace}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 font-sans p-4 md:p-6 lg:p-8 space-y-6 select-none animate-fadeIn">
      
      {/* HEADER SECTION */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-mono font-black px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1.5">
                <Network className="h-3.5 w-3.5" />
                <span>PHASE 5 // STAGE 1</span>
              </span>
              <span className="text-xs font-mono text-slate-400 font-medium">
                DIGITAL THREAD ARCHITECTURE
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-mono font-black text-white tracking-tight uppercase flex items-center gap-3">
              <span>Engineering Package</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-400 max-w-3xl">
              Executive Engineering Package connecting material recommendation to downstream CAD modeling, FEA solver boundaries, and formal certification reports.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onBackToEvaluation && (
              <button
                type="button"
                onClick={onBackToEvaluation}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
                <span>Return to Evaluation</span>
              </button>
            )}

            <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl flex items-center gap-3 font-mono text-xs">
              <div className="flex flex-col text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Package Status</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  DIGITAL THREAD GENERATED
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* WORKFLOW BREADCRUMB INDICATOR */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400 pt-1">
          <span className="text-slate-400 font-semibold">STAGE 01: Requirement Search</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-400 font-semibold">STAGE 02: Candidate Selection</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-400 font-semibold">STAGE 03: Multi-Physics Evaluation</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-400 font-semibold">STAGE 04: Engineering Recommendation</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-emerald-400 font-bold bg-emerald-950/80 border border-emerald-800/80 px-2.5 py-0.5 rounded">
            STAGE 05: Engineering Package (Active)
          </span>
        </div>
      </div>

      {/* SECTION 1: PROJECT INFORMATION */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <FolderGit2 className="h-5 w-5 text-cyan-400" />
          <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
            Section 1 // Project Information
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Project Name</span>
            <span className="text-sm font-bold text-white">Aerospace Engine Mounting Bracket</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Project ID</span>
            <span className="text-sm font-bold text-cyan-400">PRJ-AERO-2026-884</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Project Type</span>
            <span className="text-sm font-bold text-slate-200">Mission-Critical Structural Component</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Date</span>
            <span className="text-sm font-bold text-slate-200">July 28, 2026</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Engineering Package ID</span>
            <span className="text-sm font-bold text-emerald-400">PKG-ENG-2026-9941</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Digital Thread ID</span>
            <span className="text-sm font-bold text-cyan-300">DT-HEX-99420-AERO</span>
          </div>
        </div>
      </div>

      {/* SECTION 2: RECOMMENDED MATERIAL */}
      <div className="bg-[#0F172A] border border-cyan-500/60 rounded-2xl p-6 space-y-4 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <Award className="h-5 w-5 text-cyan-400" />
          <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
            Section 2 // Recommended Material
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Material Name</span>
            <span className="text-sm font-black text-white">Ti-6Al-4V Grade 5 Titanium</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Material Category</span>
            <span className="text-sm font-bold text-slate-200">Titanium Alloy (Alpha-Beta Aerospace Grade)</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Engineering Match Score</span>
            <span className="text-sm font-black text-cyan-400">98.4%</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Recommendation Confidence</span>
            <span className="text-sm font-black text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              96.8% HIGH CONFIDENCE
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 3: ENGINEERING PROPERTIES */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center gap-2.5 border-b border-slate-800 pb-3">
          <Sliders className="h-5 w-5 text-cyan-400" />
          <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
            Section 3 // Engineering Properties
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          {/* Mechanical Properties */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 font-bold border-b border-slate-800 pb-2">
              <Cpu className="h-4 w-4" />
              <span className="uppercase text-xs">Mechanical Properties</span>
            </div>
            <div className="space-y-1 text-slate-300 font-sans text-xs leading-relaxed pt-1">
              <div>• <strong>Yield Strength:</strong> 910 MPa</div>
              <div>• <strong>Ultimate Tensile Strength (UTS):</strong> 950 MPa</div>
              <div>• <strong>Elastic Modulus:</strong> 114 GPa</div>
              <div>• <strong>Fatigue Limit:</strong> 510 MPa @ 10^7 cycles</div>
              <div>• <strong>Density:</strong> 4.43 g/cm³</div>
            </div>
          </div>

          {/* Thermal Properties */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-amber-400 font-bold border-b border-slate-800 pb-2">
              <Flame className="h-4 w-4" />
              <span className="uppercase text-xs">Thermal Properties</span>
            </div>
            <div className="space-y-1 text-slate-300 font-sans text-xs leading-relaxed pt-1">
              <div>• <strong>Max Continuous Operating Ceiling:</strong> 400 °C</div>
              <div>• <strong>Thermal Conductivity:</strong> 6.7 W/m·K</div>
              <div>• <strong>Thermal Expansion Coeff (CTE):</strong> 8.6 µm/m·°C</div>
              <div>• <strong>Melting Point:</strong> 1,660 °C</div>
            </div>
          </div>

          {/* Manufacturing Properties */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-blue-400 font-bold border-b border-slate-800 pb-2">
              <Wrench className="h-4 w-4" />
              <span className="uppercase text-xs">Manufacturing Properties</span>
            </div>
            <div className="space-y-1 text-slate-300 font-sans text-xs leading-relaxed pt-1">
              <div>• <strong>Additive Manufacturing:</strong> DMLS / SLM Certified</div>
              <div>• <strong>CNC Machinability:</strong> 5-Axis Finish Milling Compatible</div>
              <div>• <strong>Heat Treatment:</strong> Vacuum Stress Relief (700 °C)</div>
            </div>
          </div>

          {/* Standards */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold border-b border-slate-800 pb-2">
              <ShieldCheck className="h-4 w-4" />
              <span className="uppercase text-xs">Standards &amp; Specifications</span>
            </div>
            <div className="space-y-1 text-slate-300 font-sans text-xs leading-relaxed pt-1">
              <div>• <strong>ASTM Specification:</strong> ASTM B265</div>
              <div>• <strong>Aerospace Material Spec:</strong> AMS 4911</div>
              <div>• <strong>International Standard:</strong> ISO 5832-3</div>
              <div>• <strong>Unified Numbering System:</strong> UNS R56400</div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 4: ENGINEERING VERIFICATION */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
              Section 4 // Engineering Verification
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded-md">
            4 / 4 CHECKS VERIFIED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          <div className="bg-emerald-950/30 border border-emerald-800/80 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">Engineering Requirements</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-emerald-300/80 font-sans">
              120 kN static load &amp; 400 °C thermal boundary conditions verified.
            </p>
            <div className="pt-1">
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded uppercase">
                VERIFIED
              </span>
            </div>
          </div>

          <div className="bg-emerald-950/30 border border-emerald-800/80 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">Engineering Evaluation</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-emerald-300/80 font-sans">
              All 5 multi-physics sequential evaluation modules completed.
            </p>
            <div className="pt-1">
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded uppercase">
                VERIFIED
              </span>
            </div>
          </div>

          <div className="bg-emerald-950/30 border border-emerald-800/80 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">Recommendation Approved</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-emerald-300/80 font-sans">
              Signed off by Principal Materials Engineer.
            </p>
            <div className="pt-1">
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded uppercase">
                VERIFIED
              </span>
            </div>
          </div>

          <div className="bg-emerald-950/30 border border-emerald-800/80 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">Package Generated</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="text-[11px] text-emerald-300/80 font-sans">
              Digital Thread package architecture compiled and locked.
            </p>
            <div className="pt-1">
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded uppercase">
                VERIFIED
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 5: DIGITAL THREAD STATUS */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
              Section 5 // Digital Thread Status
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded-md">
            ALL MODULES READY
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          {/* CAD Ready */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white uppercase text-xs">CAD Ready</h3>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded flex items-center gap-1 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                READY
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Parametric boundary reference geometry &amp; candidate material property cards prepared for CAD workspace import.
            </p>
          </div>

          {/* FEA Ready */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white uppercase text-xs">FEA Ready</h3>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded flex items-center gap-1 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                READY
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Boundary load tensors (120 kN static, 400 °C thermal) formatted for finite element solver mesh generation.
            </p>
          </div>

          {/* Engineering Report Ready */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white uppercase text-xs">Engineering Report Ready</h3>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded flex items-center gap-1 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                READY
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Automated compliance certificate, trade-off analysis &amp; justification logs compiled into executive report structure.
            </p>
          </div>

          {/* Knowledge Base Ready */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white uppercase text-xs">Knowledge Base Ready</h3>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded flex items-center gap-1 uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                READY
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
              Material pedigree, provenance records, and AEKB decision logs indexed in enterprise knowledge database.
            </p>
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-blue-950 border border-blue-800 flex items-center justify-center text-cyan-400 shrink-0">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-mono text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <span>Primary Workflow Transition</span>
              <span className="text-[10px] bg-emerald-950 border border-emerald-800 text-emerald-300 px-2 py-0.5 rounded">
                DIGITAL THREAD READY
              </span>
            </h3>
            <p className="text-xs text-slate-400 font-sans">
              Press the primary action button to open the CAD Integration Layer.
            </p>
          </div>
        </div>

        <div className="w-full md:w-auto flex items-center gap-3">
          <button
            type="button"
            onClick={handleCadClick}
            className="w-full md:w-auto px-8 py-3.5 rounded-xl font-mono text-sm font-black uppercase tracking-wider shadow-lg flex items-center justify-center gap-3 transition-all border cursor-pointer shrink-0 bg-[#1565C0] hover:bg-blue-600 text-white border-blue-400/40 active:scale-[0.99]"
          >
            <Box className="h-5 w-5 text-cyan-300" />
            <span>Open CAD Workspace</span>
          </button>
        </div>
      </div>

    </div>
  );
}
