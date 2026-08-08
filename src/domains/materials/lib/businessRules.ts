/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Materials Business Rules Layer
 *
 * Sprint 2 / Task 1 (V4.2) deliverable. This is the single source of truth
 * for all materials domain business logic: classification/mapping,
 * enrichment (alias/keyword/standard derivation), and temper/product-form
 * factor tables.
 *
 * This code is extracted VERBATIM from the former combined
 * `domains/materials/types.ts` module — no calculation, condition, or
 * output value has been altered. It previously existed in two places
 * (an unused, dead copy inside `types.ts`, and the actively-used copy
 * inside `lib/repositoryManager.ts`); this file consolidates both into
 * one canonical definition. `repositoryManager.ts` now imports
 * `tempersByClass`/`genericTempers` from here instead of declaring its
 * own local copy.
 */

import { Material } from "../types";

export function mapToPristineCategory(name: string, originalClass: string): string {
  const n = name.toLowerCase();
  const c = originalClass.toLowerCase();

  if (n.includes("zirconium") || n.includes("zircaloy") || c.includes("zirconium")) return "Zirconium Alloys";
  if (n.includes("titanium") || c.includes("titanium")) return "Titanium Alloys";
  if (n.includes("aluminum") || c.includes("aluminum")) return "Aluminum Alloys";
  if (n.includes("magnesium") || c.includes("magnesium")) return "Magnesium Alloys";
  if (n.includes("copper") || n.includes("bronze") || n.includes("brass") || c.includes("copper")) return "Copper Alloys";
  if (n.includes("inconel") || n.includes("monel") || n.includes("hastelloy") || n.includes("rene") || n.includes("waspaloy") || c.includes("nickel") || c.includes("superalloy")) {
    if (n.includes("cobalt") || c.includes("cobalt")) return "Cobalt Alloys";
    return "Nickel Superalloys";
  }
  if (n.includes("cobalt") || c.includes("cobalt") || n.includes("stellite")) return "Cobalt Alloys";
  if (n.includes("maraging")) return "Maraging Steels";
  if (n.includes("spring steel") || n.includes("5160") || n.includes("9260")) return "Spring Steels";
  if (n.includes("bearing steel") || n.includes("52100")) return "Bearing Steels";
  if (n.includes("stainless") || c.includes("stainless")) return "Stainless Steels";
  if (n.includes("tool steel") || n.includes("h13") || n.includes("m2") || n.includes("d2") || c.includes("tool")) return "Tool Steels";
  if (n.includes("carbon steel") || n.includes("1045") || n.includes("1018") || n.includes("a36") || c.includes("carbon steel")) return "Carbon Steels";
  if (n.includes("iron") || c.includes("iron")) return "Iron Alloys";
  if (n.includes("entropy") || n.includes("hea") || n.includes("cantor")) return "High Entropy Alloys";
  if (n.includes("nitinol") || n.includes("shape memory") || n.includes("sma")) return "Shape Memory Alloys";
  if (n.includes("metallic glass") || n.includes("vitreloy") || n.includes("bmg")) return "Bulk Metallic Glasses";
  if (n.includes("tungsten") || c.includes("tungsten") || n.includes("wha") || n.includes("heavy alloy")) return "Tungsten Heavy Alloys";
  if (n.includes("molybdenum") || n.includes("tzm")) return "Molybdenum Alloys";
  if (n.includes("tantalum")) return "Tantalum Alloys";
  if (n.includes("niobium") || n.includes("columbium")) return "Niobium Alloys";
  if (n.includes("uhtc") || n.includes("hafnium diboride") || n.includes("zirconium diboride")) return "Ultra High Temperature Ceramics";
  if (n.includes("ceramic") || n.includes("alumina") || n.includes("silicon carbide") || n.includes("silicon nitride") || n.includes("boron carbide") || c.includes("ceramic")) {
    if (n.includes("matrix") || n.includes("cmc")) return "Ceramic Matrix Composites";
    return "Ceramics";
  }
  if (n.includes("carbon fiber") || n.includes("cfrp")) return "Carbon Fiber";
  if (n.includes("glass fiber") || n.includes("gfrp")) return "Glass Fiber";
  if (n.includes("kevlar") || n.includes("aramid")) return "Kevlar";
  if (n.includes("metal matrix") || n.includes("mmc")) return "Metal Matrix Composites";
  if (n.includes("ceramic matrix") || n.includes("cmc")) return "Ceramic Matrix Composites";
  if (n.includes("composite") || c.includes("composite")) return "Composites";
  if (n.includes("peek") || n.includes("ptfe") || n.includes("teflon") || n.includes("delrin") || n.includes("pom") || n.includes("nylon") || n.includes("polycarbonate") || c.includes("plastic")) return "Engineering Plastics";
  if (n.includes("polymer") || c.includes("polymer")) return "Polymers";

  return originalClass;
}

