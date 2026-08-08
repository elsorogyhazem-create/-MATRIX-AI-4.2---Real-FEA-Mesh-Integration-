/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  FileText, 
  Activity, 
  Flame, 
  FlaskConical, 
  Wrench, 
  Plane, 
  Download, 
  BookOpen, 
  ChevronDown,
  Atom,
  Terminal,
  Cpu,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Zap
} from "lucide-react";
import { Material } from "../types";
import { MATERIALS_DATABASE } from "../data/materialsRepository";
import type { SetStatusHandler } from "../../../shared/navigation";
import { 
  EngineeringConfidenceCard, 
  WhyThisMaterialPanel, 
  EngineeringDataSourcePanel, 
  EngineeringTraceabilityCard, 
  ProfessionalBadgesRow, 
  EngineeringFooterDisclaimer 
} from "../../knowledge/components/EngineeringCredibilityPanels";
import SpectralAlloyAnalyzer from "../../ai/components/SpectralAlloyAnalyzer";

interface MaterialDetailsViewProps {
  initialMaterialId?: string;
  onSetStatus: SetStatusHandler;
}

export default function MaterialDetailsView({ initialMaterialId, onSetStatus }: MaterialDetailsViewProps) {
  const [pageMode, setPageMode] = useState<"oes-analyzer" | "spec-ledger">("oes-analyzer");
  const [selectedId, setSelectedId] = useState(initialMaterialId || MATERIALS_DATABASE[0].id);
  const [activeTab, setActiveTab] = useState("overview");
  const [isCompilingAnsys, setIsCompilingAnsys] = useState(false);
  const [ansysCodeGenerated, setAnsysCodeGenerated] = useState(false);

  const selectedMaterial = MATERIALS_DATABASE.find(m => m.id === selectedId) || MATERIALS_DATABASE[0];

  const tabs = [
    { id: "overview", label: "Overview", icon: FileText },
    { id: "mechanical", label: "Mechanical", icon: Activity },
    { id: "thermal", label: "Thermal", icon: Flame },
    { id: "chemical", label: "Chemical Composition", icon: FlaskConical },
    { id: "processing", label: "Processing Parameters", icon: Wrench },
    { id: "applications", label: "Structural Applications", icon: Plane },
    { id: "downloads", label: "CAD / FEM Downloads", icon: Download },
    { id: "research", label: "Research Publications", icon: BookOpen },
  ];

  // Simulated compiler for ANSYS card
  const handleCompileAnsys = () => {
    setIsCompilingAnsys(true);
    onSetStatus("STANDBY // COMPILING ANSYS APDL MATERIAL COMPONENT CARD");
    setTimeout(() => {
      setIsCompilingAnsys(false);
      setAnsysCodeGenerated(true);
      onSetStatus("ACTIVE // ANSYS CARD EXPORT_STABLE");
    }, 1500);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="space-y-3 font-sans">
            <div className="space-y-2">
              <h3 className="font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest">Macro-Structural Description</h3>
              <p className="text-sm text-zinc-700 leading-relaxed font-sans">{selectedMaterial.description}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-5 border-t border-[#E3DFD3]">
              <div className="space-y-3">
                <h4 className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Key Structural Pros</h4>
                <div className="space-y-2">
                  {selectedMaterial.strengths.map((str, idx) => (
                    <div key={idx} className="flex gap-2 text-xs text-[#4A5568] items-start">
                      <CheckCircle2 className="h-4 w-4 text-[#2E7D32] mt-0.5 shrink-0" />
                      <span>{str}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Material Constraints</h4>
                <div className="space-y-2">
                  {selectedMaterial.weaknesses.map((weak, idx) => (
                    <div key={idx} className="flex gap-2 text-xs text-[#4A5568] items-start">
                      <span className="h-2 w-2 rounded-full bg-[#F9A825] mt-1.5 shrink-0"></span>
                      <span>{weak}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case "mechanical":
        return (
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-[#E3DFD3] pb-2">
              Room Temperature Mechanical Limit State Properties (20°C / 293K)
            </h3>
            
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: "Yield Strength (0.2% Offset)", value: `${selectedMaterial.yieldStrength.value} ${selectedMaterial.yieldStrength.unit}`, sub: selectedMaterial.yieldStrength.condition || "Typical" },
                { label: "Ultimate Tensile Limit (UTS)", value: `${selectedMaterial.ultimateStrength.value} ${selectedMaterial.ultimateStrength.unit}`, sub: selectedMaterial.ultimateStrength.condition || "Typical" },
                { label: "Elastic Tensile Stiffness (Young's)", value: `${selectedMaterial.elasticModulus.value} ${selectedMaterial.elasticModulus.unit}`, sub: "ASTM Standard" },
                { label: "Poisson's Lateral Strain Coeff", value: selectedMaterial.poissonsRatio, sub: "Dimensionless" },
                { label: "Elongation (Fracture Limit)", value: `${selectedMaterial.elongation.value}${selectedMaterial.elongation.unit}`, sub: selectedMaterial.elongation.condition || "in 50mm" },
                { label: "Indentation Hardness Rating", value: `${selectedMaterial.hardness.value} ${selectedMaterial.hardness.scale}`, sub: "Material Surface Limit" }
              ].map((prop, idx) => (
                <div key={idx} className="bg-[#FAF8F3] border border-[#E3DFD3] p-4 rounded-md font-mono space-y-1">
                  <span className="text-[9px] text-zinc-500 uppercase block">{prop.label}</span>
                  <p className="text-lg font-bold text-[#0F172A]">{prop.value}</p>
                  <span className="text-[8px] text-zinc-500 block">{prop.sub}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case "thermal":
        return (
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-[#E3DFD3] pb-2">
              Microstructural Thermodynamic Properties
            </h3>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: "Thermal Conductivity (K-Factor)", value: `${selectedMaterial.thermalConductivity.value} ${selectedMaterial.thermalConductivity.unit}`, sub: selectedMaterial.thermalConductivity.condition || "Ambient" },
                { label: "Linear Coeff of Thermal Expansion (CTE)", value: `${selectedMaterial.thermalExpansion.value} ${selectedMaterial.thermalExpansion.unit}`, sub: selectedMaterial.thermalExpansion.condition || "Ambient" },
                { label: "Specific Heat Capacity (Cp)", value: `${selectedMaterial.specificHeat.value} ${selectedMaterial.specificHeat.unit}`, sub: "Volumetric constant" },
                { label: "Melting Point / Glass Transition (Tg)", value: `${selectedMaterial.meltingPoint.value} ${selectedMaterial.meltingPoint.unit}`, sub: selectedMaterial.meltingPoint.condition || "Liquidous transition" },
                { label: "Maximum Structural Service Temp", value: `${selectedMaterial.maxServiceTemp.value} ${selectedMaterial.maxServiceTemp.unit}`, sub: selectedMaterial.maxServiceTemp.condition || "Continuous structural limit" }
              ].map((prop, idx) => (
                <div key={idx} className="bg-[#FAF8F3] border border-[#E3DFD3] p-4 rounded-md font-mono space-y-1">
                  <span className="text-[9px] text-zinc-500 uppercase block">{prop.label}</span>
                  <p className="text-lg font-bold text-[#0F172A]">{prop.value}</p>
                  <span className="text-[8px] text-zinc-500 block">{prop.sub}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case "chemical":
        return (
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-[#E3DFD3] pb-2">
              Crystalline & Alloy Chemical Chemistry
            </h3>

            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {/* Visual table */}
                <div className="space-y-3">
                  <h4 className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest">Elemental Fraction List</h4>
                  <div className="border border-[#E3DFD3] bg-white rounded-md divide-y divide-slate-100 font-mono text-xs">
                    {selectedMaterial.chemicalComposition.map((comp, idx) => (
                      <div key={idx} className="flex justify-between py-2 px-3">
                        <span className="text-zinc-500">{comp.element}</span>
                        <span className="text-zinc-800 font-bold">{comp.percentage}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Micro-crystalline notes */}
                <div className="space-y-4 font-mono text-xs text-[#4A5568] bg-slate-50 p-5 border border-[#E3DFD3] rounded-md">
                  <span className="font-bold text-[#0B2D5C] flex items-center gap-1.5 uppercase">
                    <Atom className="h-4 w-4 animate-pulse" /> Crystal Lattice Configuration
                  </span>
                  <div className="space-y-2 font-sans text-xs text-zinc-700">
                    <p>
                      <span className="font-mono font-bold text-[#0F172A]">Lattice:</span> {selectedMaterial.crystalStructure}
                    </p>
                    <p className="leading-relaxed">
                      Microstructure phase transitions are highly dependent on thermal processing curves. Quenching traps martensitic or fine interplanar precipitates (such as MgZn₂ in Al-7075 or Nb-precipitates in Inconel 718), providing macroscopic shear friction locks.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "processing":
        return (
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-[#E3DFD3] pb-2">
              Manufacturing & Processing Protocols
            </h3>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Heat Treatments */}
              <div className="border border-[#E3DFD3] bg-white p-5 rounded-md space-y-3 shadow-2xs">
                <span className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Heat Treatment Profiles</span>
                <div className="space-y-3 font-sans text-xs text-zinc-700">
                  {selectedMaterial.heatTreatment.map((ht, idx) => (
                    <div key={idx} className="flex gap-2 items-start border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                      <span className="font-mono font-bold text-[#0B2D5C] text-[10px] bg-blue-50 h-5 w-5 flex items-center justify-center shrink-0 border border-blue-100 rounded-md">
                        {idx + 1}
                      </span>
                      <p>{ht}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Manufacturing suitability */}
              <div className="space-y-4">
                <div className="border border-[#E3DFD3] bg-white p-5 rounded-md space-y-3 font-sans text-xs text-zinc-700 shadow-2xs">
                  <span className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Validated Production Methods</span>
                  <ul className="list-disc pl-4 space-y-2">
                    {selectedMaterial.manufacturingMethods.map((m, idx) => (
                      <li key={idx} className="leading-relaxed">{m}</li>
                    ))}
                  </ul>
                </div>

                {/* Machinability gauge */}
                <div className="border border-[#E3DFD3] bg-white p-5 rounded-md space-y-3 font-mono text-xs shadow-2xs">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Machinability Index</span>
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400 font-bold">BASE STANDARD AISI B1112 STEEL = 100%</span>
                    <span className="text-[#0B2D5C] font-bold">{selectedMaterial.machinabilityIndex}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${selectedMaterial.machinabilityIndex}%` }}
                      className="h-full bg-[#0B2D5C]"
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "applications":
        return (
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-[#E3DFD3] pb-2">
              High-Stamina Structural Applications
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              {selectedMaterial.applications.map((app, idx) => (
                <div key={idx} className="border border-[#E3DFD3] bg-white p-4 rounded-md flex gap-3 items-center shadow-2xs">
                  <div className="h-8 w-8 flex items-center justify-center bg-blue-50 border border-blue-100 text-[#0B2D5C] shrink-0 rounded-md">
                    <Plane className="h-4 w-4" />
                  </div>
                  <span className="text-xs text-zinc-800 font-sans font-semibold leading-tight">{app}</span>
                </div>
              ))}
            </div>
          </div>
        );

      case "downloads":
        return (
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-[#E3DFD3] pb-2">
              Simulated Material Card Compiler for FEM & CAD Solid Solvers
            </h3>

            <div className="grid md:grid-cols-12 gap-4">
              {/* Select target software */}
              <div className="md:col-span-4 space-y-4">
                <div className="border border-[#E3DFD3] bg-white p-5 rounded-md space-y-3 font-mono text-xs text-zinc-700 shadow-sm animate-fade-in">
                  <span className="font-bold text-[#0F172A] uppercase tracking-wider block">Target Export Platform</span>
                  <div className="space-y-2">
                    {["ANSYS APDL (Thermal-Structural)", "Siemens NX Mat Card", "Autodesk Fusion XML", "Abaqus Input file (.inp)"].map((opt, idx) => (
                      <label key={idx} className="flex items-center gap-2 cursor-pointer p-2 hover:bg-slate-50 border border-transparent hover:border-[#E3DFD3] rounded-md transition-colors">
                        <input type="radio" name="target_platform" defaultChecked={idx === 0} className="accent-[#0B2D5C]" />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                  
                  <button 
                    onClick={handleCompileAnsys}
                    disabled={isCompilingAnsys}
                    className="w-full mt-4 flex items-center justify-center gap-1.5 border border-[#0B2D5C]/30 bg-[#0B2D5C]/10 hover:bg-[#0B2D5C]/20 text-[#0B2D5C] px-4 py-2.5 font-mono text-xs cursor-pointer transition-colors rounded-md font-bold"
                  >
                    <Terminal className="h-4 w-4" />
                    {isCompilingAnsys ? "COMPILING APDL CARD..." : "COMPILE SOLID CARD"}
                  </button>
                </div>
              </div>

              {/* Code output window (kept dark for professional mesh viewport feel) */}
              <div className="md:col-span-8 border border-zinc-950 bg-zinc-900 p-4 rounded-md relative overflow-hidden font-mono text-[11px] leading-relaxed shadow-md">
                {/* Tab heading block */}
                <div className="flex justify-between items-center border-b border-zinc-800 pb-2 mb-3 text-[10px] text-zinc-500 uppercase">
                  <span>Export Stream: APDL_CARD_GEN</span>
                  <span className="text-cyan-400">COMPILER: STABLE v3.1</span>
                </div>

                {ansysCodeGenerated ? (
                  <pre className="text-zinc-300 bg-black/50 p-4 rounded-sm border border-zinc-800 overflow-x-auto select-all max-h-64">
{`! ANSYS MECHANICAL APDL - ${selectedMaterial.name.toUpperCase()} MATERIAL PROFILE
! Generated automatically by MATRIX AI Platform on 2026-07-18

/PREP7
MPTEMP,,,,,,,,
MPTEMP,1,20  ! Reference Temperature (20°C)

! Density
MPDATA,DENS,1,,${selectedMaterial.density.value * 1000}  ! Density in kg/m³

! Elastic Modulus (GPa to Pa)
MPDATA,EX,1,,${selectedMaterial.elasticModulus.value}e9  ! Young's Modulus

! Poisson's Ratio
MPDATA,PRXY,1,,${selectedMaterial.poissonsRatio}

! Yield Resistance
MPDATA,YieldLimit,1,,${selectedMaterial.yieldStrength.value}e6 ! Pa

! Thermal Expansion Coeff
MPDATA,ALPX,1,,${selectedMaterial.thermalExpansion.value}e-6 ! CTE

! Specific Heat capacity
MPDATA,C,1,,${selectedMaterial.specificHeat.value} ! J/kg·K

! Thermal Conductivity
MPDATA,KXX,1,,${selectedMaterial.thermalConductivity.value} ! W/m·K
FINISH`}
                  </pre>
                ) : (
                  <div className="h-48 flex flex-col items-center justify-center text-center text-zinc-500 space-y-2">
                    <Cpu className="h-10 w-10 text-zinc-700 animate-pulse" />
                    <p>READY FOR INTERACTIVE COMPILATION</p>
                    <p className="text-[10px] font-sans text-[#4A5568] max-w-sm">Select software target on the left and click 'Compile Solid Card' to generate high-fidelity anisotropic mesh property definitions.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case "research":
        return (
          <div className="space-y-3">
            <h3 className="font-mono text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-[#E3DFD3] pb-2">
              Scientific Publications & ASTM References
            </h3>

            <div className="space-y-4">
              {selectedMaterial.researchPapers.map((paper, idx) => (
                <div 
                  key={idx} 
                  className="border border-[#E3DFD3] bg-white p-5 rounded-md space-y-2 hover:border-[#0B2D5C] transition-colors group shadow-2xs"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-[9px] font-bold text-[#2E7D32] bg-[#2E7D32]/5 border border-[#2E7D32]/10 px-2 py-0.5 rounded-sm">
                      {paper.journal} // {paper.year}
                    </span>
                    <span className="font-mono text-[9px] text-zinc-400 font-bold uppercase">
                      DOI: {paper.doi}
                    </span>
                  </div>

                  <h4 className="font-sans font-bold text-sm text-[#0F172A] group-hover:text-[#0B2D5C] transition-colors">
                    {paper.title}
                  </h4>

                  <p className="font-mono text-[10px] text-zinc-500">AUTHORS: {paper.author}</p>

                  <div className="flex justify-end pt-3 border-t border-slate-100 font-mono text-[10px]">
                    <a 
                      href={`https://doi.org/${paper.doi}`}
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-1 text-zinc-500 hover:text-[#0B2D5C] transition-colors"
                    >
                      ACCESS FULL PAPER IN NEW WINDOW
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[#FAF8F3] overflow-hidden p-4 space-y-3 font-sans">
      
      {/* Top Page Mode Switcher */}
      <div className="flex flex-col sm:flex-row border border-[#E3DFD3] bg-white rounded-xl p-1.5 shadow-xs font-mono text-xs gap-1 shrink-0">
        <button
          onClick={() => setPageMode("oes-analyzer")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-bold transition-all cursor-pointer ${
            pageMode === "oes-analyzer"
              ? "bg-[#0B2D5C] text-white shadow-xs"
              : "text-[#4A5568] hover:text-zinc-900 hover:bg-slate-50"
          }`}
        >
          <Zap className="h-4 w-4" />
          <span>AI SPECTRAL ALLOY IDENTIFICATION ENGINE (OES)</span>
        </button>
        <button
          onClick={() => setPageMode("spec-ledger")}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-bold transition-all cursor-pointer ${
            pageMode === "spec-ledger"
              ? "bg-[#0B2D5C] text-white shadow-xs"
              : "text-[#4A5568] hover:text-zinc-900 hover:bg-slate-50"
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>MATERIAL SPECIFICATION LEDGER</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">

      {pageMode === "oes-analyzer" ? (
        <SpectralAlloyAnalyzer 
          onSelectMaterialForDetails={(matId) => {
            setSelectedId(matId);
            setPageMode("spec-ledger");
          }} 
        />
      ) : (
        <>
          {/* Header Selector bar with Badges */}
          <div className="border border-[#E3DFD3] bg-white p-6 rounded-xl shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black text-[#0F172A] font-sans tracking-tight">{selectedMaterial.name}</h1>
                  <span className="font-mono text-xs font-bold text-[#0B2D5C] bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                    {selectedMaterial.class}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 font-sans">
                  Deep-dive structural specification ledger covering crystallography, thermodynamic boundaries, and APDL CAD exporting.
                </p>
              </div>

              {/* Selected material selector dropdown */}
              <div className="relative w-full md:w-80 shrink-0">
                <select
                  value={selectedId}
                  onChange={(e) => {
                    setSelectedId(e.target.value);
                    setAnsysCodeGenerated(false); // Reset compiled state
                  }}
                  className="w-full bg-white border border-[#E3DFD3] text-xs font-mono font-bold text-[#0F172A] rounded-lg py-2.5 px-3 focus:outline-none focus:border-[#0B2D5C] appearance-none cursor-pointer shadow-2xs"
                >
                  {MATERIALS_DATABASE.map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.class})</option>
                  ))}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-zinc-400">
                  <ChevronDown className="h-4 w-4" />
                </div>
              </div>
            </div>

            {/* Professional Status Badges */}
            <ProfessionalBadgesRow material={selectedMaterial} />
          </div>

          {/* FCR-3 Engineering Credibility Grid: Confidence Card + Recommendation Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-5">
              <EngineeringConfidenceCard material={selectedMaterial} />
            </div>
            <div className="lg:col-span-7">
              <WhyThisMaterialPanel material={selectedMaterial} />
            </div>
          </div>

          {/* FCR-3 Engineering Traceability Card */}
          <EngineeringTraceabilityCard material={selectedMaterial} />

          {/* FCR-3 Engineering Data Sources Panel */}
          <EngineeringDataSourcePanel material={selectedMaterial} />

          {/* Tabs Layout: Left Column Tabs buttons, Right Column content panel */}
          <div className="grid lg:grid-cols-12 gap-4 items-start pt-2">
            
            {/* Left 3 Columns Tabs */}
            <div className="lg:col-span-3 border border-[#E3DFD3] bg-white p-4 space-y-1 rounded-xl shadow-2xs">
              <span className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest font-bold px-3 py-1 block">SPEC SHEETS INDEX</span>
              
              <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-x-visible gap-1 pb-2 lg:pb-0 scrollbar-none">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-3 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-left border rounded-md transition-all duration-150 shrink-0 cursor-pointer
                        ${isActive 
                          ? "border-[#0B2D5C] bg-blue-50/50 text-[#0B2D5C]" 
                          : "border-transparent text-zinc-500 hover:text-zinc-800 hover:bg-slate-50"}`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 9 Columns content panel */}
            <div className="lg:col-span-9 border border-[#E3DFD3] bg-white p-6 rounded-xl shadow-2xs">
              {renderTabContent()}
            </div>

          </div>
        </>
      )}

      {/* Footer Disclaimer */}
      <EngineeringFooterDisclaimer />

      </div>
    </div>
  );
}
