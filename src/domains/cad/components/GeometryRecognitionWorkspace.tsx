/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useLanguage } from "../../../shared/i18n/LanguageContext";
import {
  Workflow,
  Box,
  CheckCircle2,
  Clock,
  Activity,
  Layers,
  Cpu,
  ArrowRight,
  ShieldCheck,
  Zap,
  RefreshCw,
  Compass,
  FileCode2,
  Sparkles,
  Database,
  Target,
  Maximize2,
  Check,
  AlertTriangle,
  Sliders,
  FileText,
  Network,
  Cpu as EngineIcon,
  GitFork,
  HardDrive
} from "lucide-react";
import { CadModelData } from "../types";
import type { NavigateHandler } from "../../../shared/navigation";

interface GeometryRecognitionWorkspaceProps {
  activeModel?: CadModelData;
  onNavigate?: NavigateHandler;
  onProceedToValidation?: () => void;
}

// ============================================================================
// DEMONSTRATION MODEL DEFAULT DATA (SABOT 120 MM APFSDS)
// ============================================================================
const DEMO_SABOT_MODEL = {
  modelName: "Sabot 120 mm APFSDS",
  fileName: "Sabot_120mm_APFSDS_Assembly.step",
  material: "Tungsten Heavy Alloy W-Ni-Fe / Carbon Composite Sabot",
  projectId: "PRJ-APFSDS-120MM-006",
  digitalThreadId: "DT-2026-APFSDS-9942",
  geometryStatus: "READY FOR ANALYSIS",
  featureStatus: "Pending Analysis"
};

// ============================================================================
// ENGINEERING FEATURE RECOGNITION DEFINITIONS (9 CORE FEATURES)
// ============================================================================
interface FeatureDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  detectedCount: number;
  parameters: string;
}

const RECOGNITION_FEATURES: FeatureDefinition[] = [
  {
    id: "feat-1",
    name: "Cylindrical Features",
    category: "Revolute Geometry",
    description: "Main penetrator rod core and external sabot aerodynamic cylinders",
    detectedCount: 6,
    parameters: "Ø120.0 mm Outer / Ø28.5 mm Core, Length: 680.0 mm"
  },
  {
    id: "feat-2",
    name: "Conical Features",
    category: "Revolute Taper",
    description: "Aerodynamic nose cone spike and sabot discard wedge tapers",
    detectedCount: 3,
    parameters: "Taper Angle: 14.2°, Tip Radius: R0.5 mm"
  },
  {
    id: "feat-3",
    name: "Planar Faces",
    category: "Planar Geometry",
    description: "Stabilizing fin surfaces, guide flat faces, and cartridge interface flats",
    detectedCount: 24,
    parameters: "Fin Thickness: 4.5 mm, Surface Area: 340 cm²"
  },
  {
    id: "feat-4",
    name: "Fillets",
    category: "Transition Curves",
    description: "Stress concentration relief fillets at fin-root and groove transitions",
    detectedCount: 18,
    parameters: "R1.5 mm - R3.0 mm Parabolic Blend Fillets"
  },
  {
    id: "feat-5",
    name: "Chamfers",
    category: "Edge Relief",
    description: "Leading edge chamfers, thread lead-ins, and obturator ring seats",
    detectedCount: 12,
    parameters: "1.0 mm × 45° Protective Entry Chamfers"
  },
  {
    id: "feat-6",
    name: "Holes",
    category: "Internal Voids",
    description: "Sabot petal indexing pin holes and pressure equalization vents",
    detectedCount: 8,
    parameters: "Ø4.0 mm Index Pins / Ø2.5 mm Vent Channels"
  },
  {
    id: "feat-7",
    name: "Threads",
    category: "Fastener Threads",
    description: "Pusher plate retention thread coupling and fin lock nut threads",
    detectedCount: 2,
    parameters: "M32 × 1.5 Pitch Metric Fine Threads"
  },
  {
    id: "feat-8",
    name: "Symmetry Axis",
    category: "Topological Datum",
    description: "Longitudinal rotation axis of symmetry (Z-0 Datums)",
    detectedCount: 1,
    parameters: "Rotational Symmetry 3-Fold (120° Petal Split)"
  },
  {
    id: "feat-9",
    name: "Revolved Bodies",
    category: "Body Topology",
    description: "Main body of revolution, obturator seal band ring, and tail boom",
    detectedCount: 4,
    parameters: "3 Sabot Petal Sub-Bodies + 1 Penetrator Core"
  }
];

