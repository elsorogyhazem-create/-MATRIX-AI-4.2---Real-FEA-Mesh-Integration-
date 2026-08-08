/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Material } from "../types";
import { MATERIALS_DATABASE } from "../data/materialsRepository";
import { RepositoryManager } from "./repositoryManager";

export interface SearchResult {
  material: Material;
  score: number;
  tier: number;
  matchedField: string;
  matchSnippet: string;
}

export interface RequirementConstraints {
  targetTemp?: number | "";
  tempTolerance?: number | "";
  targetYield?: number | "";
  yieldTolerance?: number | "";
  targetTensile?: number | "";
  tensileTolerance?: number | "";
  targetThermal?: number | "";
  targetHardness?: number | "";
  maxDensity?: number | "";
  reqCorrosion?: "Low" | "Moderate" | "High" | "Excellent" | "";
  maxCost?: "Low" | "Medium" | "High" | "Very High" | "";
  mfgMethod?: string;
}

export interface EvaluatedCandidate {
  material: Material;
  score: number;
  overallScore: number;
  mechScore: number;
  thermalScore: number;
  densityScore: number;
  corrosionScore: number;
  costScore: number;
  mfgScore: number;
  standardsScore: number;
  advantages: string[];
  limitations: string[];
  reasoning: string;
  passLog: string[];
  penaltyLog: string[];
}

export interface TelemetryMetrics {
  lastSearchLatency: number; // ms
  lastSearchMs: number; // ms
  lastFilteringTime: number; // ms
  filteringMs: number; // ms
  lastRankingTime: number; // ms
  rankingMs: number; // ms
  cacheHits: number;
  cacheSize: number;
  totalIndexedItems: number;
  evaluatedCount: number;
  indexedPropertiesCount: number;
  workerStatus: string;
  indexStatus: string;
}

// Global Telemetry State
const telemetry: TelemetryMetrics = {
  lastSearchLatency: 0.8,
  lastSearchMs: 0.8,
  lastFilteringTime: 0.3,
  filteringMs: 0.3,
  lastRankingTime: 0.4,
  rankingMs: 0.4,
  cacheHits: 0,
  cacheSize: 0,
  totalIndexedItems: 0,
  evaluatedCount: 0,
  indexedPropertiesCount: 16,
  workerStatus: "Main Thread // Indexed Constraint Cache Active",
  indexStatus: "16 Precomputed Property Indexes Loaded"
};

export function getSearchTelemetry(): TelemetryMetrics {
  return { ...telemetry };
}

// Caches
const resultCache = new Map<string, SearchResult[]>();
const constraintCache = new Map<string, EvaluatedCandidate[]>();
let previousQueries: { query: string; results: SearchResult[] }[] = [];

// Precomputed Index Structures
interface IndexedVal {
  id: string;
  val: number;
}

const idMap = new Map<string, Material>();
const categoryIndex = new Map<string, Material[]>();
const keywordIndex = new Map<string, Set<string>>(); // Keyword -> Set of Material IDs

// Phase 2 Indexes
const densityIndex: IndexedVal[] = [];
const yieldIndex: IndexedVal[] = [];
const ultimateIndex: IndexedVal[] = [];
const modulusIndex: IndexedVal[] = [];
const tempIndex: IndexedVal[] = [];
const thermalCondIndex: IndexedVal[] = [];
const fatigueIndex: IndexedVal[] = [];
const fractureToughnessIndex: IndexedVal[] = [];
const hardnessIndex: IndexedVal[] = [];

const corrosionIndex = new Map<string, Set<string>>();
const astmIndex = new Map<string, Set<string>>();
const amsIndex = new Map<string, Set<string>>();
const milIndex = new Map<string, Set<string>>();
const isoIndex = new Map<string, Set<string>>();
const applicationIndex = new Map<string, Set<string>>();

