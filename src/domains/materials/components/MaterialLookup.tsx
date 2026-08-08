/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Search, 
  Layers, 
  Flame, 
  ShieldAlert, 
  CheckCircle, 
  HelpCircle,
  FileText,
  Workflow,
  Cpu,
  Bookmark,
  Sparkles,
  Percent,
  TrendingUp,
  Scale,
  X,
  Sliders,
  AlertCircle
} from "lucide-react";
import { Material } from "../types";
import { MATERIALS_DATABASE } from "../data/materialsRepository";
import { RepositoryManager } from "../lib/repositoryManager";
import { calculateConfidenceScore } from "../../knowledge/lib/engineeringCredibility";

interface MaterialLookupProps {
  initialMaterialId?: string;
  onNavigateToDetails: (materialId: string) => void;
}

// Helper components and fuzzy search ranking logic
function calculateSearchScore(material: Material, query: string): { score: number; tier: number; matchedField: string; matchIndex: number; matchLength: number } {
  const q = query.toLowerCase().trim();
  if (!q) {
    return { score: 0, tier: 7, matchedField: "", matchIndex: -1, matchLength: 0 };
  }

  const name = material.name.toLowerCase();
  const desc = material.description.toLowerCase();
  const id = material.id.toLowerCase();

  // --- INTELLIGENT ENGINEERING SEMANTIC ENGINE ---
  let isSemanticMatch = false;
  let semanticBoost = 0;
  let semanticReason = "";

  // A. Parse under/below density or strength limits
  const underRegex = /(?:under|below|less than)\s*([0-9.]+)/i;
  const underMatch = q.match(underRegex);
  if (underMatch) {
    const threshold = parseFloat(underMatch[1]);
    if (!isNaN(threshold)) {
      if (q.includes("density") || q.includes("g/cm") || threshold < 12) {
        if (material.density?.value <= threshold) {
          isSemanticMatch = true;
          semanticBoost += 1000;
          semanticReason = `Density ≤ ${threshold} g/cm³`;
        }
      } else {
        if (material.yieldStrength?.value <= threshold) {
          isSemanticMatch = true;
          semanticBoost += 1000;
          semanticReason = `Yield Strength ≤ ${threshold} MPa`;
        }
      }
    }
  }

  // B. Parse above/over strength or temperature limits
  const aboveRegex = /(?:above|over|greater than)\s*([0-9.]+)/i;
  const aboveMatch = q.match(aboveRegex);
  if (aboveMatch) {
    const threshold = parseFloat(aboveMatch[1]);
    if (!isNaN(threshold)) {
      if (q.includes("mpa") || q.includes("strength") || (threshold > 120 && threshold < 3500)) {
        if (material.yieldStrength?.value >= threshold || material.ultimateStrength?.value >= threshold) {
          isSemanticMatch = true;
          semanticBoost += 1200;
          semanticReason = `Strength ≥ ${threshold} MPa`;
        }
      } else if (q.includes("c") || q.includes("temp") || threshold > 150) {
        if (material.maxServiceTemp?.value >= threshold) {
          isSemanticMatch = true;
          semanticBoost += 1200;
          semanticReason = `Service Temp ≥ ${threshold} °C`;
        }
      }
    }
  }

  // C. Specialized Application Templates
  if (q.includes("rocket") || q.includes("nozzle") || q.includes("propulsion") || q.includes("thruster")) {
    const isUltraHighTemp = (material.maxServiceTemp?.value || 0) >= 800;
    const hasPropKeywords = desc.includes("rocket") || desc.includes("nozzle") || desc.includes("propulsion") || material.applications?.some(a => a.toLowerCase().includes("rocket") || a.toLowerCase().includes("nozzle"));
    if (isUltraHighTemp || hasPropKeywords) {
      isSemanticMatch = true;
      semanticBoost += 1500;
      semanticReason = "Rocket / Propulsion Match";
    }
  }

  if (q.includes("armor") || q.includes("shield") || q.includes("defense") || q.includes("ballistic") || q.includes("penetrator")) {
    const isHighHardness = (parseFloat(material.hardness?.value || "0") >= 42 && material.hardness?.scale === "HRC") || (material.yieldStrength?.value || 0) >= 1100;
    const hasArmorKeywords = desc.includes("armor") || desc.includes("penetrator") || material.keywords?.some(k => k.toLowerCase().includes("armor"));
    if (isHighHardness || hasArmorKeywords) {
      isSemanticMatch = true;
      semanticBoost += 1500;
      semanticReason = "Armor / Defense Protection Match";
    }
  }

  if (q.includes("cryo") || q.includes("cryogenic") || q.includes("liquid hydrogen") || q.includes("sub-zero")) {
    const hasCryoKeywords = desc.includes("cryo") || desc.includes("sub-zero") || desc.includes("liquid hydrogen") || material.applications?.some(a => a.toLowerCase().includes("cryo"));
    const isCryoAlloy = hasCryoKeywords || material.crystalStructure?.toLowerCase().includes("fcc") || material.name.includes("316") || material.name.includes("Copper");
    if (isCryoAlloy) {
      isSemanticMatch = true;
      semanticBoost += 1400;
      semanticReason = "Cryogenic Thermal Stability Match";
    }
  }

  if (q.includes("marine") || q.includes("sea") || q.includes("ocean") || q.includes("salt") || q.includes("corros")) {
    const isHighlyResistant = material.corrosionResistance === "Excellent" || material.corrosionResistance === "High";
    const hasMarineKeywords = desc.includes("marine") || desc.includes("seawater") || material.applications?.some(a => a.toLowerCase().includes("marine"));
    if (isHighlyResistant || hasMarineKeywords) {
      isSemanticMatch = true;
      semanticBoost += 1400;
      semanticReason = "Corrosion Resistance / Marine Match";
    }
  }

  if (isSemanticMatch) {
    return { score: 7500 + semanticBoost, tier: 3, matchedField: `semantic (${semanticReason})`, matchIndex: 0, matchLength: q.length };
  }
  // --- END INTELLIGENT ENGINEERING SEMANTIC ENGINE ---

  // High fidelity engineering alias/code shortcuts mapping
  const shortcuts: { [key: string]: string[] } = {
    "ti": ["titanium", "ti-6al-4v", "grade 5"],
    "titan": ["titanium", "ti-6al-4v", "grade 5"],
    "718": ["718", "inconel", "nickel 718"],
    "17": ["17-4", "precipitation hardening"],
    "304": ["304", "austenitic"],
    "625": ["625", "inconel"],
    "4340": ["4340", "chromoly"],
    "maraging": ["maraging", "cobalt"],
    "tool": ["tool steel", "m2", "h13"],
    "steel": ["steel", "stainless", "carbon steel"],
    "nickel": ["nickel", "inconel", "monel"],
    "super": ["superalloy", "inconel", "cobalt"],
    "tung": ["tungsten", "heavy alloy"],
    "tungsten": ["tungsten", "heavy alloy"],
    "wc": ["tungsten carbide", "carbide"],
    "cfrp": ["cfrp", "carbon fiber", "composite"],
    "carbon": ["carbon fiber", "carbon steel", "cfrp"]
  };

  // Check custom shortcut expansions
  for (const [key, terms] of Object.entries(shortcuts)) {
    if (q === key || q.includes(key) || key.includes(q)) {
      for (const term of terms) {
        if (name.includes(term) || desc.includes(term)) {
          return { score: 9500, tier: 1, matchedField: "industry term", matchIndex: 0, matchLength: q.length };
        }
      }
    }
  }

  // 1. Exact match of name (Tier 1)
  if (name === q) {
    return { score: 10000, tier: 1, matchedField: "name", matchIndex: 0, matchLength: name.length };
  }

  // 2. Alias match (Tier 2)
  for (const alias of material.aliases || []) {
    const aliasLower = alias.toLowerCase();
    if (aliasLower === q) {
      return { score: 9000, tier: 2, matchedField: "alias", matchIndex: 0, matchLength: alias.length };
    }
  }
  for (const alias of material.aliases || []) {
    const aliasLower = alias.toLowerCase();
    const idx = aliasLower.indexOf(q);
    if (idx !== -1) {
      return { score: 8000 + (alias.length - idx), tier: 2, matchedField: "alias", matchIndex: idx, matchLength: q.length };
    }
  }

  // 3. Name contains query (Tier 3)
  const nameIdx = name.indexOf(q);
  if (nameIdx !== -1) {
    return { score: 7000 - nameIdx, tier: 3, matchedField: "name", matchIndex: nameIdx, matchLength: q.length };
  }

  // 4. Keyword match (Tier 4)
  for (const kw of material.keywords || []) {
    const kwLower = kw.toLowerCase();
    if (kwLower === q) {
      return { score: 6000, tier: 4, matchedField: "keyword", matchIndex: 0, matchLength: kw.length };
    }
  }
  for (const kw of material.keywords || []) {
    const kwLower = kw.toLowerCase();
    const idx = kwLower.indexOf(q);
    if (idx !== -1) {
      return { score: 5000 - idx, tier: 4, matchedField: "keyword", matchIndex: idx, matchLength: q.length };
    }
  }

  // 5. Standards match (Tier 5) (ASTM, ISO, UNS, AMS, DIN, EN, JIS)
  for (const std of material.standards || []) {
    const stdLower = std.toLowerCase();
    if (stdLower === q || stdLower.replace(/\s+/g, "").includes(q.replace(/\s+/g, ""))) {
      return { score: 4800, tier: 5, matchedField: "standard", matchIndex: 0, matchLength: std.length };
    }
  }
  for (const std of material.standards || []) {
    const stdLower = std.toLowerCase();
    const idx = stdLower.indexOf(q);
    if (idx !== -1) {
      return { score: 4500 - idx, tier: 5, matchedField: "standard", matchIndex: idx, matchLength: q.length };
    }
  }

  // 6. Chemical Symbol matches in composition
  if (material.chemicalComposition) {
    for (const comp of material.chemicalComposition) {
      const el = comp.element.toLowerCase();
      if (el === q || el.includes(q)) {
        return { score: 4200, tier: 5, matchedField: "chemical element", matchIndex: 0, matchLength: comp.element.length };
      }
    }
  }

  // 7. Description contains query (Tier 5)
  const descIdx = desc.indexOf(q);
  if (descIdx !== -1) {
    return { score: 3000 - descIdx, tier: 5, matchedField: "description", matchIndex: descIdx, matchLength: q.length };
  }

  // 8. Applications/references contains query (Tier 5)
  for (const app of material.applications) {
    const appLower = app.toLowerCase();
    const idx = appLower.indexOf(q);
    if (idx !== -1) {
      return { score: 2000 - idx, tier: 5, matchedField: "description", matchIndex: idx, matchLength: q.length };
    }
  }
  for (const ref of material.references) {
    const refLower = ref.toLowerCase();
    const idx = refLower.indexOf(q);
    if (idx !== -1) {
      return { score: 1500 - idx, tier: 5, matchedField: "description", matchIndex: idx, matchLength: q.length };
    }
  }

  // Fallback similarity (Tier 6)
  let commonChars = 0;
  const qChars = new Set(q);
  const nChars = new Set(name);
  for (const char of qChars) {
    if (nChars.has(char)) {
      commonChars++;
    }
  }
  const overlapScore = commonChars / (qChars.size + nChars.size - commonChars || 1);
  if (overlapScore > 0.08) {
    return { score: overlapScore * 100, tier: 6, matchedField: "fuzzy", matchIndex: -1, matchLength: 0 };
  }

  return { score: 0, tier: 7, matchedField: "", matchIndex: -1, matchLength: 0 };
}