export function enrichMaterial(raw: any): Material {
  const id = raw.id || "";
  const name = raw.name || "";
  const desc = raw.description || "";
  
  // 1. Core lists
  const aliases: string[] = raw.aliases ? [...raw.aliases] : [];
  const keywords: string[] = raw.keywords ? [...raw.keywords] : [];
  const standards: string[] = raw.standards ? [...raw.standards] : [];

  // 2. Extracted Standards from references or description
  const refTexts = [...(raw.references || []), desc, name];
  const standardRegex = /\b(ASTM|AMS|SAE|ISO|MIL|UNS)\s*[A-Z0-9-]+/gi;
  for (const text of refTexts) {
    let match;
    while ((match = standardRegex.exec(text)) !== null) {
      const cleanStd = match[0].trim().toUpperCase();
      if (!standards.includes(cleanStd)) {
        standards.push(cleanStd);
      }
    }
  }
  // Add direct reference abbreviations
  for (const text of refTexts) {
    const uppercaseText = text.toUpperCase();
    if (uppercaseText.includes("ASTM") && !standards.includes("ASTM")) standards.push("ASTM");
    if (uppercaseText.includes("AMS") && !standards.includes("AMS")) standards.push("AMS");
    if (uppercaseText.includes("SAE") && !standards.includes("SAE")) standards.push("SAE");
    if (uppercaseText.includes("ISO") && !standards.includes("ISO")) standards.push("ISO");
    if (uppercaseText.includes("MIL") && !standards.includes("MIL")) standards.push("MIL");
    if (uppercaseText.includes("UNS") && !standards.includes("UNS")) standards.push("UNS");
  }

  // 3. Extracted Keywords
  const stopWords = new Set(["the", "and", "for", "with", "from", "that", "this", "these", "those", "are", "was", "were", "been", "has", "have", "had", "its", "their", "offers", "excellent", "good", "high", "low", "strength", "alloy", "materials", "resistance", "used", "widely", "applications", "properties", "standard", "specification", "components", "elements"]);
  const technicalKeywords = [
    "corrosion", "turbine", "aerospace", "biomedical", "lightweight", "armor", "high temperature", "rocket", "missile", 
    "nuclear", "machining", "structural", "stiffness", "cryogenic", "fatigue", "creep", "oxidation", "marine", "chemical",
    "acidic", "thermal", "magnetic", "automotive", "pressure", "medical", "implants", "engine", "exhaust", "reactor"
  ];
  const descLower = desc.toLowerCase();
  for (const kw of technicalKeywords) {
    if (descLower.includes(kw) || name.toLowerCase().includes(kw)) {
      if (!keywords.includes(kw)) {
        keywords.push(kw);
      }
    }
  }
  if (raw.applications) {
    for (const app of raw.applications) {
      const appLower = app.toLowerCase();
      for (const kw of technicalKeywords) {
        if (appLower.includes(kw)) {
          if (!keywords.includes(kw)) {
            keywords.push(kw);
          }
        }
      }
    }
  }
  const words = descLower.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "").split(/\s+/);
  for (const w of words) {
    if (w.length > 4 && !stopWords.has(w) && !technicalKeywords.includes(w)) {
      if (!keywords.includes(w)) {
        keywords.push(w);
      }
    }
  }

  // 4. Custom Specific Aliases, Keywords & Standards by Material
  const nameLower = name.toLowerCase();
  
  if (id === "MAT-000001" || id.includes("ti-6al-4v") || nameLower.includes("ti-6al-4v") || nameLower.includes("grade 5")) {
    const extraAliases = ["Ti", "Titanium", "Ti-6Al-4V", "Grade 5", "Titanium Grade 5", "Ti-6-4"];
    extraAliases.forEach(a => { if (!aliases.includes(a)) aliases.push(a); });
    const extraKeywords = ["biomedical", "aerospace", "lightweight", "implants", "turbine", "rocket"];
    extraKeywords.forEach(k => { if (!keywords.includes(k)) keywords.push(k); });
    if (!standards.includes("ASTM B265")) standards.push("ASTM B265");
    if (!standards.includes("AMS 4911")) standards.push("AMS 4911");
    if (!standards.includes("MIL-HDBK-5J")) standards.push("MIL-HDBK-5J");
    if (!standards.includes("UNS R56400")) standards.push("UNS R56400");
  } else if (id === "MAT-000031" || id.includes("ss316") || nameLower.includes("316") || nameLower.includes("ss316")) {
    const extraAliases = ["SS316", "316L", "Stainless 316", "SS316L", "AISI 316", "AISI 316L", "1.4404"];
    extraAliases.forEach(a => { if (!aliases.includes(a)) aliases.push(a); });
    const extraKeywords = ["corrosion", "marine", "biomedical", "chemical", "machining"];
    extraKeywords.forEach(k => { if (!keywords.includes(k)) keywords.push(k); });
    if (!standards.includes("ASTM A240")) standards.push("ASTM A240");
    if (!standards.includes("UNS S31603")) standards.push("UNS S31603");
  } else if (id === "MAT-000051" || id.includes("inconel") || id.includes("718") || nameLower.includes("inconel")) {
    const extraAliases = ["Inconel", "Ni718", "Inconel 718", "Nickel 718", "Alloy 718", "Superalloy"];
    extraAliases.forEach(a => { if (!aliases.includes(a)) aliases.push(a); });
    const extraKeywords = ["turbine", "high temperature", "rocket", "nuclear", "exhaust", "creep"];
    extraKeywords.forEach(k => { if (!keywords.includes(k)) keywords.push(k); });
    if (!standards.includes("AMS 5662")) standards.push("AMS 5662");
    if (!standards.includes("UNS N07718")) standards.push("UNS N07718");
  } else if (id.includes("17-4") || nameLower.includes("17-4") || nameLower.includes("630")) {
    const extraAliases = ["17-4PH", "17-4 PH", "Stainless 17-4", "Grade 630", "UNS S17400"];
    extraAliases.forEach(a => { if (!aliases.includes(a)) aliases.push(a); });
    const extraKeywords = ["high temperature", "marine", "aerospace", "machining"];
    extraKeywords.forEach(k => { if (!keywords.includes(k)) keywords.push(k); });
    if (!standards.includes("ASTM A564")) standards.push("ASTM A564");
    if (!standards.includes("UNS S17400")) standards.push("UNS S17400");
  } else if (id === "MAT-000131" || id.includes("cfrp") || nameLower.includes("cfrp") || nameLower.includes("carbon fiber")) {
    const extraAliases = ["CFRP", "Carbon Fiber", "Composite", "Carbon Composite", "Carbon Fiber Reinforced Polymer"];
    extraAliases.forEach(a => { if (!aliases.includes(a)) aliases.push(a); });
    const extraKeywords = ["lightweight", "aerospace", "armor", "structural", "stiffness"];
    extraKeywords.forEach(k => { if (!keywords.includes(k)) keywords.push(k); });
  } else if (id.includes("tungsten") || id.includes("wha") || nameLower.includes("tungsten") || nameLower.includes("wha") || nameLower.includes("heavy alloy")) {
    const extraAliases = ["Tungsten", "WHA", "THA", "Heavy Alloy", "Tungsten Heavy Alloy", "W"];
    extraAliases.forEach(a => { if (!aliases.includes(a)) aliases.push(a); });
    const extraKeywords = ["armor", "nuclear", "radiation", "missile", "high temperature", "machining"];
    extraKeywords.forEach(k => { if (!keywords.includes(k)) keywords.push(k); });
    if (!standards.includes("ASTM B777")) standards.push("ASTM B777");
  }

  // General fallbacks if lists are empty
  if (aliases.length === 0) {
    const cleanName = name.replace(/\([^)]*\)/g, "").trim();
    aliases.push(name);
    if (cleanName !== name) {
      aliases.push(cleanName);
    }
  }
  if (keywords.length === 0) {
    keywords.push("material", "alloy", "engineering");
  }
  if (standards.length === 0) {
    standards.push("ISO", "ASTM");
  }

  // Cross-map Strengths/Advantages & Weaknesses/Limitations
  const strengths = raw.strengths || raw.advantages || [];
  const weaknesses = raw.weaknesses || raw.limitations || [];
  const advantages = strengths;
  const limitations = weaknesses;

  return {
    ...raw,
    aliases,
    keywords,
    standards,
    strengths,
    weaknesses,
    advantages,
    limitations
  };
}