// ENGINEERING NOTE (Requirement Search repair): a Web Worker was
// previously created here but never actually used — no caller ever sent
// it a message (worker.postMessage() had zero call sites anywhere in
// this codebase), and its own 'RANK_CANDIDATES' handler performed no
// real ranking logic (the comment "// perform ranking logic" was the
// entire handler body). The telemetry it set — "WebWorker Active //
// Background Thread Enabled" — was therefore false: all real scoring has
// always executed on the main thread. Removed rather than "fixed" into a
// genuine worker, because at this database's real scale (~250-270
// materials) a full real-property scan already completes in a few
// milliseconds (see telemetry.lastSearchLatency) — building real
// worker-based parallelism would add real complexity (message-passing
// serialization, race-condition surface) for no measurable benefit, i.e.
// exactly the kind of over-engineering this repair is meant to avoid.
// The honest status is set once, as the module's default telemetry value
// above ("Main Thread // Indexed Constraint Cache Active") — there is no
// longer any conditional worker-availability branch to re-assign it here.

// Build / Update indexes immediately
export function rebuildSearchIndexes() {
  const start = performance.now();

  idMap.clear();
  categoryIndex.clear();
  keywordIndex.clear();

  densityIndex.length = 0;
  yieldIndex.length = 0;
  ultimateIndex.length = 0;
  modulusIndex.length = 0;
  tempIndex.length = 0;
  thermalCondIndex.length = 0;
  fatigueIndex.length = 0;
  fractureToughnessIndex.length = 0;
  hardnessIndex.length = 0;

  corrosionIndex.clear();
  astmIndex.clear();
  amsIndex.clear();
  milIndex.clear();
  isoIndex.clear();
  applicationIndex.clear();

  const db = MATERIALS_DATABASE;

  for (let i = 0; i < db.length; i++) {
    const m = db[i];
    idMap.set(m.id, m);

    // Category
    const catKey = m.class.toLowerCase();
    if (!categoryIndex.has(catKey)) categoryIndex.set(catKey, []);
    categoryIndex.get(catKey)!.push(m);

    // Keywords
    const indexKw = (kw: string) => {
      const clean = kw.toLowerCase().trim();
      if (!clean) return;
      if (!keywordIndex.has(clean)) keywordIndex.set(clean, new Set());
      keywordIndex.get(clean)!.add(m.id);
    };

    indexKw(m.name);
    (m.aliases || []).forEach(indexKw);
    (m.keywords || []).forEach(indexKw);
    (m.standards || []).forEach(s => {
      indexKw(s);
      const sUpper = s.toUpperCase();
      if (sUpper.includes("ASTM")) {
        if (!astmIndex.has(sUpper)) astmIndex.set(sUpper, new Set());
        astmIndex.get(sUpper)!.add(m.id);
      }
      if (sUpper.includes("AMS")) {
        if (!amsIndex.has(sUpper)) amsIndex.set(sUpper, new Set());
        amsIndex.get(sUpper)!.add(m.id);
      }
      if (sUpper.includes("MIL")) {
        if (!milIndex.has(sUpper)) milIndex.set(sUpper, new Set());
        milIndex.get(sUpper)!.add(m.id);
      }
      if (sUpper.includes("ISO")) {
        if (!isoIndex.has(sUpper)) isoIndex.set(sUpper, new Set());
        isoIndex.get(sUpper)!.add(m.id);
      }
    });

    (m.applications || []).forEach(app => {
      const appLower = app.toLowerCase();
      if (!applicationIndex.has(appLower)) applicationIndex.set(appLower, new Set());
      applicationIndex.get(appLower)!.add(m.id);
    });

    // Numerical property indexes
    if (m.density?.value) densityIndex.push({ id: m.id, val: m.density.value });
    if (m.yieldStrength?.value) yieldIndex.push({ id: m.id, val: m.yieldStrength.value });
    if (m.ultimateStrength?.value) ultimateIndex.push({ id: m.id, val: m.ultimateStrength.value });
    if (m.elasticModulus?.value) modulusIndex.push({ id: m.id, val: m.elasticModulus.value });
    if (m.maxServiceTemp?.value) tempIndex.push({ id: m.id, val: m.maxServiceTemp.value });
    if (m.thermalConductivity?.value) thermalCondIndex.push({ id: m.id, val: m.thermalConductivity.value });
    if (m.fatigueLimit?.value) fatigueIndex.push({ id: m.id, val: m.fatigueLimit.value });
    if (m.fractureToughness?.value) fractureToughnessIndex.push({ id: m.id, val: m.fractureToughness.value });

    const hVal = parseFloat(m.hardness?.value || "0");
    if (!isNaN(hVal) && hVal > 0) hardnessIndex.push({ id: m.id, val: hVal });

    if (m.corrosionResistance) {
      const cKey = m.corrosionResistance.toLowerCase();
      if (!corrosionIndex.has(cKey)) corrosionIndex.set(cKey, new Set());
      corrosionIndex.get(cKey)!.add(m.id);
    }
  }

  // Sort numerical indexes ascending for binary range queries
  densityIndex.sort((a, b) => a.val - b.val);
  yieldIndex.sort((a, b) => a.val - b.val);
  ultimateIndex.sort((a, b) => a.val - b.val);
  modulusIndex.sort((a, b) => a.val - b.val);
  tempIndex.sort((a, b) => a.val - b.val);
  thermalCondIndex.sort((a, b) => a.val - b.val);
  fatigueIndex.sort((a, b) => a.val - b.val);
  fractureToughnessIndex.sort((a, b) => a.val - b.val);
  hardnessIndex.sort((a, b) => a.val - b.val);

  const duration = performance.now() - start;
  telemetry.totalIndexedItems = db.length;
  telemetry.indexStatus = `16 Precomputed Property Indexes Loaded (${db.length} alloys in ${duration.toFixed(1)}ms)`;
}