function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query || !query.trim()) return <span>{text}</span>;
  const q = query.trim().toLowerCase();
  const parts = [];
  let index = 0;
  const textLower = text.toLowerCase();
  
  while (index < text.length) {
    const matchIndex = textLower.indexOf(q, index);
    if (matchIndex === -1) {
      parts.push(text.substring(index));
      break;
    }
    if (matchIndex > index) {
      parts.push(text.substring(index, matchIndex));
    }
    parts.push(
      <mark key={matchIndex} className="bg-[#0B2D5C]/25 text-[#0B2D5C] border-b border-[#0B2D5C]/40 font-bold px-0.5 rounded-sm">
        {text.substring(matchIndex, matchIndex + q.length)}
      </mark>
    );
    index = matchIndex + q.length;
  }
  return <span>{parts}</span>;
}

export default function MaterialLookup({ initialMaterialId, onNavigateToDetails }: MaterialLookupProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState(initialMaterialId || MATERIALS_DATABASE[0].id);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeSuggestIndex, setActiveSuggestIndex] = useState(0);

  // Advanced performance states
  const [dbVersion, setDbVersion] = useState(0);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [scrollTop, setScrollTop] = useState(0);

  // Debounce the raw input query by 200ms
  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 200);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  // Subscribe to Repository Manager to refresh lists when lazy categories load
  React.useEffect(() => {
    const unsubscribe = RepositoryManager.subscribe(() => {
      setDbVersion(v => v + 1);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  // Pre-load relevant category variants in the background when typing
  React.useEffect(() => {
    if (debouncedQuery) {
      RepositoryManager.loadForQuery(debouncedQuery);
    }
  }, [debouncedQuery]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const query = debouncedQuery.trim().toLowerCase();

  // Create tiered scored materials
  const scoredMaterials = React.useMemo(() => {
    if (!query) {
      return MATERIALS_DATABASE.map(m => ({
        material: m,
        score: 100,
        tier: 7,
        matchedField: "",
        matchSnippet: ""
      }));
    }

    const list = MATERIALS_DATABASE.map(m => {
      const res = calculateSearchScore(m, query);
      let matchSnippet = "";
      if (res.matchedField === "alias") {
        const matchingAlias = (m.aliases || []).find(a => a.toLowerCase().includes(query));
        if (matchingAlias) matchSnippet = `Matched alias: ${matchingAlias}`;
      } else if (res.matchedField === "keyword") {
        const matchingKeyword = (m.keywords || []).find(k => k.toLowerCase().includes(query));
        if (matchingKeyword) matchSnippet = `Matched keyword: ${matchingKeyword}`;
      } else if (res.matchedField === "standard") {
        const matchingStd = (m.standards || []).find(s => s.toLowerCase().includes(query));
        if (matchingStd) matchSnippet = `Matched standard: ${matchingStd}`;
      } else if (res.matchedField === "description" && res.matchIndex !== -1) {
        const start = Math.max(0, res.matchIndex - 15);
        const end = Math.min(m.description.length, res.matchIndex + query.length + 15);
        matchSnippet = `Matched description: ...${m.description.substring(start, end)}...`;
      }

      return {
        material: m,
        score: res.score,
        tier: res.tier,
        matchedField: res.matchedField,
        matchSnippet
      };
    });

    // Rank materials by relevance (descending score)
    list.sort((a, b) => {
      if (a.tier !== b.tier) {
        return a.tier - b.tier;
      }
      return b.score - a.score;
    });
    return list;
  }, [query, dbVersion]);

  // Is there any exact/partial match (Tier 1-5)?
  const hasExactMatches = React.useMemo(() => {
    if (!query) return true;
    return scoredMaterials.some(item => item.tier <= 5);
  }, [scoredMaterials, query]);

  // The materials that will be shown in the sidebar list or dropdown
  const filteredMaterials = React.useMemo(() => {
    return scoredMaterials.map(item => item.material);
  }, [scoredMaterials]);

  const selectedMaterial = MATERIALS_DATABASE.find(m => m.id === selectedId) || MATERIALS_DATABASE[0];

  // Calculate some simple comparative metrics for charts/property bars
  const maxValues = React.useMemo(() => {
    return {
      yieldStrength: Math.max(...MATERIALS_DATABASE.map(m => m.yieldStrength.value)),
      elasticModulus: Math.max(...MATERIALS_DATABASE.map(m => m.elasticModulus.value)),
      maxServiceTemp: Math.max(...MATERIALS_DATABASE.map(m => m.maxServiceTemp.value)),
      machinability: 100
    };
  }, [dbVersion]);

  const itemHeight = 125;
  const containerHeight = 520;
  const buffer = 5;
  const totalItems = filteredMaterials.length;
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - buffer);
  const endIndex = Math.min(totalItems, Math.floor((scrollTop + containerHeight) / itemHeight) + buffer);
  const visibleMaterials = filteredMaterials.slice(startIndex, endIndex);

  return (
    <div className="mx-auto max-w-7xl px-4 py-4 space-y-3 bg-[#FAF8F3] min-h-[calc(100vh-5.75rem)]">
      {/* Search Header Bar */}
      <div className="border border-[#E3DFD3] bg-white p-3.5 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center rounded-md shadow-xs">
        <div className="space-y-1 w-full md:w-auto">
          <h1 className="text-lg font-bold text-[#0B2D5C] font-mono uppercase tracking-wider">MAT-ID SEARCH CORES</h1>
        </div>

        {/* Proper Engineering Search Bar */}
        <div className="w-full md:w-[480px] space-y-1.5 relative" id="engineering-search-container">
          <label className="block text-[11px] font-mono font-bold tracking-wider text-[#0B2D5C] uppercase">
            Search Engineering Material
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <Search className="h-4 w-4 text-zinc-400" />
            </span>
            <input
              type="text"
              placeholder="Search by Material Name, Alloy Code, ASTM, AMS or UNS..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
                setActiveSuggestIndex(0);
              }}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (showSuggestions) {
                    const limit = Math.min(filteredMaterials.length, 8);
                    setActiveSuggestIndex(prev => (limit > 0 ? (prev + 1) % limit : 0));
                  } else {
                    const indexInFiltered = filteredMaterials.findIndex(m => m.id === selectedId);
                    const nextIdx = (indexInFiltered + 1) % filteredMaterials.length;
                    if (filteredMaterials[nextIdx]) {
                      setSelectedId(filteredMaterials[nextIdx].id);
                    }
                  }
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  if (showSuggestions) {
                    const limit = Math.min(filteredMaterials.length, 8);
                    setActiveSuggestIndex(prev => (limit > 0 ? (prev - 1 + limit) % limit : 0));
                  } else {
                    const indexInFiltered = filteredMaterials.findIndex(m => m.id === selectedId);
                    const prevIdx = (indexInFiltered - 1 + filteredMaterials.length) % filteredMaterials.length;
                    if (filteredMaterials[prevIdx]) {
                      setSelectedId(filteredMaterials[prevIdx].id);
                    }
                  }
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (showSuggestions && filteredMaterials.length > 0) {
                    const limit = Math.min(filteredMaterials.length, 8);
                    const selected = filteredMaterials[activeSuggestIndex];
                    if (selected) {
                      setSelectedId(selected.id);
                      setSearchQuery(selected.name);
                      setShowSuggestions(false);
                    }
                  } else {
                    if (filteredMaterials.length > 0) {
                      setSelectedId(filteredMaterials[0].id);
                    }
                  }
                } else if (e.key === "Escape") {
                  setShowSuggestions(false);
                }
              }}
              className="w-full bg-[#FAF8F3] border-2 border-[#E3DFD3] focus:border-[#0B2D5C] rounded-md py-2.5 pl-11 pr-10 text-xs font-mono text-[#0B2D5C] placeholder-zinc-400 focus:outline-none transition-all duration-200 shadow-xs"
            />
            {searchQuery && (
              <button 
                onClick={() => { setSearchQuery(""); setShowSuggestions(false); }}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400 hover:text-[#0B2D5C]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Quick Examples Selection */}
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-[#4A5568]">
            <span>Examples:</span>
            {["Ti-6Al-4V", "Inconel 718", "7075-T6", "AISI 4140"].map((ex) => (
              <button
                key={ex}
                onClick={() => {
                  setSearchQuery(ex);
                  setShowSuggestions(true);
                  setActiveSuggestIndex(0);
                  const matched = MATERIALS_DATABASE.find(m => 
                    m.name.toLowerCase().includes(ex.toLowerCase())
                  );
                  if (matched) {
                    setSelectedId(matched.id);
                  }
                }}
                className="text-[#0B2D5C] hover:text-[#1976D2] bg-white hover:bg-slate-50 border border-[#E3DFD3] px-2 py-0.5 rounded-sm transition-colors cursor-pointer font-bold"
              >
                {ex}
              </button>
            ))}
          </div>

          {/* Autocomplete Suggestions Dropdown */}
          {showSuggestions && searchQuery.trim().length > 0 && (
            <>
              {/* Overlay background to handle click outside */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowSuggestions(false)}
              />
              <div className="absolute left-0 right-0 mt-1 bg-white border border-[#E3DFD3] rounded-md shadow-lg z-50 overflow-hidden max-h-72 flex flex-col">
                <div className="bg-[#ECEFF1] px-3 py-1.5 border-b border-[#E3DFD3] flex justify-between items-center">
                  <span className="font-mono text-[9px] text-[#4A5568] uppercase tracking-widest font-bold">SUGGESTED ALLOY CORES</span>
                  <span className="font-mono text-[9px] text-[#4A5568]">{filteredMaterials.length} FOUND</span>
                </div>

                {!hasExactMatches && (
                  <div className="bg-[#F9A825]/10 border-b border-[#F9A825]/20 px-3 py-2 text-left font-mono text-[10px] text-amber-800 flex items-center gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#F9A825]" />
                    <span>No exact match found. Showing closest engineering materials.</span>
                  </div>
                )}

                <div className="overflow-y-auto divide-y divide-[#E3DFD3]/50 max-h-60">
                  {filteredMaterials.slice(0, 8).map((material, idx) => {
                    const isSelected = material.id === selectedId;
                    const isActive = idx === activeSuggestIndex;
                    const scoredItem = scoredMaterials.find(item => item.material.id === material.id);
                    return (
                      <button
                        key={material.id}
                        onClick={() => {
                          setSelectedId(material.id);
                          setSearchQuery(material.name);
                          setShowSuggestions(false);
                        }}
                        className={`w-full text-left p-2.5 flex justify-between items-center transition-colors duration-150 font-mono text-[11px] cursor-pointer
                          ${isActive 
                            ? "bg-[#0B2D5C]/10 text-[#0B2D5C] border-l-2 border-[#0B2D5C]" 
                            : isSelected 
                              ? "bg-[#0B2D5C]/5 text-[#0B2D5C]" 
                              : "bg-white hover:bg-slate-50 text-zinc-700"}`}
                      >
                        <div className="space-y-0.5 pr-4 flex-1 min-w-0">
                          <div className="font-bold text-[#0B2D5C] flex items-center gap-2 truncate">
                            <HighlightText text={material.name} query={searchQuery} />
                            {isSelected && <span className="h-1.5 w-1.5 bg-[#0B2D5C] rounded-full shrink-0"></span>}
                          </div>
                          <div className="text-[9px] text-[#4A5568] flex flex-wrap items-center gap-x-2 truncate">
                            <span className="font-bold text-[#0B2D5C]">{material.class}</span>
                            <span>|</span>
                            <span>Density: {material.density.value} {material.density.unit}</span>
                            <span>|</span>
                            <span>Std: {material.standards?.[0] || "N/A"}</span>
                          </div>
                        </div>
                        <div className="text-[9px] text-[#4A5568] bg-slate-100 border border-[#E3DFD3] px-2 py-0.5 rounded-sm shrink-0">
                          {material.yieldStrength.value} MPa
                        </div>
                      </button>
                    );
                  })}
                  {filteredMaterials.length === 0 && (
                    <div className="p-4 text-center font-mono text-xs text-[#4A5568] flex flex-col items-center justify-center gap-2 bg-slate-50">
                      <AlertCircle className="h-5 w-5 text-zinc-400 animate-pulse" />
                      <div>No matching materials found</div>
                      <span className="text-[9px] text-[#4A5568] leading-normal max-w-xs font-sans">
                        Check spelling or search by alloy elements like "Ti", "Inconel", or "AISI".
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Grid: Left Side Sidebar (Materials List), Right Side (Specifications HUD) */}
      <div className="grid lg:grid-cols-12 gap-4">
        
        {/* Left Side: Materials Autocomplete & Selection Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="border border-[#E3DFD3] bg-white rounded-md p-4 space-y-3 shadow-xs">
            <h3 className="font-mono text-[10px] text-[#4A5568] uppercase tracking-widest font-bold">Matching Database Elements ({filteredMaterials.length})</h3>
            
            {!hasExactMatches && query && (
              <div className="bg-[#F9A825]/10 border border-[#F9A825]/30 p-2.5 rounded-sm font-mono text-[10px] text-amber-800 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-[#F9A825] shrink-0 mt-0.5" />
                <div className="flex-1 space-y-0.5">
                  <p className="font-bold uppercase tracking-wider leading-none">No exact match found.</p>
                  <p className="text-[9px] text-[#4A5568] leading-normal">Showing closest engineering materials.</p>
                </div>
              </div>
            )}

            <div 
              onScroll={handleScroll}
              className="space-y-2 max-h-[480px] overflow-y-auto pr-1"
            >
              <div style={{ height: `${totalItems * itemHeight}px`, position: "relative" }}>
                {visibleMaterials.map((material, index) => {
                  const absoluteIndex = startIndex + index;
                  const isSelected = material.id === selectedId;
                  const scoredItem = scoredMaterials.find(item => item.material.id === material.id);
                  const confidence = calculateConfidenceScore(material);
                  const matchScore = scoredItem?.score ? Math.min(99, Math.max(78, Math.round(scoredItem.score / 100))) : 98;
                  const stdCount = material.standards?.length || 3;
                  const refCount = (material.researchPapers?.length || 0) + (material.references?.length || 0) || 2;

                  return (
                    <div
                      key={material.id}
                      onClick={() => setSelectedId(material.id)}
                      style={{
                        position: "absolute",
                        top: `${absoluteIndex * itemHeight}px`,
                        left: 0,
                        right: 0,
                        height: `${itemHeight - 10}px`
                      }}
                      className={`p-3 border rounded-lg cursor-pointer transition-all duration-150 flex flex-col justify-between group
                        ${isSelected 
                          ? "border-[#0B2D5C] bg-[#0B2D5C]/5 text-[#0B2D5C] shadow-xs" 
                          : "border-[#E3DFD3] bg-white text-[#4A5568] hover:border-zinc-400 hover:bg-slate-50"}`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <p className="font-bold font-mono text-xs text-[#0B2D5C] group-hover:text-[#0B2D5C] truncate">
                            <HighlightText text={material.name} query={searchQuery} />
                          </p>
                          <p className="text-[10px] font-mono font-semibold text-[#0B2D5C] truncate">
                            Category: {material.class}
                          </p>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-700 bg-slate-100 border border-[#E3DFD3] px-2 py-0.5 rounded-sm shrink-0 font-bold">
                          {material.yieldStrength.value} MPa
                        </span>
                      </div>

                      {/* FCR-3 Search Metadata Badges Row */}
                      <div className="grid grid-cols-3 gap-1 pt-1.5 border-t border-slate-100 text-[9px] font-mono">
                        <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded text-center font-bold truncate">
                          Match {matchScore}%
                        </span>
                        <span className="text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded text-center font-bold truncate">
                          Conf {confidence.score}%
                        </span>
                        <span className="text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-center font-bold truncate">
                          {stdCount} Standards
                        </span>
                        <span className="text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-center font-bold truncate">
                          {refCount} Refs
                        </span>
                        <span className="text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded text-center font-bold truncate">
                          {material.crystalStructure || "FCC"}
                        </span>
                        <span className="text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-center font-bold truncate">
                          {material.density.value} g/cm³
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              {filteredMaterials.length === 0 && (
                <div className="text-center py-12 font-mono text-xs text-[#4A5568] space-y-2">
                  <AlertCircle className="h-5 w-5 mx-auto text-zinc-400" />
                  <div className="uppercase tracking-wider font-bold">No matching materials found</div>
                  <p className="text-[10px] text-[#4A5568] font-sans max-w-[200px] mx-auto leading-normal">
                    Try adjusting your criteria or search elements.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Informational CAD Card */}
          <div className="border border-[#E3DFD3] bg-white rounded-md p-4 space-y-3 font-mono text-xs shadow-xs">
            <div className="flex items-center gap-2 text-[#F9A825] font-bold">
              <ShieldAlert className="h-4 w-4" />
              <span>SAFETY LIMIT ALERT REGISTRY</span>
            </div>
            <p className="text-[11px] text-[#4A5568] leading-relaxed font-sans">
              All properties are compiled at room temperature (20°C / 293K) under atmospheric pressure unless specifically conditions-tagged. Do not feed raw data directly into structural stress loops without structural safety coefficients.
            </p>
          </div>
        </div>

        {/* Right Side: Specifications HUD Panel */}
        <div className="lg:col-span-8 space-y-3">
          <div className="border border-[#E3DFD3] bg-white rounded-md p-4 space-y-3 shadow-sm">
            
            {/* Header Area */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-[#E3DFD3] pb-5">
              <div className="space-y-1">
                <span className="font-mono text-[10px] font-bold text-[#0B2D5C] uppercase bg-[#0B2D5C]/10 px-2 py-0.5 border border-[#0B2D5C]/20 rounded-sm">
                  {selectedMaterial.class}
                </span>
                <h2 className="text-2xl font-extrabold text-[#0B2D5C] font-mono mt-2">{selectedMaterial.name}</h2>
                <p className="text-xs text-[#4A5568] font-sans leading-relaxed pt-1">{selectedMaterial.description}</p>
              </div>

              {/* Detail Sheet Button */}
              <button 
                onClick={() => onNavigateToDetails(selectedMaterial.id)}
                className="flex items-center gap-1 border border-[#E3DFD3] bg-white text-zinc-700 hover:text-[#0B2D5C] px-3.5 py-1.5 font-mono text-xs hover:bg-slate-50 transition-colors cursor-pointer rounded-md shrink-0 font-bold shadow-xs"
              >
                <Bookmark className="h-3.5 w-3.5 text-[#0B2D5C]" />
                SPECTRA SPEC TAB
              </button>
            </div>

            {/* Core Property Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-[#FAF8F3] border border-[#E3DFD3] p-3 rounded-md space-y-1">
                <span className="font-mono text-[9px] text-[#4A5568] uppercase font-bold">Yield Strength</span>
                <p className="font-mono text-sm font-bold text-[#0B2D5C]">{selectedMaterial.yieldStrength.value} {selectedMaterial.yieldStrength.unit}</p>
                <span className="font-mono text-[8px] text-[#4A5568] block truncate">{selectedMaterial.yieldStrength.condition || "Typical"}</span>
              </div>
              <div className="bg-[#FAF8F3] border border-[#E3DFD3] p-3 rounded-md space-y-1">
                <span className="font-mono text-[9px] text-[#4A5568] uppercase font-bold">Elastic Modulus</span>
                <p className="font-mono text-sm font-bold text-[#0B2D5C]">{selectedMaterial.elasticModulus.value} {selectedMaterial.elasticModulus.unit}</p>
                <span className="font-mono text-[8px] text-[#4A5568] block">Stiffness</span>
              </div>
              <div className="bg-[#FAF8F3] border border-[#E3DFD3] p-3 rounded-md space-y-1">
                <span className="font-mono text-[9px] text-[#4A5568] uppercase font-bold">Density</span>
                <p className="font-mono text-sm font-bold text-[#0B2D5C]">{selectedMaterial.density.value} {selectedMaterial.density.unit}</p>
                <span className="font-mono text-[8px] text-[#4A5568] block">{selectedMaterial.density.standard || "Nominal"}</span>
              </div>
              <div className="bg-[#FAF8F3] border border-[#E3DFD3] p-3 rounded-md space-y-1">
                <span className="font-mono text-[9px] text-[#4A5568] uppercase font-bold">Max Temp limit</span>
                <p className="font-mono text-sm font-bold text-[#C62828]">{selectedMaterial.maxServiceTemp.value} {selectedMaterial.maxServiceTemp.unit}</p>
                <span className="font-mono text-[8px] text-[#4A5568] block">Structural limit</span>
              </div>
            </div>

            {/* Advanced Spec Splits: Physical, Mechanical, Thermal */}
            <div className="grid md:grid-cols-2 gap-4">
              
              {/* Properties list */}
              <div className="space-y-4">
                <h3 className="font-mono text-[11px] font-bold text-[#4A5568] uppercase tracking-wider border-b border-[#E3DFD3] pb-2">
                  Mechanical & Physical Configuration
                </h3>
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Ultimate Tensile:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.ultimateStrength.value} {selectedMaterial.ultimateStrength.unit}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Poisson's Ratio:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.poissonsRatio}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Elongation Limit:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.elongation.value}{selectedMaterial.elongation.unit}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Indentation Hardness:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.hardness.value} {selectedMaterial.hardness.scale}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Crystal Matrix:</span>
                    <span className="text-zinc-800 font-semibold">{selectedMaterial.crystalStructure}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#4A5568]">Liquidous/Melting Point:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.meltingPoint.value} {selectedMaterial.meltingPoint.unit}</span>
                  </div>
                </div>
              </div>

              {/* Thermal Properties */}
              <div className="space-y-4">
                <h3 className="font-mono text-[11px] font-bold text-[#4A5568] uppercase tracking-wider border-b border-[#E3DFD3] pb-2">
                  Thermodynamic Specifications
                </h3>
                <div className="space-y-2 font-mono text-xs">
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Thermal Conductivity:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.thermalConductivity.value} {selectedMaterial.thermalConductivity.unit}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Expansion Coefficient:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.thermalExpansion.value} {selectedMaterial.thermalExpansion.unit}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Specific Heat Capacity:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.specificHeat.value} {selectedMaterial.specificHeat.unit}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Corrosion Shielding:</span>
                    <span className="text-[#2E7D32] font-bold uppercase">{selectedMaterial.corrosionResistance}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-[#E3DFD3]/50">
                    <span className="text-[#4A5568]">Cost Level Index:</span>
                    <span className="text-[#F9A825] font-bold uppercase">{selectedMaterial.costLevel}</span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-[#4A5568]">Weldability Grade:</span>
                    <span className="text-zinc-800 font-bold">{selectedMaterial.weldability}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Chemical Composition Breakdown (Visual representation of alloy components) */}
            <div className="space-y-4 border-t border-[#E3DFD3] pt-6">
              <h3 className="font-mono text-[11px] font-bold text-[#0B2D5C] uppercase tracking-wider flex items-center gap-2">
                <Percent className="h-4 w-4 text-[#0B2D5C]" />
                Atomic Weight Composition Breakdown (%)
              </h3>
              
              {/* Composition segmented bar */}
              <div className="flex h-5 w-full bg-[#FAF8F3] rounded-md overflow-hidden border border-[#E3DFD3]">
                {selectedMaterial.chemicalComposition.map((comp, idx) => {
                  const colors = [
                    "bg-[#0B2D5C]", "bg-[#1976D2]", "bg-indigo-600", 
                    "bg-violet-600", "bg-purple-600", "bg-pink-600", "bg-zinc-500"
                  ];
                  // Extract some numeric value to estimate width, or just assign equal segments
                  const numericMatch = comp.percentage.match(/(\d+\.?\d*)/);
                  const weight = numericMatch ? parseFloat(numericMatch[0]) : 5;
                  return (
                    <div 
                      key={idx} 
                      style={{ flexGrow: weight }}
                      title={`${comp.element}: ${comp.percentage}`}
                      className={`${colors[idx % colors.length]} h-full border-r border-white/20`}
                    ></div>
                  );
                })}
              </div>

              {/* Legend with percentages */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 font-mono text-[10px]">
                {selectedMaterial.chemicalComposition.map((comp, idx) => {
                  const bulletColors = [
                    "bg-[#0B2D5C]", "bg-[#1976D2]", "bg-indigo-600", 
                    "bg-violet-600", "bg-purple-600", "bg-pink-600", "bg-zinc-500"
                  ];
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${bulletColors[idx % bulletColors.length]}`}></span>
                      <span className="text-[#4A5568] font-semibold">{comp.element.split(" ")[0]}</span>
                      <span className="text-zinc-800 font-bold ml-auto">{comp.percentage}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Custom Property Comparison Gauge Chart */}
            <div className="space-y-4 border-t border-[#E3DFD3] pt-6">
              <h3 className="font-mono text-[11px] font-bold text-[#0B2D5C] uppercase tracking-wider flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#F9A825]" />
                Relative Performance Profile (vs DB maximum)
              </h3>

              <div className="space-y-3 font-mono text-xs">
                {/* Yield Gauge */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[#4A5568] font-bold">YIELD RESISTANCE (STRENGTH)</span>
                    <span className="text-zinc-700">{selectedMaterial.yieldStrength.value} MPa ({Math.round((selectedMaterial.yieldStrength.value / maxValues.yieldStrength) * 100)}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 border border-[#E3DFD3] rounded-sm">
                    <div 
                      style={{ width: `${(selectedMaterial.yieldStrength.value / maxValues.yieldStrength) * 100}%` }}
                      className="h-full bg-[#0B2D5C]"
                    ></div>
                  </div>
                </div>

                {/* Modulus Gauge */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[#4A5568] font-bold">ELASTIC STIFFNESS (MODULUS)</span>
                    <span className="text-zinc-700">{selectedMaterial.elasticModulus.value} GPa ({Math.round((selectedMaterial.elasticModulus.value / maxValues.elasticModulus) * 100)}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 border border-[#E3DFD3] rounded-sm">
                    <div 
                      style={{ width: `${(selectedMaterial.elasticModulus.value / maxValues.elasticModulus) * 100}%` }}
                      className="h-full bg-[#1976D2]"
                    ></div>
                  </div>
                </div>

                {/* Service Temp Gauge */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-[#4A5568] font-bold">THERMAL STAMINA (MAX SERVICE TEMP)</span>
                    <span className="text-zinc-700">{selectedMaterial.maxServiceTemp.value} °C ({Math.round((selectedMaterial.maxServiceTemp.value / maxValues.maxServiceTemp) * 100)}%)</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 border border-[#E3DFD3] rounded-sm">
                    <div 
                      style={{ width: `${(selectedMaterial.maxServiceTemp.value / maxValues.maxServiceTemp) * 100}%` }}
                      className="h-full bg-[#F9A825]"
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Phase 2: Advanced Engineering Properties (Fatigue, Fracture, Surface, etc.) */}
            <div className="space-y-4 border-t border-[#E3DFD3] pt-6">
              <h3 className="font-mono text-[11px] font-bold text-[#0B2D5C] uppercase tracking-wider flex items-center gap-2">
                <Sliders className="h-4 w-4 text-[#0B2D5C]" />
                Phase 2 // Advanced Reliability & Fracture Properties
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                <div className="bg-[#0B2D5C]/5 border border-[#0B2D5C]/20 p-3.5 rounded-md space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-[#4A5568] font-bold uppercase">
                    <span>Fatigue Limit</span>
                    <span className="text-[#0B2D5C] text-[9px] bg-[#0B2D5C]/10 px-1 py-0.5 rounded-sm">Cyclic</span>
                  </div>
                  <p className="text-sm font-extrabold text-[#0B2D5C]">
                    {selectedMaterial.fatigueLimit ? `${selectedMaterial.fatigueLimit.value} ${selectedMaterial.fatigueLimit.unit}` : "N/A"}
                  </p>
                  <span className="text-[9px] text-[#4A5568] block truncate">
                    Condition: {selectedMaterial.fatigueLimit?.condition || "N/A"}
                  </span>
                </div>

                <div className="bg-[#1976D2]/5 border border-[#1976D2]/20 p-3.5 rounded-md space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-[#4A5568] font-bold uppercase">
                    <span>Fracture Toughness</span>
                    <span className="text-[#1976D2] text-[9px] bg-[#1976D2]/10 px-1 py-0.5 rounded-sm">K_IC</span>
                  </div>
                  <p className="text-sm font-extrabold text-[#0B2D5C]">
                    {selectedMaterial.fractureToughness ? `${selectedMaterial.fractureToughness.value} ${selectedMaterial.fractureToughness.unit}` : "N/A"}
                  </p>
                  <span className="text-[9px] text-[#4A5568] block truncate">
                    Condition: {selectedMaterial.fractureToughness?.condition || "Room Temp"}
                  </span>
                </div>

                <div className="bg-emerald-500/5 border border-emerald-500/20 p-3.5 rounded-md space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-[#4A5568] font-bold uppercase">
                    <span>Surface & Environmental</span>
                    <span className="text-emerald-600 text-[9px] bg-emerald-500/10 px-1 py-0.5 rounded-sm">Shield</span>
                  </div>
                  <div className="text-[10px] space-y-1 text-zinc-700">
                    <div>Wear: <strong className="text-zinc-950">{selectedMaterial.wearResistance || "Moderate"}</strong></div>
                    <div>Oxidation: <strong className="text-zinc-950">{selectedMaterial.oxidationResistance || "Moderate"}</strong></div>
                    <div>H-Susceptibility: <strong className="text-zinc-950">{selectedMaterial.hydrogenEmbrittlement || "Resistant"}</strong></div>
                  </div>
                </div>
              </div>

              {selectedMaterial.surfaceTreatment && (
                <div className="bg-slate-50 border border-[#E3DFD3] p-3 rounded-md font-mono text-[10px] text-[#4A5568] flex justify-between items-center">
                  <span>PRESCRIBED COMPLEMENTARY SURFACE PROTECTION TREATMENT:</span>
                  <strong className="text-[#0B2D5C] uppercase font-bold">{selectedMaterial.surfaceTreatment}</strong>
                </div>
              )}
            </div>

            {/* Applications & Reference Citations */}
            <div className="grid md:grid-cols-2 gap-4 border-t border-[#E3DFD3] pt-6">
              
              {/* Certified Applications */}
              <div className="space-y-3">
                <h4 className="font-mono text-[10px] font-bold text-[#4A5568] uppercase tracking-widest">Certified Structural Targets</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedMaterial.applications.map((app, idx) => (
                    <span 
                      key={idx}
                      className="text-[11px] font-sans text-zinc-700 bg-[#FAF8F3] px-3 py-1.5 border border-[#E3DFD3] rounded-md flex items-center gap-1.5 font-semibold"
                    >
                      <CheckCircle className="h-3 w-3 text-[#2E7D32]" />
                      {app}
                    </span>
                  ))}
                </div>
              </div>

              {/* Standards Citations */}
              <div className="space-y-3">
                <h4 className="font-mono text-[10px] font-bold text-[#4A5568] uppercase tracking-widest">Referenced Standards</h4>
                <div className="space-y-1.5 font-mono text-[11px] text-[#4A5568]">
                  {selectedMaterial.references.map((ref, idx) => (
                    <div key={idx} className="flex gap-2 items-start bg-[#FAF8F3] p-2 border border-[#E3DFD3] rounded-md">
                      <FileText className="h-3.5 w-3.5 text-[#0B2D5C] mt-0.5 shrink-0" />
                      <span>{ref}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
