/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useLanguage } from "../../../shared/i18n/LanguageContext";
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
  Zap,
  Check,
  Sparkles,
  ChevronRight,
  Server,
  Workflow
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { NavigateHandler } from "../../../shared/navigation";

interface CadMetadataValidationWorkspaceProps {
  onNavigate?: NavigateHandler;
  selectedMaterialId?: string;
}

export default function CadMetadataValidationWorkspace({
  onNavigate,
  selectedMaterialId = "ti-6al-4v"
}: CadMetadataValidationWorkspaceProps) {
  const { formatNumber } = useLanguage();
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationCompleted, setValidationCompleted] = useState<boolean>(true);
  const [importStatus, setImportStatus] = useState<"VALIDATED" | "RE-INDEXING">("VALIDATED");
  const [validationTimestamp, setValidationTimestamp] = useState<string>(
    new Date().toLocaleTimeString() + " - " + new Date().toLocaleDateString()
  );

  const handleImportStep = () => {
    setImportStatus("RE-INDEXING");
    setIsValidating(true);
    setTimeout(() => {
      setImportStatus("VALIDATED");
      setIsValidating(false);
      setValidationTimestamp(new Date().toLocaleTimeString() + " - " + new Date().toLocaleDateString());
    }, 800);
  };

  const handleValidateMetadata = () => {
    setIsValidating(true);
    setTimeout(() => {
      setIsValidating(false);
      setValidationCompleted(true);
      setValidationTimestamp(new Date().toLocaleTimeString() + " - " + new Date().toLocaleDateString());
    }, 1000);
  };

  const handleContinueWorkflow = () => {
    if (onNavigate) {
      onNavigate("ai-evaluation-workspace", selectedMaterialId);
    }
  };

  const pipelineStages = [
    { name: "STEP File Imported", active: false, done: true },
    { name: "Metadata Extracted", active: false, done: true },
    { name: "Metadata Validated", active: true, done: false },
    { name: "Digital Twin Created", active: false, done: false },
    { name: "Material Assignment", active: false, done: false },
    { name: "Engineering Evaluation", active: false, done: false },
    { name: "Decision Engine", active: false, done: false },
    { name: "Engineering Package", active: false, done: false }
  ];

  return (
    <div className="w-full min-h-screen bg-[#FAF8F3] text-[#0B2D5C] font-sans p-4 sm:p-5 lg:p-6 space-y-4">
      
      {/* HEADER — compact: title + real key-status indicators only, no marketing badges/paragraph */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-[#0B2D5C] tracking-tight font-sans flex items-center gap-2">
            <FileCode className="h-5 w-5 text-[#0B2D5C]" />
            Engineering CAD Metadata Extraction &amp; Validation Engine
          </h1>

          <div className="flex items-center gap-4 bg-[#FAF8F3] border border-[#E3DFD3] rounded-lg px-3 py-2 shrink-0">
            <div className="space-y-0.5 text-left">
              <span className="text-[9px] font-mono text-[#4A5568] uppercase tracking-wider block font-bold">
                Validation Status
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10px] font-bold uppercase bg-emerald-600 text-white">
                <CheckCircle2 className="h-3 w-3 text-white" />
                VALIDATED {formatNumber(100)}%
              </span>
            </div>
            <div className="h-6 w-px bg-[#E3DFD3]" />
            <div className="space-y-0.5 text-left">
              <span className="text-[9px] font-mono text-[#4A5568] uppercase tracking-wider block font-bold">
                Thread Signature
              </span>
              <span className="font-mono text-[10px] font-bold text-[#0B2D5C] bg-white border border-[#E3DFD3] px-2 py-0.5 rounded-md block">
                SHA256-AP242-VALIDATED
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 6: EXECUTIVE VALIDATION PANEL */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Overall Validation
          </span>
          <div className="text-2xl font-black text-[#0B2D5C] font-mono">
            {formatNumber(100)}%
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block font-semibold flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" /> All Rules Passed
          </span>
        </div>

        <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Metadata Quality
          </span>
          <div className="text-2xl font-black text-emerald-600 font-mono">
            {formatNumber(100)}%
          </div>
          <span className="text-[11px] text-slate-500 font-mono block">
            Complete STEP AP242 PMI
          </span>
        </div>

        <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Digital Thread Integrity
          </span>
          <div className="text-2xl font-black text-emerald-600 font-mono">
            {formatNumber(100)}%
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block font-bold">
            CONNECTED &amp; SIGNED
          </span>
        </div>

        <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-2xs space-y-1">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Engineering Readiness
          </span>
          <div className="text-2xl font-black text-emerald-600 font-mono uppercase">
            READY
          </div>
          <span className="text-[11px] text-emerald-700 font-mono block font-semibold">
            Ready for AI Evaluation
          </span>
        </div>
      </div>

      {/* SECTION 5: WORKFLOW PIPELINE */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-xs space-y-2">
        <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
          <h2 className="text-sm font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
            <Workflow className="h-4 w-4 text-[#0B2D5C]" />
            Workflow Pipeline &mdash; Current Stage: Metadata Validation
          </h2>
          <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
            STAGE 03 / 08
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-1">
          {pipelineStages.map((stage, idx) => (
            <div
              key={stage.name}
              className={`p-2.5 rounded-lg border text-center transition-all ${
                stage.active
                  ? "bg-blue-600 text-white border-blue-700 shadow-sm ring-2 ring-blue-500/30"
                  : stage.done
                  ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                  : "bg-slate-50 text-slate-400 border-slate-200"
              }`}
            >
              <span className="text-[9px] font-mono block font-bold opacity-80 uppercase">
                0{idx + 1}
              </span>
              <span className="text-[11px] font-sans font-bold block leading-tight mt-0.5 truncate">
                {stage.name}
              </span>
              <span className="text-[9px] font-mono block mt-1 font-semibold uppercase">
                {stage.active ? "CURRENT" : stage.done ? "PASS" : "WAITING"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* TWO COLUMN GRID: SECTIONS 1, 2, 3, 4 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        
        {/* LEFT COLUMN: SECTION 1 & SECTION 2 */}
        <div className="space-y-3">
          
          {/* SECTION 1: CAD FILE INFORMATION */}
          <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <FileCode className="h-4 w-4 text-[#0B2D5C]" />
                Section 1: CAD File Information
              </h3>
              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                STATUS: {importStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 font-mono text-xs">
              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">File Name</span>
                <span className="font-bold text-[#0F172A] block truncate">Avionics_Chassis_7075_AP242.stp</span>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">File Extension</span>
                <span className="font-bold text-[#0B2D5C] block">.stp (ISO 10303)</span>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">Supported Formats</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  <span className="px-1.5 py-0.5 bg-slate-200 text-slate-700 text-[9px] rounded font-bold">STEP AP203</span>
                  <span className="px-1.5 py-0.5 bg-slate-200 text-slate-700 text-[9px] rounded font-bold">STEP AP214</span>
                  <span className="px-1.5 py-0.5 bg-[#0B2D5C] text-white text-[9px] rounded font-bold">STEP AP242</span>
                </div>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">File Size</span>
                <span className="font-bold text-[#0F172A] block">14.8 MB</span>
              </div>

              <div className="space-y-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">Upload Time</span>
                <span className="font-bold text-slate-700 block text-[11px] truncate">{validationTimestamp}</span>
              </div>

              <div className="space-y-1 bg-emerald-50 p-3 rounded-lg border border-emerald-200">
                <span className="text-[10px] text-emerald-800 uppercase block font-bold">Import Status</span>
                <span className="font-bold text-emerald-700 block flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> VALIDATED
                </span>
              </div>
            </div>
          </div>

          {/* SECTION 2: CAD METADATA */}
          <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <Database className="h-4 w-4 text-[#0B2D5C]" />
                Section 2: CAD Metadata Attributes
              </h3>
              <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                12 ATTRIBUTES INDEXED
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
                <span className="font-bold text-[#0B2D5C]">ENG-PKG-8849-V3.5</span>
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
                <span className="font-bold text-slate-800">REV-B.2 (AP242 Ed. 2)</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Units:</span>
                <span className="font-bold text-[#0B2D5C]">Millimetres (mm)</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Geometry Type:</span>
                <span className="font-bold text-slate-800">Solid Model (B-Rep Manifold)</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Bodies:</span>
                <span className="font-bold text-slate-800">1 Main Solid, 42 Pocket Feature Shells</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Coordinate System:</span>
                <span className="font-bold text-slate-800">Global Cartesian (WCS-01 Absolute)</span>
              </div>
              <div className="py-2 flex justify-between items-center">
                <span className="text-slate-500 font-semibold">Creation Date:</span>
                <span className="font-bold text-slate-700">2026-07-29 ISO-10303 Standard</span>
              </div>
              <div className="py-2 flex justify-between items-center bg-emerald-50/50 px-2 rounded mt-1">
                <span className="text-emerald-900 font-bold">Validation Status:</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> VALIDATED
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SECTION 3 & SECTION 4 */}
        <div className="space-y-3">
          
          {/* SECTION 3: ENGINEERING VALIDATION */}
          <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Section 3: Engineering Validation Checks
              </h3>
              <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                6 / 6 CHECKS PASSED
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: "Geometry Integrity", value: "PASS", desc: "Manifold B-Rep closed volume validated", icon: Box },
                { label: "Metadata Integrity", value: "PASS", desc: "PMI, tolerances & units parsed", icon: FileCheck },
                { label: "Digital Thread", value: "CONNECTED", desc: "SHA256 signature linked", icon: Lock },
                { label: "Material Mapping", value: "READY", desc: "10,701 matrix ready for query", icon: Cpu },
                { label: "Workflow", value: "READY", desc: "Automation engine synchronized", icon: Workflow },
                { label: "Engineering Package", value: "CONNECTED", desc: "Package ENG-PKG-8849-V3.5 ready", icon: Database }
              ].map((card) => (
                <div
                  key={card.label}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-1.5 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-sans text-[#0F172A] flex items-center gap-1.5">
                      <card.icon className="h-3.5 w-3.5 text-[#0B2D5C]" />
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

          {/* SECTION 4: DIGITAL TWIN OBJECT */}
          <div className="bg-white border border-[#E3DFD3] rounded-xl p-3 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
              <h3 className="text-xs font-mono font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#0B2D5C]" />
                Section 4: Digital Twin Object Representation
              </h3>
              <span className="text-[10px] font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                JSON SCHEMATICS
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
    "materialAssignment": "Ti-6Al-4V Grade 5 (Optimized)",
    "currentWorkflowStage": "Metadata Validation",
    "metadataValidationCompleted": true,
    "geometryIntegrity": "PASS",
    "metadataIntegrity": "PASS",
    "digitalThreadSignature": "SHA256-AP242-VALIDATED-V3.5",
    "status": "READY"
  }
}`}
              </pre>
            </div>
          </div>

        </div>

      </div>

      {/* SECTION 7: PRIMARY ACTIONS (EXACTLY THREE BUTTONS) */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-4 z-40">
        <div className="flex items-center gap-2 font-mono text-xs text-slate-600">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-bold">CAD METADATA STATUS:</span>
          <span>{formatNumber(100)}% Extracted &amp; Validated</span>
        </div>

        {/* EXACTLY THREE BUTTONS */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Button 1 */}
          <button
            onClick={handleImportStep}
            disabled={isValidating}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-[#0B2D5C] bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            <FileCode className="h-4 w-4" />
            <span>Import STEP Model</span>
          </button>

          {/* Button 2 */}
          <button
            onClick={handleValidateMetadata}
            disabled={isValidating}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-mono text-xs font-bold text-slate-800 bg-slate-100 border border-slate-200 hover:bg-slate-200 transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-2xs"
          >
            {isValidating ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin text-[#0B2D5C]" />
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
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg font-mono text-xs font-bold text-white bg-[#0B2D5C] hover:bg-[#0D47A1] transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm"
          >
            <span>Continue Engineering Workflow</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
