/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Materials Data Layer
 *
 * Sprint 2 / Task 1 (V4.2) deliverable. Owns materials loading, the
 * supplementary seed dataset, and repository-level data retrieval —
 * assembling the final `MATERIALS_DATABASE` used throughout the platform.
 *
 * This module contains NO business rules of its own: enrichment and
 * classification logic are imported from `../lib/businessRules` (the
 * single canonical source of truth for that logic) and simply applied
 * here as part of loading the dataset. `EXTRA_BASE_MATERIALS` below is
 * extracted verbatim, unchanged, from the former combined `types.ts`.
 */

import { Material } from "../types";
import { enrichMaterial, mapToPristineCategory } from "../lib/businessRules";
import MATERIALS_DATABASE_JSON from "./materials.json";

const EXTRA_BASE_MATERIALS: any[] = [
  {
    id: "MAT-EXT-001",
    name: "AlCoCrFeNi HEA",
    class: "High Entropy Alloys",
    description: "Equiatomic AlCoCrFeNi High-Entropy Alloy, possessing excellent mechanical properties at high temperatures and high fracture toughness.",
    crystalStructure: "BCC + FCC duplex phases",
    density: { value: 7.4, unit: "g/cm³" },
    meltingPoint: { value: 1350, unit: "°C" },
    yieldStrength: { value: 1250, unit: "MPa" },
    ultimateStrength: { value: 1420, unit: "MPa" },
    elasticModulus: { value: 210, unit: "GPa" },
    poissonsRatio: 0.29,
    elongation: { value: 12, unit: "%" },
    hardness: { value: "38", scale: "HRC" },
    thermalConductivity: { value: 14.2, unit: "W/m·K" },
    thermalExpansion: { value: 11.8, unit: "µm/m·°C" },
    specificHeat: { value: 460, unit: "J/kg·°C" },
    maxServiceTemp: { value: 850, unit: "°C" },
    chemicalComposition: [
      { element: "Al", percentage: "12.0%" },
      { element: "Co", percentage: "22.0%" },
      { element: "Cr", percentage: "22.0%" },
      { element: "Fe", percentage: "22.0%" },
      { element: "Ni", percentage: "22.0%" }
    ],
    heatTreatment: ["Homogenization at 1150°C", "Air Cooling"],
    manufacturingMethods: ["Vacuum Arc Melting", "CNC Milling", "Laser Powder Bed Fusion"],
    machinabilityIndex: 35,
    weldability: "Fair",
    applications: ["Aerospace turbine blades", "Nuclear reactor core structures", "Cryogenic vessels"],
    corrosionResistance: "Excellent",
    costLevel: "Very High",
    references: ["ASTM E8/E8M", "ASM Handbook Vol. 1"],
    researchPapers: [
      {
        title: "High-temperature mechanical properties of AlCoCrFeNi high-entropy alloy",
        author: "Zhang, L. et al.",
        journal: "Journal of Materials Science",
        year: 2021,
        doi: "10.1007/s10853-021-05831-2"
      }
    ]
  },
  {
    id: "MAT-EXT-002",
    name: "Nitinol (55Ni-45Ti)",
    class: "Shape Memory Alloys",
    description: "Nickel-Titanium shape memory alloy (55% Ni by wt) featuring thermal shape recovery, high superelasticity, and biocompatibility.",
    crystalStructure: "B2 (Austenite) / B19' (Martensite)",
    density: { value: 6.45, unit: "g/cm³" },
    meltingPoint: { value: 1310, unit: "°C" },
    yieldStrength: { value: 195, unit: "MPa" },
    ultimateStrength: { value: 890, unit: "MPa" },
    elasticModulus: { value: 75, unit: "GPa" },
    poissonsRatio: 0.33,
    elongation: { value: 15, unit: "%" },
    hardness: { value: "320", scale: "HV" },
    thermalConductivity: { value: 18.0, unit: "W/m·K" },
    thermalExpansion: { value: 11.0, unit: "µm/m·°C" },
    specificHeat: { value: 320, unit: "J/kg·°C" },
    maxServiceTemp: { value: 350, unit: "°C" },
    chemicalComposition: [
      { element: "Ni", percentage: "55.0%" },
      { element: "Ti", percentage: "45.0%" }
    ],
    heatTreatment: ["Shape Setting at 500°C", "Water Quench"],
    manufacturingMethods: ["Vacuum Induction Melting", "Cold Wire Drawing", "Laser Welding"],
    machinabilityIndex: 20,
    weldability: "Difficult",
    applications: ["Biomedical stents", "Orthodontic archwires", "Aerospace actuators", "Eyeglass frames"],
    corrosionResistance: "Excellent",
    costLevel: "High",
    references: ["ASTM F2063"],
    researchPapers: [
      {
        title: "Superelastic and shape memory characteristics of Nitinol in medical implants",
        author: "Duerig, T. et al.",
        journal: "Materials Science and Engineering: A",
        year: 2019,
        doi: "10.1016/j.msea.2019.04.103"
      }
    ]
  },
  {
    id: "MAT-EXT-003",
    name: "Vitreloy 1 (Zr-based BMG)",
    class: "Bulk Metallic Glasses",
    description: "Zirconium-based bulk metallic glass (amorphous alloy) featuring high yield strength, outstanding elastic strain limit (2%), and high hardness.",
    crystalStructure: "Amorphous (No long-range order)",
    density: { value: 6.11, unit: "g/cm³" },
    meltingPoint: { value: 375, unit: "°C" },
    yieldStrength: { value: 1900, unit: "MPa" },
    ultimateStrength: { value: 1900, unit: "MPa" },
    elasticModulus: { value: 96, unit: "GPa" },
    poissonsRatio: 0.36,
    elongation: { value: 2, unit: "%" },
    hardness: { value: "52", scale: "HRC" },
    thermalConductivity: { value: 4.8, unit: "W/m·K" },
    thermalExpansion: { value: 9.0, unit: "µm/m·°C" },
    specificHeat: { value: 290, unit: "J/kg·°C" },
    maxServiceTemp: { value: 280, unit: "°C" },
    chemicalComposition: [
      { element: "Zr", percentage: "41.2%" },
      { element: "Be", percentage: "22.5%" },
      { element: "Ti", percentage: "13.8%" },
      { element: "Cu", percentage: "12.5%" },
      { element: "Ni", percentage: "10.0%" }
    ],
    heatTreatment: ["Stress relief below Tg at 250°C"],
    manufacturingMethods: ["Suction Casting", "Injection Molding", "Precision Grinding"],
    machinabilityIndex: 40,
    weldability: "Non-weldable",
    applications: ["Armor piercing penetrators", "Premium sporting goods", "Precision micro-gears", "Watch cases"],
    corrosionResistance: "Excellent",
    costLevel: "Very High",
    references: ["ASTM E18"],
    researchPapers: [
      {
        title: "Deformation and fracture of Zr-based Vitreloy 1 bulk metallic glass",
        author: "Peker, A. and Johnson, W. L.",
        journal: "Applied Physics Letters",
        year: 2018,
        doi: "10.1063/1.110111"
      }
    ]
  },
  {
    id: "MAT-EXT-004",
    name: "Al-SiC MMC (40% SiC)",
    class: "Metal Matrix Composites",
    description: "Aluminum matrix composite reinforced with 40 vol% Silicon Carbide particulates, providing high thermal conductivity and low thermal expansion.",
    crystalStructure: "FCC Matrix + Hexagonal Reinforcements",
    density: { value: 2.95, unit: "g/cm³" },
    meltingPoint: { value: 580, unit: "°C" },
    yieldStrength: { value: 410, unit: "MPa" },
    ultimateStrength: { value: 520, unit: "MPa" },
    elasticModulus: { value: 145, unit: "GPa" },
    poissonsRatio: 0.30,
    elongation: { value: 1.5, unit: "%" },
    hardness: { value: "115", scale: "HB" },
    thermalConductivity: { value: 160.0, unit: "W/m·K" },
    thermalExpansion: { value: 8.5, unit: "µm/m·°C" },
    specificHeat: { value: 820, unit: "J/kg·°C" },
    maxServiceTemp: { value: 350, unit: "°C" },
    chemicalComposition: [
      { element: "Al", percentage: "60.0%" },
      { element: "SiC", percentage: "40.0%" }
    ],
    heatTreatment: ["T6 Aged"],
    manufacturingMethods: ["Powder Metallurgy", "Stir Casting", "Diamond Tool Machining"],
    machinabilityIndex: 15,
    weldability: "Difficult",
    applications: ["Electronic packaging heat sinks", "Laser mirrors", "Brake rotors", "Aerospace structural members"],
    corrosionResistance: "High",
    costLevel: "High",
    references: ["ASTM D3552"],
    researchPapers: [
      {
        title: "Thermal expansion behaviour of Al-SiC metal matrix composites",
        author: "Elomari, S. et al.",
        journal: "Materials Science and Technology",
        year: 2020,
        doi: "10.1179/026708320X15891"
      }
    ]
  },
  {
    id: "MAT-EXT-005",
    name: "SiC-SiC Ceramic Matrix Composite",
    class: "Ceramic Matrix Composites",
    description: "Silicon Carbide fiber-reinforced Silicon Carbide matrix composite designed for ultra-high temperature structural service in aerospace turbine cores.",
    crystalStructure: "Hexagonal fibers in cubic matrix",
    density: { value: 2.8, unit: "g/cm³" },
    meltingPoint: { value: 1650, unit: "°C" },
    yieldStrength: { value: 310, unit: "MPa" },
    ultimateStrength: { value: 450, unit: "MPa" },
    elasticModulus: { value: 220, unit: "GPa" },
    poissonsRatio: 0.17,
    elongation: { value: 0.6, unit: "%" },
    hardness: { value: "9.2", scale: "GPa" },
    thermalConductivity: { value: 22.0, unit: "W/m·K" },
    thermalExpansion: { value: 4.2, unit: "µm/m·°C" },
    specificHeat: { value: 950, unit: "J/kg·°C" },
    maxServiceTemp: { value: 1400, unit: "°C" },
    chemicalComposition: [
      { element: "Si", percentage: "50.0%" },
      { element: "C", percentage: "50.0%" }
    ],
    heatTreatment: ["Chemical Vapor Infiltration (CVI)"],
    manufacturingMethods: ["Slurry Infiltration", "Chemical Vapor Infiltration", "Laser Machining"],
    machinabilityIndex: 5,
    weldability: "Non-weldable",
    applications: ["Jet engine combustor liners", "High-pressure turbine shrouds", "Nozzle guide vanes"],
    corrosionResistance: "Excellent",
    costLevel: "Very High",
    references: ["MIL-HDBK-17-5"],
    researchPapers: [
      {
        title: "Next generation SiC-SiC ceramic matrix composites for aerospace propulsion",
        author: "Naslain, R.",
        journal: "International Journal of Applied Ceramic Technology",
        year: 2019,
        doi: "10.1111/j.1744-7402.2019.01258.x"
      }
    ]
  },
  {
    id: "MAT-EXT-006",
    name: "AISI 52100 Bearing Steel",
    class: "Bearing Steels",
    description: "High-carbon chromium alloy steel featuring exceptional wear resistance, hardness, and high contact fatigue strength.",
    crystalStructure: "Tempered Martensite + Carbides",
    density: { value: 7.81, unit: "g/cm³" },
    meltingPoint: { value: 1425, unit: "°C" },
    yieldStrength: { value: 1700, unit: "MPa" },
    ultimateStrength: { value: 2030, unit: "MPa" },
    elasticModulus: { value: 210, unit: "GPa" },
    poissonsRatio: 0.30,
    elongation: { value: 5, unit: "%" },
    hardness: { value: "62", scale: "HRC" },
    thermalConductivity: { value: 42.6, unit: "W/m·K" },
    thermalExpansion: { value: 11.9, unit: "µm/m·°C" },
    specificHeat: { value: 475, unit: "J/kg·°C" },
    maxServiceTemp: { value: 180, unit: "°C" },
    chemicalComposition: [
      { element: "Fe", percentage: "97.0%" },
      { element: "Cr", percentage: "1.5%" },
      { element: "C", percentage: "1.0%" },
      { element: "Mn", percentage: "0.35%" },
      { element: "Si", percentage: "0.25%" }
    ],
    heatTreatment: ["Spheroidizing", "Oil Quench from 850°C", "Tempered at 160°C"],
    manufacturingMethods: ["Electric Arc Furnace", "Hot Forging", "Precision Centerless Grinding"],
    machinabilityIndex: 40,
    weldability: "Difficult",
    applications: ["Ball bearings", "Roller bearings", "Cams", "Precision shafts", "High pressure pumps"],
    corrosionResistance: "Low",
    costLevel: "Medium",
    references: ["ASTM A295"],
    researchPapers: [
      {
        title: "Contact fatigue characteristics and martensitic transformation in 52100 bearing steels",
        author: "Bhadeshia, H. K. D. H.",
        journal: "Materials Science and Technology",
        year: 2018,
        doi: "10.1179/174328409X433"
      }
    ]
  },
  {
    id: "MAT-EXT-007",
    name: "AISI 9260 Spring Steel",
    class: "Spring Steels",
    description: "Silicon-manganese spring steel with excellent elastic limit, fatigue strength, and high yield strength ratio.",
    crystalStructure: "Tempered Martensite",
    density: { value: 7.85, unit: "g/cm³" },
    meltingPoint: { value: 1420, unit: "°C" },
    yieldStrength: { value: 1380, unit: "MPa" },
    ultimateStrength: { value: 1540, unit: "MPa" },
    elasticModulus: { value: 200, unit: "GPa" },
    poissonsRatio: 0.29,
    elongation: { value: 8, unit: "%" },
    hardness: { value: "48", scale: "HRC" },
    thermalConductivity: { value: 38.0, unit: "W/m·K" },
    thermalExpansion: { value: 11.5, unit: "µm/m·°C" },
    specificHeat: { value: 480, unit: "J/kg·°C" },
    maxServiceTemp: { value: 220, unit: "°C" },
    chemicalComposition: [
      { element: "Fe", percentage: "96.5%" },
      { element: "Si", percentage: "2.0%" },
      { element: "Mn", percentage: "0.85%" },
      { element: "C", percentage: "0.60%" }
    ],
    heatTreatment: ["Oil quenched from 860°C", "Tempered at 430°C"],
    manufacturingMethods: ["Hot Rolling", "Coiling", "Shot Peening"],
    machinabilityIndex: 45,
    weldability: "Fair",
    applications: ["Coil springs", "Leaf springs", "Torsion bars", "High tensile fasteners"],
    corrosionResistance: "Low",
    costLevel: "Low",
    references: ["ASTM A29"],
    researchPapers: [
      {
        title: "Fatigue failure and shot peening effects on 9260 silicon-manganese spring steel",
        author: "Torres, J. et al.",
        journal: "Fatigue & Fracture of Engineering Materials & Structures",
        year: 2021,
        doi: "10.1111/ffe.1345"
      }
    ]
  },
  {
    id: "MAT-EXT-008",
    name: "PEEK (Polyetheretherketone)",
    class: "Engineering Plastics",
    description: "High performance engineering thermoplastic known for high mechanical strength, thermal stability, chemical resistance, and flame retardancy.",
    crystalStructure: "Semi-crystalline linear polymer",
    density: { value: 1.32, unit: "g/cm³" },
    meltingPoint: { value: 343, unit: "°C" },
    yieldStrength: { value: 100, unit: "MPa" },
    ultimateStrength: { value: 100, unit: "MPa" },
    elasticModulus: { value: 4.1, unit: "GPa" },
    poissonsRatio: 0.40,
    elongation: { value: 15, unit: "%" },
    hardness: { value: "85", scale: "Shore D" },
    thermalConductivity: { value: 0.25, unit: "W/m·K" },
    thermalExpansion: { value: 47.0, unit: "µm/m·°C" },
    specificHeat: { value: 1340, unit: "J/kg·°C" },
    maxServiceTemp: { value: 250, unit: "°C" },
    chemicalComposition: [
      { element: "Carbon", percentage: "76.0%" },
      { element: "Oxygen", percentage: "18.0%" },
      { element: "Hydrogen", percentage: "6.0%" }
    ],
    heatTreatment: ["Post-extrusion Annealing at 200°C"],
    manufacturingMethods: ["Injection Molding", "CNC Turning", "3D Printing (FDM)"],
    machinabilityIndex: 80,
    weldability: "Excellent",
    applications: ["Aircraft structural brackets", "Subsea pump wear rings", "Medical spinal cages", "Automotive sensor bodies"],
    corrosionResistance: "Excellent",
    costLevel: "High",
    references: ["ASTM D638"],
    researchPapers: [
      {
        title: "A review of high performance PEEK in aerospace and medical domains",
        author: "Kurtz, S. M.",
        journal: "Biomaterials",
        year: 2018,
        doi: "10.1016/j.biomaterials.2018.02.04"
      }
    ]
  },
  {
    id: "MAT-EXT-009",
    name: "Zircaloy-4 (UNS R60804)",
    class: "Zirconium Alloys",
    description: "Nuclear grade Zirconium-Tin alloy designed for pressurized water reactor fuel cladding, offering ultra-low thermal neutron cross-section and water corrosion resistance.",
    crystalStructure: "HCP (Alpha Phase)",
    density: { value: 6.56, unit: "g/cm³" },
    meltingPoint: { value: 1850, unit: "°C" },
    yieldStrength: { value: 380, unit: "MPa" },
    ultimateStrength: { value: 510, unit: "MPa" },
    elasticModulus: { value: 99, unit: "GPa" },
    poissonsRatio: 0.37,
    elongation: { value: 20, unit: "%" },
    hardness: { value: "185", scale: "HB" },
    thermalConductivity: { value: 21.5, unit: "W/m·K" },
    thermalExpansion: { value: 6.5, unit: "µm/m·°C" },
    specificHeat: { value: 285, unit: "J/kg·°C" },
    maxServiceTemp: { value: 400, unit: "°C" },
    chemicalComposition: [
      { element: "Zr", percentage: "98.2%" },
      { element: "Sn", percentage: "1.5%" },
      { element: "Fe", percentage: "0.2%" },
      { element: "Cr", percentage: "0.1%" },
      { element: "O", percentage: "0.12%" }
    ],
    heatTreatment: ["Alpha Annealing at 680°C"],
    manufacturingMethods: ["Vacuum Arc Remelting", "Cold Tube Reducing", "GTAW Welding"],
    machinabilityIndex: 35,
    weldability: "Good",
    applications: ["Nuclear reactor fuel cladding", "Core grid structures", "Chemical processing pressure tubes"],
    corrosionResistance: "Excellent",
    costLevel: "Very High",
    references: ["ASTM B351", "UNS R60804"],
    researchPapers: [
      {
        title: "Corrosion and hydriding behavior of Zircaloy-4 in high temperature water",
        author: "Franklin, D. G. et al.",
        journal: "Journal of Nuclear Materials",
        year: 2020,
        doi: "10.1016/j.jnucmat.2020.152110"
      }
    ]
  },
  {
    id: "MAT-EXT-010",
    name: "AISI H13 Tool Steel",
    class: "Tool Steels",
    description: "Chromium-Molybdenum-Vanadium hot-work tool steel featuring excellent thermal shock resistance, red hardness, and resistance to heat checking.",
    crystalStructure: "Tempered Martensite",
    density: { value: 7.80, unit: "g/cm³" },
    meltingPoint: { value: 1427, unit: "°C" },
    yieldStrength: { value: 1650, unit: "MPa" },
    ultimateStrength: { value: 1990, unit: "MPa" },
    elasticModulus: { value: 210, unit: "GPa" },
    poissonsRatio: 0.30,
    elongation: { value: 9, unit: "%" },
    hardness: { value: "52", scale: "HRC" },
    thermalConductivity: { value: 28.6, unit: "W/m·K" },
    thermalExpansion: { value: 10.4, unit: "µm/m·°C" },
    specificHeat: { value: 460, unit: "J/kg·°C" },
    maxServiceTemp: { value: 600, unit: "°C" },
    chemicalComposition: [
      { element: "Fe", percentage: "90.5%" },
      { element: "Cr", percentage: "5.25%" },
      { element: "Mo", percentage: "1.4%" },
      { element: "V", percentage: "1.0%" },
      { element: "Si", percentage: "1.0%" },
      { element: "C", percentage: "0.39%" }
    ],
    heatTreatment: ["Hardening at 1020°C", "Double Tempering at 550°C"],
    manufacturingMethods: ["Electro-Slag Remelting", "Hot Die Forging", "CNC Milling"],
    machinabilityIndex: 50,
    weldability: "Difficult",
    applications: ["Die casting dies", "Extrusion tooling", "Hot forging dies", "Plastic injection molds"],
    corrosionResistance: "Moderate",
    costLevel: "Medium",
    references: ["ASTM A681"],
    researchPapers: [
      {
        title: "Thermal fatigue and microstructural evaluation of H13 tool steel",
        author: "Grum, J. et al.",
        journal: "Materials Science and Engineering: A",
        year: 2019,
        doi: "10.1016/j.msea.2019.03.045"
      }
    ]
  }
];

export const baseEnriched = [...(MATERIALS_DATABASE_JSON as any[]), ...EXTRA_BASE_MATERIALS].map(enrichMaterial);

baseEnriched.forEach((m) => {
  m.class = mapToPristineCategory(m.name, m.class);
});

// Create initial database with ONLY the 269 core base materials
export const MATERIALS_DATABASE: Material[] = [...baseEnriched];