export const tempersByClass: { [key: string]: { suffix: string; yieldFactor: number; ultimateFactor: number; elongationFactor: number; hardnessOffset: number; desc: string }[] } = {
  "Aluminum Alloys": [
    { suffix: "T6", yieldFactor: 1.3, ultimateFactor: 1.2, elongationFactor: 0.7, hardnessOffset: 20, desc: "Solution heat-treated and artificially aged for high strength." },
    { suffix: "T4", yieldFactor: 1.0, ultimateFactor: 1.0, elongationFactor: 1.0, hardnessOffset: 0, desc: "Solution heat-treated and naturally aged." },
    { suffix: "T651", yieldFactor: 1.35, ultimateFactor: 1.25, elongationFactor: 0.65, hardnessOffset: 25, desc: "Solution heat-treated, stress-relieved by stretching, and artificially aged." },
    { suffix: "O", yieldFactor: 0.4, ultimateFactor: 0.6, elongationFactor: 1.8, hardnessOffset: -30, desc: "Fully annealed to obtain the lowest strength temper." },
    { suffix: "H14", yieldFactor: 0.8, ultimateFactor: 0.85, elongationFactor: 0.9, hardnessOffset: -10, desc: "Strain hardened, half-hard." },
    { suffix: "H18", yieldFactor: 1.1, ultimateFactor: 1.1, elongationFactor: 0.5, hardnessOffset: 10, desc: "Strain hardened, full-hard." },
    { suffix: "T8", yieldFactor: 1.4, ultimateFactor: 1.3, elongationFactor: 0.6, hardnessOffset: 30, desc: "Solution heat-treated, cold worked, and artificially aged." }
  ],
  "Titanium Alloys": [
    { suffix: "Annealed", yieldFactor: 1.0, ultimateFactor: 1.0, elongationFactor: 1.0, hardnessOffset: 0, desc: "Mill annealed for optimal ductility and strength balance." },
    { suffix: "STA", yieldFactor: 1.25, ultimateFactor: 1.2, elongationFactor: 0.75, hardnessOffset: 5, desc: "Solution treated and aged for maximum load resistance." },
    { suffix: "ELI", yieldFactor: 0.9, ultimateFactor: 0.92, elongationFactor: 1.3, hardnessOffset: -3, desc: "Extra Low Interstitial grade for enhanced fracture toughness." },
    { suffix: "Beta Annealed", yieldFactor: 0.95, ultimateFactor: 1.02, elongationFactor: 1.15, hardnessOffset: 1, desc: "Beta annealed for improved creep resistance and high fracture toughness." }
  ],
  "Nickel Alloys": [
    { suffix: "Double Aged", yieldFactor: 1.3, ultimateFactor: 1.2, elongationFactor: 0.8, hardnessOffset: 10, desc: "Solution annealed and precipitation hardened by double aging." },
    { suffix: "Solution Annealed", yieldFactor: 0.85, ultimateFactor: 0.9, elongationFactor: 1.3, hardnessOffset: -10, desc: "Solution annealed to dissolve second-phase precipitates for max ductility." },
    { suffix: "Cold Drawn", yieldFactor: 1.2, ultimateFactor: 1.15, elongationFactor: 0.85, hardnessOffset: 5, desc: "Cold worked by drawing for increased yield resistance." }
  ],
  "Stainless Steels": [
    { suffix: "Annealed", yieldFactor: 1.0, ultimateFactor: 1.0, elongationFactor: 1.0, hardnessOffset: 0, desc: "Annealed condition for maximum corrosion resistance and formability." },
    { suffix: "1/4 Hard", yieldFactor: 1.5, ultimateFactor: 1.25, elongationFactor: 0.7, hardnessOffset: 10, desc: "Cold rolled to quarter-hard temper." },
    { suffix: "1/2 Hard", yieldFactor: 2.0, ultimateFactor: 1.5, elongationFactor: 0.4, hardnessOffset: 25, desc: "Cold rolled to half-hard temper." },
    { suffix: "Full Hard", yieldFactor: 2.8, ultimateFactor: 1.9, elongationFactor: 0.15, hardnessOffset: 40, desc: "Cold rolled to full-hard temper for high-strength springs." }
  ],
  "Carbon Steels": [
    { suffix: "Annealed", yieldFactor: 0.7, ultimateFactor: 0.8, elongationFactor: 1.5, hardnessOffset: -15, desc: "Soft annealed for structural formability." },
    { suffix: "Normalized", yieldFactor: 1.0, ultimateFactor: 1.0, elongationFactor: 1.0, hardnessOffset: 0, desc: "Normalized in air for refined uniform grain size." },
    { suffix: "Quenched & Tempered 200C", yieldFactor: 1.8, ultimateFactor: 1.6, elongationFactor: 0.4, hardnessOffset: 25, desc: "Water quenched and low-temperature tempered for maximum hardness." },
    { suffix: "Quenched & Tempered 400C", yieldFactor: 1.5, ultimateFactor: 1.4, elongationFactor: 0.7, hardnessOffset: 15, desc: "Water quenched and medium-temperature tempered for high strength." },
    { suffix: "Quenched & Tempered 600C", yieldFactor: 1.2, ultimateFactor: 1.15, elongationFactor: 1.1, hardnessOffset: 5, desc: "Water quenched and high-temperature tempered for superior toughness." }
  ],
  "Tool Steels": [
    { suffix: "Annealed", yieldFactor: 1.0, ultimateFactor: 1.0, elongationFactor: 1.0, hardnessOffset: 0, desc: "Spheroidize annealed for improved machinability." },
    { suffix: "Hardened & Tempered", yieldFactor: 1.6, ultimateFactor: 1.5, elongationFactor: 0.3, hardnessOffset: 20, desc: "Fully heat-treated to design hardness limits." }
  ]
};

export const genericTempers = [
  { suffix: "Grade A", yieldFactor: 1.0, ultimateFactor: 1.0, elongationFactor: 1.0, hardnessOffset: 0, desc: "Standard production grade." },
  { suffix: "Grade B (High Purity)", yieldFactor: 1.1, ultimateFactor: 1.05, elongationFactor: 1.15, hardnessOffset: 2, desc: "Enhanced purity for aerospace service." },
  { suffix: "Grade C (Heavy Duty)", yieldFactor: 1.25, ultimateFactor: 1.2, elongationFactor: 0.85, hardnessOffset: 8, desc: "Reinforced structure for severe mechanical stress." },
  { suffix: "Annealed", yieldFactor: 0.8, ultimateFactor: 0.85, elongationFactor: 1.4, hardnessOffset: -5, desc: "Thermal relaxation annealed." },
  { suffix: "Cold Worked", yieldFactor: 1.3, ultimateFactor: 1.15, elongationFactor: 0.7, hardnessOffset: 12, desc: "Mechanically strain-hardened variant." }
];