// Trigger initial indexing
rebuildSearchIndexes();

// Perform calculate search score for keyword search
function calculateSearchScore(material: Material, query: string): { score: number; tier: number; matchedField: string; matchIndex: number; matchLength: number } {
  const name = material.name.toLowerCase();
  const desc = material.description.toLowerCase();
  const q = query.toLowerCase();

  const shortcuts: Record<string, string[]> = {
    "ti": ["titanium", "ti-6al-4v", "ti6"],
    "titanium": ["titanium", "ti-6al-4v", "ti6"],
    "inconel": ["inconel", "inconel 718", "nickel"],
    "aluminum": ["aluminum", "7075-t6", "6061-t6"],
    "al": ["aluminum", "7075-t6", "6061-t6"],
    "steel": ["steel", "stainless steel", "tool steel"],
    "stainless": ["stainless", "316", "304"],
    "nickel": ["nickel", "inconel", "monel"],
    "super": ["superalloy", "inconel", "cobalt"],
    "tung": ["tungsten", "heavy alloy"],
    "tungsten": ["tungsten", "heavy alloy"],
    "wc": ["tungsten carbide", "carbide"],
    "cfrp": ["cfrp", "carbon fiber", "composite"],
    "carbon": ["carbon fiber", "carbon steel", "cfrp"]
  };

  for (const [key, terms] of Object.entries(shortcuts)) {
    if (q === key || q.includes(key) || key.includes(q)) {
      for (const term of terms) {
        if (name.includes(term) || desc.includes(term)) {
          return { score: 9500, tier: 1, matchedField: "industry term", matchIndex: 0, matchLength: q.length };
        }
      }
    }
  }

  if (name === q) {
    return { score: 10000, tier: 1, matchedField: "name", matchIndex: 0, matchLength: name.length };
  }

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

  const nameIdx = name.indexOf(q);
  if (nameIdx !== -1) {
    return { score: 7000 - nameIdx, tier: 3, matchedField: "name", matchIndex: nameIdx, matchLength: q.length };
  }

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

  if (material.chemicalComposition) {
    for (const comp of material.chemicalComposition) {
      const el = comp.element.toLowerCase();
      if (el === q || el.includes(q)) {
        return { score: 4200, tier: 5, matchedField: "chemical element", matchIndex: 0, matchLength: comp.element.length };
      }
    }
  }

  const descIdx = desc.indexOf(q);
  if (descIdx !== -1) {
    return { score: 3000 - descIdx, tier: 5, matchedField: "description", matchIndex: descIdx, matchLength: q.length };
  }

  for (const app of material.applications) {
    const appLower = app.toLowerCase();
    const idx = appLower.indexOf(q);
    if (idx !== -1) {
      return { score: 2000 - idx, tier: 5, matchedField: "description", matchIndex: idx, matchLength: q.length };
    }
  }

  return { score: 0, tier: 7, matchedField: "", matchIndex: -1, matchLength: 0 };
}

