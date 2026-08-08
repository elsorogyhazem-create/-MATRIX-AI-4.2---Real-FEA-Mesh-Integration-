/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  GitCompare, 
  HelpCircle, 
  Sparkles, 
  Check, 
  X, 
  ArrowRight,
  TrendingUp,
  Atom,
  ChevronDown,
  Award
} from "lucide-react";
import { Material } from "../types";
import { MATERIALS_DATABASE } from "../data/materialsRepository";
import { 
  EngineeringConfidenceCard, 
  EngineeringDataSourcePanel, 
  EngineeringTraceabilityCard, 
  ProfessionalBadgesRow, 
  EngineeringFooterDisclaimer 
} from "../../knowledge/components/EngineeringCredibilityPanels";

export default function MaterialComparison() {
  const [m1Id, setM1Id] = useState("MAT-000001");
  const [m2Id, setM2Id] = useState("MAT-000011");
  const [m3Id, setM3Id] = useState("MAT-000051");

  const mat1 = MATERIALS_DATABASE.find(m => m.id === m1Id) || MATERIALS_DATABASE[0];
  const mat2 = MATERIALS_DATABASE.find(m => m.id === m2Id) || MATERIALS_DATABASE[1];
  const mat3 = MATERIALS_DATABASE.find(m => m.id === m3Id) || MATERIALS_DATABASE[2];

  const comparedMaterials = [mat1, mat2, mat3];

  // Helper scales to calculate Radar points
  const corrosionValues = { "Low": 25, "Moderate": 55, "High": 80, "Excellent": 100 };
  const costValues = { "Low": 25, "Medium": 55, "High": 80, "Very High": 100 };

  // Helper to determine which of the three materials is the "best" on a given metric.
  // Lower is better for: Density
  // Higher is better for: Yield Strength, Ultimate Strength, Elastic Modulus, Thermal Limit
  const getBestMaterialId = (property: "density" | "yieldStrength" | "ultimateStrength" | "elasticModulus" | "maxServiceTemp") => {
    const materials = [mat1, mat2, mat3];
    if (property === "density") {
      let minVal = mat1.density.value;
      let bestId = mat1.id;
      materials.forEach(m => {
        if (m.density.value < minVal) {
          minVal = m.density.value;
          bestId = m.id;
        }
      });
      return bestId;
    }
    
    let maxVal = -1;
    let bestId = mat1.id;
    
    materials.forEach(m => {
      let val = 0;
      if (property === "yieldStrength") val = m.yieldStrength.value;
      else if (property === "ultimateStrength") val = m.ultimateStrength.value;
      else if (property === "elasticModulus") val = m.elasticModulus.value;
      else if (property === "maxServiceTemp") val = m.maxServiceTemp.value;
      
      if (val > maxVal) {
        maxVal = val;
        bestId = m.id;
      }
    });
    return bestId;
  };

  // Helper to format the difference relative to Primary Material (mat1)
  const formatDifference = (val: number, refVal: number, unit: string, inverse = false) => {
    if (val === refVal) return <span className="text-zinc-400 font-mono text-[9px] block mt-0.5">(Reference Baseline)</span>;
    const diff = val - refVal;
    const pct = ((diff / refVal) * 100).toFixed(1);
    const sign = diff > 0 ? "+" : "";
    const isBetter = inverse ? diff < 0 : diff > 0;
    
    return (
      <span className={`font-mono text-[9px] font-semibold block mt-1 leading-none ${isBetter ? "text-[#2E7D32]" : "text-[#C62828]"}`}>
        {sign}{diff.toFixed(1)} {unit} ({sign}{pct}%)
      </span>
    );
  };

  const renderCell = (mat: Material, value: string | number, isWinner: boolean, diffText?: React.ReactNode) => {
    return (
      <td className={`py-3 px-4 transition-all duration-150 border-r border-[#E3DFD3]/30 last:border-0 ${isWinner ? "bg-emerald-50/70" : ""}`}>
        <div className="flex items-center justify-between gap-1.5">
          <span className={`font-bold font-mono ${isWinner ? "text-[#2E7D32] text-xs" : "text-zinc-800"}`}>{value}</span>
          {isWinner && (
            <span className="flex items-center gap-0.5 bg-[#2E7D32]/10 text-[#2E7D32] text-[8px] font-bold px-1.5 py-0.5 rounded-sm border border-[#2E7D32]/20 shadow-2xs">
              <Award className="h-2.5 w-2.5" /> BEST
            </span>
          )}
        </div>
        {diffText && <div className="mt-0.5">{diffText}</div>}
      </td>
    );
  };

  // Calculate normalized points for each material on 5 axes:
  // 1. Yield Strength (normalized vs 1200)
  // 2. Modulus (normalized vs 210)
  // 3. Thermal Limit (normalized vs 850)
  // 4. Specific Weight (Inverse density, lighter is better, normalized vs 8.5)
  // 5. Corrosion Resistance Scale (0-100)
  const getRadarPoints = (material: Material) => {
    const yieldNorm = Math.min(100, (material.yieldStrength.value / 1200) * 100);
    const modNorm = Math.min(100, (material.elasticModulus.value / 210) * 100);
    const tempNorm = Math.min(100, (material.maxServiceTemp.value / 850) * 100);
    
    // Lightness: lighter (lower density) gets higher score. 1.5g/cc = 100, 8.5g/cc = 20
    const lightnessNorm = Math.max(15, Math.min(100, 100 - ((material.density.value - 1.5) / 7) * 80));
    
    const corrosionNorm = corrosionValues[material.corrosionResistance] || 50;

    return [yieldNorm, modNorm, tempNorm, lightnessNorm, corrosionNorm];
  };

  // Convert normalized metrics to SVG polar coordinates
  // Center: (150, 150), Radius: 100
  const getCoordinatesString = (material: Material) => {
    const metrics = getRadarPoints(material);
    const centerX = 160;
    const centerY = 150;
    const maxRadius = 100;

    // 5 angles for 5 axes (in radians)
    // 0 deg is straight up (subtract Math.PI / 2)
    const points = metrics.map((value, idx) => {
      const angle = (idx * (2 * Math.PI) / 5) - (Math.PI / 2);
      const r = (value / 100) * maxRadius;
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });

    return points.join(" ");
  };

  // Compile a smart AI recommendation dynamically comparing the selected triplet
  const generateDynamicRecommendation = () => {
    const maxStrength = Math.max(mat1.yieldStrength.value, mat2.yieldStrength.value, mat3.yieldStrength.value);
    const strongest = comparedMaterials.find(m => m.yieldStrength.value === maxStrength)?.name || "N/A";

    const minDensity = Math.min(mat1.density.value, mat2.density.value, mat3.density.value);
    const lightest = comparedMaterials.find(m => m.density.value === minDensity)?.name || "N/A";

    const maxTemp = Math.max(mat1.maxServiceTemp.value, mat2.maxServiceTemp.value, mat3.maxServiceTemp.value);
    const thermalMaster = comparedMaterials.find(m => m.maxServiceTemp.value === maxTemp)?.name || "N/A";

    return (
      <div className="text-xs text-[#4A5568] font-sans leading-relaxed space-y-2">
        <p>
          <span className="font-bold text-[#0B2D5C] uppercase">Primary Microstructure Synergy:</span> Selecting the ideal crystalline substrate depends heavily on load conditions:
        </p>
        <ul className="list-disc pl-5 space-y-1 text-[#4A5568]">
          <li>
            For high structural stress-carrying applications, <span className="text-[#0B2D5C] font-bold">{strongest}</span> offers the highest ultimate strength parameters.
          </li>
          <li>
            If structural weight and weight reduction are critical, <span className="text-[#2E7D32] font-bold">{lightest}</span> is recommended as it has the lowest density profile.
          </li>
          <li>
            Under severe gas turbine heat or chemical environments, <span className="text-[#F9A825] font-bold">{thermalMaster}</span> maintains outstanding creep limits and oxidation barriers.
          </li>
        </ul>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 bg-[#FAF8F3] min-h-[calc(100vh-5.75rem)] space-y-3">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#0B2D5C] font-mono uppercase">TRI-ELEMENT MATERIAL COMPARATOR</h1>
      </div>

      {/* Selectors Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-[#E3DFD3] bg-white p-4 rounded-md shadow-sm">
        {[
          { label: "ELEMENT 01 (PRIMARY)", val: m1Id, set: setM1Id },
          { label: "ELEMENT 02 (COMPARATOR)", val: m2Id, set: setM2Id },
          { label: "ELEMENT 03 (COMPARATOR)", val: m3Id, set: setM3Id }
        ].map((sel, idx) => (
          <div key={idx} className="space-y-1.5 relative">
            <label className="font-mono text-[9px] text-[#4A5568] uppercase tracking-widest font-bold block">{sel.label}</label>
            <div className="relative">
              <select
                value={sel.val}
                onChange={(e) => sel.set(e.target.value)}
                className="w-full bg-white border border-[#E3DFD3] text-xs font-mono text-[#4A5568] rounded-md py-2 px-3 focus:outline-none focus:border-[#0B2D5C] appearance-none cursor-pointer"
              >
                {MATERIALS_DATABASE.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-zinc-400">
                <ChevronDown className="h-4 w-4" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Grid: Radar Graph on Left, Specs Table on Right */}
      <div className="grid lg:grid-cols-12 gap-4 items-start">
        
        {/* Left Side: Radar Plot HUD (Kept dark background for engineering visualization) */}
        <div className="lg:col-span-4 border border-zinc-950 bg-zinc-900 p-4 flex flex-col items-center rounded-md shadow-md">
          <div className="w-full border-b border-zinc-850 pb-3 mb-4 font-mono text-[10px] text-zinc-400 uppercase tracking-widest text-center font-bold">
            Interactive Pentagonal Radar Graph
          </div>

          {/* SVG Pentagonal Chart */}
          <div className="relative h-72 w-80">
            <svg viewBox="0 0 320 300" className="w-full h-full">
              {/* Concentric Reference Polygons (20%, 40%, 60%, 80%, 100%) */}
              {[20, 40, 60, 80, 100].map((level, lIdx) => {
                const maxRadius = 100;
                const r = (level / 100) * maxRadius;
                const points = Array.from({ length: 5 }).map((_, i) => {
                  const angle = (i * (2 * Math.PI) / 5) - (Math.PI / 2);
                  const x = 160 + r * Math.cos(angle);
                  const y = 150 + r * Math.sin(angle);
                  return `${x},${y}`;
                }).join(" ");

                return (
                  <polygon
                    key={lIdx}
                    points={points}
                    className="fill-none stroke-zinc-800/80 stroke-[1]"
                  />
                );
              })}

              {/* Axial spoke lines */}
              {Array.from({ length: 5 }).map((_, i) => {
                const angle = (i * (2 * Math.PI) / 5) - (Math.PI / 2);
                const x2 = 160 + 100 * Math.cos(angle);
                const y2 = 150 + 100 * Math.sin(angle);
                return (
                  <line
                    key={i}
                    x1="160"
                    y1="150"
                    x2={x2}
                    y2={y2}
                    className="stroke-zinc-800 stroke-[1]"
                  />
                );
              })}

              {/* Axial labels */}
              {(() => {
                const labels = ["STRENGTH", "STIFFNESS", "THERMAL", "LIGHTNESS", "CORROSION"];
                return labels.map((lbl, i) => {
                  const angle = (i * (2 * Math.PI) / 5) - (Math.PI / 2);
                  const x = 160 + 118 * Math.cos(angle);
                  const y = 150 + 118 * Math.sin(angle);
                  // Minor adjustments for text positioning
                  let anchor: "start" | "middle" | "end" | "inherit" = "middle";
                  if (Math.cos(angle) > 0.1) anchor = "start";
                  if (Math.cos(angle) < -0.1) anchor = "end";
                  
                  return (
                    <text
                      key={i}
                      x={x}
                      y={y + 3}
                      textAnchor={anchor}
                      className="fill-zinc-400 font-mono text-[9px] uppercase font-bold tracking-wider"
                    >
                      {lbl}
                    </text>
                  );
                });
              })()}

              {/* Material Polygons */}
              {/* Material 1 Polygon: Translucent Cyan */}
              <polygon
                points={getCoordinatesString(mat1)}
                className="fill-cyan-500/20 stroke-cyan-400 stroke-[1.5]"
              />

              {/* Material 2 Polygon: Translucent Blue */}
              <polygon
                points={getCoordinatesString(mat2)}
                className="fill-[#1976D2]/20 stroke-[#1976D2] stroke-[1.5]"
              />

              {/* Material 3 Polygon: Translucent Amber */}
              <polygon
                points={getCoordinatesString(mat3)}
                className="fill-amber-500/20 stroke-amber-500 stroke-[1.5]"
              />
            </svg>
          </div>

          {/* Color Key */}
          <div className="grid grid-cols-3 gap-2 w-full pt-4 border-t border-zinc-800 font-mono text-[9px] uppercase font-bold">
            <div className="flex items-center gap-1.5 justify-center">
              <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
              <span className="text-zinc-300 truncate animate-pulse" title={mat1.name}>{mat1.name.split(" ")[0]}</span>
            </div>
            <div className="flex items-center gap-1.5 justify-center">
              <span className="h-2 w-2 rounded-full bg-[#1976D2]"></span>
              <span className="text-zinc-300 truncate" title={mat2.name}>{mat2.name.split(" ")[0]}</span>
            </div>
            <div className="flex items-center gap-1.5 justify-center">
              <span className="h-2 w-2 rounded-full bg-amber-500"></span>
              <span className="text-zinc-300 truncate" title={mat3.name}>{mat3.name.split(" ")[0]}</span>
            </div>
          </div>
        </div>

        {/* Right Side: Cross-Tabulated Specifications Table */}
        <div className="lg:col-span-8 border border-[#E3DFD3] bg-white p-6 rounded-md shadow-sm overflow-x-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E3DFD3] text-[10px] text-[#4A5568] uppercase tracking-widest font-bold">
                <th className="pb-3 pr-4 border-r border-[#E3DFD3]/30">SPECIFICATION PROFILES</th>
                <th className="pb-3 px-4 text-[#0B2D5C] font-bold border-r border-[#E3DFD3]/30">{mat1.name.split(" ")[0]}</th>
                <th className="pb-3 px-4 text-[#1976D2] font-bold border-r border-[#E3DFD3]/30">{mat2.name.split(" ")[0]} (Delta)</th>
                <th className="pb-3 pl-4 text-amber-600 font-bold">{mat3.name.split(" ")[0]} (Delta)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Row 1: Classification */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-2.5 pr-4 font-bold text-[#4A5568] border-r border-[#E3DFD3]/30">Class Type</td>
                <td className="py-2.5 px-4 text-[#4A5568] border-r border-[#E3DFD3]/30 font-semibold">{mat1.class}</td>
                <td className="py-2.5 px-4 text-[#4A5568] border-r border-[#E3DFD3]/30 font-semibold">{mat2.class}</td>
                <td className="py-2.5 pl-4 text-[#4A5568] font-semibold">{mat3.class}</td>
              </tr>
              {/* Row 2: Density */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 pr-4 font-bold text-[#4A5568] border-r border-[#E3DFD3]/30">Density (g/cm³)</td>
                {renderCell(mat1, mat1.density.value, getBestMaterialId("density") === mat1.id)}
                {renderCell(mat2, mat2.density.value, getBestMaterialId("density") === mat2.id, formatDifference(mat2.density.value, mat1.density.value, "g/cm³", true))}
                {renderCell(mat3, mat3.density.value, getBestMaterialId("density") === mat3.id, formatDifference(mat3.density.value, mat1.density.value, "g/cm³", true))}
              </tr>
              {/* Row 3: Yield Strength */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 pr-4 font-bold text-[#4A5568] border-r border-[#E3DFD3]/30">Yield Strength (MPa)</td>
                {renderCell(mat1, mat1.yieldStrength.value, getBestMaterialId("yieldStrength") === mat1.id)}
                {renderCell(mat2, mat2.yieldStrength.value, getBestMaterialId("yieldStrength") === mat2.id, formatDifference(mat2.yieldStrength.value, mat1.yieldStrength.value, "MPa"))}
                {renderCell(mat3, mat3.yieldStrength.value, getBestMaterialId("yieldStrength") === mat3.id, formatDifference(mat3.yieldStrength.value, mat1.yieldStrength.value, "MPa"))}
              </tr>
              {/* Row 4: Ultimate Strength */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 pr-4 font-bold text-[#4A5568] border-r border-[#E3DFD3]/30">Tensile Limit (MPa)</td>
                {renderCell(mat1, mat1.ultimateStrength.value, getBestMaterialId("ultimateStrength") === mat1.id)}
                {renderCell(mat2, mat2.ultimateStrength.value, getBestMaterialId("ultimateStrength") === mat2.id, formatDifference(mat2.ultimateStrength.value, mat1.ultimateStrength.value, "MPa"))}
                {renderCell(mat3, mat3.ultimateStrength.value, getBestMaterialId("ultimateStrength") === mat3.id, formatDifference(mat3.ultimateStrength.value, mat1.ultimateStrength.value, "MPa"))}
              </tr>
              {/* Row 5: Elastic Modulus */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 pr-4 font-bold text-[#4A5568] border-r border-[#E3DFD3]/30">Elastic Stiffness (GPa)</td>
                {renderCell(mat1, mat1.elasticModulus.value, getBestMaterialId("elasticModulus") === mat1.id)}
                {renderCell(mat2, mat2.elasticModulus.value, getBestMaterialId("elasticModulus") === mat2.id, formatDifference(mat2.elasticModulus.value, mat1.elasticModulus.value, "GPa"))}
                {renderCell(mat3, mat3.elasticModulus.value, getBestMaterialId("elasticModulus") === mat3.id, formatDifference(mat3.elasticModulus.value, mat1.elasticModulus.value, "GPa"))}
              </tr>
              {/* Row 6: Thermal limit */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-3 pr-4 font-bold text-[#4A5568] border-r border-[#E3DFD3]/30">Thermal Limit (°C)</td>
                {renderCell(mat1, mat1.maxServiceTemp.value, getBestMaterialId("maxServiceTemp") === mat1.id)}
                {renderCell(mat2, mat2.maxServiceTemp.value, getBestMaterialId("maxServiceTemp") === mat2.id, formatDifference(mat2.maxServiceTemp.value, mat1.maxServiceTemp.value, "°C"))}
                {renderCell(mat3, mat3.maxServiceTemp.value, getBestMaterialId("maxServiceTemp") === mat3.id, formatDifference(mat3.maxServiceTemp.value, mat1.maxServiceTemp.value, "°C"))}
              </tr>
              {/* Row 7: Corrosion */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-2.5 pr-4 font-bold text-[#4A5568] border-r border-[#E3DFD3]/30">Corrosion Resistance</td>
                <td className="py-2.5 px-4 text-[#4A5568] border-r border-[#E3DFD3]/30 font-semibold">{mat1.corrosionResistance}</td>
                <td className="py-2.5 px-4 text-[#4A5568] border-r border-[#E3DFD3]/30 font-semibold">{mat2.corrosionResistance}</td>
                <td className="py-2.5 pl-4 text-[#4A5568] font-semibold">{mat3.corrosionResistance}</td>
              </tr>
              {/* Row 8: Cost Profile */}
              <tr className="hover:bg-slate-50/50">
                <td className="py-2.5 pr-4 font-bold text-[#4A5568] border-r border-[#E3DFD3]/30">Cost Profile Index</td>
                <td className="py-2.5 px-4 text-[#4A5568] border-r border-[#E3DFD3]/30 font-semibold">{mat1.costLevel}</td>
                <td className="py-2.5 px-4 text-[#4A5568] border-r border-[#E3DFD3]/30 font-semibold">{mat2.costLevel}</td>
                <td className="py-2.5 pl-4 text-[#4A5568] font-semibold">{mat3.costLevel}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Strengths & Weaknesses comparison lists */}
      <div className="grid md:grid-cols-3 gap-4">
        {comparedMaterials.map((mat, idx) => {
          const titleColors = [
            "text-[#0B2D5C] border-[#0B2D5C]/20 bg-[#0B2D5C]/5", 
            "text-[#1976D2] border-[#1976D2]/20 bg-[#1976D2]/5", 
            "text-amber-700 border-amber-500/20 bg-amber-500/5"
          ];
          return (
            <div key={mat.id} className="border border-[#E3DFD3] bg-white p-5 rounded-md space-y-4 shadow-sm">
              <div className={`p-2.5 font-mono text-[10px] font-bold tracking-widest text-center border uppercase rounded-md ${titleColors[idx]}`}>
                {mat.name}
              </div>

              {/* Strengths list */}
              <div className="space-y-2">
                <h4 className="font-mono text-[9px] uppercase tracking-wider text-[#2E7D32] font-bold flex items-center gap-1">
                  <Check className="h-3 w-3" /> Core Capabilities
                </h4>
                <ul className="text-xs text-[#4A5568] font-sans space-y-1 list-disc pl-4">
                  {mat.strengths.slice(0, 3).map((st, sIdx) => (
                    <li key={sIdx}>{st}</li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses list */}
              <div className="space-y-2">
                <h4 className="font-mono text-[9px] uppercase tracking-wider text-[#C62828] font-bold flex items-center gap-1">
                  <X className="h-3 w-3" /> Material Trade-offs
                </h4>
                <ul className="text-xs text-[#4A5568] font-sans space-y-1 list-disc pl-4">
                  {mat.weaknesses.slice(0, 2).map((we, wIdx) => (
                    <li key={wIdx}>{we}</li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dynamic AI Recommendation block */}
      <div className="border border-[#E3DFD3] bg-white p-6 space-y-4 rounded-md shadow-sm">
        <h3 className="font-mono text-xs font-bold text-[#0B2D5C] tracking-wider uppercase flex items-center gap-2 border-b border-[#E3DFD3] pb-3">
          <Sparkles className="h-4 w-4" />
          AI CROSS-ANALYSIS CO-PILOT DOCK
        </h3>
        {generateDynamicRecommendation()}
      </div>

      {/* FCR-3 Confidence Scores for Compared Alloys */}
      <div className="space-y-3 pt-2">
        <h3 className="font-mono text-xs font-bold text-[#0B2D5C] uppercase tracking-wider">
          FCR-3 Engineering Confidence Ratings
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <EngineeringConfidenceCard material={mat1} />
          <EngineeringConfidenceCard material={mat2} />
          <EngineeringConfidenceCard material={mat3} />
        </div>
      </div>

      {/* Primary Material Standards & Traceability */}
      <EngineeringDataSourcePanel material={mat1} />
      <EngineeringTraceabilityCard material={mat1} />

      {/* Footer Disclaimer */}
      <EngineeringFooterDisclaimer />

    </div>
  );
}
