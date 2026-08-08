/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  FileCode,
  CheckCircle2,
  Lock,
  Box,
  Layers,
  Activity,
  ShieldCheck,
  FileCheck,
  Cpu,
  Database,
  ArrowRight,
  RefreshCw,
  Workflow,
  Globe,
  CpuIcon,
  Check,
  Layers3,
  Monitor,
  Zap
} from "lucide-react";
import type { NavigateHandler } from "../../../shared/navigation";

interface MultiCadImportWorkspaceProps {
  onNavigate?: NavigateHandler;
  selectedMaterialId?: string;
}

interface CadPlatform {
  name: string;
  vendor: string;
  extension: string;
  category: "NEUTRAL" | "NATIVE" | "AUTOCAD";
  modelType: "Part" | "Assembly" | "Drawing";
  exampleFile: string;
}

export default function MultiCadImportWorkspace({
  onNavigate,
  selectedMaterialId = "ti-6al-4v"
}: MultiCadImportWorkspaceProps) {
  const cadPlatforms: CadPlatform[] = [
    // NEUTRAL CAD
    { name: "STEP AP203", vendor: "ISO 10303-203", extension: ".step .stp", category: "NEUTRAL", modelType: "Part", exampleFile: "Avionics_Chassis_AP203.stp" },
    { name: "STEP AP214", vendor: "ISO 10303-214", extension: ".step .stp", category: "NEUTRAL", modelType: "Assembly", exampleFile: "Turbine_Housing_AP214.stp" },
    { name: "STEP AP242", vendor: "ISO 10303-242", extension: ".step .stp", category: "NEUTRAL", modelType: "Assembly", exampleFile: "Flight_Control_Unit_AP242.stp" },
    { name: "IGES", vendor: "ANSI Y14.26M", extension: ".igs .iges", category: "NEUTRAL", modelType: "Part", exampleFile: "Wing_Spars_Boundary.iges" },
    { name: "Parasolid", vendor: "Siemens PLM", extension: ".x_t .x_b", category: "NEUTRAL", modelType: "Part", exampleFile: "Bracket_Assembly_X_T.x_t" },
    { name: "JT Open", vendor: "ISO 14306", extension: ".jt", category: "NEUTRAL", modelType: "Assembly", exampleFile: "Landing_Gear_Assembly.jt" },
    { name: "STL", vendor: "3D Systems", extension: ".stl", category: "NEUTRAL", modelType: "Part", exampleFile: "Implant_Mesh_HighRes.stl" },
    { name: "DXF", vendor: "Autodesk", extension: ".dxf", category: "NEUTRAL", modelType: "Drawing", exampleFile: "Enclosure_Cutout_Profile.dxf" },

    // NATIVE CAD
    { name: "Siemens NX", vendor: "Siemens Digital Industries", extension: ".prt", category: "NATIVE", modelType: "Assembly", exampleFile: "NX_Engine_Manifold_v12.prt" },
    { name: "SolidWorks Part", vendor: "Dassault Systèmes", extension: ".sldprt", category: "NATIVE", modelType: "Part", exampleFile: "SW_Structural_Rib_7075.sldprt" },
    { name: "SolidWorks Assembly", vendor: "Dassault Systèmes", extension: ".sldasm", category: "NATIVE", modelType: "Assembly", exampleFile: "SW_Avionics_Rack_Main.sldasm" },
    { name: "CATIA V5 Part", vendor: "Dassault Systèmes", extension: ".CATPart", category: "NATIVE", modelType: "Part", exampleFile: "CATIA_Airframe_Bulkhead.CATPart" },
    { name: "CATIA V5 Assembly", vendor: "Dassault Systèmes", extension: ".CATProduct", category: "NATIVE", modelType: "Assembly", exampleFile: "CATIA_Wing_Structure.CATProduct" },
    { name: "PTC Creo", vendor: "PTC Inc.", extension: ".prt", category: "NATIVE", modelType: "Part", exampleFile: "Creo_Hypersonic_Nozzle.prt" },
    { name: "Autodesk Inventor", vendor: "Autodesk", extension: ".ipt", category: "NATIVE", modelType: "Part", exampleFile: "INV_Actuator_Piston.ipt" },
    { name: "Autodesk Inventor Assembly", vendor: "Autodesk", extension: ".iam", category: "NATIVE", modelType: "Assembly", exampleFile: "INV_Gimbal_Assembly.iam" },
    { name: "Autodesk Fusion 360", vendor: "Autodesk", extension: ".f3d", category: "NATIVE", modelType: "Part", exampleFile: "F3D_Generative_Mount.f3d" },
    { name: "Solid Edge", vendor: "Siemens", extension: ".par", category: "NATIVE", modelType: "Part", exampleFile: "SE_Titanium_Hinge.par" },
    { name: "Rhino", vendor: "Robert McNeel", extension: ".3dm", category: "NATIVE", modelType: "Part", exampleFile: "Rhino_Aerodynamic_Shell.3dm" },

    // AUTODESK AUTOCAD
    { name: "DWG Drawing", vendor: "Autodesk", extension: ".dwg", category: "AUTOCAD", modelType: "Drawing", exampleFile: "Master_Factory_Layout_2026.dwg" },
    { name: "DXF Drawing", vendor: "Autodesk", extension: ".dxf", category: "AUTOCAD", modelType: "Drawing", exampleFile: "Sheet_Metal_Pattern_Standard.dxf" },
    { name: "AutoCAD Mechanical", vendor: "Autodesk", extension: ".dwg", category: "AUTOCAD", modelType: "Drawing", exampleFile: "Mech_Tolerance_Schematic.dwg" }
  ];

  const [selectedPlatform, setSelectedPlatform] = useState<CadPlatform>(cadPlatforms[2]); // Default STEP AP242
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [importStatus, setImportStatus] = useState<"VALIDATED" | "INDEXING">("VALIDATED");
  const [timestamp, setTimestamp] = useState<string>(
    new Date().toLocaleTimeString() + " - " + new Date().toLocaleDateString()
  );

  const handleSelectPlatform = (platform: CadPlatform) => {
    setSelectedPlatform(platform);
    setImportStatus("INDEXING");
    setIsValidating(true);
    setTimeout(() => {
      setImportStatus("VALIDATED");
      setIsValidating(false);
      setTimestamp(new Date().toLocaleTimeString() + " - " + new Date().toLocaleDateString());
    }, 600);
  };

  const handleImportCadModel = () => {
    setImportStatus("INDEXING");
    setIsValidating(true);
    setTimeout(() => {
      setImportStatus("VALIDATED");
      setIsValidating(false);
      setTimestamp(new Date().toLocaleTimeString() + " - " + new Date().toLocaleDateString());
    }, 800);
  };

  const handleValidateMetadata = () => {
    setIsValidating(true);
    setTimeout(() => {
      setIsValidating(false);
      setTimestamp(new Date().toLocaleTimeString() + " - " + new Date().toLocaleDateString());
    }, 900);
  };

  const handleContinueWorkflow = () => {
    if (onNavigate) {
      onNavigate("ai-evaluation-workspace", selectedMaterialId);
    }
  };

  const workflowStages = [
    "Import CAD Model",
    "Identify CAD Platform",
    "Validate Metadata",
    "Create Digital Twin",
    "Material Assignment",
    "Engineering Evaluation",
    "Decision Engine",
    "Engineering Package",
    "Engineering Report"
  ];

  return (
    <div className="w-full min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans p-4 sm:p-6 lg:p-8 space-y-6">
      
      {/* HEADER */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 bg-[#1565C0] text-white font-mono text-xs font-bold rounded-md flex items-center gap-1.5 shadow-2xs">
                <Globe className="h-3.5 w-3.5 text-blue-200" />
                ENTERPRISE MULTI-CAD ENGINE
              </span>
              <span className="px-3 py-1 bg-slate-100 border border-slate-200 text-slate-700 font-mono text-xs font-bold rounded-md">
                VERSION: V3.5 ENTERPRISE
              </span>
              <span className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-xs font-bold rounded-md flex items-center gap-1.5 font-mono">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                20+ CAD PLATFORMS SUPPORTED
              </span>
            </div>

            <div className="pt-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#0F172A] tracking-tight font-sans">
                Enterprise Multi-CAD Import &amp; Metadata Validation Engine
              </h1>
              <p className="text-sm text-slate-600 font-sans mt-1 max-w-3xl">
                Universal CAD interoperability engine. Normalizes models from Siemens NX, CATIA, SolidWorks, Creo, Inventor, AutoCAD, and Neutral STEP/IGES/Parasolid into a single unified Digital Thread Object.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4 shrink-0">
            <div className="space-y-0.5 text-left w-full sm:w-auto">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">
                Interoperability Status
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-mono text-xs font-bold uppercase bg-emerald-600 text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                VERIFIED &amp; UNIFIED
              </span>
            </div>
            <div className="h-8 w-px bg-slate-200 hidden sm:block" />
            <div className="space-y-0.5 text-left w-full sm:w-auto">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block font-bold">
                Digital Thread Key
              </span>
              <span className="font-mono text-xs font-bold text-slate-800 bg-white border border-slate-200 px-2.5 py-1 rounded-md block">
                DT-8849-APFSDS-V3.5
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 7: EXECUTIVE DASHBOARD */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
        <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Overall Validation
          </span>
          <div className="text-2xl font-black text-[#1565C0] font-mono">
            100%
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block font-semibold flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" /> All Rules Passed
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Supported CAD Platforms
          </span>
          <div className="text-2xl font-black text-emerald-600 font-mono">
            READY
          </div>
          <span className="text-[11px] text-slate-500 font-mono block">
            22 Native &amp; Neutral CADs
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Digital Thread Integrity
          </span>
          <div className="text-2xl font-black text-emerald-600 font-mono">
            100%
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block font-bold">
            CONNECTED &amp; SIGNED
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Engineering Workflow
          </span>
          <div className="text-2xl font-black text-emerald-600 font-mono uppercase">
            READY
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block font-semibold">
            Unified Thread Ready
          </span>
        </div>

        <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-2xs space-y-1 col-span-2 sm:col-span-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Enterprise Interoperability
          </span>
          <div className="text-2xl font-black text-blue-700 font-mono uppercase">
            VERIFIED
          </div>
          <span className="text-[11px] text-blue-700 font-mono block font-semibold">
            Standard Normalized
          </span>
        </div>
      </div>

      {/* SECTION 6: UNIFIED ENGINEERING WORKFLOW PIPELINE */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
          <h2 className="text-sm font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
            <Workflow className="h-4 w-4 text-[#1565C0]" />
            Unified Engineering Workflow &mdash; Current Stage: Metadata Validation
          </h2>
          <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
            STAGE 03 / 09
          </span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2 pt-1">
          {workflowStages.map((stageName, idx) => {
            const isCurrent = idx === 2; // Validate Metadata
            const isPast = idx < 2;
            return (
              <div
                key={stageName}
                className={`p-2 rounded-lg border text-center transition-all ${
                  isCurrent
                    ? "bg-blue-600 text-white border-blue-700 shadow-sm ring-2 ring-blue-500/30"
                    : isPast
                    ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                    : "bg-slate-50 text-slate-400 border-slate-200"
                }`}
              >
                <span className="text-[8px] font-mono block font-bold opacity-80 uppercase">
                  0{idx + 1}
                </span>
                <span className="text-[10px] font-sans font-bold block leading-tight mt-0.5 truncate">
                  {stageName}
                </span>
                <span className="text-[8px] font-mono block mt-1 font-semibold uppercase">
                  {isCurrent ? "CURRENT" : isPast ? "PASS" : "WAITING"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION 1: MULTI-CAD IMPORT CENTER */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#D0D7DE] pb-3">
          <div>
            <h2 className="text-sm font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
              <Globe className="h-4.5 w-4.5 text-[#1565C0]" />
              Section 1: Multi-CAD Import Center (Select Origin Platform)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any commercial or open standard CAD format to test enterprise normalization &amp; digital thread binding.
            </p>
          </div>
          <span className="text-[11px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-md self-start sm:self-auto">
            CURRENT: {selectedPlatform.name} ({selectedPlatform.extension})
          </span>
        </div>

        {/* CAD PLATFORMS GRID BY CATEGORY */}
        <div className="space-y-4">
          
          {/* CATEGORY 1: NEUTRAL CAD */}
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Box className="h-3.5 w-3.5 text-[#1565C0]" />
              Neutral CAD Formats (Open &amp; ISO Standards)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {cadPlatforms.filter(p => p.category === "NEUTRAL").map((platform) => {
                const isSelected = selectedPlatform.name === platform.name;
                return (
                  <button
                    key={platform.name}
                    onClick={() => handleSelectPlatform(platform)}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer space-y-1 relative ${
                      isSelected
                        ? "bg-blue-50 border-[#1565C0] text-[#1565C0] shadow-xs ring-1 ring-[#1565C0]"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                        READY
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-[#1565C0]" />}
                    </div>
                    <div className="font-bold text-xs font-sans truncate">{platform.name}</div>
                    <div className="text-[10px] font-mono text-slate-500 truncate">{platform.extension}</div>
                    <div className="text-[9px] text-slate-400 font-mono truncate">{platform.vendor}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CATEGORY 2: NATIVE CAD */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-blue-700" />
              Native Commercial CAD Systems (Siemens, Dassault, PTC, Autodesk, Rhino)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
              {cadPlatforms.filter(p => p.category === "NATIVE").map((platform) => {
                const isSelected = selectedPlatform.name === platform.name;
                return (
                  <button
                    key={platform.name}
                    onClick={() => handleSelectPlatform(platform)}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer space-y-1 relative ${
                      isSelected
                        ? "bg-blue-50 border-[#1565C0] text-[#1565C0] shadow-xs ring-1 ring-[#1565C0]"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                        READY
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-[#1565C0]" />}
                    </div>
                    <div className="font-bold text-xs font-sans truncate">{platform.name}</div>
                    <div className="text-[10px] font-mono text-slate-500 truncate">{platform.extension}</div>
                    <div className="text-[9px] text-slate-400 font-mono truncate">{platform.vendor}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CATEGORY 3: AUTODESK AUTOCAD */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-mono font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5 text-blue-800" />
              Autodesk AutoCAD Formats
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {cadPlatforms.filter(p => p.category === "AUTOCAD").map((platform) => {
                const isSelected = selectedPlatform.name === platform.name;
                return (
                  <button
                    key={platform.name}
                    onClick={() => handleSelectPlatform(platform)}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer space-y-1 relative ${
                      isSelected
                        ? "bg-blue-50 border-[#1565C0] text-[#1565C0] shadow-xs ring-1 ring-[#1565C0]"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                        READY
                      </span>
                      {isSelected && <Check className="h-3.5 w-3.5 text-[#1565C0]" />}
                    </div>
                    <div className="font-bold text-xs font-sans truncate">{platform.name}</div>
                    <div className="text-[10px] font-mono text-slate-500 truncate">{platform.extension}</div>
                    <div className="text-[9px] text-slate-400 font-mono truncate">{platform.vendor}</div>
                  </button>
                );
              })}
            </div>
          </div>

        </div>
      </div>

      {/* TWO COLUMN GRID: SECTIONS 2, 3, 4, 5 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* LEFT COLUMN: SECTION 2 & SECTION 3 */}
        <div className="space-y-6">
          
          {/* SECTION 2: CAD FILE INFORMATION */}
          <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <FileCode className="h-4 w-4 text-[#1565C0]" />
                Section 2: CAD File Information
              </h3>
              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                STATUS: {importStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">File Name</span>
                <span className="font-bold text-[#0F172A] block truncate">{selectedPlatform.exampleFile}</span>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">File Extension</span>
                <span className="font-bold text-[#1565C0] block">{selectedPlatform.extension}</span>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">Detected CAD Platform</span>
                <span className="font-bold text-[#0F172A] block">{selectedPlatform.name} ({selectedPlatform.vendor})</span>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">Model Type</span>
                <span className="font-bold text-purple-700 block">{selectedPlatform.modelType}</span>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">File Size</span>
                <span className="font-bold text-slate-700 block">18.4 MB</span>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">Import Time</span>
                <span className="font-bold text-slate-700 block text-[11px] truncate">{timestamp}</span>
              </div>

              <div className="space-y-1 bg-emerald-50 p-3 rounded-lg border border-emerald-200 col-span-2">
                <span className="text-[10px] text-emerald-800 uppercase block font-bold">Validation Status</span>
                <span className="font-bold text-emerald-700 block flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> VALIDATED &amp; NORMALIZED TO UNIFIED DIGITAL THREAD
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 3: CAD METADATA */}
          <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <Database className="h-4 w-4 text-[#1565C0]" />
                Section 3: CAD Metadata Attributes
              </h3>
              <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                10 ATTRIBUTES INDEXED
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-xs font-mono">
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Model ID:</span>
                <span className="font-bold text-[#0F172A]">CAD-MOD-7075-T6</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Project ID:</span>
                <span className="font-bold text-[#0F172A]">PROJ-8849-APFSDS</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Engineering Package ID:</span>
                <span className="font-bold text-[#1565C0]">ENG-PKG-8849-V3.5</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Digital Thread ID:</span>
                <span className="font-bold text-emerald-700">DT-8849-APFSDS-V3.5</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">CAD Session ID:</span>
                <span className="font-bold text-slate-800">CAD-SESS-9942-X</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Revision:</span>
                <span className="font-bold text-slate-800">REV-B.2 (Multi-CAD Validated)</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Units:</span>
                <span className="font-bold text-[#1565C0]">Millimetres (mm)</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Geometry Type:</span>
                <span className="font-bold text-slate-800">Normalized B-Rep Solid / Native Boundary</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Creation Date:</span>
                <span className="font-bold text-slate-700">2026-07-29 Enterprise Record</span>
              </div>
              <div className="py-2 flex justify-between items-center bg-emerald-50/50 px-2 rounded mt-1">
                <span className="text-emerald-900 font-bold">Current Status:</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> READY FOR AI EVALUATION
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SECTION 4 & SECTION 5 */}
        <div className="space-y-6">
          
          {/* SECTION 4: ENGINEERING VALIDATION */}
          <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Section 4: Enterprise Engineering Validation Checks
              </h3>
              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                6 / 6 CHECKS PASSED
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: "CAD Identity", value: "PASS", desc: `Validated ${selectedPlatform.name} header & metadata`, icon: FileCode },
                { label: "Metadata Integrity", value: "PASS", desc: "PMI, tolerances, materials & units parsed", icon: FileCheck },
                { label: "Digital Thread", value: "CONNECTED", desc: "Bound to SHA256 cryptographic thread", icon: Lock },
                { label: "Engineering Package", value: "CONNECTED", desc: "Package ENG-PKG-8849-V3.5 synchronized", icon: Database },
                { label: "Workflow", value: "READY", desc: "Multi-CAD normalization engine ready", icon: Workflow },
                { label: "Material Mapping", value: "READY", desc: "10,701 matrix query interface active", icon: Cpu }
              ].map((card) => (
                <div
                  key={card.label}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-sans text-[#0F172A] flex items-center gap-1.5">
                      <card.icon className="h-3.5 w-3.5 text-[#1565C0]" />
                      {card.label}
                    </span>
                    <span className="px-2 py-0.5 bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-mono font-bold rounded">
                      {card.value}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-sans leading-tight">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* SECTION 5: DIGITAL TWIN OBJECT */}
          <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#1565C0]" />
                Section 5: Digital Twin Object Representation
              </h3>
              <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                NORMALIZED SCHEMATICS
              </span>
            </div>

            <div className="bg-slate-950 text-slate-100 rounded-xl p-4 font-mono text-xs border border-slate-800 space-y-2 relative overflow-hidden">
              <div className="flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800 pb-2">
                <span>DIGITAL_TWIN_OBJECT_MODEL.json</span>
                <span className="text-emerald-400 font-bold">STATUS: READY</span>
              </div>

              <pre className="text-[11px] text-emerald-400 leading-relaxed overflow-x-auto">
{`{
  "digitalTwinObject": {
    "cadModelID": "CAD-MOD-7075-T6",
    "projectID": "PROJ-8849-APFSDS",
    "packageID": "ENG-PKG-8849-V3.5",
    "digitalThreadID": "DT-8849-APFSDS-V3.5",
    "cadSessionID": "CAD-SESS-9942-X",
    "originCADSystem": "${selectedPlatform.name} (${selectedPlatform.vendor})",
    "detectedFileFormat": "${selectedPlatform.extension}",
    "currentWorkflowStage": "Metadata Validation",
    "metadataValidationCompleted": true,
    "status": "READY"
  }
}`}
              </pre>
            </div>
          </div>

        </div>

      </div>

      {/* SECTION 8: PRIMARY ACTIONS (EXACTLY THREE BUTTONS) */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-40">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-600">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold">MULTI-CAD STATUS:</span>
          <span>Normalized &amp; Validated from {selectedPlatform.name}</span>
        </div>

        {/* EXACTLY THREE BUTTONS */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Button 1 */}
          <button
            onClick={handleImportCadModel}
            disabled={isValidating}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-[#1565C0] bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            <Globe className="h-4 w-4" />
            <span>Import CAD Model</span>
          </button>

          {/* Button 2 */}
          <button
            onClick={handleValidateMetadata}
            disabled={isValidating}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-slate-800 bg-slate-100 border border-slate-200 hover:bg-slate-200 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            {isValidating ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin text-[#1565C0]" />
                <span>Validating...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Validate Metadata</span>
              </>
            )}
          </button>

          {/* Button 3 */}
          <button
            onClick={handleContinueWorkflow}
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg font-mono text-xs font-bold text-white bg-[#1565C0] hover:bg-[#0D47A1] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
          >
            <span>Continue Engineering Workflow</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
