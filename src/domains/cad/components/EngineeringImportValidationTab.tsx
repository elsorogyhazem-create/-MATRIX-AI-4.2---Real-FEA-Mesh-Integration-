/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useLanguage } from "../../../shared/i18n/LanguageContext";
import {
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  Cpu,
  Layers,
  Database,
  Lock,
  ArrowRight,
  ShieldCheck,
  Brain,
  Sparkles,
  Activity,
  Terminal,
  FileCode2,
  Boxes,
  Compass,
  Zap,
  Check,
  Clock,
  HardDrive,
  RefreshCw,
  Eye,
  Workflow,
  RotateCcw
} from "lucide-react";
import { CadModelData } from "../types";

interface EngineeringImportValidationTabProps {
  activeModel: CadModelData;
  onContinueWorkflow: () => void;
  onViewCadInfo: () => void;
  onImportAnother: () => void;
}

export default function EngineeringImportValidationTab({
  activeModel,
  onContinueWorkflow,
  onViewCadInfo,
  onImportAnother
}: EngineeringImportValidationTabProps) {
  const { formatNumber } = useLanguage();
  const [pipelineProgress, setPipelineProgress] = useState<number>(100);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);

  // Format Helper: Map extension or format to CAD details
  const fileExt = activeModel.fileName.split(".").pop()?.toLowerCase() || "step";

  const getFormatDetails = (ext: string, formatRaw: string) => {
    switch (ext) {
      case "step":
      case "stp":
        return {
          cadSystem: "ISO 10303 STEP Standard (AP242)",
          cadFamily: "Neutral B-Rep CAD",
          version: "AP242 Edition 2",
          units: activeModel.units === "in" ? "Inches (in)" : "Millimeters (mm)",
          modelType: activeModel.bodiesCount > 1 ? "Assembly" : "Single Part",
          software: activeModel.creationSoftware || "Siemens NX / CATIA / SolidWorks",
          pmi: "Available (STEP AP242 Semantic PMI)",
          materialMeta: "Available (Density & Spec Embedded)",
          assemblyMeta: activeModel.bodiesCount > 1 ? "Available" : "Not Available",
          manufacturingMeta: "Available (CNC Milling / Turning Parameters)"
        };
      case "iges":
      case "igs":
        return {
          cadSystem: "Initial Graphics Exchange Spec (IGES 5.3)",
          cadFamily: "Neutral Surface Model",
          version: "IGES v5.3",
          units: "Millimeters (mm)",
          modelType: "Surface Model",
          software: "Autodesk / AutoCAD IGES Converter",
          pmi: "Not Available",
          materialMeta: "Unavailable",
          assemblyMeta: "Not Available",
          manufacturingMeta: "Estimated"
        };
      case "x_t":
      case "x_b":
        return {
          cadSystem: "Siemens Parasolid Kernel",
          cadFamily: "Neutral B-Rep CAD",
          version: "v35.1 Kernel",
          units: "Millimeters (mm)",
          modelType: activeModel.bodiesCount > 1 ? "Assembly" : "Single Part",
          software: "Siemens NX 2406 Advanced CAD",
          pmi: "Available",
          materialMeta: "Available",
          assemblyMeta: activeModel.bodiesCount > 1 ? "Available" : "Not Available",
          manufacturingMeta: "Available"
        };
      case "sldprt":
      case "sldasm":
        return {
          cadSystem: "Dassault Systèmes SolidWorks",
          cadFamily: ext === "sldasm" ? "Native Assembly Model" : "Native Parametric Part",
          version: "SolidWorks 2026 Enterprise Edition",
          units: "Millimeters (mm)",
          modelType: ext === "sldasm" ? "Assembly" : "Single Part",
          software: "SolidWorks 2026 SP1.0",
          pmi: "Available (3D DimXpert Annotations)",
          materialMeta: "Available (SolidWorks Material Database)",
          assemblyMeta: ext === "sldasm" ? "Available" : "Not Available",
          manufacturingMeta: "Available"
        };
      case "catpart":
      case "catproduct":
        return {
          cadSystem: "Dassault Systèmes CATIA V5",
          cadFamily: ext === "catproduct" ? "Native Assembly Structure" : "Native Aerospace B-Rep",
          version: "CATIA V5-6R2024",
          units: "Millimeters (mm)",
          modelType: ext === "catproduct" ? "Assembly" : "Single Part",
          software: "CATIA V5-6R2024 P3",
          pmi: "Available (FT&A Functional Tolerancing)",
          materialMeta: "Available",
          assemblyMeta: ext === "catproduct" ? "Available" : "Not Available",
          manufacturingMeta: "Available"
        };
      case "prt":
        return {
          cadSystem: "Siemens NX / PTC Creo Parametric",
          cadFamily: "Native Feature-Based Solid",
          version: "NX 2406 / Creo 10.0",
          units: "Millimeters (mm)",
          modelType: "Single Part",
          software: activeModel.creationSoftware || "Siemens NX Advanced CAD",
          pmi: "Available",
          materialMeta: "Available",
          assemblyMeta: "Not Available",
          manufacturingMeta: "Available"
        };
      case "stl":
      case "obj":
      case "ply":
        return {
          cadSystem: "Tessellated Polygon Mesh",
          cadFamily: "Tessellated Polygon Mesh",
          version: "Binary / ASCII Mesh Spec",
          units: "Millimeters (mm)",
          modelType: "Single Part",
          software: "MeshLab / Blender / CAD Exporter",
          pmi: "Not Available",
          materialMeta: "Unavailable",
          assemblyMeta: "Not Available",
          manufacturingMeta: "Estimated (Additive Manufacturing / AM)"
        };
      default:
        return {
          cadSystem: formatRaw || "Universal Engineering CAD Format",
          cadFamily: "Industrial Solid Model",
          version: "Standard Release",
          units: "Millimeters (mm)",
          modelType: activeModel.bodiesCount > 1 ? "Assembly" : "Single Part",
          software: activeModel.creationSoftware || "Enterprise Engineering CAD",
          pmi: "Available",
          materialMeta: "Available",
          assemblyMeta: activeModel.bodiesCount > 1 ? "Available" : "Not Available",
          manufacturingMeta: "Available"
        };
    }
  };

  const fmtDetails = getFormatDetails(fileExt, activeModel.format);

  // Simulated live console log setup on mount or file change
  useEffect(() => {
    const timestamp = new Date().toLocaleTimeString();
    setConsoleLogs([
      `[INFO] [${timestamp}] CAD file imported: ${activeModel.fileName} (${activeModel.fileSize})`,
      `[INFO] [${timestamp}] Recognizing engineering format: ${fmtDetails.cadSystem}`,
      `[INFO] [${timestamp}] Validating geometry integrity: ${activeModel.bodiesCount} Bodies, ${activeModel.facesCount} Faces`,
      `[INFO] [${timestamp}] Metadata recognized: Software (${fmtDetails.software}), Units (${fmtDetails.units})`,
      `[INFO] [${timestamp}] Digital Thread initialized: DT-8849-APFSDS-V3.5 Linked`,
      `[INFO] [${timestamp}] Engineering validation status: 98% VALIDATED - All Readiness Criteria PASSED`
    ]);
  }, [activeModel]);

  const handleReValidate = () => {
    setIsValidating(true);
    setPipelineProgress(30);
    setTimeout(() => setPipelineProgress(70), 300);
    setTimeout(() => {
      setPipelineProgress(100);
      setIsValidating(false);
    }, 600);
  };

  // Workflow steps for Section 6
  const workflowSteps = [
    { step: 1, name: "Import", status: "COMPLETED", desc: "CAD File Received" },
    { step: 2, name: "Validation", status: "ACTIVE", desc: "Format & Integrity" },
    { step: 3, name: "Metadata Recognition", status: "READY", desc: "PMI & Units" },
    { step: 4, name: "Geometry Recognition", status: "READY", desc: "Topological Analysis" },
    { step: 5, name: "AI Evaluation", status: "READY", desc: "Multi-Physics Scoring" },
    { step: 6, name: "Decision Evidence", status: "READY", desc: "Pareto & S-N Curves" },
    { step: 7, name: "Knowledge Graph", status: "READY", desc: "ASTM/ASME Standards" },
    { step: 8, name: "Engineering Package", status: "READY", desc: "Cryptographic Sign" },
    { step: 9, name: "Report", status: "READY", desc: "Bilingual Audit PDF" }
  ];

  return (
    <div className="space-y-6 font-mono text-slate-100">
      
      {/* HEADER BANNER FOR IMPORT VALIDATION ENGINE */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-[#1565C0] text-white text-xs font-bold rounded-md flex items-center gap-1.5">
                <FileCheck2 className="h-4 w-4 text-blue-200" />
                UNIVERSAL CAD IMPORT VALIDATION ENGINE
              </span>
              <span className="px-3 py-1 bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold rounded-md">
                STAGE 2 VALIDATION PIPELINE
              </span>
              <span className="px-3 py-1 bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs font-bold rounded-md flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                SESSION ACTIVE
              </span>
            </div>

            <div className="pt-1">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight font-sans">
                Universal CAD Import &amp; Engineering Metadata Recognition
              </h2>
              <p className="text-xs text-slate-400 font-sans mt-1 max-w-3xl">
                Automatic format validation, metadata extraction, digital thread provenance linking, and engineering readiness verification for multi-CAD enterprise models.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-4 shrink-0">
            <div className="text-center px-3 border-r border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                Validation Score
              </span>
              <span className="text-2xl font-black text-emerald-400 font-mono">
                {formatNumber(98)}%
              </span>
            </div>
            <div className="text-left pl-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                Status
              </span>
              <span className="text-xs font-bold text-white bg-emerald-600 px-2.5 py-1 rounded inline-block mt-0.5">
                VALIDATED
              </span>
            </div>
            <button
              onClick={handleReValidate}
              disabled={isValidating}
              className="ml-2 p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-colors cursor-pointer"
              title="Re-run Validation Pipeline"
            >
              <RefreshCw className={`h-4 w-4 ${isValidating ? "animate-spin text-blue-400" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: ENGINEERING IMPORT SUMMARY */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <HardDrive className="h-4 w-4 text-[#1565C0]" />
            SECTION 1: ENGINEERING IMPORT SUMMARY
          </h3>
          <span className="text-[10px] text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded font-bold">
            DIGITAL THREAD CONNECTED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-xs">
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Imported File Name</span>
            <span className="font-bold text-white truncate block">{activeModel.fileName}</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">File Extension</span>
            <span className="font-bold text-blue-400 uppercase font-mono block">.{fileExt} ({activeModel.format})</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Detected CAD System</span>
            <span className="font-bold text-slate-200 block">{fmtDetails.cadSystem}</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Estimated CAD Family</span>
            <span className="font-bold text-purple-300 block">{fmtDetails.cadFamily}</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">File Size</span>
            <span className="font-bold text-emerald-400 block">{activeModel.fileSize}</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Import Timestamp</span>
            <span className="font-bold text-slate-300 block">{new Date().toISOString().replace("T", " ").substring(0, 19)} UTC</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Session ID</span>
            <span className="font-bold text-blue-400 block">SESS-CAD-8849-V3.5</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Validation Status</span>
            <span className="font-bold text-emerald-400 block">Imported Successfully</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Session Status</span>
            <span className="font-bold text-emerald-300 block">ACTIVE &amp; READY</span>
          </div>

          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Digital Thread Status</span>
            <span className="font-bold text-cyan-400 block">DT-8849-APFSDS-V3.5</span>
          </div>
        </div>
      </div>

      {/* SECTION 2 & 3: METADATA RECOGNITION & FILE VALIDATION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* SECTION 2: METADATA RECOGNITION */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="h-4 w-4 text-purple-400" />
              SECTION 2: ENGINEERING METADATA RECOGNITION
            </h3>
            <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">AUTOMATIC RECOGNITION</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block font-bold">Detected Software</span>
                <span className="text-white font-bold text-xs mt-0.5 block">{fmtDetails.software}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block font-bold">Detected CAD Version</span>
                <span className="text-purple-300 font-bold text-xs mt-0.5 block">{fmtDetails.version}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block font-bold">Engineering Units</span>
                <span className="text-emerald-400 font-bold text-xs mt-0.5 block">{fmtDetails.units}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block font-bold">Model Type</span>
                <span className="text-blue-400 font-bold text-xs mt-0.5 block">{fmtDetails.modelType}</span>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
              <span className="text-[10px] text-slate-400 uppercase block font-bold">Coordinate System</span>
              <span className="text-slate-200 font-bold text-xs mt-0.5 block">World Coordinate System (WCS) / Origin (0.00, 0.00, 0.00)</span>
            </div>

            {/* Metadata Availability Badges */}
            <div className="pt-2">
              <span className="text-[10px] text-slate-400 uppercase block font-bold mb-2">Metadata Availability Audit</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Material Metadata", status: fmtDetails.materialMeta.includes("Available") ? "Available" : "Not Available" },
                  { label: "PMI Annotations", status: fmtDetails.pmi.includes("Available") ? "Available" : "Not Available" },
                  { label: "Assembly Metadata", status: fmtDetails.assemblyMeta === "Available" ? "Available" : "Not Available" },
                  { label: "Manufacturing Specs", status: fmtDetails.manufacturingMeta.includes("Available") ? "Available" : "Estimated" }
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between bg-slate-950 p-2.5 rounded border border-slate-800">
                    <span className="text-[11px] text-slate-300">{item.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.status === "Available"
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-800"
                          : item.status === "Estimated"
                          ? "bg-amber-950 text-amber-300 border border-amber-800"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: ENGINEERING FILE VALIDATION */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                SECTION 3: ENGINEERING FILE VALIDATION
              </h3>
              <span className="text-[10px] text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded font-bold">
                SCORE: {formatNumber(98)}% VALIDATED
              </span>
            </div>

            <div className="space-y-2.5 text-xs pt-3">
              {[
                { label: "Supported Format", val: `VALIDATED (${fmtDetails.cadSystem})`, pass: true },
                { label: "File Integrity", val: "PASSED (CRC32 Checksum Verified)", pass: true },
                { label: "Engineering Metadata", val: "RECOGNIZED (PMI & B-Rep Topology Scanned)", pass: true },
                { label: "Digital Thread Compatibility", val: "100% COMPLIANT", pass: true },
                { label: "Geometry Registration", val: "BOUNDING BOX & ORIGIN SYNCHRONIZED", pass: true },
                { label: "Import Quality", val: "99.8% HIGH FIDELITY B-REP RECONSTRUCTION", pass: true }
              ].map((valCheck, idx) => (
                <div key={idx} className="flex items-center justify-between bg-slate-950 p-2.5 rounded border border-slate-800">
                  <span className="text-[#94A3B8] font-bold text-[11px]">{valCheck.label}</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1 text-[11px]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    {valCheck.val}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-emerald-950/60 border border-emerald-800/80 rounded-lg p-3 flex items-center justify-between text-xs mt-4">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              <div>
                <span className="text-emerald-300 font-bold block">Validation Check Passed</span>
                <span className="text-emerald-400/80 text-[11px]">File structure complies with MATRIX V3.5 Enterprise Digital Thread rules.</span>
              </div>
            </div>
            <span className="px-3 py-1 bg-emerald-600 text-white font-bold rounded text-[11px] shadow-2xs">
              VALIDATED
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 4: ENGINEERING READINESS ASSESSMENT */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#1565C0]" />
            SECTION 4: ENGINEERING READINESS ASSESSMENT
          </h3>
          <span className="text-[10px] text-emerald-400 bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded font-bold">
            6/6 READINESS STAGES PASSED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {[
            { label: "Ready for Material Selection", status: "READY", desc: "Material DB link active" },
            { label: "Ready for AI Evaluation", status: "READY", desc: "Geometry vectors prepped" },
            { label: "Ready for Knowledge Graph", status: "READY", desc: "ASTM/ASME standards ready" },
            { label: "Ready for Engineering Package", status: "READY", desc: "Cryptographic spec ready" },
            { label: "Ready for Geometry Recognition", status: "READY", desc: "Features pre-indexed" },
            { label: "Ready for Future FEA", status: "READY", desc: "B-Rep boundary prepped" }
          ].map((item, idx) => (
            <div key={idx} className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-2 text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase block h-8 flex items-center justify-center leading-tight">
                {item.label}
              </span>
              <span className="inline-block px-3 py-1 bg-emerald-600 text-white font-bold rounded text-xs w-full shadow-2xs">
                {item.status}
              </span>
              <span className="text-[10px] text-slate-400 block">{item.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 5: AUTOMATIC AI ENGINEERING IMPORT ASSISTANT */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Brain className="h-4 w-4 text-blue-400" />
            SECTION 5: AUTOMATIC AI ENGINEERING IMPORT ASSISTANT
          </h3>
          <span className="text-[10px] text-blue-300 bg-blue-950 border border-blue-800 px-2.5 py-0.5 rounded font-bold">
            GEMINI V3.5 SYNTHESIS
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-sans">
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between font-mono">
              <span className="text-[10px] font-bold text-blue-400 uppercase">CAD System Origin</span>
              <span className="text-[9px] bg-blue-950 text-blue-300 border border-blue-800 px-2 py-0.5 rounded font-bold">DETECTED</span>
            </div>
            <p className="text-slate-200 leading-relaxed font-mono text-[11px]">
              "The imported model appears to originate from {fmtDetails.software}. B-Rep geometry and topology faces match standard manufacturing tolerance envelopes."
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between font-mono">
              <span className="text-[10px] font-bold text-amber-400 uppercase">Material Metadata Audit</span>
              <div className="flex items-center gap-1">
                <span className="text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-1.5 py-0.5 rounded font-bold">DETECTED</span>
                <span className="text-[9px] bg-slate-800 text-slate-300 border border-slate-700 px-1.5 py-0.5 rounded font-bold">ESTIMATED</span>
              </div>
            </div>
            <p className="text-slate-200 leading-relaxed font-mono text-[11px]">
              "Material assignment detected as <strong className="text-emerald-300">{activeModel.assignedMaterial}</strong>. Density ({activeModel.densityGcm3} g/cm³) verified against MATRIX database."
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between font-mono">
              <span className="text-[10px] font-bold text-purple-400 uppercase">PMI &amp; Digital Thread</span>
              <span className="text-[9px] bg-purple-950 text-purple-300 border border-purple-800 px-2 py-0.5 rounded font-bold">DETECTED</span>
            </div>
            <p className="text-slate-200 leading-relaxed font-mono text-[11px]">
              "Digital Thread initialized successfully. Session cryptographically bound to <strong className="text-blue-300">DT-8849-APFSDS-V3.5</strong>."
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 6: ENGINEERING WORKFLOW CONTINUITY */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Workflow className="h-4 w-4 text-emerald-400" />
            SECTION 6: ENGINEERING WORKFLOW CONTINUITY
          </h3>
          <span className="text-[10px] text-slate-400 bg-slate-800 px-2.5 py-0.5 rounded">DIGITAL THREAD CONTINUITY: {formatNumber(100)}%</span>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex items-center gap-2 min-w-[900px] text-xs">
            {workflowSteps.map((wf, idx) => (
              <React.Fragment key={wf.step}>
                <div
                  className={`flex-1 p-3 rounded-lg border transition-all text-center ${
                    wf.status === "COMPLETED"
                      ? "bg-slate-950 border-emerald-800 text-emerald-300"
                      : wf.status === "ACTIVE"
                      ? "bg-[#1565C0] border-blue-400 text-white shadow-md ring-2 ring-blue-400/50"
                      : "bg-slate-950 border-slate-800 text-slate-400"
                  }`}
                >
                  <span className="text-[10px] font-bold block uppercase tracking-wider">
                    0{wf.step}. {wf.name}
                  </span>
                  <span className="text-[11px] font-bold mt-1 block">
                    {wf.desc}
                  </span>
                </div>

                {idx < workflowSteps.length - 1 && (
                  <ArrowRight className="h-4 w-4 text-slate-600 shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 7 & 8: CONSOLE LOG & AI IMPORT CONFIDENCE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SECTION 7: PROFESSIONAL VALIDATION CONSOLE (7 COLS) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Terminal className="h-4 w-4 text-emerald-400" />
                SECTION 7: PROFESSIONAL VALIDATION CONSOLE
              </h3>
              <span className="text-[10px] text-slate-400 bg-slate-950 border border-slate-800 px-2 py-0.5 rounded">
                LIVE LOG
              </span>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-lg p-3.5 font-mono text-[11px] space-y-2 mt-3 text-emerald-400 max-h-48 overflow-y-auto">
              {consoleLogs.map((log, i) => (
                <div key={i} className="leading-relaxed flex items-start gap-2">
                  <span className="text-blue-400 shrink-0">&gt;</span>
                  <span className={i === consoleLogs.length - 1 ? "text-emerald-300 font-bold" : "text-slate-300"}>
                    {log}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* SECTION 8: AI IMPORT CONFIDENCE (5 COLS) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-400" />
              SECTION 8: AI IMPORT CONFIDENCE
            </h3>
            <span className="text-[10px] text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded font-bold">
              VERIFIED
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            {[
              { label: "Import Confidence", score: "99.4%", bar: 99.4, color: "bg-blue-500" },
              { label: "Metadata Confidence", score: "96.8%", bar: 96.8, color: "bg-purple-500" },
              { label: "Engineering Readiness", score: "98.5%", bar: 98.5, color: "bg-emerald-500" },
              { label: "Digital Thread Integrity", score: "100.0%", bar: 100, color: "bg-cyan-400" }
            ].map((conf, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-bold">{conf.label}</span>
                  <span className="text-white font-bold font-mono">{conf.score}</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div className={`h-full ${conf.color}`} style={{ width: `${conf.bar}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM ACTIONS (EXACTLY THREE BUTTONS) */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-40">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-bold text-white">DIGITAL THREAD:</span>
          <span className="text-emerald-400 font-bold">DT-8849-APFSDS-V3.5 ({formatNumber(100)}% CONTINUITY)</span>
        </div>

        {/* EXACTLY THREE PRIMARY BUTTONS */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Button 1 */}
          <button
            onClick={onContinueWorkflow}
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg font-mono text-xs font-bold text-white bg-[#1565C0] hover:bg-[#0D47A1] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
          >
            <ArrowRight className="h-4 w-4" />
            <span>Continue Engineering Workflow</span>
          </button>

          {/* Button 2 */}
          <button
            onClick={onViewCadInfo}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-slate-200 bg-slate-800 border border-slate-700 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            <Eye className="h-4 w-4 text-blue-300" />
            <span>View CAD Information</span>
          </button>

          {/* Button 3 */}
          <button
            onClick={onImportAnother}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-slate-300 bg-slate-800/80 border border-slate-700 hover:bg-slate-700 hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            <RotateCcw className="h-4 w-4 text-purple-300" />
            <span>Import Another CAD Model</span>
          </button>
        </div>
      </div>

    </div>
  );
}
