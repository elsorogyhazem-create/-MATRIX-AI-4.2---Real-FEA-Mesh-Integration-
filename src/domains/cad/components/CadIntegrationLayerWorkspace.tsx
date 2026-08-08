import React, { useState } from "react";
import CadWorkspaceActivation from "./CadWorkspaceActivation";
import {
  Layers,
  Box,
  Network,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Sliders,
  Sparkles,
  Check,
  Zap,
  Radio,
  FileCode2,
  Workflow
} from "lucide-react";

interface CadPlatform {
  id: string;
  name: string;
  status: string;
  connectionType: string;
  capability: string;
  vendor: string;
}

interface CadIntegrationLayerWorkspaceProps {
  onBackToPackage?: () => void;
  onLaunchCadWorkspace?: () => void;
}

export default function CadIntegrationLayerWorkspace({
  onBackToPackage,
  onLaunchCadWorkspace
}: CadIntegrationLayerWorkspaceProps) {
  const [cadLaunched, setCadLaunched] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string>("nx");

  const cadPlatforms: CadPlatform[] = [
    {
      id: "nx",
      name: "Siemens NX",
      status: "READY FOR CONNECTION",
      connectionType: "Direct OpenAPI / Native JT & STEP-AP242",
      capability: "Full Parametric Geometry & Material Cards",
      vendor: "Siemens Digital Industries"
    },
    {
      id: "solidworks",
      name: "SolidWorks",
      status: "READY FOR CONNECTION",
      connectionType: "Direct API Link / SLDPRT & STEP",
      capability: "Bi-directional Material Property Sync",
      vendor: "Dassault Systèmes"
    },
    {
      id: "catia",
      name: "CATIA",
      status: "READY FOR CONNECTION",
      connectionType: "Dassault 3DEXPERIENCE Connector",
      capability: "Aero Structural & Composite Laminates",
      vendor: "Dassault Systèmes"
    },
    {
      id: "creo",
      name: "Creo",
      status: "READY FOR CONNECTION",
      connectionType: "PTC Creo Toolkit API",
      capability: "Parametric Model & Load Boundary Link",
      vendor: "PTC"
    },
    {
      id: "fusion360",
      name: "Fusion 360",
      status: "READY FOR CONNECTION",
      connectionType: "Autodesk Cloud API / Fusion Connector",
      capability: "Direct Cloud Mesh & Material Schema",
      vendor: "Autodesk"
    }
  ];

  const handleLaunchClick = () => {
    setCadLaunched(true);
    if (onLaunchCadWorkspace) {
      onLaunchCadWorkspace();
    }
  };

  if (cadLaunched) {
    return (
      <CadWorkspaceActivation
        onBackToIntegration={() => setCadLaunched(false)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#0B2D5C] font-sans p-4 md:p-5 lg:p-6 space-y-4 select-none animate-fadeIn">
      
      {/* HEADER SECTION — compact, unified light theme, title + real status only */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-[#E3DFD3] pb-3">
          <h1 className="text-xl font-mono font-bold text-[#0B2D5C] tracking-tight flex items-center gap-2">
            <Box className="h-5 w-5 text-[#0B2D5C]" />
            <span>CAD Integration Layer</span>
          </h1>

          <div className="flex items-center gap-3 shrink-0">
            {onBackToPackage && (
              <button
                type="button"
                onClick={onBackToPackage}
                className="bg-white hover:bg-[#FAF8F3] border border-[#E3DFD3] hover:border-[#0B2D5C] text-[#0B2D5C] font-mono text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#0B2D5C]" />
                <span>Return to Engineering Package</span>
              </button>
            )}

            <div className="bg-[#FAF8F3] border border-[#E3DFD3] px-3 py-1.5 rounded-lg flex items-center gap-2 font-mono text-xs">
              <div className="flex flex-col text-right">
                <span className="text-[9px] text-[#4A5568] font-bold uppercase">Integration Status</span>
                <span className="text-[#0B2D5C] font-bold flex items-center gap-1.5">
                  <Radio className="h-3.5 w-3.5 text-emerald-600 animate-pulse" />
                  CAD BRIDGE ACTIVE
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* WORKFLOW BREADCRUMB INDICATOR */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#4A5568] pt-1">
          <span className="text-[#4A5568] font-semibold">STAGE 03: Multi-Physics Evaluation</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-[#4A5568] font-semibold">STAGE 04: Engineering Recommendation</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-[#4A5568] font-semibold">STAGE 05: Engineering Package</span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-[#0B2D5C] font-bold bg-[#FAF8F3] border border-[#E3DFD3] px-2.5 py-0.5 rounded">
            STAGE 06: CAD Integration Layer (Active)
          </span>
          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
          <span className="text-[#4A5568] font-semibold">CAD Workspace</span>
        </div>
      </div>

      {/* SECTION 1: CAD CONNECTION CENTER */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
          <div className="flex items-center gap-2.5">
            <Radio className="h-5 w-5 text-[#0B2D5C]" />
            <h2 className="font-mono text-sm font-black text-[#0B2D5C] uppercase tracking-wider">
              Section 1 // CAD Connection Center
            </h2>
          </div>
          <span className="text-xs font-mono text-[#4A5568]">
            Select CAD Platform for Integration
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 font-mono text-xs">
          {cadPlatforms.map((platform) => {
            const isSelected = selectedPlatform === platform.id;
            return (
              <div
                key={platform.id}
                onClick={() => setSelectedPlatform(platform.id)}
                className={`rounded-xl p-4 space-y-3 cursor-pointer transition-all border ${
                  isSelected
                    ? "bg-[#C9992A]/10 border-[#C9992A] shadow-[0_0_10px_rgba(201,153,42,0.15)] ring-1 ring-[#C9992A]/40"
                    : "bg-white/90 border-[#E3DFD3] hover:border-[#E3DFD3] hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-[#4A5568] font-bold uppercase">{platform.vendor}</span>
                  <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {platform.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0B2D5C] font-mono">{platform.name}</h3>
                </div>

                <div className="space-y-1.5 text-[11px] pt-2 border-t border-[#E3DFD3]/80">
                  <div>
                    <span className="text-[#4A5568] block text-[10px] uppercase">Connection Type:</span>
                    <span className="text-[#4A5568] font-sans font-medium">{platform.connectionType}</span>
                  </div>
                  <div>
                    <span className="text-[#4A5568] block text-[10px] uppercase">Exchange Capability:</span>
                    <span className="text-[#4A5568] font-sans font-medium">{platform.capability}</span>
                  </div>
                </div>

                {isSelected && (
                  <div className="pt-2 text-[10px] text-[#0B2D5C] font-bold flex items-center justify-between">
                    <span>SELECTED TARGET PLATFORM</span>
                    <Check className="h-3.5 w-3.5 text-[#0B2D5C]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 2: ENGINEERING PACKAGE LINK */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 space-y-3 shadow-xs">
        <div className="flex items-center gap-2.5 border-b border-[#E3DFD3] pb-3">
          <FileCode2 className="h-5 w-5 text-[#0B2D5C]" />
          <h2 className="font-mono text-sm font-black text-[#0B2D5C] uppercase tracking-wider">
            Section 2 // Engineering Package Link
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 font-mono text-xs">
          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-[#4A5568] font-bold uppercase block">Package ID</span>
            <span className="text-sm font-bold text-emerald-400">PKG-ENG-2026-9941</span>
          </div>

          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-[#4A5568] font-bold uppercase block">Digital Thread ID</span>
            <span className="text-sm font-bold text-[#0B2D5C]">DT-HEX-99420-AERO</span>
          </div>

          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-[#4A5568] font-bold uppercase block">Material Assigned</span>
            <span className="text-sm font-bold text-[#0B2D5C]">Ti-6Al-4V Grade 5 Titanium</span>
          </div>

          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-1 col-span-1 sm:col-span-2 lg:col-span-1">
            <span className="text-[10px] text-[#4A5568] font-bold uppercase block">Material Properties Available</span>
            <span className="text-xs font-bold text-[#4A5568]">Yield 910 MPa | UTS 950 MPa | CTE 8.6 | Density 4.43 g/cm³</span>
          </div>

          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-1">
            <span className="text-[10px] text-[#4A5568] font-bold uppercase block">CAD Transfer Status</span>
            <span className="text-sm font-bold text-[#0B2D5C] flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#0B2D5C]" />
              READY FOR DISPATCH
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 3: CAD WORKFLOW PREPARATION */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
          <div className="flex items-center gap-2.5">
            <Workflow className="h-5 w-5 text-[#0B2D5C]" />
            <h2 className="font-mono text-sm font-black text-[#0B2D5C] uppercase tracking-wider">
              Section 3 // CAD Workflow Preparation
            </h2>
          </div>
          <span className="text-xs font-mono text-amber-400 bg-amber-950/80 border border-amber-800 px-3 py-1 rounded-md font-bold">
            PREPARATION ARCHITECTURE ONLY
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 font-mono text-xs">
          {/* Step 1 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-3.5 rounded-xl space-y-2 relative">
            <span className="text-[10px] text-[#0B2D5C] font-bold uppercase block">STEP 01</span>
            <h3 className="font-bold text-[#0B2D5C] text-xs">Engineering Package</h3>
            <p className="text-[10px] text-[#4A5568] font-sans">Material &amp; load specs compiled.</p>
            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded inline-block">
              COMPLETE
            </span>
          </div>

          {/* Step 2 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-3.5 rounded-xl space-y-2 relative">
            <span className="text-[10px] text-[#0B2D5C] font-bold uppercase block">STEP 02</span>
            <h3 className="font-bold text-[#0B2D5C] text-xs">CAD Initialization</h3>
            <p className="text-[10px] text-[#4A5568] font-sans">Target CAD environment handshaking.</p>
            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded inline-block">
              READY
            </span>
          </div>

          {/* Step 3 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-3.5 rounded-xl space-y-2 relative">
            <span className="text-[10px] text-[#0B2D5C] font-bold uppercase block">STEP 03</span>
            <h3 className="font-bold text-[#0B2D5C] text-xs">Geometry Import</h3>
            <p className="text-[10px] text-[#4A5568] font-sans">Parametric surface boundary mapping.</p>
            <span className="text-[9px] font-bold text-[#4A5568] bg-slate-100 border border-[#E3DFD3] px-2 py-0.5 rounded inline-block">
              PREPARED
            </span>
          </div>

          {/* Step 4 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-3.5 rounded-xl space-y-2 relative">
            <span className="text-[10px] text-[#0B2D5C] font-bold uppercase block">STEP 04</span>
            <h3 className="font-bold text-[#0B2D5C] text-xs">Feature Recognition</h3>
            <p className="text-[10px] text-[#4A5568] font-sans">Automated hole &amp; boss identification.</p>
            <span className="text-[9px] font-bold text-[#4A5568] bg-slate-100 border border-[#E3DFD3] px-2 py-0.5 rounded inline-block">
              PREPARED
            </span>
          </div>

          {/* Step 5 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-3.5 rounded-xl space-y-2 relative">
            <span className="text-[10px] text-[#0B2D5C] font-bold uppercase block">STEP 05</span>
            <h3 className="font-bold text-[#0B2D5C] text-xs">Material Assignment</h3>
            <p className="text-[10px] text-[#4A5568] font-sans">Ti-6Al-4V Grade 5 property sync.</p>
            <span className="text-[9px] font-bold text-[#4A5568] bg-slate-100 border border-[#E3DFD3] px-2 py-0.5 rounded inline-block">
              PREPARED
            </span>
          </div>

          {/* Step 6 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-3.5 rounded-xl space-y-2 relative">
            <span className="text-[10px] text-[#0B2D5C] font-bold uppercase block">STEP 06</span>
            <h3 className="font-bold text-[#0B2D5C] text-xs">FEA Preparation</h3>
            <p className="text-[10px] text-[#4A5568] font-sans">Solver load &amp; mesh boundary export.</p>
            <span className="text-[9px] font-bold text-[#4A5568] bg-slate-100 border border-[#E3DFD3] px-2 py-0.5 rounded inline-block">
              PREPARED
            </span>
          </div>
        </div>

        <div className="text-xs text-[#4A5568] font-sans bg-white/80 border border-[#E3DFD3] p-3 rounded-lg">
          <strong className="text-amber-400 font-mono">Workflow Notice: </strong>
          Workflow preparation active. Geometric processing and feature recognition functions are deferred to the CAD Workspace session.
        </div>
      </div>

      {/* SECTION 4: DIGITAL THREAD STATUS */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 space-y-3 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
          <div className="flex items-center gap-2.5">
            <Network className="h-5 w-5 text-[#0B2D5C]" />
            <h2 className="font-mono text-sm font-black text-[#0B2D5C] uppercase tracking-wider">
              Section 4 // Digital Thread Status
            </h2>
          </div>
          <span className="text-xs font-mono font-bold text-[#0B2D5C] bg-[#FAF8F3] border border-[#E3DFD3] px-3 py-1 rounded-md">
            THREAD STATUS CONNECTED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          {/* Status Card 1 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#0B2D5C] uppercase text-xs">Engineering Package Connected</h3>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded flex items-center gap-1 uppercase">
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                CONNECTED
              </span>
            </div>
            <p className="text-[11px] text-[#4A5568] font-sans leading-relaxed">
              Material selection sign-off and verification records linked to PKG-ENG-2026-9941.
            </p>
          </div>

          {/* Status Card 2 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#0B2D5C] uppercase text-xs">CAD Interface Initialized</h3>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded flex items-center gap-1 uppercase">
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                READY
              </span>
            </div>
            <p className="text-[11px] text-[#4A5568] font-sans leading-relaxed">
              OpenAPI communication pipeline initialized for {cadPlatforms.find(p => p.id === selectedPlatform)?.name || "Target CAD"}.
            </p>
          </div>

          {/* Status Card 3 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#0B2D5C] uppercase text-xs">Material Transfer</h3>
              <span className="text-[10px] font-black text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded flex items-center gap-1 uppercase">
                <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                READY
              </span>
            </div>
            <p className="text-[11px] text-[#4A5568] font-sans leading-relaxed">
              Ti-6Al-4V Grade 5 constitutive laws and physical constants formatted for CAD material library export.
            </p>
          </div>

          {/* Status Card 4 */}
          <div className="bg-white/90 border border-[#E3DFD3] p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#0B2D5C] uppercase text-xs">Geometry Processing</h3>
              <span className="text-[10px] font-black text-amber-400 bg-amber-950 border border-amber-800 px-2.5 py-0.5 rounded flex items-center gap-1 uppercase">
                <Clock className="h-3 w-3 text-amber-400" />
                PENDING
              </span>
            </div>
            <p className="text-[11px] text-[#4A5568] font-sans leading-relaxed">
              Geometric feature recognition and B-Rep surface topology parsing queued for CAD Workspace session.
            </p>
          </div>
        </div>
      </div>

      {/* PRIMARY ACTION BAR */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-3.5 shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#0B2D5C]/10 border border-[#0B2D5C]/30 flex items-center justify-center text-[#0B2D5C] shrink-0">
            <Box className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-mono text-sm font-black text-[#0B2D5C] uppercase tracking-wider flex items-center gap-2">
              <span>Primary CAD Launch Trigger</span>
              <span className="text-[10px] bg-[#FAF8F3] border border-[#E3DFD3] text-[#0B2D5C] px-2 py-0.5 rounded">
                STAGE 2 ARCHITECTURE
              </span>
            </h3>
            <p className="text-xs text-[#4A5568] font-sans">
              {cadLaunched
                ? "CAD Workspace launched. Redirecting to primary CAD modeling environment."
                : `Launch CAD Workspace targeting ${cadPlatforms.find(p => p.id === selectedPlatform)?.name}.`}
            </p>
          </div>
        </div>

        <div className="w-full md:w-auto flex items-center gap-3">
          <button
            type="button"
            onClick={handleLaunchClick}
            className={`w-full md:w-auto px-8 py-3.5 rounded-xl font-mono text-sm font-black uppercase tracking-wider shadow-lg flex items-center justify-center gap-3 transition-all border cursor-pointer shrink-0 ${
              cadLaunched
                ? "bg-emerald-950 text-emerald-300 border-emerald-600"
                : "bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] border-[#C9992A] active:scale-[0.99]"
            }`}
          >
            {cadLaunched ? (
              <>
                <Check className="h-5 w-5 text-emerald-400" />
                <span>CAD Workspace Launched</span>
              </>
            ) : (
              <>
                <Box className="h-5 w-5 text-[#0B2D5C]" />
                <span>Launch CAD Workspace</span>
              </>
            )}
          </button>
        </div>
      </div>

    </div>
  );
}
