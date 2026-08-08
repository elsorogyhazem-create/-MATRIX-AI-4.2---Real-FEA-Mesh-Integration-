import React, { useState } from "react";
import {
  Box,
  Layers,
  Network,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  FileCode2,
  Sliders,
  Radio,
  Workflow,
  Sparkles,
  AlertCircle,
  ShieldCheck,
  FileText,
  Check,
  Zap,
  FolderArchive,
  Link
} from "lucide-react";

interface CadWorkspaceActivationProps {
  onBackToIntegration?: () => void;
}

interface CadFormatCard {
  id: string;
  name: string;
  ext: string;
  status: string;
  description: string;
}

export default function CadWorkspaceActivation({
  onBackToIntegration
}: CadWorkspaceActivationProps) {
  const [isRegistered, setIsRegistered] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<string>("step");

  const supportedFormats: CadFormatCard[] = [
    {
      id: "step",
      name: "STEP",
      ext: ".step / .stp / AP242",
      status: "READY FOR IMPORT",
      description: "ISO 10303 Product Data Exchange Standard"
    },
    {
      id: "iges",
      name: "IGES",
      ext: ".iges / .igs",
      status: "READY FOR IMPORT",
      description: "Initial Graphics Exchange Specification"
    },
    {
      id: "solidworks",
      name: "SolidWorks Part",
      ext: ".sldprt / .sldasm",
      status: "READY FOR IMPORT",
      description: "Native Dassault Systèmes Geometry Format"
    },
    {
      id: "parasolid",
      name: "Parasolid",
      ext: ".x_t / .x_b",
      status: "READY FOR IMPORT",
      description: "Siemens PLM B-Rep Modeling Kernel"
    },
    {
      id: "stl",
      name: "STL",
      ext: ".stl",
      status: "READY FOR IMPORT",
      description: "Stereolithography Surface Mesh Geometry"
    }
  ];

  const handleRegisterClick = () => {
    setIsRegistered(true);
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 font-sans p-4 md:p-6 lg:p-8 space-y-6 select-none animate-fadeIn">
      
      {/* HEADER SECTION */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-mono font-black px-2.5 py-1 rounded-md uppercase tracking-wider flex items-center gap-1.5">
                <Box className="h-3.5 w-3.5" />
                <span>PHASE 6 // STAGE 2</span>
              </span>
              <span className="text-xs font-mono text-slate-400 font-medium">
                CAD MODEL IMPORT FRAMEWORK // DIGITAL THREAD MODEL REGISTRATION
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-mono font-black text-white tracking-tight uppercase flex items-center gap-3">
              <span>CAD Workspace</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-400 max-w-3xl">
              Digital engineering environment for CAD model registration, Digital Thread linking, and material property mapping.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onBackToIntegration && (
              <button
                type="button"
                onClick={onBackToIntegration}
                className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-mono text-xs px-3.5 py-2 rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-slate-400" />
                <span>Return to CAD Integration Layer</span>
              </button>
            )}

            <div className="bg-slate-900 border border-slate-800 px-4 py-2 rounded-xl flex items-center gap-3 font-mono text-xs">
              <div className="flex flex-col text-right">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Registration State</span>
                <span className={`font-bold flex items-center gap-1.5 ${isRegistered ? "text-emerald-400" : "text-cyan-400"}`}>
                  <Radio className={`h-3.5 w-3.5 ${isRegistered ? "text-emerald-400" : "text-cyan-400"} animate-pulse`} />
                  {isRegistered ? "MODEL REGISTERED" : "READY FOR MODEL REGISTRATION"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* WORKFLOW BREADCRUMB INDICATOR */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-400 pt-1">
          <span className="text-slate-400 font-semibold">Requirements</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-400 font-semibold">AI Evaluation</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-400 font-semibold">Material Rec.</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-400 font-semibold">Engineering Package</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-400 font-semibold">CAD Integration Layer</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-cyan-400 font-bold bg-cyan-950/80 border border-cyan-800/80 px-2.5 py-0.5 rounded shadow-sm">
            CAD Workspace (Active)
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-500 font-semibold">FEA Prep</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-slate-500 font-semibold">Engineering Report</span>
        </div>
      </div>

      {/* SECTION 1: CAD MODEL REGISTRATION PANEL */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Radio className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
              Section 1 // CAD Model Registration Panel
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Model Metadata Registration Interface
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 font-mono text-xs">
          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Model Name</span>
            <span className={`text-xs font-bold ${isRegistered ? "text-white" : "text-amber-400"}`}>
              {isRegistered ? "Sabot 120 mm APFSDS" : "No Model Registered"}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Model ID</span>
            <span className={`text-xs font-bold ${isRegistered ? "text-cyan-400" : "text-slate-500"}`}>
              {isRegistered ? "CAD-MODEL-2026-001" : "PENDING"}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">File Name</span>
            <span className="text-xs font-bold text-slate-300 truncate block">
              {isRegistered ? "sabot_120mm_apfsds.step" : "None Selected"}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">File Format</span>
            <span className="text-xs font-bold text-slate-300">
              {isRegistered ? "STEP AP242" : supportedFormats.find(f => f.id === selectedFormat)?.name || "STEP"}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Upload Status</span>
            <span className={`text-xs font-bold ${isRegistered ? "text-emerald-400" : "text-amber-400"}`}>
              {isRegistered ? "REGISTERED & STAGED" : "STANDBY"}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Registration Status</span>
            <span className={`text-xs font-bold ${isRegistered ? "text-emerald-400" : "text-amber-400"}`}>
              {isRegistered ? "REGISTERED" : "NOT REGISTERED"}
            </span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Digital Thread Link</span>
            <span className={`text-xs font-bold flex items-center gap-1 ${isRegistered ? "text-emerald-400" : "text-cyan-400"}`}>
              <Link className="h-3 w-3" />
              {isRegistered ? "CONNECTED" : "READY"}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 2: SUPPORTED CAD FORMATS */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <FolderArchive className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
              Section 2 // Supported CAD Formats
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Format Compatibility Matrix
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 font-mono text-xs">
          {supportedFormats.map((format) => {
            const isSelected = selectedFormat === format.id;
            return (
              <div
                key={format.id}
                onClick={() => setSelectedFormat(format.id)}
                className={`rounded-xl p-4 space-y-3 cursor-pointer transition-all border ${
                  isSelected
                    ? "bg-cyan-950/40 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/50"
                    : "bg-slate-900/90 border-slate-800 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">{format.name}</span>
                  <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {format.status}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 font-sans">
                  {format.description}
                </div>

                <div className="text-[10px] text-cyan-300 font-mono pt-2 border-t border-slate-800">
                  Extension: {format.ext}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 3: MODEL REGISTRATION WORKFLOW */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Workflow className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
              Section 3 // Model Registration Workflow
            </h2>
          </div>
          <span className="text-xs font-mono text-cyan-400 font-bold bg-cyan-950 border border-cyan-800 px-2.5 py-0.5 rounded">
            STAGE: MODEL REGISTRATION
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 font-mono text-xs">
          {/* Step 1 */}
          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-2">
            <span className="text-[10px] text-cyan-400 font-bold uppercase block">STEP 01</span>
            <h3 className="font-bold text-white text-xs">CAD File Selected</h3>
            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded inline-block">
              COMPLETE
            </span>
          </div>

          {/* Step 2 - Highlighted Stage */}
          <div className={`p-3.5 rounded-xl space-y-2 border transition-all ${
            isRegistered
              ? "bg-emerald-950/40 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/50"
              : "bg-cyan-950/60 border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/50"
          }`}>
            <span className="text-[10px] text-cyan-300 font-bold uppercase block">STEP 02 // CURRENT</span>
            <h3 className="font-bold text-white text-xs">Model Registered</h3>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded inline-block ${
              isRegistered
                ? "text-emerald-300 bg-emerald-950 border border-emerald-700"
                : "text-cyan-300 bg-cyan-950 border border-cyan-700 animate-pulse"
            }`}>
              {isRegistered ? "REGISTERED" : "ACTIVE REGISTRATION"}
            </span>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-2">
            <span className="text-[10px] text-cyan-400 font-bold uppercase block">STEP 03</span>
            <h3 className="font-bold text-white text-xs">Digital Thread Linked</h3>
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded inline-block ${
              isRegistered
                ? "text-emerald-400 bg-emerald-950 border border-emerald-800"
                : "text-slate-400 bg-slate-800 border border-slate-700"
            }`}>
              {isRegistered ? "CONNECTED" : "READY"}
            </span>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-2">
            <span className="text-[10px] text-cyan-400 font-bold uppercase block">STEP 04</span>
            <h3 className="font-bold text-white text-xs">Material Assigned</h3>
            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded inline-block">
              READY (Ti-6Al-4V)
            </span>
          </div>

          {/* Step 5 */}
          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-2">
            <span className="text-[10px] text-cyan-400 font-bold uppercase block">STEP 05</span>
            <h3 className="font-bold text-white text-xs">Geometry Analysis Ready</h3>
            <span className="text-[9px] font-bold text-slate-400 bg-slate-800 border border-slate-700 px-2 py-0.5 rounded inline-block">
              PENDING (STAGE 3)
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 4: DIGITAL THREAD MODEL OBJECT */}
      <div className="bg-[#0F172A] border border-cyan-500/50 rounded-2xl p-6 space-y-4 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Network className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
              Section 4 // Digital Thread Model Object
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            OBJECT STRUCTURE READY
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 font-mono text-xs">
          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">CAD Model ID</span>
            <span className="text-xs font-bold text-cyan-400">CAD-MODEL-2026-001</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Linked Project ID</span>
            <span className="text-xs font-bold text-white">PRJ-AERO-TURBINE-001</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Linked Package ID</span>
            <span className="text-xs font-bold text-emerald-400">PKG-ENG-2026-9941</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Digital Thread ID</span>
            <span className="text-xs font-bold text-cyan-300">DT-HEX-99420-AERO</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Assigned Material</span>
            <span className="text-xs font-bold text-white truncate block">Ti-6Al-4V Grade 5</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Registration Date</span>
            <span className="text-xs font-bold text-slate-300">2026-07-28</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-3.5 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Model Status</span>
            <span className={`text-xs font-bold ${isRegistered ? "text-emerald-400" : "text-amber-400"}`}>
              {isRegistered ? "REGISTERED" : "PENDING"}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 5: ENGINEERING MODEL STATUS */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
              Section 5 // Engineering Model Status
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            System Integration Readiness
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 font-mono text-xs">
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">CAD File</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                isRegistered
                  ? "text-emerald-400 bg-emerald-950 border border-emerald-800"
                  : "text-amber-400 bg-amber-950 border border-amber-800"
              }`}>
                {isRegistered ? "REGISTERED" : "PENDING"}
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-sans">
              {isRegistered ? "Model payload registered in Digital Thread." : "Awaiting model registration."}
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">Digital Thread Link</span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded">
                CONNECTED
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-sans">Bi-directional metadata thread active.</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">Material Mapping</span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded">
                READY
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-sans">Ti-6Al-4V Grade 5 property cards bound.</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">Geometry Processing</span>
              <span className="text-[10px] font-bold text-amber-400 bg-amber-950 border border-amber-800 px-2 py-0.5 rounded">
                PENDING
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-sans">B-Rep parsing deferred to Stage 3.</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase text-xs">FEA Preparation</span>
              <span className="text-[10px] font-bold text-amber-400 bg-amber-950 border border-amber-800 px-2 py-0.5 rounded">
                PENDING
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-sans">Mesh boundary generation queued.</p>
          </div>
        </div>
      </div>

      {/* SECTION 7: DEMO MODEL PREPARATION */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            <h2 className="font-mono text-sm font-black text-white uppercase tracking-wider">
              Section 7 // Demonstration Model Preparation
            </h2>
          </div>
          <span className="text-xs font-mono text-amber-400 bg-amber-950/80 border border-amber-800 px-2.5 py-0.5 rounded font-bold">
            FUTURE CAD DEMONSTRATION MODEL
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-xs">
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Model Name</span>
            <span className="text-sm font-bold text-white">Sabot 120 mm APFSDS</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Assigned Material</span>
            <span className="text-sm font-bold text-cyan-300">Ti-6Al-4V Grade 5 Titanium</span>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Demonstration Status</span>
            <span className="text-xs font-bold text-amber-400 bg-amber-950/80 border border-amber-800/80 px-2 py-0.5 rounded inline-block">
              Future CAD Demonstration Model
            </span>
          </div>
        </div>

        <p className="text-xs text-slate-400 font-sans bg-slate-900/80 border border-slate-800 p-3 rounded-lg">
          <strong className="text-cyan-400 font-mono">Demonstration Container: </strong>
          The Sabot 120 mm APFSDS aerospace component object structure is initialized. Geometry rendering, surface mesh extraction, and STEP topological parsing will be activated in Stage 3.
        </p>
      </div>

      {/* SECTION 6: PRIMARY ACTION */}
      <div className="bg-[#0F172A] border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-cyan-950 border border-cyan-800 flex items-center justify-center text-cyan-400 shrink-0">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-mono text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <span>Primary CAD Registration Gateway</span>
              <span className="text-[10px] bg-cyan-950 border border-cyan-800 text-cyan-300 px-2 py-0.5 rounded">
                PHASE 6 STAGE 2 ARCHITECTURE
              </span>
            </h3>
            <p className="text-xs text-slate-400 font-sans">
              {isRegistered
                ? "CAD Model CAD-MODEL-2026-001 successfully registered into the Digital Thread."
                : "Register CAD model metadata and create Digital Thread model object."}
            </p>
          </div>
        </div>

        <div className="w-full md:w-auto flex items-center gap-3">
          <button
            type="button"
            onClick={handleRegisterClick}
            className={`w-full md:w-auto px-8 py-3.5 rounded-xl font-mono text-sm font-black uppercase tracking-wider shadow-lg flex items-center justify-center gap-3 transition-all border cursor-pointer shrink-0 ${
              isRegistered
                ? "bg-emerald-950 text-emerald-300 border-emerald-600"
                : "bg-[#1565C0] hover:bg-blue-600 text-white border-blue-400/40 active:scale-[0.99]"
            }`}
          >
            {isRegistered ? (
              <>
                <Check className="h-5 w-5 text-emerald-400" />
                <span>CAD Model Registered</span>
              </>
            ) : (
              <>
                <Box className="h-5 w-5 text-cyan-300" />
                <span>Register CAD Model</span>
              </>
            )}
          </button>
        </div>
      </div>

      {isRegistered && (
        <div className="bg-emerald-950/50 border border-emerald-800 rounded-xl p-4 flex items-center gap-3 text-emerald-200 text-xs font-mono animate-fadeIn">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <div>
            <strong className="block text-emerald-300">MODEL REGISTRATION SUCCESSFUL:</strong>
            CAD Model object CAD-MODEL-2026-001 (Sabot 120 mm APFSDS) linked to Digital Thread ID DT-HEX-99420-AERO and Engineering Package PKG-ENG-2026-9941.
          </div>
        </div>
      )}

    </div>
  );
}