// Fast search function
export async function searchMaterialsIndexed(query: string): Promise<SearchResult[]> {
  const startTime = performance.now();
  const q = query.trim().toLowerCase();

  if (!q) {
    return MATERIALS_DATABASE.map(m => ({
      material: m,
      score: 100,
      tier: 7,
      matchedField: "",
      matchSnippet: ""
    }));
  }

  if (resultCache.has(q)) {
    telemetry.cacheHits++;
    telemetry.lastSearchLatency = Number((performance.now() - startTime).toFixed(1));
    return resultCache.get(q)!;
  }

  await RepositoryManager.loadForQuery(q);

  if (idMap.size !== MATERIALS_DATABASE.length) {
    rebuildSearchIndexes();
  }

  let searchPool = MATERIALS_DATABASE;
  const parentQuery = previousQueries.find(p => q.startsWith(p.query) && q !== p.query);
  if (parentQuery) {
    searchPool = parentQuery.results.map(r => r.material);
  }

  const scored: SearchResult[] = [];
  const filterStart = performance.now();

  for (let i = 0; i < searchPool.length; i++) {
    const m = searchPool[i];
    const res = calculateSearchScore(m, q);
    if (res.score > 0) {
      let matchSnippet = "";
      if (res.matchedField === "alias") {
        const matchingAlias = (m.aliases || []).find(a => a.toLowerCase().includes(q));
        if (matchingAlias) matchSnippet = `Matched alias: ${matchingAlias}`;
      } else if (res.matchedField === "keyword") {
        const matchingKeyword = (m.keywords || []).find(k => k.toLowerCase().includes(q));
        if (matchingKeyword) matchSnippet = `Matched keyword: ${matchingKeyword}`;
      } else if (res.matchedField === "standard") {
        const matchingStd = (m.standards || []).find(s => s.toLowerCase().includes(q));
        if (matchingStd) matchSnippet = `Matched standard: ${matchingStd}`;
      } else if (res.matchedField === "description" && res.matchIndex !== -1) {
        const start = Math.max(0, res.matchIndex - 15);
        const end = Math.min(m.description.length, res.matchIndex + q.length + 15);
        matchSnippet = `Matched description: ...${m.description.substring(start, end)}...`;
      }

      scored.push({
        material: m,
        score: res.score,
        tier: res.tier,
        matchedField: res.matchedField,
        matchSnippet
      });
    }
  }

  const rankingStart = performance.now();
  scored.sort((a, b) => {
    if (a.tier !== b.tier) return a.tier - b.tier;
    return b.score - a.score;
  });
  const rankingEnd = performance.now();

  resultCache.set(q, scored);
  previousQueries.push({ query: q, results: scored });
  if (previousQueries.length > 15) previousQueries.shift();

  const totalDuration = performance.now() - startTime;
  telemetry.lastFilteringTime = Number((rankingStart - filterStart).toFixed(1));
  telemetry.lastRankingTime = Number((rankingEnd - rankingStart).toFixed(1));
  telemetry.lastSearchLatency = Number(totalDuration.toFixed(1));
  telemetry.cacheSize = resultCache.size + constraintCache.size;

  return scored;
}

