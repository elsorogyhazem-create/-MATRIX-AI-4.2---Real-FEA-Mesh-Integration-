/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Materials Type Definitions
 *
 * Sprint 2 / Task 1 (V4.2) deliverable. Pure interfaces and types only —
 * no data, no business logic. This is the type-contract layer of the
 * three-layer materials architecture:
 *   1. Types (this file)          — interfaces/types/enums
 *   2. Data layer (../data)       — loading, repository access
 *   3. Business rules (../lib)    — enrichment, classification, tempers
 *
 * All type shapes below are unchanged from the pre-split module.
 */

export interface ChemicalElement {
  element: string;
  percentage: string;
}

export interface MaterialProperty {
  value: number;
  unit: string;
  condition?: string;
  standard?: string;
}

export interface Material {
  id: string;
  name: string;
  class: string; // The category name
  description: string;
  aliases?: string[];
  keywords?: string[];
  standards?: string[];
  
  // Physical
  density: MaterialProperty;
  meltingPoint: MaterialProperty;
  crystalStructure: string;
  
  // Mechanical
  yieldStrength: MaterialProperty;
  ultimateStrength: MaterialProperty;
  elasticModulus: MaterialProperty;
  poissonsRatio: number;
  elongation: MaterialProperty;
  hardness: { value: string; scale: string };
  
  // Thermal
  thermalConductivity: MaterialProperty;
  thermalExpansion: MaterialProperty;
  specificHeat: MaterialProperty;
  maxServiceTemp: MaterialProperty;

  // Electrical (Enterprise Addition)
  electricalResistivity?: MaterialProperty;
  electricalConductivity?: MaterialProperty;
  
  // Composition
  chemicalComposition: ChemicalElement[];
  
  // Processing & Manufacturing
  heatTreatment: string[];
  manufacturingMethods: string[];
  machinabilityIndex: number; // 0 to 100
  weldability: "Excellent" | "Good" | "Fair" | "Difficult" | "Non-weldable";
  
  // Applications
  applications: string[];
  
  // SWOT / Trade-offs
  strengths: string[]; // Maps to Advantages
  weaknesses: string[]; // Maps to Limitations
  advantages?: string[]; // Alias for strengths
  limitations?: string[]; // Alias for weaknesses
  corrosionResistance: "Excellent" | "High" | "Moderate" | "Low";
  costLevel: "Very High" | "High" | "Medium" | "Low";
  
  // Phase 2 - Advanced Properties
  fatigueLimit?: MaterialProperty;
  fractureToughness?: MaterialProperty;
  wearResistance?: "Excellent" | "High" | "Moderate" | "Low";
  oxidationResistance?: "Excellent" | "High" | "Moderate" | "Low";
  hydrogenEmbrittlement?: "Highly Susceptible" | "Moderately Susceptible" | "Resistant";
  surfaceTreatment?: string;
  
  // Citations & Publications
  references: string[];
  researchPapers: { title: string; author: string; journal: string; year: number; doi: string }[];
}

export interface RequirementInput {
  maxTemp: number;         // °C
  yieldStrength: number;   // MPa
  density: number;         // g/cm³ (maximum allowed)
  corrosionResistance: "Low" | "Moderate" | "High" | "Excellent";
  costLevel: "Low" | "Medium" | "High" | "Very High";
  manufacturingMethod: string;
}

export interface RecommendationResult {
  material: Material;
  score: number;
  advantages: string[];
  limitations: string[];
  reasoning: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  reasoningStep?: string[]; // Collapsible scientific reasoning thoughts
}
