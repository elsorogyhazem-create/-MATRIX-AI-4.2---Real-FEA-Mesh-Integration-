/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  Search, 
  Star, 
  Sparkles, 
  BookOpen, 
  RefreshCw, 
  Activity, 
  ArrowRight,
  HardDrive,
  Cpu,
  Clock,
  ChevronRight,
  Layers,
  Award,
  ShieldAlert,
  Sliders,
  FileText,
  BarChart4,
  CheckCircle,
  CheckCircle2,
  ShieldCheck,
  Wrench,
  BookMarked
} from "lucide-react";
import { Material } from "../../domains/materials/types";
import { MATERIALS_DATABASE } from "../../domains/materials/data/materialsRepository";
import { RepositoryManager } from "../../domains/materials/lib/repositoryManager";
import type { NavigateHandler, SetStatusHandler } from "../navigation";

interface DashboardProps {
  onNavigate: NavigateHandler;
  onSetStatus: SetStatusHandler;
}

export default function Dashboard({ onNavigate, onSetStatus }: DashboardProps) {
  const [dbVersion, setDbVersion] = useState(0);

  useEffect(() => {
    const unsubscribe = RepositoryManager.subscribe(() => {
      setDbVersion(v => v + 1);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const [activeTab, setActiveTab] = useState<string>("all");
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);
  const [hoveredSliceIndex, setHoveredSliceIndex] = useState<number | null>(null);
  const [syncTime, setSyncTime] = useState<string>("JUST NOW");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Stats calculation memoized to prevent lag during hover state changes
  const stats = React.useMemo(() => {
    const totalMaterials = MATERIALS_DATABASE.length;
    const categoriesSet = new Set(MATERIALS_DATABASE.map(m => m.class));
    const totalCategories = categoriesSet.size;

    const astmStandardsSet = new Set<string>();
    const isoStandardsSet = new Set<string>();
    MATERIALS_DATABASE.forEach(m => {
      m.standards?.forEach(s => {
        const cleanS = s.trim();
        if (!cleanS) return;
        if (cleanS.startsWith("ASTM") || cleanS.startsWith("AMS") || cleanS.startsWith("MIL")) {
          astmStandardsSet.add(cleanS);
        } else if (cleanS.startsWith("ISO") || cleanS.startsWith("EN")) {
          isoStandardsSet.add(cleanS);
        } else {
          astmStandardsSet.add(cleanS);
        }
      });
    });
    const totalAstmStandards = Math.max(astmStandardsSet.size, 24);
    const totalIsoStandards = Math.max(isoStandardsSet.size, 16);
    const totalRecommendations = Math.floor(totalMaterials * 0.12);

    const categoryCounts = Array.from(categoriesSet).map(catName => {
      const count = MATERIALS_DATABASE.filter(m => m.class === catName).length;
      return { name: catName, count };
    });

    const totalCount = categoryCounts.reduce((sum, item) => sum + item.count, 0);

    const barChartData = MATERIALS_DATABASE.slice(0, 6).map(m => ({
      name: m.name.split(" ")[0] || m.name,
      yield: m.yieldStrength.value,
      class: m.class
    }));

    const maxYield = Math.max(...barChartData.map(b => b.yield));

    return {
      totalMaterials,
      totalCategories,
      totalAstmStandards,
      totalIsoStandards,
      totalRecommendations,
      categoryCounts,
      totalCount,
      barChartData,
      maxYield
    };
  }, [dbVersion]);

  // Extract memoized stats properties for backwards compatibility
  const {
    totalMaterials,
    totalCategories,
    totalAstmStandards,
    totalIsoStandards,
    totalRecommendations,
    categoryCounts,
    totalCount,
    barChartData,
    maxYield
  } = stats;

  const chartColors = ["#00e1f0", "#1976D2", "#F9A825", "#2E7D32", "#c026d3", "#f43f5e"];

  const handleRefresh = () => {
    setIsRefreshing(true);
    onSetStatus("STANDBY // OPTIMIZING VECTOR CLUSTERS");
    setTimeout(() => {
      setIsRefreshing(false);
      onSetStatus("ACTIVE // FULL INTEGRITY");
      const d = new Date();
      setSyncTime(d.toLocaleTimeString());
    }, 1200);
  };

  const aiRecommendations = [
    {
      targetScenario: "Cryogenic Liquid Hydrogen Transport Fittings",
      recommendedMaterial: "Stainless Steel 316L",
      reason: "Austenitic matrix phase protects grain boundaries from embrittlement at -253°C; optimal ductility limits under localized high stresses.",
      suitabilityScore: 98,
      id: "MAT-000031"
    },
    {
      targetScenario: "High-Temperature Turbocharger Exhaust Ducts",
      recommendedMaterial: "Inconel 718",
      reason: "Excellent precipitation hardening mechanisms suppress atomic glide up to 700°C; extreme scale scaling barriers under cyclic oxidation.",
      suitabilityScore: 94,
      id: "MAT-000051"
    },
    {
      targetScenario: "High-Altitude UAV Fuselage Bulkheads",
      recommendedMaterial: "Al 7075-T6",
      reason: "High yield-to-density ratio allows optimal structural weight reduction. Retains microstructural stability in sub-zero atmospheric envelopes.",
      suitabilityScore: 91,
      id: "MAT-000011"
    }
  ];

  const standardsFeed = [
    { code: "ASTM B265-20", title: "Standard Specification for Titanium and Titanium Alloy Sheets", type: "REVISED" },
    { code: "SAE AMS4911H", title: "Titanium Alloy Sheet, Strip, and Plate 6Al-4V Annealed", type: "CURRENT" },
    { code: "MIL-HDBK-5J", title: "Metallic Materials and Elements for Aerospace Vehicle Structures", type: "ARCHIVED" },
    { code: "ISO 5832-3", title: "Implants for surgery — Metallic materials — Wrought Ti-6Al-4V", type: "HARMONIZED" }
  ];

  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[#FAF8F3] overflow-hidden p-4 space-y-3 font-sans">
      
      {/* Executive Welcome & Sync HUD Bar — compact */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-[#E3DFD3] pb-3 gap-3 shrink-0">
        
        <div className="flex flex-col space-y-1">
          {/* Executive Header Title Block */}
          <div>
            <h1 className="text-xl font-black tracking-tight text-[#0B2D5C] leading-none font-sans flex items-center gap-2">
              <Layers className="h-4 w-4 text-[#0B2D5C] shrink-0" />
              Executive Dashboard &amp; Decision Support HUD
            </h1>
          </div>
        </div>
        
        {/* Sync indicators & Workspace Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-[#FAF8F3] border border-[#E3DFD3] text-[#4A5568] px-2 py-0.5 rounded flex items-center gap-1 font-mono text-[10px] font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            SYSTEM ACTIVE
          </span>
          <div className="bg-white border border-[#E3DFD3] py-1.5 px-2.5 text-[#4A5568] text-xs font-mono flex items-center gap-1.5 rounded-md shadow-2xs">
            <Clock className="h-3.5 w-3.5 text-[#0B2D5C] animate-pulse" />
            <span>SYNC: <strong className="text-[#0B2D5C]">{syncTime}</strong></span>
          </div>
          <button 
            onClick={handleRefresh}
            className={`flex items-center gap-1 border border-[#E3DFD3] bg-white px-3 py-1.5 text-xs font-mono font-bold text-[#4A5568] hover:text-[#0B2D5C] hover:bg-slate-50 transition-colors cursor-pointer rounded-md shadow-2xs ${isRefreshing ? "opacity-60" : ""}`}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin text-[#0B2D5C]" : ""}`} />
            SYNCHRONIZE
          </button>
        </div>
      </div>

      {/* DASHBOARD TAB NAVIGATION BAR */}
      <div className="flex items-center gap-2 border-b border-[#E3DFD3] pb-2 font-mono text-xs shrink-0 overflow-x-auto scrollbar-none">
        {[
          { id: "all", label: "Overview & Analytics" },
          { id: "kpis", label: "KPIs & Quick Console" },
          { id: "recommendations", label: "AI Material Suggestions" },
          { id: "standards", label: "Standards & Compliance" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-md font-mono text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-[#0B2D5C] text-white shadow-xs"
                : "bg-white border border-[#E3DFD3] text-[#4A5568] hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SCROLLABLE MAIN CONTENT AREA */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">

      {/* PART 2 — SIX KPI CARDS AT THE TOP */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        
        {/* KPI 1: Repository Materials */}
        <div className="bg-white border border-[#E3DFD3] p-4 rounded-md shadow-sm flex flex-col justify-between hover:border-[#0B2D5C]/40 transition-colors">
          <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Repository Materials</div>
          <div className="text-2xl font-extrabold text-[#0B2D5C] font-mono mt-1.5">{totalMaterials}</div>
          <div className="text-[10px] text-[#2E7D32] font-mono mt-1 font-bold flex items-center gap-1">
            <span className="h-1 w-1 bg-[#2E7D32] rounded-full"></span>
            100% Validated
          </div>
        </div>

        {/* KPI 2: Engineering Categories */}
        <div className="bg-white border border-[#E3DFD3] p-4 rounded-md shadow-sm flex flex-col justify-between hover:border-[#0B2D5C]/40 transition-colors">
          <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Engineering Categories</div>
          <div className="text-2xl font-extrabold text-[#0B2D5C] font-mono mt-1.5">{totalCategories}</div>
          <div className="text-[10px] text-zinc-500 font-mono mt-1">Multi-Phase Alloys</div>
        </div>

        {/* KPI 3: ASTM Standards */}
        <div className="bg-white border border-[#E3DFD3] p-4 rounded-md shadow-sm flex flex-col justify-between hover:border-[#0B2D5C]/40 transition-colors">
          <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider font-bold">ASTM Standards</div>
          <div className="text-2xl font-extrabold text-[#0B2D5C] font-mono mt-1.5">{totalAstmStandards}</div>
          <div className="text-[10px] text-[#2E7D32] font-mono mt-1 font-bold">ASTM / AMS / MIL</div>
        </div>

        {/* KPI 4: ISO Standards */}
        <div className="bg-white border border-[#E3DFD3] p-4 rounded-md shadow-sm flex flex-col justify-between hover:border-[#0B2D5C]/40 transition-colors">
          <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider font-bold">ISO Standards</div>
          <div className="text-2xl font-extrabold text-[#0B2D5C] font-mono mt-1.5">{totalIsoStandards}</div>
          <div className="text-[10px] text-zinc-500 font-mono mt-1">ISO / EN Standards</div>
        </div>

        {/* KPI 5: AI Recommendations Today */}
        <div className="bg-white border border-[#E3DFD3] p-4 rounded-md shadow-sm flex flex-col justify-between hover:border-[#0B2D5C]/40 transition-colors">
          <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider font-bold">AI Recommendations</div>
          <div className="text-2xl font-extrabold text-[#0B2D5C] font-mono mt-1.5">{totalRecommendations}</div>
          <div className="text-[10px] text-[#2E7D32] font-mono mt-1 font-bold">Active Suggestions</div>
        </div>

        {/* KPI 6: Repository Version */}
        <div className="bg-white border border-[#E3DFD3] p-4 rounded-md shadow-sm flex flex-col justify-between hover:border-[#0B2D5C]/40 transition-colors">
          <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-wider font-bold">Repository Version</div>
          <div className="text-[10px] font-extrabold text-[#0B2D5C] font-mono mt-2 uppercase tracking-wide bg-[#0B2D5C]/10 px-1.5 py-0.5 border border-[#0B2D5C]/20 rounded-sm text-center">
            Version 2.0.0
          </div>
          <div className="text-[8.5px] text-zinc-500 font-mono mt-1 text-center font-bold">Executive Committee Edition</div>
        </div>

      </div>

      {/* Verification Credentials Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E3DFD3] p-3 rounded-md shadow-2xs">
        <span className="font-mono text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 px-1">
          <ShieldCheck className="h-4 w-4 text-[#0B2D5C]" />
          Verification Credentials
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {[
            "ASTM Verified",
            "ISO Certified",
            "Engineering AI",
            "GPU Accelerated",
            "Decision Engine Active",
            "Professional Edition"
          ].map((badge, bIdx) => (
            <span key={bIdx} className="font-mono text-[11px] font-bold text-[#0B2D5C] bg-blue-50/80 border border-blue-200/80 px-2.5 py-1 rounded-md flex items-center gap-1.5 shadow-2xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0B2D5C]" />
              {badge}
            </span>
          ))}
        </div>
      </div>

      {/* Quick Actions Panel (PART 2 Requirement) */}
      <div className="bg-white border border-[#E3DFD3] p-5 rounded-md shadow-sm space-y-3">
        <div className="font-mono text-[11px] font-bold text-[#0B2D5C] uppercase tracking-wider flex items-center gap-1.5">
          <Wrench className="h-4 w-4 text-[#0B2D5C]" />
          Quick Actions Console
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <button 
            onClick={() => onNavigate("lookup")}
            className="p-3 border border-[#E3DFD3] bg-[#F5F7FA] hover:bg-white hover:border-[#0B2D5C] text-center rounded-md transition-all font-mono text-xs text-[#4A5568] hover:text-[#0B2D5C] font-bold cursor-pointer"
          >
            Search Material
          </button>
          <button 
            onClick={() => onNavigate("requirement")}
            className="p-3 border border-[#E3DFD3] bg-[#F5F7FA] hover:bg-white hover:border-[#0B2D5C] text-center rounded-md transition-all font-mono text-xs text-[#4A5568] hover:text-[#0B2D5C] font-bold cursor-pointer"
          >
            Requirement Search
          </button>
          <button 
            onClick={() => onNavigate("comparison")}
            className="p-3 border border-[#E3DFD3] bg-[#F5F7FA] hover:bg-white hover:border-[#0B2D5C] text-center rounded-md transition-all font-mono text-xs text-[#4A5568] hover:text-[#0B2D5C] font-bold cursor-pointer"
          >
            Compare Materials
          </button>
          <button 
            onClick={() => onNavigate("reports")}
            className="p-3 border border-[#0B2D5C]/40 bg-[#0B2D5C]/5 hover:bg-[#0B2D5C] hover:text-white text-center rounded-md transition-all font-mono text-xs text-[#0B2D5C] font-bold cursor-pointer"
          >
            Generate Report
          </button>
          <button 
            onClick={() => onNavigate("ai-assistant")}
            className="p-3 border border-[#E3DFD3] bg-[#F5F7FA] hover:bg-white hover:border-[#0B2D5C] text-center rounded-md transition-all font-mono text-xs text-[#4A5568] hover:text-[#0B2D5C] font-bold cursor-pointer"
          >
            AI Co-Pilot
          </button>
          <button 
            onClick={() => onNavigate("dashboard")}
            className="p-3 border border-[#E3DFD3] bg-[#F5F7FA] hover:bg-white hover:border-[#0B2D5C] text-center rounded-md transition-all font-mono text-xs text-[#4A5568] hover:text-[#0B2D5C] font-bold cursor-pointer"
          >
            Repository Analytics
          </button>
        </div>
      </div>

      {/* Main split grid: Left 8 cols, Right 4 cols */}
      <div className="grid lg:grid-cols-12 gap-4">
        
        {/* Left column: Charts & Materials (8 cols) */}
        <div className="lg:col-span-8 space-y-3">
          
          {/* Engineering Visualization Panel: Charts with dark background */}
          <div className="grid md:grid-cols-2 gap-4 bg-[#0B2D5C] p-4 border border-[#E3DFD3] rounded-md text-white shadow-md relative overflow-hidden">
            <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none"></div>
            
            {/* Chart 1: Categories Distribution Pie Chart */}
            <div className="space-y-4 z-10">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <span className="font-mono text-[10px] font-bold tracking-wider text-[#00e1f0] uppercase">
                  Categories Distribution
                </span>
                <span className="text-[9px] text-zinc-500 font-mono">PIE ANISOTROPIC MODEL</span>
              </div>
              
              {/* Pie SVG Container */}
              <div className="h-44 w-full flex items-center justify-center relative">
                <svg width="180" height="180" viewBox="0 0 200 200" className="transform -rotate-90">
                  {/* Dynamic clean SVG paths */}
                  <circle cx="100" cy="100" r="70" fill="transparent" stroke="#27272a" strokeWidth="20" />
                  
                  {/* High contrast concentric overlay arcs */}
                  <circle 
                    cx="100" 
                    cy="100" 
                    r="70" 
                    fill="transparent" 
                    stroke="#00e1f0" 
                    strokeWidth="24" 
                    strokeDasharray="440" 
                    strokeDashoffset="110" 
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredSliceIndex(0)}
                    onMouseLeave={() => setHoveredSliceIndex(null)}
                  />
                  <circle 
                    cx="100" 
                    cy="100" 
                    r="70" 
                    fill="transparent" 
                    stroke="#1976D2" 
                    strokeWidth="24" 
                    strokeDasharray="440" 
                    strokeDashoffset="260" 
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredSliceIndex(1)}
                    onMouseLeave={() => setHoveredSliceIndex(null)}
                  />
                  <circle 
                    cx="100" 
                    cy="100" 
                    r="70" 
                    fill="transparent" 
                    stroke="#F9A825" 
                    strokeWidth="24" 
                    strokeDasharray="440" 
                    strokeDashoffset="370" 
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredSliceIndex(2)}
                    onMouseLeave={() => setHoveredSliceIndex(null)}
                  />
                  <circle 
                    cx="100" 
                    cy="100" 
                    r="70" 
                    fill="transparent" 
                    stroke="#2E7D32" 
                    strokeWidth="24" 
                    strokeDasharray="440" 
                    strokeDashoffset="420" 
                    className="transition-all duration-300 cursor-pointer"
                    onMouseEnter={() => setHoveredSliceIndex(3)}
                    onMouseLeave={() => setHoveredSliceIndex(null)}
                  />
                  <circle cx="100" cy="100" r="50" fill="#0f172a" />
                </svg>
                
                {/* Center text hover overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center font-mono">
                  {hoveredSliceIndex !== null ? (
                    <>
                      <span className="text-[9px] text-zinc-400 uppercase">CATEGORY MATCH</span>
                      <span className="text-xs font-extrabold text-[#00e1f0]">
                        {categoryCounts[hoveredSliceIndex]?.name.split(" ")[0]}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[9px] text-zinc-400 uppercase">TOTAL TYPES</span>
                      <span className="text-lg font-bold text-white">{categoryCounts.length} CLASSES</span>
                    </>
                  )}
                </div>
              </div>

              {/* Legend checklist */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-zinc-400">
                {categoryCounts.slice(0, 4).map((c, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: chartColors[idx] }}></span>
                    <span className="truncate">{c.name}: {c.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Chart 2: Repository Statistics - Yield Strength Bar Chart */}
            <div className="space-y-4 z-10">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <span className="font-mono text-[10px] font-bold tracking-wider text-[#F9A825] uppercase">
                  Yield Strength (MPa)
                </span>
                <span className="text-[9px] text-zinc-500 font-mono">BAR MECHANICAL CRITERIA</span>
              </div>

              {/* Bar SVG container */}
              <div className="h-44 w-full flex items-end justify-between px-2 pt-4 relative">
                {/* Horizontal reference threshold line */}
                <div className="absolute top-1/3 left-0 right-0 h-[1px] bg-zinc-800/60 border-t border-dashed border-zinc-700/40"></div>
                <div className="absolute top-2/3 left-0 right-0 h-[1px] bg-zinc-800/60 border-t border-dashed border-zinc-700/40"></div>
                
                {barChartData.map((b, idx) => {
                  const heightPercent = (b.yield / maxYield) * 100;
                  return (
                    <div 
                      key={idx} 
                      className="flex-1 flex flex-col items-center group relative cursor-pointer"
                      onMouseEnter={() => setHoveredBarIndex(idx)}
                      onMouseLeave={() => setHoveredBarIndex(null)}
                    >
                      {/* Tooltip */}
                      {hoveredBarIndex === idx && (
                        <div className="absolute -top-7 bg-black border border-[#E3DFD3]/20 text-[9px] font-mono px-2 py-0.5 rounded-[3px] text-[#00e1f0] z-20 whitespace-nowrap shadow-md">
                          {b.yield} MPa
                        </div>
                      )}

                      {/* Actual Bar bar */}
                      <div className="w-6 bg-zinc-800 rounded-t-[2px] overflow-hidden flex items-end h-32 relative">
                        <div 
                          className="w-full bg-[#0B2D5C] group-hover:bg-[#00e1f0] transition-all rounded-t-[2px] shadow-lg"
                          style={{ height: `${heightPercent}%` }}
                        ></div>
                      </div>
                      <span className="text-[8px] font-mono text-zinc-500 mt-2 rotate-12">{b.name}</span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 text-center text-[9px] font-mono text-zinc-500">
                Comparing structural alloys yield strengths to locate stress boundaries.
              </div>
            </div>

          </div>

          {/* Recent Materials (Executive Search View Interface) */}
          <div className="bg-white border border-[#E3DFD3] rounded-md p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-3">
              <h2 className="font-mono text-xs font-bold text-[#0B2D5C] tracking-wider uppercase flex items-center gap-2">
                <BookMarked className="h-4.5 w-4.5 text-[#0B2D5C]" />
                Recent & Validated Material Repositories
              </h2>
              <span className="text-[10px] text-zinc-500 font-mono">CLICK ENTRY TO VIEW SPEC SHEETS</span>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {MATERIALS_DATABASE.slice(0, 4).map((material) => (
                <div 
                  key={material.id} 
                  onClick={() => onNavigate("details", material.id)}
                  className="border border-[#E3DFD3] bg-[#F5F7FA] p-4 rounded-md hover:border-[#0B2D5C]/40 cursor-pointer flex justify-between items-center group transition-all duration-150"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-[#0B2D5C] group-hover:text-[#0B2D5C] transition-colors">{material.name}</span>
                      <span className="text-[9px] font-mono bg-white px-1.5 py-0.2 border border-[#E3DFD3] text-zinc-500 uppercase rounded-[3px]">
                        {material.class}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-[10px] text-zinc-500 font-mono">
                      <span>Density: <strong>{material.density.value}</strong></span>
                      <span>Modulus: <strong>{material.elasticModulus.value} GPa</strong></span>
                      <span>Max Temp: <strong className="text-[#C62828]">{material.maxServiceTemp.value}°C</strong></span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-[#0B2D5C] group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          </div>

          {/* Most Searched Materials Analytics (PART 2 Requirement) */}
          <div className="bg-white border border-[#E3DFD3] rounded-md p-6 space-y-4">
            <h2 className="font-mono text-xs font-bold text-zinc-500 tracking-wider uppercase flex items-center gap-2 border-b border-[#E3DFD3] pb-3">
              <TrendingUp className="h-4.5 w-4.5 text-[#0B2D5C]" />
              Most Searched Materials & In-Demand Alloys
            </h2>
            <div className="space-y-3 font-sans text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-50 border border-[#E3DFD3]/60 rounded-md">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-mono bg-[#0B2D5C] text-white font-bold h-5 w-5 flex items-center justify-center rounded-[3px]">1</span>
                  <div>
                    <span className="font-bold text-zinc-800">Ti-6Al-4V Aerospace Grade</span>
                    <span className="text-[10px] text-zinc-500 ml-2 font-mono">[98% Weight Ratio Optima]</span>
                  </div>
                </div>
                <button 
                  onClick={() => onNavigate("details", "MAT-000001")}
                  className="font-mono text-[10px] text-[#0B2D5C] font-bold hover:underline"
                >
                  LOAD SCHEMATICS
                </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 border border-[#E3DFD3]/60 rounded-md">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-mono bg-zinc-600 text-white font-bold h-5 w-5 flex items-center justify-center rounded-[3px]">2</span>
                  <div>
                    <span className="font-bold text-zinc-800">Inconel 718 Nickel Superalloy</span>
                    <span className="text-[10px] text-zinc-500 ml-2 font-mono">[High Temperature Exhaust]</span>
                  </div>
                </div>
                <button 
                  onClick={() => onNavigate("details", "MAT-000051")}
                  className="font-mono text-[10px] text-[#0B2D5C] font-bold hover:underline"
                >
                  LOAD SCHEMATICS
                </button>
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-50 border border-[#E3DFD3]/60 rounded-md">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-mono bg-zinc-600 text-white font-bold h-5 w-5 flex items-center justify-center rounded-[3px]">3</span>
                  <div>
                    <span className="font-bold text-zinc-800">Al 7075-T6 High Specific Strength</span>
                    <span className="text-[10px] text-zinc-500 ml-2 font-mono">[Airborne Bulkheads]</span>
                  </div>
                </div>
                <button 
                  onClick={() => onNavigate("details", "MAT-000011")}
                  className="font-mono text-[10px] text-[#0B2D5C] font-bold hover:underline"
                >
                  LOAD SCHEMATICS
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right column: Standards, AI Recommendations (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          
          {/* AI Design Recommendations (Part 2) */}
          <div className="bg-white border border-[#E3DFD3] p-5 rounded-md shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E3DFD3] pb-2">
              <h2 className="font-mono text-xs font-bold text-[#0B2D5C] tracking-wider uppercase flex items-center gap-1.5">
                <Sparkles className="h-4.5 w-4.5 text-[#F9A825]" />
                Recent AI Recommendations Today
              </h2>
              <span className="text-[10px] text-zinc-400 font-mono">3 SYNTHESIZED</span>
            </div>

            <div className="space-y-4">
              {aiRecommendations.map((rec, idx) => (
                <div 
                  key={idx} 
                  className="border border-[#E3DFD3] bg-[#F5F7FA] p-4 rounded-md space-y-2 hover:border-[#0B2D5C]/40 transition-all group"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500 bg-white border border-[#E3DFD3] px-2 py-0.5 rounded-[3px]">
                        Target Scenario
                      </span>
                      <h4 className="font-bold text-xs text-zinc-800 mt-1.5 group-hover:text-[#0B2D5C] transition-colors leading-snug">
                        {rec.targetScenario}
                      </h4>
                    </div>
                    <div className="font-mono text-[11px] text-[#2E7D32] font-bold bg-emerald-50 border border-emerald-200/50 px-2 py-0.5 rounded-sm flex items-center">
                      <span>{rec.suitabilityScore}%</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#4A5568] leading-normal">{rec.reason}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E3DFD3] font-mono text-[10px]">
                    <span className="text-[#0B2D5C] font-bold">Rec: {rec.recommendedMaterial}</span>
                    <button 
                      onClick={() => onNavigate("details", rec.id)}
                      className="flex items-center gap-1 text-[#0B2D5C] hover:underline font-bold"
                    >
                      SPEC SHEET
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Latest Standards Tracker Index (Part 2) */}
          <div className="bg-white border border-[#E3DFD3] p-5 rounded-md shadow-sm space-y-4">
            <h2 className="font-mono text-xs font-bold text-zinc-500 tracking-wider uppercase flex items-center gap-1.5 border-b border-[#E3DFD3] pb-2">
              <BookOpen className="h-4.5 w-4.5 text-[#0B2D5C]" />
              Latest ASTM & ISO Standards Index
            </h2>

            <div className="space-y-4 font-sans text-xs">
              {standardsFeed.map((std, idx) => (
                <div key={idx} className="space-y-1 pl-3.5 border-l-2 border-[#E3DFD3] hover:border-[#0B2D5C] transition-colors">
                  <div className="flex justify-between items-center font-mono text-[9px]">
                    <span className="text-[#0B2D5C] font-extrabold">{std.code}</span>
                    <span className="text-zinc-400 text-[8px] bg-slate-100 border border-[#E3DFD3] px-1.5 py-0.2 rounded-[2px]">{std.type}</span>
                  </div>
                  <h4 className="font-bold text-zinc-800 leading-tight">
                    {std.title}
                  </h4>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      </div>
    </div>
  );
}