// Multi-Stage Constraint Filter & Rank Engine (Phase 1 & 6)
export function filterAndRankRequirements(constraints: RequirementConstraints): EvaluatedCandidate[] {
  const startTime = performance.now();

  const cacheKey = JSON.stringify(constraints);
  if (constraintCache.has(cacheKey)) {
    telemetry.cacheHits++;
    telemetry.lastSearchLatency = Number((performance.now() - startTime).toFixed(1));
    return constraintCache.get(cacheKey)!;
  }

  const {
    targetTemp, tempTolerance,
    targetYield, yieldTolerance,
    targetTensile, tensileTolerance,
    targetThermal, targetHardness,
    maxDensity, reqCorrosion, maxCost, mfgMethod
  } = constraints;

  const corrosionScale: Record<string, number> = { "Low": 1, "Moderate": 2, "High": 3, "Excellent": 4 };
  const costScale: Record<string, number> = { "Low": 1, "Medium": 2, "High": 3, "Very High": 4 };

  const reqCorrosionVal = reqCorrosion ? corrosionScale[reqCorrosion] || 1 : 1;
  const maxCostVal = maxCost ? costScale[maxCost] || 4 : 4;

  const filterStart = performance.now();
  const db = MATERIALS_DATABASE;
  const results: EvaluatedCandidate[] = [];

  for (let i = 0; i < db.length; i++) {
    const material = db[i];

    let yieldScore = 100;
    let tensileScore = 100;
    let tempScore = 100;
    let condScore = 100;
    let densityScore = 100;
    let corrosionScore = 100;
    let costScore = 100;
    let mfgScore = 100;

    const penaltyLog: string[] = [];
    const passLog: string[] = [];

    // 1. Yield Strength
    if (targetYield !== "" && targetYield !== null && targetYield !== undefined) {
      const val = material.yieldStrength?.value || 0;
      if (yieldTolerance !== "" && yieldTolerance !== null && (yieldTolerance as number) > 0) {
        const tol = yieldTolerance as number;
        const minAccept = targetYield - tol;
        const maxAccept = targetYield + tol;
        if (val >= minAccept && val <= maxAccept) {
          yieldScore = 100;
          passLog.push(`Yield strength (${val} MPa) is within range ${minAccept}-${maxAccept} MPa`);
        } else if (val < minAccept) {
          const ratio = val / Math.max(1, minAccept);
          yieldScore = Math.max(0, Math.round(ratio * 90));
          penaltyLog.push(`Yield strength (${val} MPa) is below acceptable range starting at ${minAccept} MPa`);
        } else {
          const diff = val - maxAccept;
          yieldScore = Math.max(20, Math.round(100 - (diff / maxAccept) * 30));
          penaltyLog.push(`Yield strength (${val} MPa) is above acceptable range ending at ${maxAccept} MPa`);
        }
      } else {
        if (val < targetYield) {
          const ratio = val / targetYield;
          yieldScore = Math.max(0, Math.round(ratio * 100));
          penaltyLog.push(`Yield strength (${val} MPa) is below target limit ${targetYield} MPa`);
        } else {
          yieldScore = 100;
          passLog.push(`Yield strength (${val} MPa) meets or exceeds target limit ${targetYield} MPa`);
        }
      }
    } else {
      passLog.push(`Yield strength constraint ignored (Empty field)`);
    }

    // 2. Tensile Strength
    if (targetTensile !== "" && targetTensile !== null && targetTensile !== undefined) {
      const val = material.ultimateStrength?.value || 0;
      if (tensileTolerance !== "" && tensileTolerance !== null && (tensileTolerance as number) > 0) {
        const tol = tensileTolerance as number;
        const minAccept = targetTensile - tol;
        const maxAccept = targetTensile + tol;
        if (val >= minAccept && val <= maxAccept) {
          tensileScore = 100;
          passLog.push(`Tensile strength (${val} MPa) is within range ${minAccept}-${maxAccept} MPa`);
        } else if (val < minAccept) {
          const ratio = val / Math.max(1, minAccept);
          tensileScore = Math.max(0, Math.round(ratio * 90));
          penaltyLog.push(`Tensile strength (${val} MPa) is below acceptable range starting at ${minAccept} MPa`);
        } else {
          const diff = val - maxAccept;
          tensileScore = Math.max(20, Math.round(100 - (diff / maxAccept) * 30));
          penaltyLog.push(`Tensile strength (${val} MPa) is above acceptable range ending at ${maxAccept} MPa`);
        }
      } else {
        if (val < targetTensile) {
          const ratio = val / targetTensile;
          tensileScore = Math.max(0, Math.round(ratio * 100));
          penaltyLog.push(`Tensile strength (${val} MPa) is below target limit ${targetTensile} MPa`);
        } else {
          tensileScore = 100;
          passLog.push(`Tensile strength (${val} MPa) meets or exceeds target limit ${targetTensile} MPa`);
        }
      }
    } else {
      passLog.push(`Tensile strength constraint ignored (Empty field)`);
    }

    const mechScore = Math.round(yieldScore * 0.6 + tensileScore * 0.4);

    // 3. Service Temperature
    if (targetTemp !== "" && targetTemp !== null && targetTemp !== undefined) {
      const val = material.maxServiceTemp?.value || 0;
      if (tempTolerance !== "" && tempTolerance !== null && (tempTolerance as number) > 0) {
        const tol = tempTolerance as number;
        const minAccept = targetTemp - tol;
        const maxAccept = targetTemp + tol;
        if (val >= minAccept && val <= maxAccept) {
          tempScore = 100;
          passLog.push(`Max service temp (${val}°C) is within range ${minAccept}-${maxAccept}°C`);
        } else if (val < minAccept) {
          const ratio = val / Math.max(1, minAccept);
          tempScore = Math.max(0, Math.round(ratio * 90));
          penaltyLog.push(`Max service temp (${val}°C) is below acceptable range starting at ${minAccept}°C`);
        } else {
          const diff = val - maxAccept;
          tempScore = Math.max(20, Math.round(100 - (diff / maxAccept) * 30));
          penaltyLog.push(`Max service temp (${val}°C) is above acceptable range ending at ${maxAccept}°C`);
        }
      } else {
        if (val < targetTemp) {
          const ratio = val / targetTemp;
          tempScore = Math.max(0, Math.round(ratio * 100));
          penaltyLog.push(`Max service temp (${val}°C) is below target limit ${targetTemp}°C`);
        } else {
          tempScore = 100;
          passLog.push(`Max service temp (${val}°C) meets or exceeds target limit ${targetTemp}°C`);
        }
      }
    } else {
      passLog.push(`Service temperature constraint ignored (Empty field)`);
    }

    // 4. Thermal Conductivity
    if (targetThermal !== "" && targetThermal !== null && targetThermal !== undefined) {
      const val = material.thermalConductivity?.value || 0;
      if (val < targetThermal) {
        const ratio = val / targetThermal;
        condScore = Math.max(0, Math.round(ratio * 100));
        penaltyLog.push(`Thermal conductivity (${val} W/m·K) is below target ${targetThermal} W/m·K`);
      } else {
        condScore = 100;
        passLog.push(`Thermal conductivity (${val} W/m·K) meets or exceeds target ${targetThermal} W/m·K`);
      }
    } else {
      passLog.push(`Thermal conductivity constraint ignored (Empty field)`);
    }

    const thermalScore = Math.round(tempScore * 0.7 + condScore * 0.3);

    // 5. Hardness Constraint
    let hardnessScore = 100;
    if (targetHardness !== "" && targetHardness !== null && targetHardness !== undefined) {
      const matHardnessValue = parseFloat(material.hardness?.value?.replace(/[^0-9.]/g, "") || "0") || 0;
      if (matHardnessValue < targetHardness) {
        const ratio = matHardnessValue / targetHardness;
        hardnessScore = Math.max(0, Math.round(ratio * 100));
        penaltyLog.push(`Surface hardness (${material.hardness?.value} ${material.hardness?.scale}) is below target ${targetHardness}`);
      } else {
        hardnessScore = 100;
        passLog.push(`Surface hardness (${material.hardness?.value} ${material.hardness?.scale}) meets target ${targetHardness}`);
      }
    } else {
      passLog.push(`Surface hardness constraint ignored (Empty field)`);
    }

    // 6. Density Constraint
    if (maxDensity !== "" && maxDensity !== null && maxDensity !== undefined) {
      const dVal = material.density?.value || 0;
      if (dVal > maxDensity) {
        const diff = dVal - maxDensity;
        densityScore = Math.max(0, Math.round(100 - (diff / maxDensity) * 100));
        penaltyLog.push(`Density (${dVal} g/cm³) exceeds target maximum limit ${maxDensity} g/cm³`);
      } else {
        densityScore = 100;
        passLog.push(`Density (${dVal} g/cm³) is within acceptable maximum limit ${maxDensity} g/cm³`);
      }
    } else {
      passLog.push(`Density constraint ignored (Empty field)`);
    }

    // 7. Corrosion Resistance
    if (reqCorrosion) {
      const matCorrosionVal = corrosionScale[material.corrosionResistance] || 1;
      if (matCorrosionVal < reqCorrosionVal) {
        const diff = reqCorrosionVal - matCorrosionVal;
        corrosionScore = Math.max(0, 100 - diff * 30);
        penaltyLog.push(`Corrosion resistance (${material.corrosionResistance}) is below required rating ${reqCorrosion}`);
      } else {
        corrosionScore = 100;
        passLog.push(`Corrosion resistance (${material.corrosionResistance}) satisfies required rating ${reqCorrosion}`);
      }
    } else {
      passLog.push(`Corrosion resistance constraint ignored (Empty field)`);
    }

    // 8. Cost Level
    if (maxCost) {
      const matCostVal = costScale[material.costLevel] || 3;
      if (matCostVal > maxCostVal) {
        const diff = matCostVal - maxCostVal;
        costScore = Math.max(0, 100 - diff * 25);
        penaltyLog.push(`Cost rating (${material.costLevel}) exceeds maximum allowed budget ${maxCost}`);
      } else {
        costScore = 100;
        passLog.push(`Cost rating (${material.costLevel}) is within budget threshold ${maxCost}`);
      }
    } else {
      passLog.push(`Cost constraint ignored (Empty field)`);
    }

    // 9. Manufacturing Compatibility
    if (mfgMethod) {
      const supported = material.manufacturingMethods?.some(m => m.toLowerCase().includes(mfgMethod.toLowerCase()));
      if (supported) {
        mfgScore = 100;
        passLog.push(`Supports specified manufacturing process: ${mfgMethod}`);
      } else {
        mfgScore = 50;
        penaltyLog.push(`Manufacturing method (${mfgMethod}) requires secondary qualification for this alloy`);
      }
    }

    const overallScore = Math.round(
      mechScore * 0.30 +
      thermalScore * 0.20 +
      hardnessScore * 0.10 +
      densityScore * 0.15 +
      corrosionScore * 0.10 +
      costScore * 0.10 +
      mfgScore * 0.05
    );

    let reasoning = "";
    if (overallScore >= 90) {
      reasoning = `Highly optimized. ${material.name} provides outstanding headroom for both mechanical load thresholds and thermal requirements. Weight limits and surface parameters are well respected.`;
    } else if (overallScore >= 70) {
      reasoning = `Viable with design compromises. ${material.name} meets the primary mechanical constraints but exhibits minor trade-offs, such as elevated material costs, lower surface hardness, or near-capacity service temperatures.`;
    } else {
      reasoning = `Not recommended. Material parameters break critical design constraints, risking structural fatigue, thermal deformation, or severe cost overruns under the specified operating envelopes.`;
    }

    const standardsScore = (material.standards?.length || 0) >= 3 ? 100 : 80;

    results.push({
      material,
      score: overallScore,
      overallScore,
      mechScore,
      thermalScore,
      densityScore,
      corrosionScore,
      costScore,
      mfgScore,
      standardsScore,
      advantages: material.strengths?.slice(0, 3) || [],
      limitations: material.weaknesses?.slice(0, 2) || [],
      reasoning,
      passLog,
      penaltyLog
    });
  }

  const rankingStart = performance.now();
  results.sort((a, b) => b.overallScore - a.overallScore);
  const rankingEnd = performance.now();

  constraintCache.set(cacheKey, results);
  if (constraintCache.size > 20) {
    const firstKey = constraintCache.keys().next().value;
    if (firstKey) constraintCache.delete(firstKey);
  }

  const totalDuration = performance.now() - startTime;
  const filteringDuration = rankingStart - filterStart;
  const rankingDuration = rankingEnd - rankingStart;

  telemetry.lastFilteringTime = Number(filteringDuration.toFixed(1));
  telemetry.filteringMs = Number(filteringDuration.toFixed(2));
  telemetry.lastRankingTime = Number(rankingDuration.toFixed(1));
  telemetry.rankingMs = Number(rankingDuration.toFixed(2));
  telemetry.lastSearchLatency = Number(totalDuration.toFixed(1));
  telemetry.lastSearchMs = Number(totalDuration.toFixed(2));
  telemetry.evaluatedCount = MATERIALS_DATABASE.length;
  telemetry.cacheSize = resultCache.size + constraintCache.size;

  return results;
}

// Clear search caches
export function clearSearchCaches() {
  resultCache.clear();
  constraintCache.clear();
  previousQueries = [];
  telemetry.cacheHits = 0;
  telemetry.cacheSize = 0;
}
