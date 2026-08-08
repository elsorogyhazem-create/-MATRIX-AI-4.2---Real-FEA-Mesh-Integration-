/*
 * Copyright 2026 MATRIX AI Enterprise
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Sliders,
  Database,
  Search,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Layers,
  Box,
  Cpu,
  BarChart2,
  TrendingUp,
  Award,
  Printer,
  Download,
  Share2,
  ArrowRight,
  Check,
  Zap,
  Filter,
  Info,
  AlertCircle,
  Dumbbell,
  Flame,
  Weight,
  DollarSign,
  Hammer,
  Settings,
  Target,
  FileCheck,
  Building2,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Lock,
  Unlock,
  Activity,
  Eye,
  X,
  Brain,
  Plus,
  Trash2,
  RefreshCw
} from "lucide-react";

export default function EngineeringSelectionWorkspace() {
  const [activeTab, setActiveTab] = useState<string>("section-mission");
  // 1. Mission / Project Objective State
  const [projectTitle, setProjectTitle] = useState("Aerospace Engine Mounting Bracket - High Load Assembly");
  const [applicationDomain, setApplicationDomain] = useState("Aerospace & Propulsion");
  const [targetLoad, setTargetLoad] = useState(120); // kN
  const [massThreshold, setMassThreshold] = useState(3.5); // kg
  const [safetyFactor, setSafetyFactor] = useState(2.5);

  // 2. Engineering Requirements Input States
  const [reqProjectName, setReqProjectName] = useState("Aerospace Engine Mounting Bracket");
  const [reqProjectId, setReqProjectId] = useState("PRJ-2026-AERO-0841");
  const [reqMissionDesc, setReqMissionDesc] = useState("Primary structural mounting bracket for high-thrust turbine engine assembly operating under extreme vibrational fatigue and thermal cycles.");
  const [reqDiscipline, setReqDiscipline] = useState("Aerospace Structural & Propulsion Engineering");
  const [reqCustomer, setReqCustomer] = useState("Global Defense & Commercial Aerospace Authority");
  const [reqTargetApp, setReqTargetApp] = useState("Turbine Engine Nacelle Mounting System");
  const [reqPriority, setReqPriority] = useState("Critical (Level 1 / Flight Essential)");

  // Wizard Accordion State: Only one section expanded at a time
  const [activeAccordion, setActiveAccordion] = useState<string>("mechanical");

  // 1. Mechanical Requirements (10 parameters - retained)
  const [mechRequirements, setMechRequirements] = useState([
    { id: "yield_strength", name: "Yield Strength", value: "850", unit: "MPa", weight: "Critical", units: ["MPa", "GPa", "psi", "ksi"] },
    { id: "uts", name: "Ultimate Tensile Strength", value: "980", unit: "MPa", weight: "Critical", units: ["MPa", "GPa", "psi", "ksi"] },
    { id: "elastic_modulus", name: "Elastic Modulus (Young's Modulus)", value: "115", unit: "GPa", weight: "High", units: ["GPa", "MPa", "Mpsi"] },
    { id: "hardness", name: "Hardness", value: "36", unit: "HRC", weight: "Medium", units: ["HRC", "HB", "HV", "HRB"] },
    { id: "fatigue_strength", name: "Fatigue Strength", value: "510", unit: "MPa", weight: "High", units: ["MPa", "psi", "ksi"] },
    { id: "fracture_toughness", name: "Fracture Toughness", value: "55", unit: "MPa·m¹/²", weight: "High", units: ["MPa·m¹/²", "ksi·in¹/²"] },
    { id: "impact_resistance", name: "Impact Resistance", value: "35", unit: "J", weight: "Medium", units: ["J", "ft-lbs", "kJ/m²"] },
    { id: "wear_resistance", name: "Wear Resistance", value: "High", unit: "Index", weight: "Low", units: ["Index", "mm³/N·m", "ASTM G65"] },
    { id: "ductility", name: "Ductility", value: "12", unit: "% Elongation", weight: "Medium", units: ["% Elongation", "% Area Red."] },
    { id: "density", name: "Density", value: "4.43", unit: "g/cm³", weight: "High", units: ["g/cm³", "kg/m³", "lb/in³"] },
  ]);

  // 2. Thermal Requirements (4 parameters)
  const [thermalRequirements, setThermalRequirements] = useState([
    { id: "max_temp", name: "Max Operating Temperature", value: "600", unit: "°C", weight: "Critical", units: ["°C", "°F", "K"] },
    { id: "thermal_cond", name: "Thermal Conductivity", value: "12.5", unit: "W/m·K", weight: "Medium", units: ["W/m·K", "Btu/hr·ft·°F"] },
    { id: "cte", name: "Coeff of Thermal Expansion (CTE)", value: "8.6", unit: "µm/m·K", weight: "High", units: ["µm/m·K", "10⁻⁶/°F"] },
    { id: "specific_heat", name: "Specific Heat Capacity", value: "520", unit: "J/kg·K", weight: "Low", units: ["J/kg·K", "Btu/lb·°F"] },
  ]);

  // 3. Environmental Requirements (3 parameters)
  const [envRequirements, setEnvRequirements] = useState([
    { id: "corrosion_resistance", name: "Corrosion Resistance Rating", value: "High", unit: "ASTM B117", weight: "High", units: ["ASTM B117", "ISO 9227", "NACE"] },
    { id: "vacuum_outgassing", name: "Vacuum Outgassing (TML)", value: "< 1.0", unit: "% TML", weight: "Critical", units: ["% TML", "% CVCM"] },
    { id: "radiation_uv", name: "UV & Chemical Exposure", value: "Severe", unit: "Rating", weight: "Medium", units: ["Rating", "Class A", "Class B"] },
  ]);

  // 4. Manufacturing Constraints (4 parameters)
  const [mfgRequirements, setMfgRequirements] = useState([
    { id: "primary_method", name: "Primary Fabrication Process", value: "DMLS / 5-Axis CNC", unit: "Process", weight: "High", units: ["Process", "CNC Only", "DMLS Only", "Forging"] },
    { id: "layer_thickness", name: "Additive Layer Resolution", value: "30", unit: "µm", weight: "Medium", units: ["µm", "mm", "mil"] },
    { id: "machinability", name: "Machinability Index", value: "> 20", unit: "%", weight: "Medium", units: ["%", "AISI 1212 = 100%"] },
    { id: "heat_treatment", name: "Heat Treatment Specification", value: "AMS 2801 Anneal", unit: "Spec", weight: "High", units: ["Spec", "STA", "Stress Relieved"] },
  ]);

  // 5. Cost Constraints (3 parameters)
  const [costRequirements, setCostRequirements] = useState([
    { id: "max_material_cost", name: "Max Material Cost Limit", value: "85.00", unit: "$/kg", weight: "High", units: ["$/kg", "$/lb", "€/kg"] },
    { id: "tooling_budget", name: "Tooling & Fixture Budget", value: "15,000", unit: "USD", weight: "Medium", units: ["USD", "EUR", "GBP"] },
    { id: "batch_volume", name: "Target Production Batch", value: "250", unit: "Units/yr", weight: "Low", units: ["Units/yr", "Prototypes", "Mass Prod"] },
  ]);

  // 6. Standards & Compliance (3 parameters)
  const [standardsRequirements, setStandardsRequirements] = useState([
    { id: "material_spec", name: "Material Specification Standard", value: "AMS 4928 / ASTM B348", unit: "Standard", weight: "Critical", units: ["Standard", "AMS", "ASTM", "ISO"] },
    { id: "inspection_level", name: "Quality & NDT Inspection Level", value: "Class 1 X-Ray + Dye Pen", unit: "Level", weight: "Critical", units: ["Level", "Class 1", "Class 2", "Standard"] },
    { id: "certification", name: "Certification Package", value: "EN 10204 3.1 Traceable", unit: "Cert", weight: "High", units: ["Cert", "3.1", "3.2", "FAA Form 8130"] },
  ]);

  const WIZARD_SECTIONS = [
    { id: "mechanical", title: "Mechanical Requirements" },
    { id: "thermal", title: "Thermal Requirements" },
    { id: "environmental", title: "Environmental Requirements" },
    { id: "manufacturing", title: "Manufacturing Constraints" },
    { id: "cost", title: "Cost Constraints" },
    { id: "standards", title: "Standards & Compliance" },
  ];

  const handleReqChange = (
    setter: React.Dispatch<React.SetStateAction<any[]>>,
    domainId: string,
    id: string,
    field: "value" | "unit" | "weight",
    val: string
  ) => {
    setter((prev: any[]) => {
      const nextState = prev.map((item) => (item.id === id ? { ...item, [field]: val } : item));
      const allCompleted = nextState.every((item) => item.value.trim() !== "");

      // Automatic Progression: collapse current smoothly and expand next section
      if (allCompleted && activeAccordion === domainId) {
        const currIdx = WIZARD_SECTIONS.findIndex((s) => s.id === domainId);
        if (currIdx !== -1 && currIdx < WIZARD_SECTIONS.length - 1) {
          const nextSec = WIZARD_SECTIONS[currIdx + 1];
          setTimeout(() => {
            setActiveAccordion(nextSec.id);
          }, 350);
        } else if (currIdx === WIZARD_SECTIONS.length - 1) {
          setTimeout(() => {
            setActiveAccordion("");
          }, 350);
        }
      }
      return nextState;
    });
  };

  // Completion metrics calculation
  const mechCompleted = mechRequirements.filter((d) => d.value.trim() !== "").length;
  const thermalCompleted = thermalRequirements.filter((d) => d.value.trim() !== "").length;
  const envCompleted = envRequirements.filter((d) => d.value.trim() !== "").length;
  const mfgCompleted = mfgRequirements.filter((d) => d.value.trim() !== "").length;
  const costCompleted = costRequirements.filter((d) => d.value.trim() !== "").length;
  const standardsCompleted = standardsRequirements.filter((d) => d.value.trim() !== "").length;

  const totalParams = 27;
  const totalCompletedParams =
    mechCompleted + thermalCompleted + envCompleted + mfgCompleted + costCompleted + standardsCompleted;
  const overallPct = Math.round((totalCompletedParams / totalParams) * 100);

  const isStandardsComplete = standardsCompleted === standardsRequirements.length;
  const isRequirementsComplete = totalCompletedParams === totalParams;

  // 3. Stage 3A & 3B: AI Engineering Search Engine, Matching Threshold & Candidate State
  const [searchQuery, setSearchQuery] = useState("High yield strength titanium or nickel superalloy for aerospace bracket under 600°C");
  const [selectedClassFilter, setSelectedClassFilter] = useState("All");
  const [isSearching, setIsSearching] = useState(false);

  const [matchThreshold, setMatchThreshold] = useState<number>(80);
  const [isSearchEngineActive, setIsSearchEngineActive] = useState<boolean>(false);
  const [searchEngineStep, setSearchEngineStep] = useState<number>(0); // 0 = Idle, 1..6 = Processing steps, 7 = Complete
  const [searchProgress, setSearchProgress] = useState<number>(0);
  const [selectedDetailMaterial, setSelectedDetailMaterial] = useState<any | null>(null);

  // Stage 3C: Engineering Comparison Workspace State (Automatically selects top 3 qualified materials)
  const [comparisonMaterialIds, setComparisonMaterialIds] = useState<string[]>([
    "MAT-000001", // Rank 1: Ti-6Al-4V Grade 5 (98.8%)
    "MAT-000002", // Rank 2: Inconel 718 (96.4%)
    "MAT-000005", // Rank 3: Maraging Steel 300 (88.5%)
  ]);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [hasRunEvaluation, setHasRunEvaluation] = useState<boolean>(false);
  const [showAddMaterialModal, setShowAddMaterialModal] = useState<boolean>(false);
  const [replacingSlotIndex, setReplacingSlotIndex] = useState<number | null>(null);

  const SEARCH_ENGINE_STEPS = [
    { num: 1, title: "Analysing Engineering Requirements", detail: "Parsing 27 parametric constraints across 6 requirement domains..." },
    { num: 2, title: "Searching Engineering Materials Database", detail: "Querying multi-material database (5,420 verified aerospace & industrial alloys)..." },
    { num: 3, title: "Eliminating Non-Compliant Materials", detail: "Filtering out low yield strength & non-compliant physical property profiles..." },
    { num: 4, title: "Verifying ASTM / ISO / MIL Standards", detail: "Auditing material spec compliance (AMS 4928, ASTM B348, ISO 9001)..." },
    { num: 5, title: "Calculating Engineering Match Score", detail: "Executing Pareto multi-objective constraint fulfillment scoring..." },
    { num: 6, title: "Selecting Best Candidate Materials", detail: "Applying 80% Match Threshold filter & selecting qualified alloys..." },
  ];

  // 4. Stage 3B: Candidate Materials Dataset with Match Scores, Standards & Primary Engineering Advantages
  const allCandidateMaterials = [
    {
      id: "MAT-000001",
      name: "Ti-6Al-4V Grade 5 Titanium",
      class: "Titanium Alloy",
      matchScore: 98.8,
      yieldStrength: "910 MPa",
      density: "4.43 g/cm³",
      maxTemp: "400 °C",
      cost: "High ($48/kg)",
      mfg: "CNC Machining / DMLS 3D Printing",
      standards: "AMS 4928 • ASTM B348 • MIL-T-9047 • ISO 5832-3",
      advantages: "Exceptional strength-to-weight ratio, high fatigue endurance limit, superior stress corrosion cracking resistance",
      badge: "Best Engineering Match",
      badgeColor: "bg-amber-500/10 text-amber-700 border border-amber-300",
      status: "Verified",
      description: "Premier aerospace structural alloy combining outstanding strength-to-weight ratio and elevated fatigue resistance under cyclic flight loads."
    },
    {
      id: "MAT-000002",
      name: "Inconel 718 Superalloy",
      class: "Nickel Superalloy",
      matchScore: 96.4,
      yieldStrength: "1,100 MPa",
      density: "8.19 g/cm³",
      maxTemp: "700 °C",
      cost: "Very High ($75/kg)",
      mfg: "Precision Forging / Investment Casting",
      standards: "AMS 5662 • ASTM B637 • MIL-N-23229 • GE C50TF14",
      advantages: "Outstanding high-temperature creep resistance up to 700°C, oxidation resistance, high tensile yield strength",
      badge: "High Temp Leader",
      badgeColor: "bg-blue-50 text-blue-700 border border-blue-200",
      status: "Verified",
      description: "Precipitation-hardenable nickel-chromium superalloy engineered for extreme thermal environments and high-stress turbine mounting brackets."
    },
    {
      id: "MAT-000005",
      name: "Maraging Steel 300",
      class: "High-Strength Steel",
      matchScore: 88.5,
      yieldStrength: "2,000 MPa",
      density: "8.10 g/cm³",
      maxTemp: "400 °C",
      cost: "High ($38/kg)",
      mfg: "Vacuum Arc Remelting / CNC Milling",
      standards: "AMS 6514 • ASTM A538 • MIL-S-46850",
      advantages: "Ultra-high yield strength, exceptional fracture toughness, minimal dimensional distortion during heat treatment",
      badge: "Ultra High Strength",
      badgeColor: "bg-indigo-50 text-indigo-700 border border-indigo-200",
      status: "Verified",
      description: "Iron-nickel martensitic steel providing extreme yield strength and high damage tolerance for critical mechanical structural fittings."
    },
    {
      id: "MAT-000003",
      name: "Al 7075-T6 Aerospace Aluminum",
      class: "Aluminum Alloy",
      matchScore: 84.2,
      yieldStrength: "505 MPa",
      density: "2.81 g/cm³",
      maxTemp: "120 °C",
      cost: "Moderate ($12/kg)",
      mfg: "5-Axis CNC Milling",
      standards: "AMS 4027 • ASTM B209 • MIL-A-22771 • EN 485",
      advantages: "Ultra-lightweight density profile, high specific strength, excellent machinability and low raw material cost",
      badge: "Lightweight Leader",
      badgeColor: "bg-slate-100 text-slate-700 border border-slate-200",
      status: "Verified",
      description: "Zinc-alloyed high-strength aluminum alloy optimized for mass reduction where thermal operating limits remain moderate."
    },
    {
      id: "MAT-000004",
      name: "Stainless Steel 316L",
      class: "Stainless Steel",
      matchScore: 79.1,
      yieldStrength: "290 MPa",
      density: "8.00 g/cm³",
      maxTemp: "800 °C",
      cost: "Low ($6.50/kg)",
      mfg: "Machining / Casting / DMLS",
      standards: "ASTM A240 • AMS 5507 • ISO 15156",
      advantages: "Austenitic corrosion resistance, excellent weldability, cost-effective supply chain",
      badge: "Filtered Out (<80%)",
      badgeColor: "bg-rose-50 text-rose-700 border border-rose-200",
      status: "Rejected",
      description: "Austenitic stainless steel offering superior corrosion resistance but insufficient yield strength for critical flight loads."
    },
    {
      id: "MAT-000006",
      name: "Hastelloy C-276",
      class: "Nickel Superalloy",
      matchScore: 72.3,
      yieldStrength: "355 MPa",
      density: "8.89 g/cm³",
      maxTemp: "1,040 °C",
      cost: "Very High ($82/kg)",
      mfg: "Wrought / Cast",
      standards: "ASTM B575 • AMS 5530 • NACE MR0175",
      advantages: "Extreme chemical corrosion immunity, high thermal ceiling",
      badge: "Filtered Out (<80%)",
      badgeColor: "bg-rose-50 text-rose-700 border border-rose-200",
      status: "Rejected",
      description: "Extreme corrosion resistance superalloy, but excessive weight density and lower yield strength fail mechanical threshold."
    }
  ];

  // Stage 3B Search Rule: Filter materials >= 80% Match Threshold and sort automatically from Highest to Lowest score
  const qualifiedCandidateMaterials = allCandidateMaterials
    .filter(
      (mat) =>
        mat.matchScore >= matchThreshold &&
        (selectedClassFilter === "All" || mat.class.includes(selectedClassFilter))
    )
    .sort((a, b) => b.matchScore - a.matchScore);

  // Stage 3C: Derived Comparison Materials list from active IDs
  const comparisonMaterials = comparisonMaterialIds
    .map((id) => allCandidateMaterials.find((m) => m.id === id))
    .filter(Boolean) as typeof allCandidateMaterials;

  // Stage 3C User Controls: Remove, Replace, Add & Run AI Evaluation
  const handleRemoveFromComparison = (idToRemove: string) => {
    setComparisonMaterialIds((prev) => prev.filter((id) => id !== idToRemove));
    setHasRunEvaluation(false);
  };

  const handleReplaceMaterial = (slotIndex: number, newMaterialId: string) => {
    setComparisonMaterialIds((prev) => {
      const updated = [...prev];
      updated[slotIndex] = newMaterialId;
      return updated;
    });
    setReplacingSlotIndex(null);
    setHasRunEvaluation(false);
  };

  const handleAddToComparison = (newMaterialId: string) => {
    if (comparisonMaterialIds.length < 4) {
      setComparisonMaterialIds((prev) => [...prev, newMaterialId]);
    }
    setShowAddMaterialModal(false);
    setHasRunEvaluation(false);
  };

  const handleRunEvaluation = () => {
    setIsEvaluating(true);
    setTimeout(() => {
      setIsEvaluating(false);
      setHasRunEvaluation(true);
      setTimeout(() => {
        const el = document.getElementById("section-recommendation");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }, 1200);
  };

  const handleStartSearchEngine = () => {
    setIsSearching(true);
    setIsSearchEngineActive(true);
    setSearchEngineStep(1);
    setSearchProgress(15);

    // Smooth scroll to search engine section
    setTimeout(() => {
      const el = document.getElementById("section-search-engine");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }, 50);

    // Sequential animation sequence over ~2.4 seconds
    const interval = setInterval(() => {
      setSearchEngineStep((prevStep) => {
        if (prevStep < 6) {
          const nextStep = prevStep + 1;
          setSearchProgress(Math.min(100, Math.round((nextStep / 6) * 100)));
          return nextStep;
        } else {
          clearInterval(interval);
          setSearchEngineStep(7); // Complete State
          setSearchProgress(100);
          setIsSearching(false);

          // Automatically scroll smoothly to Candidate Materials section
          setTimeout(() => {
            const candidateEl = document.getElementById("section-candidates");
            if (candidateEl) candidateEl.scrollIntoView({ behavior: "smooth" });
          }, 1200);

          return 7;
        }
      });
    }, 400);
  };

  const handleRunSearch = () => {
    handleStartSearchEngine();
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[#F5F7FA] overflow-hidden p-4 md:p-6 space-y-4 font-sans">
      
      {/* TOP WORKSPACE HEADER BANNER */}
      <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white rounded-xl p-5 border border-slate-800 shadow-md relative overflow-hidden shrink-0">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Cpu className="h-48 w-48 text-cyan-400" />
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="bg-[#1565C0] text-white text-[10px] font-mono font-black px-2 py-0.5 rounded tracking-widest uppercase">
                V2.1 ENTERPRISE
              </span>
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-700 text-[10px] font-mono font-bold px-2 py-0.5 rounded flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                INTEGRATED SELECTION ENGINE ACTIVE
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
              ENGINEERING SELECTION WORKSPACE
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handlePrintReport}
              className="flex items-center gap-2 bg-[#1565C0] hover:bg-[#104990] text-white px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>EXPORT REPORT PDF</span>
            </button>
            <button
              onClick={() => setActiveTab("section-export")}
              className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all cursor-pointer"
            >
              <FileCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>VIEW DECISION PACKAGE</span>
            </button>
          </div>
        </div>

        {/* SECTION QUICK JUMP TABS BAR */}
        <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto scrollbar-none font-mono text-[11px]">
          <span className="text-slate-400 font-bold uppercase tracking-wider mr-2 whitespace-nowrap">WORKSPACE TABS:</span>
          {[
            { id: "section-mission", label: "1. Mission" },
            { id: "section-requirements", label: "2. Requirements" },
            { id: "section-search", label: "3. AI Search" },
            { id: "section-candidates", label: "4. Candidates" },
            { id: "section-comparison", label: "5. Comparison" },
            { id: "section-recommendation", label: "6. AI Recommendation" },
            { id: "section-cad", label: "7. CAD Compat" },
            { id: "section-export", label: "8. Export Report" },
            { id: "all", label: "All Sections" }
          ].map((sec) => (
            <button
              key={sec.id}
              onClick={() => setActiveTab(sec.id)}
              className={`px-3 py-1 rounded font-mono text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === sec.id
                  ? "bg-[#1565C0] text-white shadow-xs"
                  : "bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700"
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB CONTENT PANEL CONTAINER */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-6 pr-1">

      {/* SECTION 1: MISSION / PROJECT OBJECTIVE */}
      <section id="section-mission" className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-sm">
              01
            </div>
            <div>
              <h2 className="font-mono text-base font-black text-[#0F172A] uppercase tracking-wider">
                1. MISSION &amp; PROJECT OBJECTIVE
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Define operational scope, target application domain, and structural load constraints
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-md font-bold">
            MISSION DEFINED
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-mono font-bold text-slate-700 uppercase">
              Project / Mission Identifier
            </label>
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-sans font-bold text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-slate-700 uppercase">
              Application Domain
            </label>
            <select
              value={applicationDomain}
              onChange={(e) => setApplicationDomain(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-sans font-bold text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
            >
              <option value="Aerospace & Propulsion">Aerospace &amp; Propulsion</option>
              <option value="Defense & Ordnance">Defense &amp; Ordnance</option>
              <option value="Automotive & Racing">Automotive &amp; Racing</option>
              <option value="Energy & Turbomachinery">Energy &amp; Turbomachinery</option>
              <option value="Medical Devices">Medical Devices</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1">
            <div className="text-xs font-mono text-slate-500 font-bold uppercase flex items-center justify-between">
              <span>Target Payload Load</span>
              <Dumbbell className="h-4 w-4 text-[#1565C0]" />
            </div>
            <div className="text-xl font-mono font-black text-[#0F172A]">
              {targetLoad} <span className="text-xs text-slate-500 font-normal">kN (Structural)</span>
            </div>
            <p className="text-[11px] text-slate-500">Max axial tensile &amp; shear limit</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1">
            <div className="text-xs font-mono text-slate-500 font-bold uppercase flex items-center justify-between">
              <span>Mass Threshold Bound</span>
              <Weight className="h-4 w-4 text-[#1565C0]" />
            </div>
            <div className="text-xl font-mono font-black text-[#0F172A]">
              ≤ {massThreshold} <span className="text-xs text-slate-500 font-normal">kg</span>
            </div>
            <p className="text-[11px] text-slate-500">Maximum allowable total mass</p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1">
            <div className="text-xs font-mono text-slate-500 font-bold uppercase flex items-center justify-between">
              <span>Design Safety Factor</span>
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="text-xl font-mono font-black text-emerald-700">
              {safetyFactor}x <span className="text-xs text-slate-500 font-normal">ASME Standard</span>
            </div>
            <p className="text-[11px] text-slate-500">Yield stress safety multiplier</p>
          </div>
        </div>
      </section>

      {/* SECTION 2: ENGINEERING REQUIREMENTS */}
      <section id="section-requirements" className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-sm">
              02
            </div>
            <div>
              <h2 className="font-mono text-base font-black text-[#0F172A] uppercase tracking-wider">
                2. ENGINEERING REQUIREMENTS
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Parametric material property bounds and engineering constraint definitions
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-[#1565C0] bg-blue-50 border border-blue-200 px-3 py-1 rounded-md font-bold">
            STAGE 2C CONFIGURED
          </span>
        </div>

        {/* Working Section: Mission / Project Objective */}
        <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-[#1565C0]" />
              <h3 className="font-mono text-sm font-black text-[#0F172A] uppercase tracking-wider">
                Mission / Project Objective
              </h3>
            </div>
            <span className="text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded font-bold">
              OBJECTIVE SPECIFIED
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Project Name */}
            <div className="space-y-1.5 md:col-span-5">
              <label className="text-xs font-mono font-bold text-slate-700 uppercase block">
                Project Name
              </label>
              <input
                type="text"
                value={reqProjectName}
                onChange={(e) => setReqProjectName(e.target.value)}
                placeholder="e.g. Aerospace Engine Mounting Bracket"
                className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-sans font-medium text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
              />
            </div>

            {/* Project ID */}
            <div className="space-y-1.5 md:col-span-3">
              <label className="text-xs font-mono font-bold text-slate-700 uppercase block">
                Project ID
              </label>
              <input
                type="text"
                value={reqProjectId}
                onChange={(e) => setReqProjectId(e.target.value)}
                placeholder="e.g. PRJ-2026-AERO-0841"
                className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-mono font-bold text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
              />
            </div>

            {/* Priority Level */}
            <div className="space-y-1.5 md:col-span-4">
              <label className="text-xs font-mono font-bold text-slate-700 uppercase block">
                Priority Level
              </label>
              <select
                value={reqPriority}
                onChange={(e) => setReqPriority(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-sans font-medium text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
              >
                <option value="Critical (Level 1 / Flight Essential)">Critical (Level 1 / Flight Essential)</option>
                <option value="High (Level 2 / Primary Structural)">High (Level 2 / Primary Structural)</option>
                <option value="Medium (Level 3 / Secondary Component)">Medium (Level 3 / Secondary Component)</option>
                <option value="Low (Level 4 / Non-Critical)">Low (Level 4 / Non-Critical)</option>
              </select>
            </div>

            {/* Mission Description */}
            <div className="space-y-1.5 md:col-span-12">
              <label className="text-xs font-mono font-bold text-slate-700 uppercase block">
                Mission Description
              </label>
              <textarea
                rows={2}
                value={reqMissionDesc}
                onChange={(e) => setReqMissionDesc(e.target.value)}
                placeholder="Describe the operational scope and engineering mission goals..."
                className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-sans font-medium text-[#0F172A] focus:outline-none focus:border-[#1565C0] resize-y"
              />
            </div>

            {/* Engineering Discipline */}
            <div className="space-y-1.5 md:col-span-4">
              <label className="text-xs font-mono font-bold text-slate-700 uppercase block">
                Engineering Discipline
              </label>
              <input
                type="text"
                value={reqDiscipline}
                onChange={(e) => setReqDiscipline(e.target.value)}
                placeholder="e.g. Aerospace Structural Engineering"
                className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-sans font-medium text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
              />
            </div>

            {/* Customer / End User */}
            <div className="space-y-1.5 md:col-span-4">
              <label className="text-xs font-mono font-bold text-slate-700 uppercase block">
                Customer / End User
              </label>
              <input
                type="text"
                value={reqCustomer}
                onChange={(e) => setReqCustomer(e.target.value)}
                placeholder="e.g. Defense & Aerospace Authority"
                className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-sans font-medium text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
              />
            </div>

            {/* Target Application */}
            <div className="space-y-1.5 md:col-span-4">
              <label className="text-xs font-mono font-bold text-slate-700 uppercase block">
                Target Application
              </label>
              <input
                type="text"
                value={reqTargetApp}
                onChange={(e) => setReqTargetApp(e.target.value)}
                placeholder="e.g. Nacelle Mounting System"
                className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2 text-sm font-sans font-medium text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
              />
            </div>
          </div>
        </div>

        {/* Working Section: Engineering Requirements Wizard Accordion (Guided Workflow) */}
        <div className="space-y-4 pt-2">
          {/* Guided Workflow Header Progress Bar */}
          <div className="bg-[#0F172A] text-white rounded-xl p-4 shadow-md space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-bold text-xs">
                  <Sliders className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-mono text-xs font-extrabold uppercase tracking-wider text-slate-200">
                    GUIDED ENGINEERING REQUIREMENTS WORKFLOW (6 DOMAINS)
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">
                    {isRequirementsComplete
                      ? "✓ All 6 Requirement Domains Validated & Complete"
                      : `Active Domain: Step ${
                          WIZARD_SECTIONS.findIndex((s) => s.id === activeAccordion) + 1 || 1
                        } of 6 — ${
                          WIZARD_SECTIONS.find((s) => s.id === activeAccordion)?.title || "Mechanical Requirements"
                        }`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Progress</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {totalCompletedParams}/{totalParams} Parameters ({overallPct}%)
                  </span>
                </div>
                {isRequirementsComplete ? (
                  <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 rounded flex items-center gap-1.5 animate-pulse">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    COMPLETE
                  </span>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-blue-300 bg-blue-500/20 border border-blue-500/40 px-2.5 py-1 rounded flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping" />
                    IN PROGRESS
                  </span>
                )}
              </div>
            </div>

            {/* Workflow Progress Bar */}
            <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
              <div
                className="bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>

          {/* 6 Guided Domain Accordion Cards */}
          <div className="space-y-3">
            {[
              {
                id: "mechanical",
                title: "Mechanical Requirements",
                subtitle: "Structural strength, elasticity, hardness, fatigue & fracture mechanics",
                icon: Dumbbell,
                iconColor: "text-blue-600 bg-blue-100 border-blue-200",
                data: mechRequirements,
                setter: setMechRequirements,
                gridCols: "grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-5",
              },
              {
                id: "thermal",
                title: "Thermal Requirements",
                subtitle: "Operating temperatures, thermal conductivity, expansion & heat capacity",
                icon: Flame,
                iconColor: "text-amber-600 bg-amber-100 border-amber-200",
                data: thermalRequirements,
                setter: setThermalRequirements,
                gridCols: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
              },
              {
                id: "environmental",
                title: "Environmental Requirements",
                subtitle: "Corrosion resistance, vacuum outgassing & chemical/UV exposure limits",
                icon: ShieldCheck,
                iconColor: "text-purple-600 bg-purple-100 border-purple-200",
                data: envRequirements,
                setter: setEnvRequirements,
                gridCols: "grid-cols-1 md:grid-cols-3",
              },
              {
                id: "manufacturing",
                title: "Manufacturing Constraints",
                subtitle: "Process capabilities, additive DMLS specs, machinability & heat treatment",
                icon: Hammer,
                iconColor: "text-slate-700 bg-slate-100 border-slate-300",
                data: mfgRequirements,
                setter: setMfgRequirements,
                gridCols: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
              },
              {
                id: "cost",
                title: "Cost Constraints",
                subtitle: "Material price ceiling, tooling setup budget & annual batch volume limits",
                icon: DollarSign,
                iconColor: "text-emerald-600 bg-emerald-100 border-emerald-200",
                data: costRequirements,
                setter: setCostRequirements,
                gridCols: "grid-cols-1 md:grid-cols-3",
              },
              {
                id: "standards",
                title: "Standards & Compliance",
                subtitle: "Aerospace material specs, NDT quality inspection & regulatory trace packages",
                icon: Award,
                iconColor: "text-indigo-600 bg-indigo-100 border-indigo-200",
                data: standardsRequirements,
                setter: setStandardsRequirements,
                gridCols: "grid-cols-1 md:grid-cols-3",
              },
            ].map((sec, idx) => {
              const stepNum = idx + 1;
              const isExpanded = activeAccordion === sec.id;
              const completedCount = sec.data.filter((d: any) => d.value.trim() !== "").length;
              const totalCount = sec.data.length;
              const pct = Math.round((completedCount / totalCount) * 100);
              const isCompleted = completedCount === totalCount;
              const isActive = activeAccordion === sec.id;
              const IconComp = sec.icon;

              return (
                <div
                  key={sec.id}
                  className={`rounded-xl overflow-hidden transition-all duration-300 ${
                    isActive
                      ? "bg-blue-50/50 border-2 border-[#1565C0] shadow-md ring-2 ring-blue-500/20"
                      : isCompleted
                      ? "bg-emerald-50/20 border border-emerald-300/80 shadow-2xs"
                      : "bg-slate-50/70 border border-slate-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveAccordion(isExpanded ? "" : sec.id)}
                    className={`w-full p-4 flex items-center justify-between transition-colors cursor-pointer text-left ${
                      isActive
                        ? "bg-white border-b border-blue-200"
                        : isExpanded
                        ? "bg-white border-b border-slate-200 shadow-xs"
                        : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Step & Domain Icon */}
                      <div
                        className={`h-8 w-8 rounded-lg border flex items-center justify-center font-bold ${
                          isCompleted
                            ? "bg-emerald-100 border-emerald-300 text-emerald-700"
                            : isActive
                            ? "bg-blue-100 border-blue-300 text-[#1565C0]"
                            : sec.iconColor
                        }`}
                      >
                        {isCompleted ? <Check className="h-4 w-4 stroke-[3]" /> : <IconComp className="h-4 w-4" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">
                            Step {stepNum} of 6
                          </span>
                          {isActive && (
                            <span className="text-[9px] font-mono font-extrabold text-blue-700 bg-blue-100 border border-blue-300 px-1.5 py-0.2 rounded uppercase flex items-center gap-1">
                              <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-ping" />
                              ACTIVE STEP
                            </span>
                          )}
                        </div>
                        <h4 className="font-mono text-sm font-black text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                          {sec.title}
                        </h4>
                        <p className="text-xs text-slate-500 font-medium line-clamp-1">
                          {sec.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Visual Feedback Badges */}
                      <div className="flex items-center gap-2">
                        {/* Parameter Count & Percentage */}
                        <span className="text-[11px] font-mono text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded font-bold">
                          {completedCount}/{totalCount} Params ({pct}%)
                        </span>

                        {/* Status Indicator */}
                        {isCompleted ? (
                          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded uppercase bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                            ✓ COMPLETED
                          </span>
                        ) : isActive ? (
                          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded uppercase bg-blue-100 text-blue-800 border border-blue-300 flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
                            IN PROGRESS
                          </span>
                        ) : (
                          <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded uppercase bg-slate-100 text-slate-600 border border-slate-200">
                            PENDING
                          </span>
                        )}
                      </div>

                      {/* Expand / Collapse control */}
                      <div className="h-7 w-7 rounded-md bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center transition-transform">
                        {isExpanded ? <ChevronUp className="h-4 w-4 text-[#1565C0]" /> : <ChevronDown className="h-4 w-4" />}
                      </div>
                    </div>
                  </button>

                  {/* Expandable Section Content */}
                  {isExpanded && (
                    <div className="p-5 space-y-4 bg-slate-50/50 transition-all duration-300 ease-in-out animate-fadeIn">
                      <div className={`grid ${sec.gridCols} gap-4`}>
                        {sec.data.map((req: any) => (
                          <div
                            key={req.id}
                            className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2.5 shadow-2xs hover:border-blue-300 transition-all"
                          >
                            <div className="flex items-center justify-between">
                              <label className="text-[11px] font-mono font-bold text-slate-800 uppercase line-clamp-1" title={req.name}>
                                {req.name}
                              </label>
                              <span
                                className={`text-[9px] font-mono font-extrabold uppercase px-1.5 py-0.5 rounded ${
                                  req.weight === "Critical"
                                    ? "bg-rose-100 text-rose-700 border border-rose-200"
                                    : req.weight === "High"
                                    ? "bg-amber-100 text-amber-800 border border-amber-200"
                                    : req.weight === "Medium"
                                    ? "bg-blue-100 text-blue-700 border border-blue-200"
                                    : "bg-slate-100 text-slate-600 border border-slate-200"
                                }`}
                              >
                                {req.weight}
                              </span>
                            </div>

                            <div className="grid grid-cols-12 gap-1.5">
                              {/* Target Value */}
                              <div className="col-span-7">
                                <span className="text-[9px] font-mono text-slate-400 uppercase block mb-0.5">Target Value</span>
                                <input
                                  type="text"
                                  value={req.value}
                                  onChange={(e) => handleReqChange(sec.setter, sec.id, req.id, "value", e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-300 rounded px-2 py-1 text-xs font-mono font-bold text-[#0F172A] focus:outline-none focus:border-[#1565C0]"
                                />
                              </div>

                              {/* Unit Selector */}
                              <div className="col-span-5">
                                <span className="text-[9px] font-mono text-slate-400 uppercase block mb-0.5">Unit</span>
                                <select
                                  value={req.unit}
                                  onChange={(e) => handleReqChange(sec.setter, sec.id, req.id, "unit", e.target.value)}
                                  className="w-full bg-slate-50 border border-slate-300 rounded px-1 py-1 text-xs font-mono font-medium text-slate-700 focus:outline-none focus:border-[#1565C0]"
                                >
                                  {req.units.map((u: string) => (
                                    <option key={u} value={u}>
                                      {u}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {/* Importance Weight Selector */}
                            <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between">
                              <span className="text-[10px] font-mono text-slate-500 font-bold uppercase">
                                Weight:
                              </span>
                              <select
                                value={req.weight}
                                onChange={(e) => handleReqChange(sec.setter, sec.id, req.id, "weight", e.target.value)}
                                className="bg-slate-50 border border-slate-200 rounded px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-800 focus:outline-none cursor-pointer"
                              >
                                <option value="Critical">Critical</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* EXECUTIVE ENGINEERING REQUIREMENT SUMMARY */}
          <div className="bg-slate-900 text-white rounded-xl p-6 border-2 border-slate-800 shadow-xl space-y-6 animate-fadeIn mt-6">
            {/* Summary Title & Status Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-[#1565C0] text-white flex items-center justify-center font-bold text-lg shadow-md shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-mono text-base font-black text-white uppercase tracking-wider">
                      EXECUTIVE ENGINEERING REQUIREMENT SUMMARY
                    </h3>
                    {isRequirementsComplete ? (
                      <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 rounded uppercase flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        100% VERIFIED
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/20 border border-amber-500/40 px-2 py-0.5 rounded uppercase flex items-center gap-1">
                        <AlertCircle className="h-3 w-3 text-amber-400" />
                        INCOMPLETE ({totalCompletedParams}/{totalParams} PARAMS)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    Consolidated technical parameter audit, mission critical boundaries &amp; standards baseline
                  </p>
                </div>
              </div>

              {/* Completion Score Badge */}
              <div className="flex items-center gap-3 self-start md:self-auto bg-slate-800/80 border border-slate-700/80 px-4 py-2 rounded-lg">
                <BarChart2 className="h-5 w-5 text-emerald-400" />
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase block leading-none">
                    Requirements Completion Score
                  </span>
                  <span className="text-sm font-mono font-extrabold text-emerald-400">
                    {overallPct}% ({overallPct === 100 ? "100/100 Quality Index" : `${totalCompletedParams}/${totalParams} Param Coverage`})
                  </span>
                </div>
              </div>
            </div>

            {/* Top Metric Summary Cards (4 Metrics) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Requirements Entered */}
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-lg p-3.5 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">
                  Total Requirements Entered
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-mono font-black text-white">{totalCompletedParams}</span>
                  <span className="text-xs font-mono text-slate-400">/ {totalParams} Parameters</span>
                </div>
                <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 pt-1 border-t border-slate-700/50">
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  <span>6 Domain Parametric Coverage</span>
                </div>
              </div>

              {/* Critical Requirements */}
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-lg p-3.5 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">
                  Critical Requirements
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-mono font-black text-rose-400">
                    {
                      [
                        ...mechRequirements,
                        ...thermalRequirements,
                        ...envRequirements,
                        ...mfgRequirements,
                        ...costRequirements,
                        ...standardsRequirements,
                      ].filter((r) => r.weight === "Critical").length
                    }
                  </span>
                  <span className="text-xs font-mono text-slate-400">Critical Thresholds</span>
                </div>
                <div className="text-[10px] font-mono text-rose-300 flex items-center gap-1 pt-1 border-t border-slate-700/50">
                  <AlertCircle className="h-3 w-3 text-rose-400" />
                  <span>Flight / Mission Essential Constraints</span>
                </div>
              </div>

              {/* Required Standards (ASTM / ISO / MIL) */}
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-lg p-3.5 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">
                  Required Standards
                </span>
                <div className="text-xs font-mono font-bold text-indigo-300 truncate">
                  {standardsRequirements.find((s) => s.id === "material_spec")?.value || "AMS 4928 / ASTM B348"}
                </div>
                <div className="text-[10px] font-mono text-indigo-400 flex items-center gap-1 pt-1 border-t border-slate-700/50">
                  <Award className="h-3 w-3 text-indigo-400" />
                  <span>ASTM / ISO / AMS Traceability</span>
                </div>
              </div>

              {/* Requirements Completion Score */}
              <div className="bg-slate-800/60 border border-slate-700/80 rounded-lg p-3.5 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase block font-bold">
                  Verification Status
                </span>
                <div className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                  {isRequirementsComplete ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400 stroke-[3]" />
                      <span>Ready for AI Solver</span>
                    </>
                  ) : (
                    <>
                      <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                      <span>Awaiting Parameter Entry</span>
                    </>
                  )}
                </div>
                <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1 pt-1 border-t border-slate-700/50">
                  <ShieldCheck className="h-3 w-3 text-emerald-400" />
                  <span>Multi-Criteria Validation</span>
                </div>
              </div>
            </div>

            {/* 6 Executive Domain Overviews */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* 1. Mechanical Requirement Overview */}
              <div className="bg-slate-800/40 border border-slate-700/70 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                      <Dumbbell className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Mechanical Overview
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                    ✓ Completed
                  </span>
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Yield Strength:</span>
                    <span className="font-bold text-white">
                      {mechRequirements.find((r) => r.id === "yield_strength")?.value}{" "}
                      {mechRequirements.find((r) => r.id === "yield_strength")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">UTS:</span>
                    <span className="font-bold text-white">
                      {mechRequirements.find((r) => r.id === "uts")?.value}{" "}
                      {mechRequirements.find((r) => r.id === "uts")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Density:</span>
                    <span className="font-bold text-white">
                      {mechRequirements.find((r) => r.id === "density")?.value}{" "}
                      {mechRequirements.find((r) => r.id === "density")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Hardness:</span>
                    <span className="font-bold text-white">
                      {mechRequirements.find((r) => r.id === "hardness")?.value}{" "}
                      {mechRequirements.find((r) => r.id === "hardness")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Fatigue Strength:</span>
                    <span className="font-bold text-white">
                      {mechRequirements.find((r) => r.id === "fatigue_strength")?.value}{" "}
                      {mechRequirements.find((r) => r.id === "fatigue_strength")?.unit}
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Thermal Requirement Overview */}
              <div className="bg-slate-800/40 border border-slate-700/70 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                      <Flame className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Thermal Overview
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                    ✓ Completed
                  </span>
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Max Temp:</span>
                    <span className="font-bold text-white">
                      {thermalRequirements.find((r) => r.id === "max_temp")?.value}{" "}
                      {thermalRequirements.find((r) => r.id === "max_temp")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Thermal Cond:</span>
                    <span className="font-bold text-white">
                      {thermalRequirements.find((r) => r.id === "thermal_cond")?.value}{" "}
                      {thermalRequirements.find((r) => r.id === "thermal_cond")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">CTE:</span>
                    <span className="font-bold text-white">
                      {thermalRequirements.find((r) => r.id === "cte")?.value}{" "}
                      {thermalRequirements.find((r) => r.id === "cte")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Specific Heat:</span>
                    <span className="font-bold text-white">
                      {thermalRequirements.find((r) => r.id === "specific_heat")?.value}{" "}
                      {thermalRequirements.find((r) => r.id === "specific_heat")?.unit}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Environmental Constraints */}
              <div className="bg-slate-800/40 border border-slate-700/70 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Environmental Constraints
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                    ✓ Completed
                  </span>
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Corrosion:</span>
                    <span className="font-bold text-white">
                      {envRequirements.find((r) => r.id === "corrosion_resistance")?.value}{" "}
                      ({envRequirements.find((r) => r.id === "corrosion_resistance")?.unit})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Outgassing:</span>
                    <span className="font-bold text-white">
                      {envRequirements.find((r) => r.id === "vacuum_outgassing")?.value}{" "}
                      {envRequirements.find((r) => r.id === "vacuum_outgassing")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">UV/Chemical:</span>
                    <span className="font-bold text-white">
                      {envRequirements.find((r) => r.id === "radiation_uv")?.value}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. Manufacturing Constraints */}
              <div className="bg-slate-800/40 border border-slate-700/70 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded bg-slate-500/20 text-slate-300 border border-slate-500/30 flex items-center justify-center">
                      <Hammer className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Manufacturing Constraints
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                    ✓ Completed
                  </span>
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Primary Method:</span>
                    <span className="font-bold text-white">
                      {mfgRequirements.find((r) => r.id === "primary_method")?.value}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Layer Res:</span>
                    <span className="font-bold text-white">
                      {mfgRequirements.find((r) => r.id === "layer_thickness")?.value}{" "}
                      {mfgRequirements.find((r) => r.id === "layer_thickness")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Machinability:</span>
                    <span className="font-bold text-white">
                      {mfgRequirements.find((r) => r.id === "machinability")?.value}{" "}
                      {mfgRequirements.find((r) => r.id === "machinability")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Heat Tx Spec:</span>
                    <span className="font-bold text-white truncate max-w-[140px]">
                      {mfgRequirements.find((r) => r.id === "heat_treatment")?.value}
                    </span>
                  </div>
                </div>
              </div>

              {/* 5. Required Standards (ASTM / ISO / MIL) */}
              <div className="bg-slate-800/40 border border-slate-700/70 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
                      <Award className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Required Standards
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                    ✓ Completed
                  </span>
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Material Spec:</span>
                    <span className="font-bold text-white truncate max-w-[140px]">
                      {standardsRequirements.find((r) => r.id === "material_spec")?.value}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Inspection Level:</span>
                    <span className="font-bold text-white truncate max-w-[140px]">
                      {standardsRequirements.find((r) => r.id === "inspection_level")?.value}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Certification:</span>
                    <span className="font-bold text-white truncate max-w-[140px]">
                      {standardsRequirements.find((r) => r.id === "certification")?.value}
                    </span>
                  </div>
                </div>
              </div>

              {/* 6. Cost & Volume Overview */}
              <div className="bg-slate-800/40 border border-slate-700/70 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-700/60 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                      <DollarSign className="h-3.5 w-3.5" />
                    </div>
                    <h4 className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Cost &amp; Batch Constraints
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                    ✓ Completed
                  </span>
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Material Ceiling:</span>
                    <span className="font-bold text-white">
                      {costRequirements.find((r) => r.id === "max_material_cost")?.value}{" "}
                      {costRequirements.find((r) => r.id === "max_material_cost")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tooling Budget:</span>
                    <span className="font-bold text-white">
                      {costRequirements.find((r) => r.id === "tooling_budget")?.value}{" "}
                      {costRequirements.find((r) => r.id === "tooling_budget")?.unit}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Batch Volume:</span>
                    <span className="font-bold text-white">
                      {costRequirements.find((r) => r.id === "batch_volume")?.value}{" "}
                      {costRequirements.find((r) => r.id === "batch_volume")?.unit}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Primary Action Transition Block */}
            <div className="pt-4 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
              {/* Subtle Green Status Message */}
              {isRequirementsComplete ? (
                <div className="flex items-center gap-2 text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2 rounded-lg font-mono text-xs font-bold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="block text-emerald-300">Engineering Requirements Verified</span>
                    <span className="text-[10px] font-normal text-emerald-400/80">
                      Ready for AI Material Search
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-amber-400 bg-amber-500/10 border border-amber-500/30 px-3.5 py-2 rounded-lg font-mono text-xs font-bold">
                  <AlertCircle className="h-4 w-4 text-amber-400 shrink-0" />
                  <div>
                    <span className="block text-amber-300">Engineering Requirements Pending</span>
                    <span className="text-[10px] font-normal text-amber-400/80">
                      Complete all fields above to enable AI Material Search
                    </span>
                  </div>
                </div>
              )}

              {/* ONLY ONE PRIMARY ACTION BUTTON */}
              <button
                type="button"
                disabled={!isRequirementsComplete}
                onClick={handleStartSearchEngine}
                className={`w-full md:w-auto px-6 py-3 rounded-xl font-mono text-xs font-extrabold uppercase tracking-wider transition-all duration-200 flex items-center justify-center gap-2.5 cursor-pointer shadow-lg ${
                  isRequirementsComplete
                    ? "bg-[#1565C0] hover:bg-blue-700 text-white shadow-blue-500/20 active:scale-[0.99] border border-blue-400/40"
                    : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-60"
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>Start AI Material Search</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: AI MATERIAL SEARCH */}
      <section id="section-search" className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-sm">
              03
            </div>
            <div>
              <h2 className="font-mono text-base font-black text-[#0F172A] uppercase tracking-wider">
                3. AI MATERIAL SEARCH &amp; QUERY SOLVER
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Query multi-material database (5,400+ verified alloys) using natural language or parametric parameters
              </p>
            </div>
          </div>
          <span
            className={`text-xs font-mono px-3 py-1 rounded-md font-bold flex items-center gap-1.5 ${
              isRequirementsComplete
                ? "text-emerald-800 bg-emerald-100 border border-emerald-300 animate-pulse"
                : "text-cyan-800 bg-cyan-50 border border-cyan-300"
            }`}
          >
            {isRequirementsComplete ? (
              <>
                <Unlock className="h-3.5 w-3.5 text-emerald-600" />
                🔓 AI MATERIAL SEARCH READY
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-cyan-600" />
                NEURAL ENGINE ONLINE
              </>
            )}
          </span>
        </div>

        {/* Search Bar Input Block */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. Find lightweight high-yield titanium alloys for aerospace applications..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm font-sans text-[#0F172A] focus:outline-none focus:border-[#1565C0] font-medium"
              />
            </div>
            <button
              onClick={handleRunSearch}
              disabled={isSearching}
              className="flex items-center justify-center gap-2 bg-[#1565C0] hover:bg-[#104990] text-white px-6 py-2.5 rounded-lg font-mono text-xs font-bold transition-all shadow-xs cursor-pointer min-w-[180px]"
            >
              {isSearching ? (
                <>
                  <div className="h-3.5 w-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>SEARCHING...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>RUN AI SEARCH</span>
                </>
              )}
            </button>
          </div>

          {/* Filter Chips & Threshold Indicator */}
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-slate-500 font-bold uppercase text-[11px] mr-1">Alloy Category Filter:</span>
              {["All", "Titanium", "Nickel Superalloys", "Aluminum", "Stainless Steel", "Cobalt-Chrome"].map((cls) => (
                <button
                  key={cls}
                  onClick={() => setSelectedClassFilter(cls)}
                  className={`px-3 py-1 rounded-full border text-[11px] font-bold transition-colors cursor-pointer ${
                    selectedClassFilter === cls
                      ? "bg-[#1565C0] text-white border-[#1565C0]"
                      : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">
              <Target className="h-3.5 w-3.5 text-[#1565C0]" />
              <span className="text-slate-700 font-semibold text-[11px]">Matching Threshold:</span>
              <span className="font-bold text-[#1565C0]">{matchThreshold}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTERMEDIATE SCREEN: AI ENGINEERING SEARCH ENGINE (STAGE 3A) */}
      <section
        id="section-search-engine"
        className={`bg-[#0F172A] text-white border border-slate-800 rounded-xl p-6 shadow-xl space-y-6 transition-all duration-300 ${
          isSearchEngineActive ? "ring-2 ring-blue-500/50" : ""
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-600 text-white flex items-center justify-center font-mono font-black text-lg shadow-lg">
              <Cpu className="h-5 w-5 text-cyan-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-mono text-lg font-black text-white uppercase tracking-wider">
                  AI Engineering Search Engine
                </h2>
                <span className="bg-blue-500/20 text-cyan-400 border border-cyan-500/40 text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase">
                  STAGE 3A WORKFLOW
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Simulating multi-objective engineering qualification &amp; standards auditing
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <span className="text-slate-400 text-[11px]">Default Threshold:</span>
              <span className="text-cyan-400 font-bold">{matchThreshold}%</span>
            </div>
            <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
              <span className="text-slate-400 text-[11px]">Qualification Standard:</span>
              <span className="text-emerald-400 font-bold">ASTM / ISO / MIL</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Real-time Metrics Header */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="text-slate-300 font-bold flex items-center gap-2">
              <Activity className="h-4 w-4 text-cyan-400 animate-pulse" />
              <span>SEARCH PROCESS IN PROGRESS</span>
            </span>
            <span className="text-cyan-400 font-black text-sm">{searchProgress}%</span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden p-0.5 border border-slate-700">
            <div
              className="bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-400 h-full rounded-full transition-all duration-300 shadow-lg"
              style={{ width: `${searchProgress}%` }}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 font-mono text-xs">
            <div className="bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block uppercase">Total Database Alloys</span>
              <span className="font-bold text-white text-sm">5,420 Alloys</span>
            </div>
            <div className="bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block uppercase">Matching Rule Threshold</span>
              <span className="font-bold text-cyan-400 text-sm">≥ {matchThreshold}% Score</span>
            </div>
            <div className="bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block uppercase">Filtered Out / Rejected</span>
              <span className="font-bold text-rose-400 text-sm">5,416 Alloys (&lt; 80%)</span>
            </div>
            <div className="bg-slate-800/50 p-2.5 rounded-lg border border-slate-700/60">
              <span className="text-[10px] text-slate-400 block uppercase">Qualified Candidates</span>
              <span className="font-bold text-emerald-400 text-sm">4 Alloys (≥ 80%)</span>
            </div>
          </div>
        </div>

        {/* Sequential 6 Steps Animation List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 font-mono">
          {SEARCH_ENGINE_STEPS.map((step) => {
            const isCompleted = searchEngineStep > step.num || searchEngineStep === 7;
            const isActive = searchEngineStep === step.num;
            const isPending = searchEngineStep < step.num && searchEngineStep !== 7;

            return (
              <div
                key={step.num}
                className={`p-4 rounded-xl border transition-all duration-200 relative overflow-hidden ${
                  isCompleted
                    ? "bg-slate-900/90 border-emerald-500/40 text-slate-200"
                    : isActive
                    ? "bg-blue-950/80 border-cyan-400 shadow-lg shadow-cyan-500/10 text-white ring-1 ring-cyan-400"
                    : "bg-slate-900/40 border-slate-800/80 text-slate-500"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-6 w-6 rounded-md font-bold text-xs flex items-center justify-center shrink-0 ${
                        isCompleted
                          ? "bg-emerald-500 text-slate-950"
                          : isActive
                          ? "bg-cyan-400 text-slate-950 animate-pulse"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {step.num}
                    </span>
                    <h3
                      className={`text-xs font-bold ${
                        isCompleted ? "text-emerald-300" : isActive ? "text-cyan-300" : "text-slate-400"
                      }`}
                    >
                      {step.title}
                    </h3>
                  </div>

                  <div className="shrink-0">
                    {isCompleted && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                    {isActive && <div className="h-4 w-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />}
                    {isPending && <div className="h-2 w-2 rounded-full bg-slate-700 mt-1" />}
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                  {step.detail}
                </p>

                {/* Filtered Out indicator callout for Step 3 */}
                {step.num === 3 && (isCompleted || isActive) && (
                  <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                    <span className="text-rose-400 font-bold">Filtered Out / Rejected:</span>
                    <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-1.5 py-0.5 rounded font-mono">
                      5,416 alloys &lt; 80%
                    </span>
                  </div>
                )}

                {/* Match Score calculation callout for Step 5 */}
                {step.num === 5 && (isCompleted || isActive) && (
                  <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                    <span className="text-cyan-400 font-bold">Matching Threshold:</span>
                    <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 px-1.5 py-0.5 rounded font-mono">
                      Enforcing 80% Rule
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Completion Message Banner */}
        {searchEngineStep === 7 && (
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 border border-emerald-500/50 rounded-xl p-5 flex flex-col md:flex-row items-center justify-between gap-4 animate-fadeIn shadow-lg">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-xl shrink-0">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-mono text-base font-black text-emerald-300 uppercase tracking-wider">
                  Engineering Search Complete
                </h3>
                <p className="font-mono text-xs text-emerald-400/90">
                  Qualified Materials Ready • Proceeding automatically to Candidate Materials
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                const candidateEl = document.getElementById("section-candidates");
                if (candidateEl) candidateEl.scrollIntoView({ behavior: "smooth" });
              }}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-5 py-2.5 rounded-lg font-mono text-xs font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all shadow-md shrink-0"
            >
              <span>View Qualified Materials</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      {/* SECTION 4: CANDIDATE MATERIALS (STAGE 3B) */}
      <section id="section-candidates" className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#D0D7DE] pb-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-sm">
              04
            </div>
            <div>
              <h2 className="font-mono text-base font-black text-[#0F172A] uppercase tracking-wider">
                4. CANDIDATE MATERIALS &amp; ENGINEERING MATCH SCORES
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Qualified candidate alloys automatically ranked by Pareto constraint fulfillment score (≥ 80% threshold)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-md font-bold flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <span>{qualifiedCandidateMaterials.length} QUALIFIED CANDIDATES (≥ {matchThreshold}%)</span>
            </span>
          </div>
        </div>

        {/* Qualified Candidate Cards Grid (Automatically Sorted: Highest -> Lowest Match Score) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {qualifiedCandidateMaterials.map((mat, idx) => {
            const isBestMatch = idx === 0;

            return (
              <div
                key={mat.id}
                className={`border rounded-xl p-5 transition-all space-y-3.5 relative flex flex-col justify-between ${
                  isBestMatch
                    ? "bg-gradient-to-br from-blue-50/80 via-white to-blue-50/30 border-[#1565C0] ring-2 ring-blue-500/30 shadow-md"
                    : "bg-slate-50/60 border-slate-200 hover:border-slate-300 hover:shadow-2xs"
                }`}
              >
                <div className="space-y-3">
                  {/* Badge & Best Engineering Match Highlight */}
                  <div className="flex items-center justify-between gap-2">
                    {isBestMatch ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-300 text-amber-800 font-mono text-[11px] font-black uppercase tracking-wider shadow-2xs">
                        <Award className="h-3.5 w-3.5 text-amber-600" />
                        <span>Best Engineering Match</span>
                      </span>
                    ) : (
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${mat.badgeColor}`}>
                        {mat.badge}
                      </span>
                    )}

                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      RANK #{idx + 1}
                    </span>
                  </div>

                  {/* Material Name & Match Score Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-extrabold text-[#0F172A] leading-tight">
                        {mat.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-mono font-semibold text-[#1565C0] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                          {mat.class}
                        </span>
                        <span className="text-xs font-mono text-slate-400">• {mat.id}</span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-2xl font-mono font-black text-[#1565C0] leading-none">
                        {mat.matchScore}%
                      </div>
                      <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase bg-emerald-100/80 px-1.5 py-0.5 rounded mt-1 inline-block">
                        Match Score
                      </span>
                    </div>
                  </div>

                  {/* Standards Available */}
                  <div className="bg-white/80 border border-slate-200/90 rounded-lg p-2.5 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase flex items-center gap-1.5">
                      <FileCheck className="h-3.5 w-3.5 text-blue-600" />
                      <span>Standards Available:</span>
                    </span>
                    <p className="text-xs font-mono font-semibold text-slate-800 leading-snug">
                      {mat.standards}
                    </p>
                  </div>

                  {/* Primary Engineering Advantages */}
                  <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-lg p-2.5 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                      <Zap className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Primary Engineering Advantages:</span>
                    </span>
                    <p className="text-xs text-emerald-950 font-medium leading-relaxed">
                      {mat.advantages}
                    </p>
                  </div>

                  {/* Core Properties Metrics Grid */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/80 text-xs font-mono">
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Yield Strength</span>
                      <span className="font-bold text-[#0F172A]">{mat.yieldStrength}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Density</span>
                      <span className="font-bold text-[#0F172A]">{mat.density}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block uppercase">Max Temp</span>
                      <span className="font-bold text-[#0F172A]">{mat.maxTemp}</span>
                    </div>
                  </div>
                </div>

                {/* View Details Button */}
                <button
                  type="button"
                  onClick={() => setSelectedDetailMaterial(mat)}
                  className={`w-full mt-2 py-2.5 px-4 rounded-lg font-mono text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 shadow-xs ${
                    isBestMatch
                      ? "bg-[#1565C0] hover:bg-blue-700 text-white shadow-blue-500/20 active:scale-[0.99]"
                      : "bg-slate-800 hover:bg-slate-900 text-white active:scale-[0.99]"
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Details</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 5: ENGINEERING COMPARISON WORKSPACE (STAGE 3C) */}
      <section id="section-comparison" className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#D0D7DE] pb-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-sm">
              05
            </div>
            <div>
              <h2 className="font-mono text-base font-black text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
                <span>5. ENGINEERING COMPARISON WORKSPACE</span>
                <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                  STAGE 3C
                </span>
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Top 3 qualified candidate materials automatically populated. Replace, remove, or add up to 4 materials.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-slate-700 bg-slate-100 border border-slate-300 px-3 py-1 rounded-md font-bold flex items-center gap-1.5">
              <span>ACTIVE COMPARISON:</span>
              <span className="text-[#1565C0] font-black">{comparisonMaterials.length} / 4 MATERIALS</span>
            </span>

            {comparisonMaterials.length < 4 && (
              <button
                type="button"
                onClick={() => setShowAddMaterialModal(true)}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs font-bold px-3 py-1.5 rounded-md flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>ADD MATERIAL</span>
              </button>
            )}
          </div>
        </div>

        {/* COMPARISON CARDS / USER CONTROLS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {comparisonMaterials.map((mat, slotIdx) => (
            <div
              key={mat.id}
              className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 space-y-3 relative flex flex-col justify-between shadow-2xs hover:border-slate-300 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1 border-b border-slate-200 pb-2">
                  <span className="text-[10px] font-mono font-extrabold text-slate-500 uppercase">
                    SLOT #{slotIdx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setReplacingSlotIndex(slotIdx)}
                      title="Replace Material"
                      className="text-xs font-mono text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-0.5 rounded flex items-center gap-1 cursor-pointer transition-colors font-bold"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Replace</span>
                    </button>
                    {comparisonMaterials.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveFromComparison(mat.id)}
                        title="Remove Material"
                        className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 p-1 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-slate-400">{mat.id}</span>
                    <span className="text-xs font-mono font-black text-[#1565C0]">{mat.matchScore}%</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-[#0F172A] leading-snug mt-0.5">{mat.name}</h4>
                  <span className="text-[11px] font-mono text-slate-500 font-medium block">{mat.class}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 text-[11px] font-mono text-slate-600 flex justify-between">
                <span>Yield: <strong className="text-slate-900">{mat.yieldStrength}</strong></span>
                <span>Max: <strong className="text-slate-900">{mat.maxTemp}</strong></span>
              </div>
            </div>
          ))}

          {/* Add Material Card placeholder if < 4 */}
          {comparisonMaterials.length < 4 && (
            <button
              type="button"
              onClick={() => setShowAddMaterialModal(true)}
              className="border-2 border-dashed border-slate-300 hover:border-[#1565C0] bg-slate-50/50 hover:bg-blue-50/30 rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-[#1565C0] cursor-pointer transition-all min-h-[140px]"
            >
              <div className="h-9 w-9 rounded-full bg-slate-200 group-hover:bg-blue-100 flex items-center justify-center">
                <Plus className="h-5 w-5" />
              </div>
              <span className="font-mono text-xs font-bold uppercase tracking-wider">
                + Add Material
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                ({4 - comparisonMaterials.length} slot available)
              </span>
            </button>
          )}
        </div>

        {/* COMPARISON MATRIX TABLE */}
        <div className="overflow-x-auto rounded-lg border border-slate-200 shadow-2xs">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead>
              <tr className="bg-[#0F172A] text-white">
                <th className="p-3 border border-slate-800 font-bold min-w-[180px]">ENGINEERING PROPERTY</th>
                {comparisonMaterials.map((mat, idx) => (
                  <th key={mat.id} className="p-3 border border-slate-800 font-bold min-w-[200px]">
                    <div className="flex items-center justify-between text-cyan-300">
                      <span>{mat.name}</span>
                      <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-emerald-400 border border-slate-700">
                        {mat.matchScore}%
                      </span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-white hover:bg-slate-50/80">
                <td className="p-3 border border-slate-200 font-bold text-slate-700 bg-slate-50/50">Match Score Ranking</td>
                {comparisonMaterials.map((mat, idx) => (
                  <td key={mat.id} className="p-3 border border-slate-200 font-black text-[#1565C0]">
                    #{idx + 1} — {mat.matchScore}% ({mat.badge})
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50/30 hover:bg-slate-100/50">
                <td className="p-3 border border-slate-200 font-bold text-slate-700 bg-slate-50/50">Yield Strength (MPa)</td>
                {comparisonMaterials.map((mat) => (
                  <td key={mat.id} className="p-3 border border-slate-200 font-bold text-slate-800">
                    {mat.yieldStrength}
                  </td>
                ))}
              </tr>
              <tr className="bg-white hover:bg-slate-50/80">
                <td className="p-3 border border-slate-200 font-bold text-slate-700 bg-slate-50/50">Density (g/cm³)</td>
                {comparisonMaterials.map((mat) => (
                  <td key={mat.id} className="p-3 border border-slate-200 font-bold text-slate-800">
                    {mat.density}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50/30 hover:bg-slate-100/50">
                <td className="p-3 border border-slate-200 font-bold text-slate-700 bg-slate-50/50">Max Service Temp (°C)</td>
                {comparisonMaterials.map((mat) => (
                  <td key={mat.id} className="p-3 border border-slate-200 font-bold text-slate-800">
                    {mat.maxTemp}
                  </td>
                ))}
              </tr>
              <tr className="bg-white hover:bg-slate-50/80">
                <td className="p-3 border border-slate-200 font-bold text-slate-700 bg-slate-50/50">Estimated Cost</td>
                {comparisonMaterials.map((mat) => (
                  <td key={mat.id} className="p-3 border border-slate-200 font-bold text-slate-800">
                    {mat.cost}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50/30 hover:bg-slate-100/50">
                <td className="p-3 border border-slate-200 font-bold text-slate-700 bg-slate-50/50">Manufacturing Compatibility</td>
                {comparisonMaterials.map((mat) => (
                  <td key={mat.id} className="p-3 border border-slate-200 text-slate-800">
                    {mat.mfg}
                  </td>
                ))}
              </tr>
              <tr className="bg-white hover:bg-slate-50/80">
                <td className="p-3 border border-slate-200 font-bold text-slate-700 bg-slate-50/50">Available Standards</td>
                {comparisonMaterials.map((mat) => (
                  <td key={mat.id} className="p-3 border border-slate-200 text-slate-700 text-[11px]">
                    {mat.standards}
                  </td>
                ))}
              </tr>
              <tr className="bg-slate-50/30 hover:bg-slate-100/50">
                <td className="p-3 border border-slate-200 font-bold text-slate-700 bg-slate-50/50">Primary Advantage</td>
                {comparisonMaterials.map((mat) => (
                  <td key={mat.id} className="p-3 border border-slate-200 text-emerald-900 font-sans text-xs">
                    {mat.advantages}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* PRIMARY ACTION BUTTON: RUN AI ENGINEERING EVALUATION */}
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-5 text-white shadow-lg">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-blue-600/30 border border-blue-400/40 flex items-center justify-center">
                <Brain className="h-5 w-5 text-cyan-300" />
              </div>
              <h3 className="font-mono text-base font-black uppercase tracking-wider text-white">
                AI Engineering Evaluation
              </h3>
              {hasRunEvaluation ? (
                <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Evaluation Complete</span>
                </span>
              ) : (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase">
                  Awaiting Execution
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 font-mono max-w-2xl">
              {hasRunEvaluation
                ? `Evaluation complete for ${comparisonMaterials.length} materials. Executive recommendation & trade-off analysis updated below.`
                : "The platform will NOT evaluate automatically. Press the primary action button to begin AI multi-objective Pareto evaluation."}
            </p>
          </div>

          <button
            type="button"
            onClick={handleRunEvaluation}
            disabled={isEvaluating || comparisonMaterials.length === 0}
            className="w-full md:w-auto px-8 py-3.5 rounded-xl bg-[#1565C0] hover:bg-blue-700 text-white font-mono text-sm font-black uppercase tracking-wider shadow-lg flex items-center justify-center gap-3 cursor-pointer transition-all active:scale-[0.99] border border-blue-400/40 disabled:opacity-50 shrink-0"
          >
            {isEvaluating ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Running Evaluation...</span>
              </>
            ) : (
              <>
                <Brain className="h-5 w-5 text-cyan-300 animate-pulse" />
                <span>{hasRunEvaluation ? "Re-Run AI Engineering Evaluation" : "Run AI Engineering Evaluation"}</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* SECTION 6: AI RECOMMENDATION */}
      <section id="section-recommendation" className="bg-gradient-to-r from-blue-950 via-[#0F172A] to-slate-900 text-white border border-blue-800 rounded-xl p-6 shadow-md space-y-5">
        <div className="flex items-center justify-between border-b border-blue-800/80 pb-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-sm">
              06
            </div>
            <div>
              <h2 className="font-mono text-base font-black text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-400" />
                6. AI EXECUTIVE RECOMMENDATION &amp; TRADE-OFF ANALYSIS
              </h2>
              <p className="text-xs text-slate-300 font-medium">
                Optimal material decision package synthesized by neural decision engine
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-300 bg-emerald-950 border border-emerald-700 px-3 py-1 rounded-md font-bold">
            CONFIDENCE: 99.2%
          </span>
        </div>

        {hasRunEvaluation ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
            <div className="md:col-span-2 space-y-4">
              <div className="bg-blue-900/40 border border-blue-700/80 rounded-lg p-4 space-y-2">
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest">
                  RECOMMENDED WINNER ALLOY (EVALUATION TOP CHOICE)
                </span>
                <h3 className="text-xl font-bold text-white">
                  {comparisonMaterials[0]?.name || "Ti-6Al-4V Grade 5 Titanium Alloy"}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {comparisonMaterials[0]?.name} is selected as the primary engineering recommendation among the evaluated comparison set ({comparisonMaterials.map(m => m.name).join(", ")}). It satisfies all structural load constraints while delivering optimal strength-to-weight efficiency.
                </p>
              </div>

              <div className="space-y-2 font-mono text-xs">
                <span className="text-cyan-400 font-bold uppercase tracking-wider block">Satisfied Key Requirements:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 p-2.5 rounded">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Yield Stress: {comparisonMaterials[0]?.yieldStrength || "910 MPa"} (Req: ≥850 MPa)</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 p-2.5 rounded">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Density: {comparisonMaterials[0]?.density || "4.43 g/cm³"}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 p-2.5 rounded">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Match Score: {comparisonMaterials[0]?.matchScore}%</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 p-2.5 rounded">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Standards: Verified Compliance</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 space-y-3 font-mono text-xs">
              <span className="text-amber-400 font-bold uppercase tracking-wider block">
                Trade-Off Mitigation &amp; Notes
              </span>
              <ul className="space-y-2 text-slate-300 text-[11px] list-disc pl-4">
                <li>
                  <strong className="text-white">Selected Set:</strong> Evaluated {comparisonMaterials.length} material candidates side-by-side.
                </li>
                <li>
                  <strong className="text-white">Manufacturing:</strong> Compatible with {comparisonMaterials[0]?.mfg || "5-Axis CNC / Additive"}.
                </li>
              </ul>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/60 border border-dashed border-slate-700 rounded-xl p-8 text-center space-y-3">
            <Brain className="h-10 w-10 text-cyan-400/60 mx-auto" />
            <h4 className="text-base font-mono font-bold text-slate-200 uppercase">
              Evaluation Pending Engineer Action
            </h4>
            <p className="text-xs font-mono text-slate-400 max-w-lg mx-auto">
              Press the <strong className="text-cyan-300">Run AI Engineering Evaluation</strong> button in Section 5 above to trigger neural decision engine synthesis for the active comparison set.
            </p>
          </div>
        )}
      </section>

      {/* SECTION 7: CAD COMPATIBILITY */}
      <section id="section-cad" className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-sm">
              07
            </div>
            <div>
              <h2 className="font-mono text-base font-black text-[#0F172A] uppercase tracking-wider">
                7. CAD GEOMETRY &amp; SOLID MODEL COMPATIBILITY
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Parametric geometry validation, NURBS volume mesh &amp; export format support
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-[#1565C0] bg-blue-50 border border-blue-200 px-3 py-1 rounded-md font-bold">
            NURBS READY
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-700 uppercase">Wireframe &amp; Solid Mesh</span>
              <Box className="h-4 w-4 text-[#1565C0]" />
            </div>
            <p className="text-xs text-slate-600 font-sans">
              Parametric geometry wireframe successfully generated with 2,480 control nodes.
            </p>
            <div className="text-[11px] font-mono text-emerald-700 font-bold">✓ Volume Mesh Verified</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-700 uppercase">Export Formats Supported</span>
              <Layers className="h-4 w-4 text-[#1565C0]" />
            </div>
            <p className="text-xs text-slate-600 font-sans">
              Compatible with STEP AP242, IGES 5.3, Parasolid x_t, and STL mesh formats.
            </p>
            <div className="text-[11px] font-mono text-emerald-700 font-bold">✓ Multi-Format Ready</div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-700 uppercase">Additive CAM Toolpath</span>
              <Hammer className="h-4 w-4 text-[#1565C0]" />
            </div>
            <p className="text-xs text-slate-600 font-sans">
              Laser sintering DMLS layer slice thickness set at 30 µm with argon inert atmosphere.
            </p>
            <div className="text-[11px] font-mono text-emerald-700 font-bold">✓ CAM Toolpath Validated</div>
          </div>
        </div>
      </section>

      {/* SECTION 8: EXPORT ENGINEERING REPORT */}
      <section id="section-export" className="bg-white border border-[#D0D7DE] rounded-xl p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-[#1565C0] text-white flex items-center justify-center font-black text-sm">
              08
            </div>
            <div>
              <h2 className="font-mono text-base font-black text-[#0F172A] uppercase tracking-wider">
                8. EXECUTIVE ENGINEERING REPORT &amp; SIGN-OFF PACKAGE
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Formal decision package compilation and executive PDF report export
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-300 px-3 py-1 rounded-md font-bold">
            DECISION APPROVED
          </span>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-emerald-600" />
              <h3 className="text-base font-bold text-[#0F172A]">
                Executive Material Selection Decision Package (PDF)
              </h3>
            </div>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Includes full audit trail, mission constraints, multi-candidate Pareto ranking, multi-physics compliance checks, and formal engineering sign-off stamp for production release.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handlePrintReport}
              className="flex items-center gap-2 bg-[#0F172A] hover:bg-[#1565C0] text-white px-5 py-2.5 rounded-lg font-mono text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              <Printer className="h-4 w-4 text-cyan-400" />
              <span>EXPORT SELECTION REPORT (PDF)</span>
            </button>
          </div>
        </div>
      </section>

      {/* CANDIDATE MATERIAL DETAILS MODAL DIALOG */}
      {selectedDetailMaterial && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-300 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-md ${selectedDetailMaterial.badgeColor}`}>
                    {selectedDetailMaterial.badge}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    {selectedDetailMaterial.id}
                  </span>
                </div>
                <h2 className="text-xl font-black text-[#0F172A] mt-1">
                  {selectedDetailMaterial.name}
                </h2>
                <p className="text-xs font-mono text-[#1565C0] font-bold mt-0.5">
                  Category: {selectedDetailMaterial.class}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-center">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Match Score</span>
                  <span className="text-2xl font-mono font-black text-[#1565C0]">
                    {selectedDetailMaterial.matchScore}%
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDetailMaterial(null)}
                  className="h-9 w-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Specification Sheet Body */}
            <div className="space-y-4">
              {/* Description */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4">
                <h4 className="text-xs font-mono font-bold text-slate-500 uppercase mb-1">
                  Engineering Overview
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed font-sans">
                  {selectedDetailMaterial.description}
                </p>
              </div>

              {/* Standards Available */}
              <div className="bg-blue-50/60 border border-blue-200/80 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1565C0] uppercase">
                  <FileCheck className="h-4 w-4 text-[#1565C0]" />
                  <span>Standards &amp; Specification Compliance Available</span>
                </div>
                <p className="text-xs font-mono font-bold text-slate-800">
                  {selectedDetailMaterial.standards}
                </p>
              </div>

              {/* Primary Advantages */}
              <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-800 uppercase">
                  <Zap className="h-4 w-4 text-emerald-600" />
                  <span>Primary Engineering Advantages</span>
                </div>
                <p className="text-xs font-sans text-emerald-950 font-medium leading-relaxed">
                  {selectedDetailMaterial.advantages}
                </p>
              </div>

              {/* Mechanical & Physical Properties Grid */}
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="bg-slate-100 px-4 py-2 border-b border-slate-200 font-mono text-xs font-bold text-slate-700 uppercase">
                  Mechanical &amp; Physical Property Metrics
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 p-4 bg-white text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Yield Strength</span>
                    <span className="font-bold text-[#0F172A]">{selectedDetailMaterial.yieldStrength}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Mass Density</span>
                    <span className="font-bold text-[#0F172A]">{selectedDetailMaterial.density}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Max Service Temp</span>
                    <span className="font-bold text-[#0F172A]">{selectedDetailMaterial.maxTemp}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase block">Estimated Cost</span>
                    <span className="font-bold text-[#0F172A]">{selectedDetailMaterial.cost}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-slate-400 uppercase block">Manufacturing Methods</span>
                    <span className="font-bold text-[#0F172A]">{selectedDetailMaterial.mfg}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-slate-200 pt-4 flex items-center justify-between">
              <span className="text-xs font-mono text-emerald-700 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Audited for Stage 3B Qualification</span>
              </span>

              <button
                type="button"
                onClick={() => setSelectedDetailMaterial(null)}
                className="bg-[#1565C0] hover:bg-blue-700 text-white font-mono text-xs font-bold px-5 py-2 rounded-lg cursor-pointer transition-colors"
              >
                Close Specification Sheet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REPLACE MATERIAL MODAL */}
      {replacingSlotIndex !== null && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-300 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-black text-[#0F172A] uppercase font-mono">
                  Replace Material (Slot #{replacingSlotIndex + 1})
                </h3>
                <p className="text-xs text-slate-500 font-mono">Select a material to swap into this comparison slot</p>
              </div>
              <button
                type="button"
                onClick={() => setReplacingSlotIndex(null)}
                className="h-8 w-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {allCandidateMaterials
                .filter((mat) => !comparisonMaterialIds.includes(mat.id))
                .map((mat) => (
                  <div
                    key={mat.id}
                    onClick={() => handleReplaceMaterial(replacingSlotIndex, mat.id)}
                    className="p-3 border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 rounded-xl cursor-pointer transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">{mat.name}</h4>
                        <span className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                          {mat.class}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        Yield: {mat.yieldStrength} • Density: {mat.density}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-black text-[#1565C0] bg-blue-50 border border-blue-200 px-2 py-1 rounded">
                      Swap In ({mat.matchScore}%)
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* ADD MATERIAL MODAL */}
      {showAddMaterialModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white border border-slate-300 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-base font-black text-[#0F172A] uppercase font-mono">
                  Add Material to Comparison
                </h3>
                <p className="text-xs text-slate-500 font-mono">Maximum comparison size: 4 materials</p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddMaterialModal(false)}
                className="h-8 w-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {allCandidateMaterials
                .filter((mat) => !comparisonMaterialIds.includes(mat.id))
                .map((mat) => (
                  <div
                    key={mat.id}
                    onClick={() => handleAddToComparison(mat.id)}
                    className="p-3 border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/50 rounded-xl cursor-pointer transition-all flex items-center justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">{mat.name}</h4>
                        <span className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                          {mat.class}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        Yield: {mat.yieldStrength} • Density: {mat.density}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
                      + Add ({mat.matchScore}%)
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
}
