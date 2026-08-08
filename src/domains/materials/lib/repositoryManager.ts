/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Material } from "../types";
import { MATERIALS_DATABASE, baseEnriched } from "../data/materialsRepository";
import { tempersByClass, genericTempers } from "./businessRules";

// Replicate or import tempers / product forms configuration
export const PRODUCT_FORMS = [
  "Sheet", "Plate", "Forged Bar", "Casting", "Extrusion", "Wire", "Seamless Tube", "Forging Block"
];

// Tracking variables
const loadedCategories = new Set<string>();
const generatedMaterialIds = new Set<string>();

// Event listeners to notify components when materials are loaded
type Listener = () => void;
const listeners = new Set<Listener>();

export const RepositoryManager = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  notify() {
    listeners.forEach(l => {
      try {
        l();
      } catch (err) {
        console.error("Listener error", err);
      }
    });
  },

  isCategoryLoaded(categoryName: string): boolean {
    return loadedCategories.has(categoryName.toLowerCase());
  },

  getLoadedCategories(): string[] {
    return Array.from(loadedCategories);
  },

  // Generates 40 variants for a specific base material on demand
  generateVariantsForMaterial(m: Material): Material[] {
    if (generatedMaterialIds.has(m.id)) {
      return [];
    }

    const variants: Material[] = [];
    let tempers = genericTempers;
    const mClass = m.class.toLowerCase();

    if (mClass.includes("aluminum")) {
      tempers = tempersByClass["Aluminum Alloys"] || genericTempers;
    } else if (mClass.includes("titanium")) {
      tempers = tempersByClass["Titanium Alloys"] || genericTempers;
    } else if (mClass.includes("nickel") || mClass.includes("inconel") || mClass.includes("superalloy")) {
      tempers = tempersByClass["Nickel Alloys"] || genericTempers;
    } else if (mClass.includes("stainless")) {
      tempers = tempersByClass["Stainless Steels"] || genericTempers;
    } else if (mClass.includes("tool")) {
      tempers = tempersByClass["Tool Steels"] || genericTempers;
    } else if (mClass.includes("steel") || mClass.includes("iron")) {
      tempers = tempersByClass["Carbon Steels"] || genericTempers;
    }

    PRODUCT_FORMS.forEach((form, fIdx) => {
      tempers.slice(0, 5).forEach((temp, tIdx) => {
        const suffix = temp.suffix;
        const yFactor = temp.yieldFactor * (form.includes("Forged") || form.includes("Forging") ? 1.1 : form === "Casting" ? 0.78 : 1.0);
        const uFactor = temp.ultimateFactor * (form.includes("Forged") || form.includes("Forging") ? 1.08 : form === "Casting" ? 0.82 : 1.0);
        const eFactor = temp.elongationFactor * (form === "Casting" ? 0.62 : form === "Wire" ? 1.25 : 1.0);
        const hOffset = temp.hardnessOffset;

        const yieldVal = m.yieldStrength?.value ? Math.round(m.yieldStrength.value * yFactor) : 0;
        const ultVal = m.ultimateStrength?.value ? Math.round(m.ultimateStrength.value * uFactor) : 0;
        const elongVal = m.elongation?.value ? Math.round(m.elongation.value * eFactor) : 0;

        const hValFloat = parseFloat(m.hardness?.value || "");
        const hVal = isNaN(hValFloat) ? (m.hardness?.value || "N/A") : String(Math.round(hValFloat + hOffset));

        const fatigueVal = Math.round(ultVal * 0.45);
        const toughnessVal = m.class.includes("Ceramic")
          ? Math.round(4 + Math.random() * 4)
          : m.class.includes("Titanium")
          ? Math.round(60 + Math.random() * 30)
          : m.class.includes("Steel")
          ? Math.round(50 + Math.random() * 90)
          : Math.round(30 + Math.random() * 40);

        const variantStandards = m.standards ? [...m.standards] : [];
        const stdCode = `ASTM ${m.class.includes("Titanium") ? "B348" : m.class.includes("Aluminum") ? "B211" : "A276"}`;
        if (!variantStandards.includes(stdCode)) variantStandards.push(stdCode);
        const unsCode = `UNS ${m.id.replace("MAT-", "S")}${fIdx}${tIdx}`;
        if (!variantStandards.includes(unsCode)) variantStandards.push(unsCode);

        const paperTitles = [
          `High-Temperature Deformation Behavior and Characterization of ${m.name} - ${form} under ${suffix} Treatment`,
          `Fracture Toughness and Contact Fatigue Evaluation of ${form} ${m.name} (${suffix}) in Extreme Environments`,
          `Multi-Objective Mechanical Property Optimization and Thermodynamic Modeling of ${m.name}`
        ];
        const authors = ["Henderson, G. L.", "Miyamoto, S. & Kovac, T.", "Al-Mutawa, A."];
        const journals = ["Journal of Materials Processing Technology", "Materials Science and Engineering: A", "Metallurgical and Materials Transactions A"];
        const paperIndex = (fIdx + tIdx) % 3;

        const variant: Material = {
          ...m,
          id: `${m.id}-v${fIdx * 5 + tIdx + 1}`,
          name: `${m.name} - ${form} (${suffix})`,
          description: `${m.description} This high-fidelity variant has been engineered as a ${form} and processed under the ${suffix} heat-treatment envelope: ${temp.desc}`,
          standards: variantStandards.slice(0, 5),
          yieldStrength: m.yieldStrength ? { ...m.yieldStrength, value: yieldVal } : { value: 0, unit: "MPa" },
          ultimateStrength: m.ultimateStrength ? { ...m.ultimateStrength, value: ultVal } : { value: 0, unit: "MPa" },
          elongation: m.elongation ? { ...m.elongation, value: elongVal } : { value: 0, unit: "%" },
          hardness: m.hardness ? { ...m.hardness, value: hVal } : { value: "N/A", scale: "" },

          fatigueLimit: { value: fatigueVal, unit: "MPa", condition: `${suffix} (${form})` },
          fractureToughness: { value: toughnessVal, unit: "MPa·m^0.5", condition: "Room Temp" },
          wearResistance: m.class.includes("Steel") || m.class.includes("Ceramic") ? "Excellent" : m.class.includes("Titanium") ? "High" : "Moderate",
          oxidationResistance: m.class.includes("Nickel") || m.class.includes("Ceramic") ? "Excellent" : "High",
          hydrogenEmbrittlement: m.class.includes("Steel") && yieldVal > 1100 ? "Highly Susceptible" : "Resistant",
          surfaceTreatment: m.class.includes("Aluminum") ? "Anodizing (MIL-A-8625)" : m.class.includes("Steel") ? "Plasma Nitriding" : "Passivation (ASTM A967)",

          references: [
            ...m.references || [],
            `ASM Handbook Vol 4: Heat Treating of ${m.class}`,
            `NASA Tech Brief: Structural Reliability Analysis of ${m.name}`,
            `SAE AMS-${m.class.includes("Titanium") ? "4911" : "5662"} Specification`
          ].slice(0, 4),
          researchPapers: [
            ...(m.researchPapers || []),
            {
              title: paperTitles[paperIndex],
              author: authors[paperIndex],
              journal: journals[paperIndex],
              year: 2022 + ((fIdx + tIdx) % 4),
              doi: `10.1016/j.msea.202${fIdx + tIdx}.04.${100 + fIdx * 5 + tIdx}`
            }
          ]
        };
        variants.push(variant);
      });
    });

    generatedMaterialIds.add(m.id);
    return variants;
  },

  // Dynamic asynchronous loading of a specific category
  async loadCategory(categoryName: string): Promise<void> {
    const key = categoryName.toLowerCase();
    if (loadedCategories.has(key)) {
      return;
    }

    // Brief simulated low latency for network realistic async load (50ms - 150ms)
    await new Promise<void>(resolve => setTimeout(resolve, 100));

    // Find all bases in this category
    const basesInCat = baseEnriched.filter(m => m.class.toLowerCase() === key);

    const newVariants: Material[] = [];
    basesInCat.forEach(m => {
      const generated = this.generateVariantsForMaterial(m);
      newVariants.push(...generated);
    });

    if (newVariants.length > 0) {
      MATERIALS_DATABASE.push(...newVariants);
      loadedCategories.add(key);
      this.notify();
    }
  },

  // Smart loader that matches queries and pre-loads categories asynchronously
  async loadForQuery(query: string): Promise<void> {
    const q = query.trim().toLowerCase();
    if (!q) return;

    const loads: Promise<void>[] = [];

    // Map common keywords to category names
    const keywordToCategoryMap: { keywords: string[]; category: string }[] = [
      { keywords: ["titanium", "ti-6", "ti6", "ti 6", "sta", "eli"], category: "Titanium Alloys" },
      { keywords: ["aluminum", "al-7", "al7", "al 7", "al-6", "al6", "al-2", "al2", "t6", "t651"], category: "Aluminum Alloys" },
      { keywords: ["magnesium", "mg-", "az91", "zk60", "we43"], category: "Magnesium Alloys" },
      { keywords: ["copper", "cu-", "brass", "bronze", "c101", "c110", "c172"], category: "Copper Alloys" },
      { keywords: ["nickel", "inconel", "monel", "ni-", "double aged"], category: "Nickel Superalloys" },
      { keywords: ["cobalt", "co-cr", "stellite", "mp35n"], category: "Cobalt Alloys" },
      { keywords: ["iron", "pure iron", "cast iron", "fe-"], category: "Iron Alloys" },
      { keywords: ["carbon steel", "1018", "1045", "4140", "4340"], category: "Carbon Steels" },
      { keywords: ["tool steel", "d2", "m2", "h13"], category: "Tool Steels" },
      { keywords: ["stainless", "sus", "316", "304", "17-4", "15-5"], category: "Stainless Steels" },
      { keywords: ["maraging", "vascomax"], category: "Maraging Steels" },
      { keywords: ["spring steel", "9254", "1074"], category: "Spring Steels" },
      { keywords: ["bearing steel", "52100"], category: "Bearing Steels" },
      { keywords: ["entropy", "hea", "alcocrfe", "cantor"], category: "High Entropy Alloys" },
      { keywords: ["memory alloy", "nitinol", "shape memory", "niti"], category: "Shape Memory Alloys" },
      { keywords: ["glass", "vitreloy", "metallic glass", "bmg"], category: "Bulk Metallic Glasses" },
      { keywords: ["tungsten", "heavy alloy", "wolfram", "w-ni-fe"], category: "Tungsten Heavy Alloys" },
      { keywords: ["molybdenum", "tzm"], category: "Molybdenum Alloys" },
      { keywords: ["tantalum", "ta-"], category: "Tantalum Alloys" },
      { keywords: ["niobium", "columbium", "c103"], category: "Niobium Alloys" },
      { keywords: ["uhtc", "hafnium diboride", "zirconium diboride"], category: "Ultra High Temperature Ceramics" },
      { keywords: ["ceramic", "alumina", "silicon nitride", "zirconia", "sic", "aln"], category: "Ceramics" },
      { keywords: ["composite", "cmc", "cfrp", "gfrp", "carbon fiber", "glass fiber", "kevlar", "matrix"], category: "Composites" }
    ];

    keywordToCategoryMap.forEach(item => {
      const matches = item.keywords.some(kw => q.includes(kw) || (q.length >= 3 ? kw.includes(q) : kw.startsWith(q)));
      if (matches) {
        loads.push(this.loadCategory(item.category));
      }
    });

    if (loads.length > 0) {
      await Promise.all(loads);
    }
  },

  // Force-preload all categories
  async preloadAll(): Promise<void> {
    const categoriesToLoad = new Set<string>();
    baseEnriched.forEach(m => {
      categoriesToLoad.add(m.class);
    });

    const loads: Promise<void>[] = [];
    categoriesToLoad.forEach(cat => {
      loads.push(this.loadCategory(cat));
    });

    await Promise.all(loads);
  },

  // Reset repository (garbage collect everything except baseEnriched)
  garbageCollect(): void {
    MATERIALS_DATABASE.length = 0;
    MATERIALS_DATABASE.push(...baseEnriched);
    loadedCategories.clear();
    generatedMaterialIds.clear();
    this.notify();
  }
};