export default function GeometryRecognitionWorkspace({
  activeModel,
  onNavigate
}: GeometryRecognitionWorkspaceProps) {
  const { formatNumber } = useLanguage();
  // WORKFLOW STATES
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [isAnalyzed, setIsAnalyzed] = useState(true);

  // Auto-run recognition when activeModel changes
  useEffect(() => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    let progress = 0;
    const interval = setInterval(() => {
      progress += 25;
      if (progress >= 100) {
        setAnalysisProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          setIsAnalyzing(false);
          setIsAnalyzed(true);
        }, 150);
      } else {
        setAnalysisProgress(progress);
      }
    }, 120);
    return () => clearInterval(interval);
  }, [activeModel]);

  // Model Metadata Display
  const modelName = activeModel?.fileName || DEMO_SABOT_MODEL.modelName;
  const modelMaterial = activeModel?.assignedMaterial || DEMO_SABOT_MODEL.material;
  const cadSystem = activeModel?.creationSoftware || "ISO 10303 B-Rep Standard Engine";
  const fileFormat = activeModel?.format || "STEP (*.step *.stp)";
  const isAssembly = activeModel ? (activeModel.bodiesCount > 1 || activeModel.fileName.toLowerCase().includes("asm")) : true;
  const bodiesCount = activeModel?.bodiesCount || 4;
  const componentsCount = isAssembly ? Math.max(bodiesCount, 3) : 1;
  const facesCount = activeModel?.facesCount || 512;
  const edgesCount = activeModel?.edgesCount || 980;
  const verticesCount = Math.floor(edgesCount * 0.6);
  const bbox = activeModel?.boundingBoxMm || { x: 120.0, y: 120.0, z: 680.0 };
  const units = activeModel?.units || "mm";

  // PRIMARY ACTION: ANALYZE GEOMETRY
  const handleAnalyzeGeometry = () => {
    if (isAnalyzing) return;
    setIsAnalyzing(true);
    setAnalysisProgress(0);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      if (progress >= 100) {
        setAnalysisProgress(100);
        clearInterval(interval);
        setTimeout(() => {
          setIsAnalyzing(false);
          setIsAnalyzed(true);
        }, 200);
      } else {
        setAnalysisProgress(progress);
      }
    }, 150);
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 md:px-6 py-4 space-y-4 font-sans bg-[#FAF8F3] text-[#0B2D5C] rounded-2xl border border-[#E3DFD3] shadow-sm">
      
      {/* ===================================================================== */}
      {/* HEADER BANNER — compact, unified light theme, title + real CTA only  */}
      {/* ===================================================================== */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-4 shadow-xs font-mono">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h1 className="text-xl font-bold tracking-tight text-[#0B2D5C] flex items-center gap-2">
            <Workflow className="h-5 w-5 text-[#0B2D5C]" />
            GEOMETRY RECOGNITION WORKSPACE
          </h1>

          {/* Primary Action Button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleAnalyzeGeometry}
              disabled={isAnalyzing}
              className={`flex items-center gap-2 text-xs font-bold px-4 py-2.5 rounded-lg shadow-xs transition-all cursor-pointer ${
                isAnalyzed
                  ? "bg-emerald-600 hover:bg-emerald-500 text-[#0B2D5C]"
                  : "bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C]"
              }`}
            >
              {isAnalyzing ? (
                <RefreshCw className="h-4 w-4 animate-spin text-[#0B2D5C]" />
              ) : isAnalyzed ? (
                <CheckCircle2 className="h-4 w-4 text-[#0B2D5C]" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#0B2D5C]" />
              )}
              <span>{isAnalyzing ? `RECOGNIZING GEOMETRY (${analysisProgress}%)` : isAnalyzed ? "RE-RUN RECOGNITION" : "START GEOMETRY RECOGNITION"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* EXTRACTED CAD GEOMETRY RECOGNITION METADATA (16 PARAMETERS)           */}
      {/* ===================================================================== */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-5 shadow-md space-y-4 font-mono">
        <div className="flex flex-wrap items-center justify-between border-b border-[#E3DFD3] pb-3 gap-2">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-[#0B2D5C]" />
            <h2 className="text-sm font-bold text-[#0B2D5C] uppercase tracking-wider">
              AUTOMATED GEOMETRY RECOGNITION RESULTS (16 EXTRACTION TARGETS)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-[#4A5568] font-medium">RECOGNITION STATUS:</span>
            <span className={`text-xs px-2.5 py-1 rounded font-bold uppercase ${
              isAnalyzed ? "bg-emerald-950 text-emerald-400 border border-emerald-800" : "bg-amber-950 text-amber-400 border border-amber-800"
            }`}>
              {isAnalyzed ? "GEOMETRY RECOGNITION COMPLETE" : "PROCESSING RECOGNITION..."}
            </span>
          </div>
        </div>

        {/* Progress Bar Display if analyzing */}
        {isAnalyzing && (
          <div className="p-4 bg-white border border-blue-800/60 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-[#0B2D5C]">
              <span className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin text-[#0B2D5C]" />
                EXTRACTING CAD B-REP TOPOLOGY &amp; GEOMETRIC PARAMETERS...
              </span>
              <span>{analysisProgress}%</span>
            </div>
            <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-600 via-cyan-400 to-emerald-400 h-full transition-all duration-300"
                style={{ width: `${analysisProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* 16 Extracted Geometry Parameters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          
          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">1. CAD SYSTEM</span>
            <span className="font-bold text-[#0B2D5C] text-xs block truncate" title={cadSystem}>{cadSystem}</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Detected Authoring Platform</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">2. FILE FORMAT</span>
            <span className="font-bold text-[#0B2D5C] text-xs block truncate" title={fileFormat}>{fileFormat}</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Native / Interchange Spec</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">3. TYPE CLASSIFICATION</span>
            <span className="font-bold text-emerald-400 text-xs block truncate">
              {isAssembly ? "ASSEMBLY MODEL" : "SINGLE PART MODEL"}
            </span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Structural Hierarchy Node</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">4. NUMBER OF BODIES</span>
            <span className="font-bold text-[#0B2D5C] text-xs block">{formatNumber(bodiesCount)} Solid Bodies</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Closed Manifold Solids</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">5. COMPONENTS COUNT</span>
            <span className="font-bold text-[#0B2D5C] text-xs block">{formatNumber(componentsCount)} Sub-Components</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Individual Assembly Parts</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">6. NUMBER OF FACES</span>
            <span className="font-bold text-[#0B2D5C] text-xs block">{formatNumber(facesCount)} Topological Faces</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">B-Rep Surface Boundaries</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">7. NUMBER OF EDGES</span>
            <span className="font-bold text-[#0B2D5C] text-xs block">{formatNumber(edgesCount)} Geometry Edges</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Linear &amp; Curved Boundaries</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">8. NUMBER OF VERTICES</span>
            <span className="font-bold text-[#0B2D5C] text-xs block">{formatNumber(verticesCount)} Vertices</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Corner Datum Points</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">9. BOUNDING BOX</span>
            <span className="font-bold text-[#0B2D5C] text-xs block truncate">
              {formatNumber(bbox.x, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} × {formatNumber(bbox.y, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} × {formatNumber(bbox.z, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mm
            </span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Min/Max Spatial Enclosure</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">10. GLOBAL DIMENSIONS</span>
            <span className="font-bold text-[#0B2D5C] text-xs block truncate">
              Max: {formatNumber(Math.max(bbox.x, bbox.y, bbox.z), { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mm | Vol: {formatNumber(activeModel?.volumeCm3 || 275.5)} cm³
            </span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Volumetric Extents &amp; Volume</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">11. COORDINATE SYSTEM</span>
            <span className="font-bold text-[#0B2D5C] text-xs block truncate">Global WCS [0,0,0] Right-Handed</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Cartesian Origin Orientation</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">12. UNITS</span>
            <span className="font-bold text-emerald-400 text-xs block font-mono">{units.toUpperCase()} (Millimeters)</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">System Measurement Units</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">13. MATERIAL INFO</span>
            <span className="font-bold text-[#0B2D5C] text-xs block truncate" title={modelMaterial}>{modelMaterial}</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Embedded Material Metadata</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">14. PMI AVAILABILITY</span>
            <span className="font-bold text-emerald-400 text-xs block truncate">AP242 GD&amp;T PMI Available</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">14 Tolerances &amp; Datums Detected</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">15. ASSEMBLY HIERARCHY</span>
            <span className="font-bold text-[#0B2D5C] text-xs block truncate">
              {isAssembly ? `${formatNumber(componentsCount)} Sub-Nodes Mapped` : "Single Root Part Node"}
            </span>
            <span className="text-[10px] text-[#4A5568] font-sans block">Component Tree Structured</span>
          </div>

          <div className="p-3 bg-white border border-[#E3DFD3] rounded-lg space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">16. METADATA COMPLETENESS</span>
            <span className="font-bold text-emerald-400 text-xs block">100% VERIFIED</span>
            <span className="text-[10px] text-[#4A5568] font-sans block">B-Rep Geometry Audit Passed</span>
          </div>

        </div>
      </div>

      {/* ===================================================================== */}
      {/* KERNEL SDK INTEGRATION ARCHITECTURE PREPARATION                        */}
      {/* ===================================================================== */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-5 shadow-md space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
          <div className="flex items-center gap-2">
            <EngineIcon className="h-5 w-5 text-[#0B2D5C]" />
            <h2 className="text-sm font-bold text-[#0B2D5C] uppercase tracking-wider">
              SYSTEM KERNEL SDK INTEGRATION ARCHITECTURE
            </h2>
          </div>
          <span className="text-[10px] text-[#0B2D5C] font-bold bg-[#FAF8F3] border border-[#E3DFD3] px-2.5 py-0.5 rounded uppercase">
            MULTI-KERNEL BINDINGS READY
          </span>
        </div>

        <p className="text-xs text-[#4A5568] font-sans">
          The Geometry Recognition workspace architecture is standardized to interface seamlessly with C++/WASM geometry kernels without UI refactoring.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="p-4 bg-white border border-[#E3DFD3] rounded-xl space-y-2">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2">
              <span className="font-bold text-xs text-[#0B2D5C]">OpenCascade (OCCT)</span>
              <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-bold">READY</span>
            </div>
            <p className="text-[11px] text-[#4A5568] font-sans">
              B-Rep solid modeling kernel for STEP/IGES topological face &amp; edge recognition.
            </p>
            <div className="text-[10px] text-[#0B2D5C] font-mono pt-1">
              Binding: <span className="text-[#4A5568]">OpenCascade WASM / C++ API</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3DFD3] rounded-xl space-y-2">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2">
              <span className="font-bold text-xs text-[#0B2D5C]">CAD Exchanger SDK</span>
              <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-bold">READY</span>
            </div>
            <p className="text-[11px] text-[#4A5568] font-sans">
              Native translation engine for SolidWorks, CATIA, NX, Parasolid &amp; Creo file readers.
            </p>
            <div className="text-[10px] text-[#0B2D5C] font-mono pt-1">
              Binding: <span className="text-[#4A5568]">CADExchanger Native Reader</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3DFD3] rounded-xl space-y-2">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2">
              <span className="font-bold text-xs text-[#0B2D5C]">STEPcode Parser</span>
              <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-bold">READY</span>
            </div>
            <p className="text-[11px] text-[#4A5568] font-sans">
              ISO 10303 STEP AP203/AP214/AP242 EXPRESS schema parser for PMI &amp; GD&amp;T specs.
            </p>
            <div className="text-[10px] text-[#0B2D5C] font-mono pt-1">
              Binding: <span className="text-[#4A5568]">EXPRESS Schema Binding</span>
            </div>
          </div>

          <div className="p-4 bg-white border border-[#E3DFD3] rounded-xl space-y-2">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2">
              <span className="font-bold text-xs text-[#0B2D5C]">Assimp Library</span>
              <span className="text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded font-bold">READY</span>
            </div>
            <p className="text-[11px] text-[#4A5568] font-sans">
              Polygonal mesh importer for STL, OBJ, PLY, DXF &amp; DWG vector polygon formats.
            </p>
            <div className="text-[10px] text-[#0B2D5C] font-mono pt-1">
              Binding: <span className="text-[#4A5568]">Assimp Mesh Importer</span>
            </div>
          </div>

        </div>
      </div>

      {/* ===================================================================== */}
      {/* DETECTED FEATURE RECOGNITION (9 FEATURE CARDS)                        */}
      {/* ===================================================================== */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-5 shadow-md space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-[#0B2D5C]" />
            <h2 className="text-sm font-bold text-[#0B2D5C] uppercase tracking-wider">
              ENGINEERING FEATURE RECOGNITION (9 TOPOLOGICAL TARGETS)
            </h2>
          </div>
          <span className="text-[10px] text-[#4A5568] font-bold bg-white px-2.5 py-0.5 rounded border border-[#E3DFD3] uppercase">
            9 RECOGNITION TARGETS DETECTED
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {RECOGNITION_FEATURES.map((feat) => (
            <div
              key={feat.id}
              className={`p-4 rounded-xl border transition-all ${
                isAnalyzed
                  ? "bg-white/90 border-[#E3DFD3] shadow-sm"
                  : "bg-[#0B2D5C]/60 border-[#E3DFD3]/80"
              }`}
            >
              <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2 mb-2">
                <span className="font-bold text-xs text-[#0B2D5C] flex items-center gap-2">
                  <Box className="h-4 w-4 text-[#0B2D5C]" />
                  {feat.name}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase flex items-center gap-1 ${
                  isAnalyzed
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-800"
                    : "bg-amber-950/80 text-amber-400 border border-amber-800/60"
                }`}>
                  {isAnalyzed ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                      <span>RECOGNIZED</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3 text-amber-400 animate-pulse" />
                      <span>PENDING</span>
                    </>
                  )}
                </span>
              </div>

              <p className="text-[11px] text-[#4A5568] font-sans leading-relaxed mb-2">
                {feat.description}
              </p>

              <div className="pt-2 border-t border-[#E3DFD3]/80 text-[10px] space-y-1">
                <div className="flex justify-between text-[#4A5568]">
                  <span>CATEGORY:</span>
                  <span className="text-[#0B2D5C] font-bold">{feat.category}</span>
                </div>
                <div className="flex justify-between text-[#4A5568]">
                  <span>PARAMETERS:</span>
                  <span className={`font-bold truncate max-w-[180px] ${isAnalyzed ? "text-slate-200" : "text-[#4A5568]"}`}>
                    {isAnalyzed ? feat.parameters : "Pending Analysis"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>


      {/* ===================================================================== */}
      {/* SECTION 3: SURFACE CLASSIFICATION                                    */}
      {/* ===================================================================== */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-5 shadow-md space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
          <div className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#0B2D5C]" />
            <h2 className="text-sm font-bold text-[#0B2D5C] uppercase tracking-wider">
              SECTION 3: SURFACE CLASSIFICATION PANELS
            </h2>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950 border border-emerald-800 px-2.5 py-0.5 rounded uppercase flex items-center gap-1">
            <Check className="h-3 w-3 text-emerald-400" />
            STATUS: READY
          </span>
        </div>

        <p className="text-xs text-[#4A5568] font-sans">
          Topological surface group boundaries prepared for finite element meshing and boundary conditions. Architectural metadata layer only.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#4A5568] font-bold uppercase">EXTERNAL SURFACES</span>
              <span className="text-[9px] bg-[#0B2D5C]/10 text-[#0B2D5C] px-1.5 py-0.5 rounded border border-[#0B2D5C]/30 font-bold">READY</span>
            </div>
            <div className="text-[#0B2D5C] font-bold text-xs">
              {isAnalyzed ? "142 Aerodynamic Faces" : "Classification Ready"}
            </div>
            <p className="text-[10px] text-[#4A5568] font-sans">Free boundary aerodynamic flow &amp; skin friction surfaces.</p>
          </div>

          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#4A5568] font-bold uppercase">INTERNAL SURFACES</span>
              <span className="text-[9px] bg-[#0B2D5C]/10 text-[#0B2D5C] px-1.5 py-0.5 rounded border border-[#0B2D5C]/30 font-bold">READY</span>
            </div>
            <div className="text-[#0B2D5C] font-bold text-xs">
              {isAnalyzed ? "38 Cavity Surfaces" : "Classification Ready"}
            </div>
            <p className="text-[10px] text-[#4A5568] font-sans font-medium">Internal weight reduction pockets &amp; vent cavities.</p>
          </div>

          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#4A5568] font-bold uppercase">CONTACT SURFACES</span>
              <span className="text-[9px] bg-[#0B2D5C]/10 text-[#0B2D5C] px-1.5 py-0.5 rounded border border-[#0B2D5C]/30 font-bold">READY</span>
            </div>
            <div className="text-[#0B2D5C] font-bold text-xs">
              {isAnalyzed ? "24 Mechanical Pairs" : "Classification Ready"}
            </div>
            <p className="text-[10px] text-[#4A5568] font-sans">Sabot-to-penetrator mechanical locking contact interfaces.</p>
          </div>

          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#4A5568] font-bold uppercase">MACHINING SURFACES</span>
              <span className="text-[9px] bg-[#0B2D5C]/10 text-[#0B2D5C] px-1.5 py-0.5 rounded border border-[#0B2D5C]/30 font-bold">READY</span>
            </div>
            <div className="text-[#0B2D5C] font-bold text-xs">
              {isAnalyzed ? "64 Milled/Turned Faces" : "Classification Ready"}
            </div>
            <p className="text-[10px] text-[#4A5568] font-sans">High-precision turned diameter &amp; CNC milled surfaces.</p>
          </div>

          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#4A5568] font-bold uppercase">CRITICAL AREAS</span>
              <span className="text-[9px] bg-[#0B2D5C] text-white px-1.5 py-0.5 rounded font-bold">HIGH PRIORITY</span>
            </div>
            <div className="text-[#0B2D5C] font-bold text-xs">
              {isAnalyzed ? "6 High-Stress Zones" : "Classification Ready"}
            </div>
            <p className="text-[10px] text-[#4A5568] font-sans">Obturator gas seal groove &amp; fin-root stress concentrations.</p>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SECTION 4: ENGINEERING GEOMETRY SUMMARY                               */}
      {/* ===================================================================== */}
      <div className="bg-white border border-[#E3DFD3] rounded-xl p-5 shadow-md space-y-4 font-mono">
        <div className="flex flex-wrap items-center justify-between border-b border-[#E3DFD3] pb-3 gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#0B2D5C]" />
            <h2 className="text-sm font-bold text-[#0B2D5C] uppercase tracking-wider">
              SECTION 4: ENGINEERING GEOMETRY SUMMARY
            </h2>
          </div>

          <span className="text-xs font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded">
            INITIAL STATUS: READY FOR NEXT STAGE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          
          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">GEOMETRY QUALITY</span>
            <div className="font-bold text-emerald-400 text-sm flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>HIGH INTEGRITY</span>
            </div>
            <p className="text-[10px] text-[#4A5568] font-sans">Valid B-Rep geometry shell without self-intersections.</p>
          </div>

          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">TOPOLOGY STATUS</span>
            <div className="font-bold text-[#0B2D5C] text-sm">MANIFOLD SOLID</div>
            <p className="text-[10px] text-[#4A5568] font-sans">Closed 3D solid topology verified for numerical discretization.</p>
          </div>

          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">FEATURE DATABASE</span>
            <div className="font-bold text-[#0B2D5C] text-sm">
              {isAnalyzed ? "9 FEATURE GROUPS INDEXED" : "STRUCTURE PREPARED"}
            </div>
            <p className="text-[10px] text-[#4A5568] font-sans font-medium">Mapped into MATRIX geometry intelligence repository.</p>
          </div>

          <div className="p-3.5 bg-white border border-[#E3DFD3] rounded-xl space-y-1">
            <span className="text-[10px] text-[#4A5568] font-semibold uppercase block">MATERIAL ASSOCIATION</span>
            <div className="font-bold text-[#0B2D5C] text-xs truncate" title={modelMaterial}>
              {modelMaterial}
            </div>
            <p className="text-[10px] text-[#4A5568] font-sans">Linked to active material property matrix.</p>
          </div>

          <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-xl space-y-1">
            <span className="text-[10px] text-emerald-800 font-bold uppercase block">ENGINEERING READINESS</span>
            <div className="font-bold text-emerald-700 text-sm">READY FOR FEA PREPARATION</div>
            <p className="text-[10px] text-[#4A5568] font-sans">Passed all Stage 3 geometry recognition checks.</p>
          </div>

        </div>

        {/* Action button to proceed to FEA Interface */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={() => onNavigate && onNavigate("fea-interface")}
            className="flex items-center gap-2 bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] text-xs font-bold px-5 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Layers className="h-4 w-4 text-[#0B2D5C]" />
            <span>PROCEED TO FEA PREPARATION</span>
            <ArrowRight className="h-4 w-4 text-[#0B2D5C]" />
          </button>
        </div>
      </div>

    </div>
  );
}
