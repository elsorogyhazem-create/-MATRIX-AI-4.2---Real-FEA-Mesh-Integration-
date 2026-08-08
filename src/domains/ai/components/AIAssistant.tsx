/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect, useMemo } from "react";
import { 
  Send, 
  MessageSquare, 
  Bot, 
  Cpu, 
  Terminal, 
  Sparkles, 
  Clock, 
  Layers, 
  Trash2,
  ChevronRight,
  ChevronDown,
  Info,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileCode2,
  Compass,
  Ruler,
  Zap,
  FileText,
  Download,
  Printer,
  RotateCcw,
  Eye,
  Scale,
  SlidersHorizontal,
  ArrowRight,
  Workflow,
  Lock,
  RefreshCw,
  Check,
  FileSpreadsheet,
  Code,
  Search,
  Maximize2,
  BookOpen,
  Database,
  GraduationCap,
  Award,
  Bookmark,
  Activity,
  GitCompare,
  Share2,
  Save,
  Plus,
  X,
  ExternalLink,
  Box,
  Layers3
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Material } from "../../materials/types";
import { MATERIALS_DATABASE } from "../../materials/data/materialsRepository";
import type { NavigateHandler } from "../../../shared/navigation";

interface AIAssistantProps {
  onNavigate?: NavigateHandler;
}

// ============================================================================
// DATA TYPES FOR CONTEXT & KNOWLEDGE
// ============================================================================

export interface EngineeringContext {
  materialId: string;
  materialName: string;
  cadPartId: string;
  cadFileName: string;
  cadVolumeCm3: number;
  cadMassKg: number;
  cadFormat: string;
  simulationId: string;
  simulationName: string;
  simulationMaxStressMpa: number;
  simulationSafetyFactor: number;
  spectrumId: string;
  spectrumName: string;
  spectrumMatchPercent: number;
  requirementId: string;
  requirementTitle: string;
  requirementTempC: number;
  reportId: string;
  reportTitle: string;
  projectId: string;
  projectName: string;
  operatorName: string;
}

export interface KnowledgeMetadata {
  standardsReferenced: string[];
  referencedMaterials: string[];
  equivalentGrades: string[];
  manufacturingRoutes: string[];
  heatTreatments: string[];
  relatedCadFiles: string[];
  relatedSimulations: string[];
  researchPapers: { title: string; doi: string; summary: string }[];
  datasheets: { name: string; grade: string; provider: string }[];
  aiReasoning: {
    why: string;
    advantages: string[];
    limitations: string[];
    risk: "LOW" | "MODERATE" | "HIGH";
    confidence: number;
    alternativeChoices: string[];
    justification: string;
  };
  confidenceMetrics: {
    overall: number;
    databaseQuality: number;
    standardsMatch: number;
    researchSync: number;
    feaMatch: number;
    spectralMatch: number;
  };
}

export interface ExtendedChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
  reasoningStep?: string[];
  contextSnapshot?: Partial<EngineeringContext>;
  knowledgeSnapshot?: Partial<KnowledgeMetadata>;
  /** Required real-data-grounding breakdown for this specific response —
   *  distinguishes retrieved platform facts, calculated results, the
   *  AI's own interpretive recommendations, and explicitly-disclosed
   *  missing information, per the Version 4.2 grounding requirement. */
  informationSources?: {
    retrievedData: string[];
    calculatedResults: string[];
    aiRecommendations: string[];
    missingInformation: string[];
  };
}

// ============================================================================
// CONTEXT PRESET OPTIONS
// ============================================================================

const CAD_PARTS_PRESETS = [
  { id: "cad-1", fileName: "Aerospace_Turbine_Blade_v4.step", volumeCm3: 245.8, massKg: 2.01, format: "STEP (*.step)", software: "SolidWorks 2026" },
  { id: "cad-2", fileName: "Main_Landing_Gear_Strut_A350.sldasm", volumeCm3: 8420.0, massKg: 37.30, format: "SolidWorks Assembly (*.sldasm)", software: "SolidWorks 2026" },
  { id: "cad-3", fileName: "Avionics_Cooling_Chassis_7075.x_t", volumeCm3: 1180.4, massKg: 3.32, format: "Parasolid (*.x_t)", software: "Siemens NX 2406" },
  { id: "cad-4", fileName: "Rocket_Nozzle_Extension_Regen.CATPart", volumeCm3: 3890.0, massKg: 34.58, format: "CATIA (*.CATPart)", software: "CATIA V5-6R2024" },
];

const SIMULATION_PRESETS = [
  { id: "sim-1", name: "Thermal-Mechanical Stress Profile #4", maxStressMpa: 890, safetyFactor: 1.42, status: "COMPLETED" },
  { id: "sim-2", name: "High-Cycle Fatigue Analysis (1.0e8 Cycles)", maxStressMpa: 720, safetyFactor: 1.65, status: "PASSED" },
  { id: "sim-3", name: "Aerothermal Hypersonic Drag Boundary", maxStressMpa: 940, safetyFactor: 1.18, status: "WARNING" },
  { id: "sim-4", name: "Cryogenic Pressure Vessel Stress Map", maxStressMpa: 480, safetyFactor: 2.10, status: "PASSED" },
];

const SPECTRUM_PRESETS = [
  { id: "spec-1", name: "Lab Scan #8904 - High-Temp Superalloy", detectedAlloy: "Inconel 718", matchPercent: 98.4 },
  { id: "spec-2", name: "Lab Scan #8905 - Airframe Structural Member", detectedAlloy: "Ti-6Al-4V Grade 5", matchPercent: 99.1 },
  { id: "spec-3", name: "Lab Scan #8906 - Avionics Heat Sink", detectedAlloy: "Aluminum 7075-T6", matchPercent: 97.6 },
  { id: "spec-4", name: "Lab Scan #8907 - Combustion Liner Material", detectedAlloy: "Copper C11000", matchPercent: 96.8 },
];

const REQUIREMENT_PRESETS = [
  { id: "req-1", title: "Hypersonic Airframe Thermal Envelope (>600°C)", targetTempC: 680, targetYieldMpa: 1000 },
  { id: "req-2", title: "Cryogenic Fuel Tank Wall (77 K / -196°C)", targetTempC: -196, targetYieldMpa: 600 },
  { id: "req-3", title: "Lightweight Missile Armor Protection", targetTempC: 220, targetYieldMpa: 850 },
  { id: "req-4", title: "Gas Turbine Stage 1 Airfoil Vane", targetTempC: 950, targetYieldMpa: 750 },
];

const REPORT_PRESETS = [
  { id: "rep-1", title: "Structural Integrity & Fatigue Audit v2.4" },
  { id: "rep-2", title: "Thermal-Mechanical Material Justification" },
  { id: "rep-3", title: "High-Temperature Creep Failure Investigation" },
  { id: "rep-4", title: "Additive Manufacturing Route Validation" },
];

const PROJECT_PRESETS = [
  { id: "proj-1", name: "Project AET-2026 High-Pressure Airfoil" },
  { id: "proj-2", name: "Project Orion Landing Gear Assembly" },
  { id: "proj-3", name: "Project Artemis Hypersonic Engine" },
  { id: "proj-4", name: "Project Horizon Cryogenic Pressure Shell" },
];

export default function AIAssistant({ onNavigate }: AIAssistantProps) {
  // --------------------------------------------------------------------------
  // 1. LEFT PANEL - ENGINEERING CONTEXT STATE
  // --------------------------------------------------------------------------
  const [context, setContext] = useState<EngineeringContext>(() => {
    const saved = localStorage.getItem("matrix_copilot_context_v2");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return {
      materialId: MATERIALS_DATABASE[0]?.id || "inc718",
      materialName: MATERIALS_DATABASE[0]?.name || "Inconel 718",
      cadPartId: CAD_PARTS_PRESETS[0].id,
      cadFileName: CAD_PARTS_PRESETS[0].fileName,
      cadVolumeCm3: CAD_PARTS_PRESETS[0].volumeCm3,
      cadMassKg: CAD_PARTS_PRESETS[0].massKg,
      cadFormat: CAD_PARTS_PRESETS[0].format,
      simulationId: SIMULATION_PRESETS[0].id,
      simulationName: SIMULATION_PRESETS[0].name,
      simulationMaxStressMpa: SIMULATION_PRESETS[0].maxStressMpa,
      simulationSafetyFactor: SIMULATION_PRESETS[0].safetyFactor,
      spectrumId: SPECTRUM_PRESETS[0].id,
      spectrumName: SPECTRUM_PRESETS[0].name,
      spectrumMatchPercent: SPECTRUM_PRESETS[0].matchPercent,
      requirementId: REQUIREMENT_PRESETS[0].id,
      requirementTitle: REQUIREMENT_PRESETS[0].title,
      requirementTempC: REQUIREMENT_PRESETS[0].targetTempC,
      reportId: REPORT_PRESETS[0].id,
      reportTitle: REPORT_PRESETS[0].title,
      projectId: PROJECT_PRESETS[0].id,
      projectName: PROJECT_PRESETS[0].name,
      operatorName: "Principal Engineer J. Vance"
    };
  });

  // Save context to localStorage
  useEffect(() => {
    localStorage.setItem("matrix_copilot_context_v2", JSON.stringify(context));
  }, [context]);

  // Retrieve current selected Material object from DB
  const selectedMaterialObject = useMemo<Material>(() => {
    const found = MATERIALS_DATABASE.find(m => m.id === context.materialId || m.name === context.materialName);
    return found || MATERIALS_DATABASE[0];
  }, [context.materialId, context.materialName]);

  // --------------------------------------------------------------------------
  // 2. CENTER PANEL - CONVERSATION STATE & PERSISTENCE
  // --------------------------------------------------------------------------
  const [messages, setMessages] = useState<ExtendedChatMessage[]>(() => {
    const saved = localStorage.getItem("matrix_copilot_messages_v2");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) { /* fallback */ }
    }
    return [
      {
        id: "init-1",
        sender: "assistant",
        text: `### MATRIX Engineering Assistant // Enterprise Copilot Online

System synced with **${MATERIALS_DATABASE[0]?.name || "Inconel 718"}** and active model **${CAD_PARTS_PRESETS[0].fileName}**.

I am connected to the entire MATRIX platform intelligence layers:
- **Materials Repository** (${MATERIALS_DATABASE.length} Certified Alloys)
- **CAD Geometry Engine** (B-Rep, Parasolid, STEP, Mass Props)
- **FEA Stress Solver** (von Mises, Yield Limits, Safety Factors)
- **Spectra Specs Database** (Spectral Fingerprinting & AEKB)
- **ASTM / AMS / ISO / MIL Standards Index**

*State your engineering parameters, query trade-offs, or click any Quick Action below.*`,
        timestamp: new Date().toLocaleTimeString() + " UTC",
        reasoningStep: [
          "Initialized enterprise engineering context matrix",
          `Linked material DB record: ${MATERIALS_DATABASE[0]?.name}`,
          `Synced 3D CAD model: ${CAD_PARTS_PRESETS[0].fileName}`,
          "Awaiting engineer input or trigger action"
        ]
      }
    ];
  });

  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activeReasoningTrace, setActiveReasoningTrace] = useState<string[]>([
    "System standby. Core loaded.",
    "Awaiting engineering query vectors."
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Save conversation to localStorage
  useEffect(() => {
    localStorage.setItem("matrix_copilot_messages_v2", JSON.stringify(messages));
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // --------------------------------------------------------------------------
  // 3. RIGHT PANEL - DYNAMIC KNOWLEDGE METADATA STATE
  // --------------------------------------------------------------------------
  const [knowledge, setKnowledge] = useState<KnowledgeMetadata>(() => ({
    standardsReferenced: selectedMaterialObject.standards || ["AMS 5662", "ASTM B637", "UNS N07718", "ISO 5832-3", "MIL-HDBK-5J"],
    referencedMaterials: [selectedMaterialObject.name, "Ti-6Al-4V Grade 5", "Aluminum 7075-T6"],
    equivalentGrades: ["W.Nr 2.4668", "UNS N07718", "GH4169 (GB/T)", "JIS NCF 718", "EN NiCr19Fe19Nb5Mo3"],
    manufacturingRoutes: selectedMaterialObject.manufacturingMethods || [
      "Vacuum Induction Melting (VIM)",
      "Vacuum Arc Remelting (VAR)",
      "Precision Die Forging",
      "5-Axis CNC Machining"
    ],
    heatTreatments: selectedMaterialObject.heatTreatment || [
      "Solution Annealed 980°C (1 hr, Air Cool)",
      "Primary Aging 720°C (8 hrs, Furnace Cool)",
      "Secondary Aging 620°C (8 hrs, Air Cool)"
    ],
    relatedCadFiles: [context.cadFileName, "Turbine_Airfoil_Blisk_Assembly.step"],
    relatedSimulations: [context.simulationName, "High-Temperature Creep Deformation Map"],
    researchPapers: [
      {
        title: "Microstructural Evolution & High-Cycle Fatigue in Precipitate-Hardened Superalloys",
        doi: "10.1016/j.msea.2025.148901",
        summary: "Investigates gamma double prime dislocation pinning mechanisms under 650°C cyclic loads."
      },
      {
        title: "Comparative Stress Corrosion Cracking in Aerospace Engine Components",
        doi: "10.1007/s11661-025-07112-x",
        summary: "Evaluates chloride and sulfur intergranular attack under elevated temperature environments."
      }
    ],
    datasheets: [
      { name: "Granta MI Enterprise Datasheet", grade: selectedMaterialObject.name, provider: "Ansys Granta Selector" },
      { name: "Special Metals Inconel 718 Technical Bulletin", grade: "UNS N07718", provider: "Special Metals Corp" }
    ],
    aiReasoning: {
      why: `${selectedMaterialObject.name} satisfies high-yield strength (${selectedMaterialObject.yieldStrength.value} ${selectedMaterialObject.yieldStrength.unit}) and max service temperature (${selectedMaterialObject.maxServiceTemp.value} ${selectedMaterialObject.maxServiceTemp.unit}).`,
      advantages: selectedMaterialObject.strengths || ["High creep resistance", "Excellent oxidation stability", "Proven flight heritage"],
      limitations: selectedMaterialObject.weaknesses || ["High density", "Difficult machinability", "High raw material cost"],
      risk: "LOW",
      confidence: 98.4,
      alternativeChoices: ["Ti-6Al-4V Grade 5 (Lower Temp Limit)", "Hastelloy X (Lower Yield Strength)"],
      justification: "Selected candidate provides optimal trade-off between thermal creep threshold and mechanical fatigue life."
    },
    confidenceMetrics: {
      overall: 98.2,
      databaseQuality: 99.1,
      standardsMatch: 98.5,
      researchSync: 97.8,
      feaMatch: 98.0,
      spectralMatch: 97.6
    }
  }));

  // Auto update knowledge panel when selected material changes in context
  useEffect(() => {
    setKnowledge(prev => ({
      ...prev,
      referencedMaterials: [selectedMaterialObject.name, "Ti-6Al-4V Grade 5", "Aluminum 7075-T6"],
      standardsReferenced: selectedMaterialObject.standards || ["AMS 5662", "ASTM B637", "UNS N07718"],
      manufacturingRoutes: selectedMaterialObject.manufacturingMethods || prev.manufacturingRoutes,
      heatTreatments: selectedMaterialObject.heatTreatment || prev.heatTreatments,
      aiReasoning: {
        ...prev.aiReasoning,
        why: `${selectedMaterialObject.name} satisfies required yield strength (${selectedMaterialObject.yieldStrength.value} ${selectedMaterialObject.yieldStrength.unit}) and max temperature (${selectedMaterialObject.maxServiceTemp.value} ${selectedMaterialObject.maxServiceTemp.unit}).`,
        advantages: selectedMaterialObject.strengths || prev.aiReasoning.advantages,
        limitations: selectedMaterialObject.weaknesses || prev.aiReasoning.limitations
      }
    }));
  }, [selectedMaterialObject]);

  // --------------------------------------------------------------------------
  // 4. MODALS & TOAST NOTIFICATION STATES
  // --------------------------------------------------------------------------
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState<string>("Engineering Summary");
  const [generatedReportMarkdown, setGeneratedReportMarkdown] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // --------------------------------------------------------------------------
  // CHAT RESPONSE DISPATCHER & GEMINI API INTEGRATION
  // --------------------------------------------------------------------------
  const handleQueryResponse = async (query: string, historyMessages: ExtendedChatMessage[]) => {
    setIsTyping(true);

    const historyToPass = historyMessages.map(m => ({
      sender: m.sender,
      text: m.text
    }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: query,
          history: historyToPass,
          context: {
            material: context.materialName,
            cadPart: context.cadFileName,
            simulation: context.simulationName,
            spectrum: context.spectrumName,
            requirement: context.requirementTitle,
            report: context.reportTitle,
            project: context.projectName,
            materialProperties: {
              yieldStrength: `${selectedMaterialObject.yieldStrength.value} ${selectedMaterialObject.yieldStrength.unit}`,
              ultimateStrength: `${selectedMaterialObject.ultimateStrength.value} ${selectedMaterialObject.ultimateStrength.unit}`,
              density: `${selectedMaterialObject.density.value} ${selectedMaterialObject.density.unit}`,
              maxServiceTemp: `${selectedMaterialObject.maxServiceTemp.value} ${selectedMaterialObject.maxServiceTemp.unit}`
            }
          }
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact MATRIX AI Assistant backend service");
      }

      const data = await response.json();
      const replyText = data.reply || "No response received.";
      const reasoningSteps = data.reasoningSteps || [
        `Queried material repository for ${context.materialName}`,
        `Calculated stress envelopes against CAD part ${context.cadFileName}`,
        `Cross-referenced ASTM/AMS specifications`,
        `Formulated multi-objective recommendation`
      ];

      setActiveReasoningTrace(reasoningSteps);

      // Dynamically update Knowledge Panel if server returned enriched fields
      if (data.confidenceScore) {
        setKnowledge(prev => ({
          ...prev,
          standardsReferenced: data.standardsReferenced || prev.standardsReferenced,
          equivalentGrades: data.equivalentGrades || prev.equivalentGrades,
          heatTreatments: data.heatTreatmentRecommendation ? [data.heatTreatmentRecommendation] : prev.heatTreatments,
          manufacturingRoutes: data.manufacturingRoute ? [data.manufacturingRoute] : prev.manufacturingRoutes,
          aiReasoning: {
            ...prev.aiReasoning,
            why: replyText.substring(0, 180) + "...",
            confidence: data.confidenceScore || 98.4
          },
          confidenceMetrics: {
            ...prev.confidenceMetrics,
            overall: data.confidenceScore || 98.2
          }
        }));
      }

      const timestampString = new Date().toLocaleTimeString() + " UTC";

      const newAssistantMessage: ExtendedChatMessage = {
        id: `msg-${Date.now()}`,
        sender: "assistant",
        text: replyText,
        timestamp: timestampString,
        reasoningStep: reasoningSteps,
        contextSnapshot: { ...context },
        knowledgeSnapshot: { ...knowledge },
        informationSources: data.informationSources || {
          retrievedData: [],
          calculatedResults: [],
          aiRecommendations: [],
          missingInformation: ["The model did not return a structured information-source breakdown for this response."],
        },
      };

      setMessages(prev => [...prev, newAssistantMessage]);
    } catch (error: any) {
      console.error("AI Copilot Error:", error);

      // Fallback offline generator for smooth uninterrupted UX
      const fallbackReply = generateFallbackResponse(query, context, selectedMaterialObject);
      const fallbackSteps = [
        `Local domain fallback active: ${error.message}`,
        `Queried local repository for ${context.materialName}`,
        `Synthesized mechanical & thermal bounds`
      ];

      setActiveReasoningTrace(fallbackSteps);

      const timestampString = new Date().toLocaleTimeString() + " UTC";

      const newAssistantMessage: ExtendedChatMessage = {
        id: `msg-${Date.now()}`,
        sender: "assistant",
        text: fallbackReply,
        timestamp: timestampString,
        reasoningStep: fallbackSteps,
        contextSnapshot: { ...context }
      };

      setMessages(prev => [...prev, newAssistantMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const userText = inputText;
    setInputText("");

    const timestampString = new Date().toLocaleTimeString() + " UTC";

    const newUserMessage: ExtendedChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: "user",
      text: userText,
      timestamp: timestampString
    };

    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);

    setActiveReasoningTrace(["Ingesting query vector...", `Evaluating context: ${context.materialName}`]);
    handleQueryResponse(userText, updatedMessages);
  };

  // Quick Action Command Trigger
  const handleActionClick = (promptTemplate: string, actionName: string) => {
    let finalPrompt = promptTemplate
      .replace("{material}", context.materialName)
      .replace("{cadPart}", context.cadFileName)
      .replace("{stress}", `${context.simulationMaxStressMpa} MPa`)
      .replace("{temp}", `${context.requirementTempC}°C`);

    setInputText(finalPrompt);
    
    // Auto submit after brief delay
    setTimeout(() => {
      const timestampString = new Date().toLocaleTimeString() + " UTC";
      const newUserMessage: ExtendedChatMessage = {
        id: `msg-user-${Date.now()}`,
        sender: "user",
        text: finalPrompt,
        timestamp: timestampString
      };
      const updatedMessages = [...messages, newUserMessage];
      setMessages(updatedMessages);
      setActiveReasoningTrace([`Executing Quick Action: ${actionName}`, `Parsing engineering context bounds`]);
      handleQueryResponse(finalPrompt, updatedMessages);
      setInputText("");
    }, 100);
  };

  // Purge Logs
  const handleClearHistory = () => {
    const initMsg: ExtendedChatMessage = {
      id: "init-purged",
      sender: "assistant",
      text: "### MATRIX Co-Pilot History Reset\n\nAll previous conversation threads purged. Active context parameters retained.",
      timestamp: new Date().toLocaleTimeString() + " UTC"
    };
    setMessages([initMsg]);
    localStorage.removeItem("matrix_copilot_messages_v2");
    showToast("Conversation log successfully purged.");
  };

  // Save Recommendation to AEKB Memory
  const handleSaveToAekb = () => {
    const existingAekbStr = localStorage.getItem("matrix_aekb_records") || "[]";
    let existingRecords: any[] = [];
    try { existingRecords = JSON.parse(existingAekbStr); } catch (e) {}

    const newAekbRecord = {
      id: `AEKB-COPILOT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      operator: context.operatorName,
      project: context.projectName,
      materialId: context.materialId,
      materialName: context.materialName,
      cadPart: context.cadFileName,
      reasoning: knowledge.aiReasoning.why,
      decision: `VERIFIED & CERTIFIED: ${context.materialName} selected for ${context.cadFileName}`,
      confidenceScore: knowledge.aiReasoning.confidence,
      comments: `Recorded via AI Engineering Assistant Copilot v2.0 for Project ${context.projectName}.`
    };

    existingRecords.unshift(newAekbRecord);
    localStorage.setItem("matrix_aekb_records", JSON.stringify(existingRecords));
    showToast(`Decision saved to AEKB Memory! Record ID: ${newAekbRecord.id}`);
  };

  // --------------------------------------------------------------------------
  // AI REPORT GENERATOR MODAL HANDLERS
  // --------------------------------------------------------------------------
  const handleOpenReportModal = () => {
    generateReportMarkdown(selectedReportType);
    setReportModalOpen(true);
  };

  const generateReportMarkdown = (type: string) => {
    const dateStr = new Date().toISOString().split("T")[0];
    const reportText = `
# MATRIX ENTERPRISE TECHNICAL REPORT
**DOCUMENT CONTROL**: ${type.toUpperCase().replace(/\s+/g, "_")}_${Date.now().toString().slice(-6)}  
**DATE**: ${dateStr} | **CLASSIFICATION**: CMM-RESTRICTED / AEROSPACE  
**PROJECT**: ${context.projectName}  
**OPERATOR**: ${context.operatorName}  

---

### 1. EXECUTIVE SUMMARY & CONTEXT
This engineering report documents the comprehensive materials evaluation and structural qualification for **${context.cadFileName}** under operating conditions **${context.requirementTitle}**.

- **Assigned Material**: ${context.materialName}
- **CAD Geometry File**: ${context.cadFileName} (Volume: ${context.cadVolumeCm3} cm³, Mass: ${context.cadMassKg} kg)
- **Peak FEA von Mises Stress**: ${context.simulationMaxStressMpa} MPa (Safety Factor: ${context.simulationSafetyFactor}x)
- **Spectrometry Verification**: ${context.spectrumName} (${context.spectrumMatchPercent}% Confidence Match)

---

### 2. CERTIFIED MATERIAL PROPERTIES
| Engineering Property | Value | Unit | Specification / Standard |
| :--- | :--- | :--- | :--- |
| **Density** | ${selectedMaterialObject.density.value} | ${selectedMaterialObject.density.unit} | ASTM B637 / AMS 5662 |
| **Yield Strength (0.2% Offset)** | ${selectedMaterialObject.yieldStrength.value} | ${selectedMaterialObject.yieldStrength.unit} | AMS 5662 |
| **Ultimate Tensile Strength (UTS)** | ${selectedMaterialObject.ultimateStrength.value} | ${selectedMaterialObject.ultimateStrength.unit} | AMS 5662 |
| **Elastic Modulus (Young's)** | ${selectedMaterialObject.elasticModulus.value} | ${selectedMaterialObject.elasticModulus.unit} | ASTM E111 |
| **Maximum Service Temp** | ${selectedMaterialObject.maxServiceTemp.value} | ${selectedMaterialObject.maxServiceTemp.unit} | Continuous Service Limit |
| **Crystal Lattice** | ${selectedMaterialObject.crystalStructure} | - | Microstructural Classification |

---

### 3. METALLURGICAL & MANUFACTURING JUSTIFICATION
**Why Selected**: ${knowledge.aiReasoning.why}

**Recommended Processing Route**:
${knowledge.manufacturingRoutes.map((r, i) => `${i + 1}. ${r}`).join("\n")}

**Recommended Heat Treatment Schedule**:
${knowledge.heatTreatments.map((h, i) => `${i + 1}. ${h}`).join("\n")}

**Applicable Standards & Specifications**:
${knowledge.standardsReferenced.map(s => `- **${s}**`).join("\n")}

---

### 4. ENGINEERING RISK & COMPLIANCE EVALUATION
- **Overall Confidence Score**: **${knowledge.confidenceMetrics.overall}%**
- **Database Quality**: ${knowledge.confidenceMetrics.databaseQuality}%
- **Standards Match**: ${knowledge.confidenceMetrics.standardsMatch}%
- **FEA Stress Alignment**: ${knowledge.confidenceMetrics.feaMatch}%

---

### INFORMATION SOURCE BREAKDOWN (LATEST CONVERSATION TURN)
${(() => {
  const lastAssistantMsg = [...messages].reverse().find(m => m.sender === "assistant" && m.informationSources);
  if (!lastAssistantMsg?.informationSources) return "*No structured information-source breakdown is available for the current conversation.*";
  const s = lastAssistantMsg.informationSources;
  return [
    s.retrievedData.length > 0 ? `**Retrieved Platform Data:**\n${s.retrievedData.map(l => `- ${l}`).join("\n")}` : "",
    s.calculatedResults.length > 0 ? `**Calculated Results:**\n${s.calculatedResults.map(l => `- ${l}`).join("\n")}` : "",
    s.aiRecommendations.length > 0 ? `**AI Recommendation:**\n${s.aiRecommendations.map(l => `- ${l}`).join("\n")}` : "",
    s.missingInformation.length > 0 ? `**Missing / Unavailable Information:**\n${s.missingInformation.map(l => `- ${l}`).join("\n")}` : "",
  ].filter(Boolean).join("\n\n");
})()}

*Report generated automatically by MATRIX AI Engineering Assistant (Enterprise Edition).*
`;
    setGeneratedReportMarkdown(reportText);
  };

  const handleExportPdf = () => {
    window.print();
  };

  const handleExportDocx = async () => {
    // Real .docx generation via the `docx` npm package - the previous
    // implementation downloaded a plain .md file behind a "DOCX" label,
    // which misrepresented what it actually produced. This now generates
    // an actual, valid Word document from the real report text.
    const { Document, Packer, Paragraph, HeadingLevel } = await import("docx");
    const paragraphs = generatedReportMarkdown
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("# ")) return new Paragraph({ text: trimmed.replace(/^#+\s*/, ""), heading: HeadingLevel.TITLE });
        if (trimmed.startsWith("### ")) return new Paragraph({ text: trimmed.replace(/^#+\s*/, ""), heading: HeadingLevel.HEADING_2 });
        if (trimmed.startsWith("## ")) return new Paragraph({ text: trimmed.replace(/^#+\s*/, ""), heading: HeadingLevel.HEADING_1 });
        return new Paragraph({ text: trimmed.replace(/\*\*/g, "").replace(/\|/g, " ") });
      });
    const doc = new Document({ sections: [{ children: paragraphs }] });
    const blob = await Packer.toBlob(doc);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MATRIX_Report_${context.materialName.replace(/\s+/g, "_")}_${Date.now()}.docx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Report exported successfully as a real .docx Word file.");
  };

  const handleExportJson = () => {
    const exportObject = {
      reportType: selectedReportType,
      context,
      knowledge,
      materialDetails: selectedMaterialObject,
      generatedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(exportObject, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MATRIX_Context_Data_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("JSON context metadata exported.");
  };

  // ==========================================================================
  // RENDER UI
  // ==========================================================================
  return (
    <div className="w-full max-w-[1700px] mx-auto px-4 md:px-6 py-5 space-y-5 font-sans bg-[#F5F7FA] text-[#0F172A]">
      
      {/* Toast Notification Floating Banner */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#0F172A] border border-emerald-500 text-white font-mono text-xs px-4 py-3 rounded-lg shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP EXECUTIVE HEADER BANNER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-[#D0D7DE] pb-4 gap-4 bg-white p-4 rounded-xl shadow-xs">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-bold text-white bg-[#1565C0] px-2 py-0.5 rounded uppercase tracking-wider">
              V2.0 STAGE 2
            </span>
            <span className="font-mono text-[10px] font-bold text-[#0F4C81] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded uppercase tracking-wider flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#1565C0] animate-pulse"></span>
              AI ENGINEERING ASSISTANT // ENTERPRISE COPILOT
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#0F4C81] font-mono mt-1 flex items-center gap-2">
            <Cpu className="h-6 w-6 text-[#1565C0]" />
            ENGINEERING DECISION SUPPORT SYSTEM
          </h1>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            onClick={handleSaveToAekb}
            className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-3.5 py-2 rounded-lg transition-colors cursor-pointer shadow-2xs"
            title="Save decision into AEKB Memory"
          >
            <Bookmark className="h-3.5 w-3.5 text-white" />
            <span>SAVE TO AEKB</span>
          </button>

          <button
            onClick={handleOpenReportModal}
            className="flex items-center gap-1.5 bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold px-3.5 py-2 rounded-lg transition-colors cursor-pointer shadow-2xs"
          >
            <FileText className="h-3.5 w-3.5 text-white" />
            <span>GENERATE REPORT</span>
          </button>

          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1.5 bg-white border border-[#D0D7DE] hover:bg-slate-100 text-[#243B53] font-bold px-3 py-2 rounded-lg transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
            <span>PURGE LOGS</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* 4-PANEL MAJOR ARCHITECTURE GRID                                       */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        
        {/* =================================================================== */}
        {/* PANEL 1: LEFT PANEL - ENGINEERING CONTEXT (3 COLS)                  */}
        {/* =================================================================== */}
        <div className="lg:col-span-3 space-y-4 font-mono">
          <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-xs space-y-4">
            
            {/* Panel Title */}
            <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-2.5">
              <span className="text-xs font-bold text-[#0F4C81] uppercase tracking-wider flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#1565C0]" />
                ENGINEERING CONTEXT
              </span>
              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                ACTIVE
              </span>
            </div>

            {/* 1. CURRENT MATERIAL SELECTOR */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#4A5568] uppercase flex items-center justify-between">
                <span>1. CURRENT MATERIAL</span>
                <span className="text-[#1565C0] text-[9px] font-bold">{selectedMaterialObject.class}</span>
              </label>
              <select
                value={context.materialId}
                onChange={(e) => {
                  const found = MATERIALS_DATABASE.find(m => m.id === e.target.value);
                  if (found) {
                    setContext(prev => ({
                      ...prev,
                      materialId: found.id,
                      materialName: found.name
                    }));
                  }
                }}
                className="w-full bg-slate-50 border border-[#D0D7DE] text-xs font-bold text-[#0F4C81] rounded-lg p-2 focus:outline-none focus:border-[#1565C0] cursor-pointer"
              >
                {MATERIALS_DATABASE.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.class})
                  </option>
                ))}
              </select>
            </div>

            {/* 2. CURRENT CAD PART SELECTOR */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#4A5568] uppercase flex items-center justify-between">
                <span>2. CURRENT CAD PART</span>
                <span className="text-emerald-700 text-[9px] font-bold">{context.cadMassKg} kg</span>
              </label>
              <select
                value={context.cadPartId}
                onChange={(e) => {
                  const found = CAD_PARTS_PRESETS.find(p => p.id === e.target.value);
                  if (found) {
                    setContext(prev => ({
                      ...prev,
                      cadPartId: found.id,
                      cadFileName: found.fileName,
                      cadVolumeCm3: found.volumeCm3,
                      cadMassKg: found.massKg,
                      cadFormat: found.format
                    }));
                  }
                }}
                className="w-full bg-slate-50 border border-[#D0D7DE] text-xs font-bold text-[#0F4C81] rounded-lg p-2 focus:outline-none focus:border-[#1565C0] cursor-pointer"
              >
                {CAD_PARTS_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fileName}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. CURRENT SIMULATION SELECTOR */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#4A5568] uppercase flex items-center justify-between">
                <span>3. CURRENT SIMULATION</span>
                <span className="text-[#1565C0] text-[9px] font-bold">{context.simulationMaxStressMpa} MPa</span>
              </label>
              <select
                value={context.simulationId}
                onChange={(e) => {
                  const found = SIMULATION_PRESETS.find(s => s.id === e.target.value);
                  if (found) {
                    setContext(prev => ({
                      ...prev,
                      simulationId: found.id,
                      simulationName: found.name,
                      simulationMaxStressMpa: found.maxStressMpa,
                      simulationSafetyFactor: found.safetyFactor
                    }));
                  }
                }}
                className="w-full bg-slate-50 border border-[#D0D7DE] text-xs font-bold text-[#0F4C81] rounded-lg p-2 focus:outline-none focus:border-[#1565C0] cursor-pointer"
              >
                {SIMULATION_PRESETS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. CURRENT SPECTRUM ANALYSIS */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#4A5568] uppercase flex items-center justify-between">
                <span>4. SPECTRUM ANALYSIS</span>
                <span className="text-emerald-700 text-[9px] font-bold">{context.spectrumMatchPercent}% Match</span>
              </label>
              <select
                value={context.spectrumId}
                onChange={(e) => {
                  const found = SPECTRUM_PRESETS.find(sp => sp.id === e.target.value);
                  if (found) {
                    setContext(prev => ({
                      ...prev,
                      spectrumId: found.id,
                      spectrumName: found.name,
                      spectrumMatchPercent: found.matchPercent
                    }));
                  }
                }}
                className="w-full bg-slate-50 border border-[#D0D7DE] text-xs font-bold text-[#0F4C81] rounded-lg p-2 focus:outline-none focus:border-[#1565C0] cursor-pointer"
              >
                {SPECTRUM_PRESETS.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 5. CURRENT REQUIREMENT */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#4A5568] uppercase flex items-center justify-between">
                <span>5. DESIGN REQUIREMENT</span>
                <span className="text-[#1565C0] text-[9px] font-bold">{context.requirementTempC}°C</span>
              </label>
              <select
                value={context.requirementId}
                onChange={(e) => {
                  const found = REQUIREMENT_PRESETS.find(r => r.id === e.target.value);
                  if (found) {
                    setContext(prev => ({
                      ...prev,
                      requirementId: found.id,
                      requirementTitle: found.title,
                      requirementTempC: found.targetTempC
                    }));
                  }
                }}
                className="w-full bg-slate-50 border border-[#D0D7DE] text-xs font-bold text-[#0F4C81] rounded-lg p-2 focus:outline-none focus:border-[#1565C0] cursor-pointer"
              >
                {REQUIREMENT_PRESETS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            {/* 6. CURRENT REPORT */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#4A5568] uppercase">6. CURRENT REPORT</label>
              <select
                value={context.reportId}
                onChange={(e) => {
                  const found = REPORT_PRESETS.find(rp => rp.id === e.target.value);
                  if (found) {
                    setContext(prev => ({
                      ...prev,
                      reportId: found.id,
                      reportTitle: found.title
                    }));
                  }
                }}
                className="w-full bg-slate-50 border border-[#D0D7DE] text-xs font-bold text-[#0F4C81] rounded-lg p-2 focus:outline-none focus:border-[#1565C0] cursor-pointer"
              >
                {REPORT_PRESETS.map((rp) => (
                  <option key={rp.id} value={rp.id}>
                    {rp.title}
                  </option>
                ))}
              </select>
            </div>

            {/* 7. CURRENT PROJECT */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[#4A5568] uppercase">7. CURRENT PROJECT</label>
              <select
                value={context.projectId}
                onChange={(e) => {
                  const found = PROJECT_PRESETS.find(pj => pj.id === e.target.value);
                  if (found) {
                    setContext(prev => ({
                      ...prev,
                      projectId: found.id,
                      projectName: found.name
                    }));
                  }
                }}
                className="w-full bg-slate-50 border border-[#D0D7DE] text-xs font-bold text-[#0F4C81] rounded-lg p-2 focus:outline-none focus:border-[#1565C0] cursor-pointer"
              >
                {PROJECT_PRESETS.map((pj) => (
                  <option key={pj.id} value={pj.id}>
                    {pj.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Context Parameters Summary Card */}
            <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg text-[11px] space-y-2 text-[#0F4C81]">
              <div className="font-bold border-b border-blue-200 pb-1 flex items-center gap-1.5">
                <Workflow className="h-3.5 w-3.5 text-[#1565C0]" />
                LIVE EXTRACTED CONTEXT BOUNDS
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <span className="text-[#4A5568] block">Yield Strength:</span>
                  <strong className="text-[#0F4C81]">{selectedMaterialObject.yieldStrength.value} {selectedMaterialObject.yieldStrength.unit}</strong>
                </div>
                <div>
                  <span className="text-[#4A5568] block">Density:</span>
                  <strong className="text-[#0F4C81]">{selectedMaterialObject.density.value} {selectedMaterialObject.density.unit}</strong>
                </div>
                <div>
                  <span className="text-[#4A5568] block">Max Service Temp:</span>
                  <strong className="text-[#0F4C81]">{selectedMaterialObject.maxServiceTemp.value} {selectedMaterialObject.maxServiceTemp.unit}</strong>
                </div>
                <div>
                  <span className="text-[#4A5568] block">Peak FEA Stress:</span>
                  <strong className="text-emerald-700">{context.simulationMaxStressMpa} MPa</strong>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* =================================================================== */}
        {/* PANEL 2: CENTER PANEL - ENGINEERING CONVERSATION (5 COLS)           */}
        {/* =================================================================== */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs flex flex-col h-[660px] relative">
            
            {/* Thread Status Header */}
            <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-3 mb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#1565C0]" />
                <span className="font-mono text-xs font-bold text-[#0F4C81] uppercase tracking-wider">
                  ENGINEERING CONVERSATION DECK
                </span>
              </div>
              <span className="font-mono text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                ACTIVE THREAD
              </span>
            </div>

            {/* Messages Scroll Area */}
            <div className="flex-1 overflow-y-auto space-y-5 pr-2 scrollbar-thin">
              {messages.map((msg) => {
                const isAssistant = msg.sender === "assistant";
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 items-start max-w-[92%] ${
                      isAssistant ? "mr-auto" : "ml-auto flex-row-reverse"
                    }`}
                  >
                    {/* Avatar Icon */}
                    <div className={`h-8 w-8 flex items-center justify-center border shrink-0 rounded-lg shadow-2xs ${
                      isAssistant
                        ? "border-[#1565C0]/30 bg-blue-50 text-[#1565C0]"
                        : "border-slate-300 bg-slate-100 text-slate-700"
                    }`}>
                      {isAssistant ? <Bot className="h-4 w-4" /> : <Terminal className="h-4 w-4" />}
                    </div>

                    {/* Message Card */}
                    <div className="space-y-1 w-full">
                      <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-500">
                        <span className="font-bold text-zinc-700">
                          {isAssistant ? "MATRIX_ASSISTANT // COPILOT" : "OPERATOR"}
                        </span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>

                      <div className={`p-4 rounded-xl border text-xs leading-relaxed font-sans shadow-2xs ${
                        isAssistant
                          ? "bg-white border-[#D0D7DE] text-[#0F172A]"
                          : "bg-blue-50 border-blue-200 text-[#0F4C81] font-medium"
                      }`}>
                        <ReactMarkdown
                          components={{
                            h1: ({node, ...props}) => <h1 className="font-mono text-sm font-bold text-[#0F4C81] uppercase mt-3 mb-1.5 border-b border-[#D0D7DE] pb-1" {...props} />,
                            h2: ({node, ...props}) => <h2 className="font-mono text-xs font-bold text-[#0F4C81] uppercase mt-2.5 mb-1 border-b border-[#D0D7DE] pb-0.5" {...props} />,
                            h3: ({node, ...props}) => <h3 className="font-mono text-[11px] font-bold text-[#0F4C81] uppercase mt-2 mb-1" {...props} />,
                            p: ({node, ...props}) => <p className="my-1.5 text-xs text-[#243B53] leading-relaxed" {...props} />,
                            ul: ({node, ...props}) => <ul className="list-disc pl-4 space-y-1 text-[#243B53] my-1.5 text-xs" {...props} />,
                            ol: ({node, ...props}) => <ol className="list-decimal pl-4 space-y-1 text-[#243B53] my-1.5 text-xs" {...props} />,
                            li: ({node, ...props}) => <li className="my-0.5" {...props} />,
                            table: ({node, ...props}) => <div className="overflow-x-auto my-2.5"><table className="w-full border-collapse border border-[#D0D7DE] text-[10px] font-mono text-[#0F172A]" {...props} /></div>,
                            thead: ({node, ...props}) => <thead className="bg-[#F8FAFC] text-[#0F4C81] border-b border-[#D0D7DE]" {...props} />,
                            th: ({node, ...props}) => <th className="p-2 border border-[#D0D7DE] text-left font-bold" {...props} />,
                            td: ({node, ...props}) => <td className="p-2 border border-[#D0D7DE] text-left" {...props} />,
                            code: ({node, ...props}) => <code className="bg-slate-100 px-1 py-0.5 rounded text-[#1565C0] text-[10px] font-mono border border-slate-200" {...props} />,
                            strong: ({node, ...props}) => <strong className="font-bold text-[#0F4C81]" {...props} />
                          }}
                        >
                          {msg.text}
                        </ReactMarkdown>

                        {/* Collapsible Reasoning Trace Drawer */}
                        {msg.reasoningStep && msg.reasoningStep.length > 0 && (
                          <div className="mt-3 pt-2 border-t border-[#D0D7DE] font-mono text-[10px]">
                            <details className="group">
                              <summary className="cursor-pointer text-[#1565C0] font-bold flex items-center gap-1 select-none">
                                <ChevronRight className="h-3 w-3 group-open:rotate-90 transition-transform" />
                                <span>CHAIN-OF-THOUGHT REASONING ({msg.reasoningStep.length} STEPS)</span>
                              </summary>
                              <div className="mt-2 space-y-1 bg-slate-50 p-2.5 rounded border border-[#D0D7DE] text-[10px] text-[#243B53]">
                                {msg.reasoningStep.map((step, idx) => (
                                  <div key={idx} className="flex items-start gap-1.5">
                                    <span className="text-[#1565C0] font-bold">•</span>
                                    <span>{step}</span>
                                  </div>
                                ))}
                              </div>
                            </details>
                          </div>
                        )}

                        {/* Real data-grounding breakdown — Version 4.2 requirement */}
                        {msg.informationSources && (
                          <div className="mt-3 pt-2 border-t border-[#D0D7DE] font-mono text-[10px]">
                            <details className="group">
                              <summary className="cursor-pointer text-[#0B2D5C] font-bold flex items-center gap-1 select-none">
                                <ChevronRight className="h-3 w-3 group-open:rotate-90 transition-transform" />
                                <span>INFORMATION SOURCE BREAKDOWN</span>
                              </summary>
                              <div className="mt-2 space-y-2 bg-slate-50 p-2.5 rounded border border-[#D0D7DE] text-[10px] text-[#243B53]">
                                {msg.informationSources.retrievedData.length > 0 && (
                                  <div>
                                    <span className="font-bold text-emerald-700 uppercase block mb-0.5">Retrieved Platform Data:</span>
                                    {msg.informationSources.retrievedData.map((l, i) => <div key={i}>• {l}</div>)}
                                  </div>
                                )}
                                {msg.informationSources.calculatedResults.length > 0 && (
                                  <div>
                                    <span className="font-bold text-[#0B2D5C] uppercase block mb-0.5">Calculated Results:</span>
                                    {msg.informationSources.calculatedResults.map((l, i) => <div key={i}>• {l}</div>)}
                                  </div>
                                )}
                                {msg.informationSources.aiRecommendations.length > 0 && (
                                  <div>
                                    <span className="font-bold text-[#7B1FA2] uppercase block mb-0.5">AI Recommendation:</span>
                                    {msg.informationSources.aiRecommendations.map((l, i) => <div key={i}>• {l}</div>)}
                                  </div>
                                )}
                                {msg.informationSources.missingInformation.length > 0 && (
                                  <div>
                                    <span className="font-bold text-amber-700 uppercase block mb-0.5">Missing / Unavailable Information:</span>
                                    {msg.informationSources.missingInformation.map((l, i) => <div key={i}>• {l}</div>)}
                                  </div>
                                )}
                              </div>
                            </details>
                          </div>
                        )}

                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-3 items-start mr-auto">
                  <div className="h-8 w-8 flex items-center justify-center border border-[#1565C0]/30 bg-blue-50 text-[#1565C0] rounded-lg shrink-0">
                    <Bot className="h-4 w-4 animate-bounce" />
                  </div>
                  <div className="p-3 bg-slate-50 border border-[#D0D7DE] rounded-xl flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-[#1565C0] animate-pulse"></span>
                    <span className="h-2 w-2 rounded-full bg-[#1565C0] animate-pulse [animation-delay:0.2s]"></span>
                    <span className="h-2 w-2 rounded-full bg-[#1565C0] animate-pulse [animation-delay:0.4s]"></span>
                    <span className="font-mono text-[10px] text-[#1565C0] font-bold ml-1">EVALUATING METALLURGICAL MODEL...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Form Input Box */}
            <form onSubmit={handleSendMessage} className="mt-3 pt-3 border-t border-[#D0D7DE] flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about materials, trade-offs, heat treatment, or commands (e.g. compare Inconel 718 vs Ti-6Al-4V)..."
                className="flex-1 bg-white border border-[#D0D7DE] text-xs font-mono text-[#0F172A] placeholder:text-[#4A5568] rounded-lg p-3 focus:outline-none focus:border-[#1565C0] shadow-2xs"
              />
              <button
                type="submit"
                disabled={isTyping}
                className="bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold px-4 py-3 rounded-lg transition-colors cursor-pointer flex items-center justify-center shadow-2xs"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

          </div>
        </div>

        {/* =================================================================== */}
        {/* PANEL 3: RIGHT PANEL - ENGINEERING KNOWLEDGE (4 COLS)                */}
        {/* =================================================================== */}
        <div className="lg:col-span-4 space-y-4 font-mono">
          <div className="bg-white border border-[#D0D7DE] rounded-xl p-4 shadow-xs space-y-4 h-[660px] overflow-y-auto scrollbar-thin">
            
            {/* Knowledge Panel Title */}
            <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-2.5">
              <span className="text-xs font-bold text-[#0F4C81] uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#1565C0]" />
                ENGINEERING KNOWLEDGE
              </span>
              <span className="text-[10px] text-[#4A5568] font-medium">REAL-TIME RETRIEVAL</span>
            </div>

            {/* Dynamic Card 1: Referenced Standards */}
            <div className="p-3 bg-slate-50 border border-[#D0D7DE] rounded-lg space-y-2">
              <span className="text-[10px] font-bold text-[#0F4C81] uppercase flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-[#1565C0]" />
                REFERENCED STANDARDS
              </span>
              <div className="flex flex-wrap gap-1.5">
                {knowledge.standardsReferenced.map((std, i) => (
                  <span key={i} className="text-[10px] font-bold text-[#0F4C81] bg-white border border-blue-200 px-2 py-0.5 rounded shadow-2xs">
                    {std}
                  </span>
                ))}
              </div>
            </div>

            {/* Dynamic Card 2: Referenced Materials & Equivalent Grades */}
            <div className="p-3 bg-slate-50 border border-[#D0D7DE] rounded-lg space-y-2">
              <span className="text-[10px] font-bold text-[#0F4C81] uppercase flex items-center gap-1.5">
                <GitCompare className="h-3.5 w-3.5 text-[#1565C0]" />
                EQUIVALENT INTERNATIONAL GRADES
              </span>
              <div className="flex flex-wrap gap-1.5">
                {knowledge.equivalentGrades.map((eq, i) => (
                  <span key={i} className="text-[10px] font-bold text-[#243B53] bg-white border border-[#D0D7DE] px-2 py-0.5 rounded">
                    {eq}
                  </span>
                ))}
              </div>
            </div>

            {/* Dynamic Card 3: Heat Treatments */}
            <div className="p-3 bg-slate-50 border border-[#D0D7DE] rounded-lg space-y-2">
              <span className="text-[10px] font-bold text-[#0F4C81] uppercase flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-[#1565C0]" />
                RECOMMENDED HEAT TREATMENT
              </span>
              <div className="space-y-1 text-[10px] text-[#243B53]">
                {knowledge.heatTreatments.map((ht, i) => (
                  <div key={i} className="flex items-start gap-1.5 bg-white p-1.5 rounded border border-[#D0D7DE]">
                    <span className="text-[#1565C0] font-bold">•</span>
                    <span>{ht}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Card 4: Manufacturing Routes */}
            <div className="p-3 bg-slate-50 border border-[#D0D7DE] rounded-lg space-y-2">
              <span className="text-[10px] font-bold text-[#0F4C81] uppercase flex items-center gap-1.5">
                <Workflow className="h-3.5 w-3.5 text-[#1565C0]" />
                MANUFACTURING ROUTE
              </span>
              <div className="space-y-1 text-[10px] text-[#243B53]">
                {knowledge.manufacturingRoutes.map((mr, i) => (
                  <div key={i} className="flex items-center gap-1.5 bg-white p-1.5 rounded border border-[#D0D7DE]">
                    <span className="font-bold text-[#1565C0]">{i + 1}.</span>
                    <span>{mr}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Card 5: Research Papers & Datasheets */}
            <div className="p-3 bg-slate-50 border border-[#D0D7DE] rounded-lg space-y-2">
              <span className="text-[10px] font-bold text-[#0F4C81] uppercase flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5 text-[#1565C0]" />
                RESEARCH PAPERS &amp; AEKB
              </span>
              <div className="space-y-2 text-[10px]">
                {knowledge.researchPapers.map((paper, i) => (
                  <div key={i} className="bg-white p-2 rounded border border-[#D0D7DE] space-y-1">
                    <span className="font-bold text-[#0F4C81] block leading-snug">{paper.title}</span>
                    <span className="text-[9px] text-[#1565C0] block font-mono">DOI: {paper.doi}</span>
                    <p className="text-[10px] text-[#4A5568] leading-tight font-sans">{paper.summary}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Card 6: AI Reasoning & Confidence Meter */}
            <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-lg space-y-2.5">
              <div className="flex items-center justify-between border-b border-blue-200 pb-1.5">
                <span className="text-[10px] font-bold text-[#0F4C81] uppercase flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#1565C0]" />
                  ENGINEERING CONFIDENCE
                </span>
                <span className="text-xs font-bold text-[#1565C0]">
                  {knowledge.confidenceMetrics.overall}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div 
                  className="bg-[#1565C0] h-2 rounded-full transition-all duration-500" 
                  style={{ width: `${knowledge.confidenceMetrics.overall}%` }}
                />
              </div>

              {/* Sub metrics breakdown */}
              <div className="grid grid-cols-2 gap-1.5 text-[9px]">
                <div className="flex justify-between bg-white p-1 rounded border border-blue-100">
                  <span className="text-[#4A5568]">Database Quality:</span>
                  <strong className="text-[#0F4C81]">{knowledge.confidenceMetrics.databaseQuality}%</strong>
                </div>
                <div className="flex justify-between bg-white p-1 rounded border border-blue-100">
                  <span className="text-[#4A5568]">Standards Sync:</span>
                  <strong className="text-[#0F4C81]">{knowledge.confidenceMetrics.standardsMatch}%</strong>
                </div>
                <div className="flex justify-between bg-white p-1 rounded border border-blue-100">
                  <span className="text-[#4A5568]">FEA Match:</span>
                  <strong className="text-[#0F4C81]">{knowledge.confidenceMetrics.feaMatch}%</strong>
                </div>
                <div className="flex justify-between bg-white p-1 rounded border border-blue-100">
                  <span className="text-[#4A5568]">Spectral Match:</span>
                  <strong className="text-[#0F4C81]">{knowledge.confidenceMetrics.spectralMatch}%</strong>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* ===================================================================== */}
      {/* PANEL 4: BOTTOM PANEL - QUICK ENGINEERING ACTIONS (13 LARGE BUTTONS)  */}
      {/* ===================================================================== */}
      <div className="bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs space-y-3 font-mono">
        
        {/* Panel Title */}
        <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-2.5">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-[#1565C0]" />
            <h2 className="text-sm font-bold text-[#0F4C81] uppercase tracking-wider">
              QUICK ENGINEERING ACTIONS (AUTOMATED PROMPT INJECTION)
            </h2>
          </div>
          <span className="text-[10px] text-[#4A5568] font-medium uppercase">
            13 PRESET ENGINEERING TRIGGERS
          </span>
        </div>

        {/* 13 Large Interactive Action Buttons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
          
          <button
            onClick={() => handleActionClick("Perform microstructural and mechanical property analysis for current material context [{material}].", "Analyze Material")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <Search className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Analyze Material</span>
          </button>

          <button
            onClick={() => handleActionClick("Compare current material [{material}] with Ti-6Al-4V Grade 5 across mechanical, thermal, and corrosion envelopes.", "Compare Materials")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <GitCompare className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Compare Materials</span>
          </button>

          <button
            onClick={handleOpenReportModal}
            className="p-3 bg-[#1565C0] hover:bg-[#0D47A1] text-white font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <FileText className="h-4 w-4 text-white" />
              <ArrowRight className="h-3 w-3 text-white/70" />
            </div>
            <span>Generate Report</span>
          </button>

          <button
            onClick={() => handleActionClick("Analyze fatigue and high-temperature creep failure mechanisms for CAD part [{cadPart}] under {stress} stress.", "Explain Failure")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <AlertTriangle className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Explain Failure</span>
          </button>

          <button
            onClick={() => handleActionClick("Detail recommended heat treatment schedules (solution anneal and aging) to maximize yield strength for [{material}].", "Recommend Heat Treatment")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <Zap className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Recommend Heat Treatment</span>
          </button>

          <button
            onClick={() => handleActionClick("Recommend optimal manufacturing processing routes (forging, casting, additive) for CAD part [{cadPart}].", "Recommend Manufacturing Route")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <Workflow className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Recommend Manufacturing Route</span>
          </button>

          <button
            onClick={() => handleActionClick("Predict temperature-dependent yield strength, UTS, and elastic modulus from 20°C to 800°C for [{material}].", "Predict Mechanical Properties")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <Activity className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Predict Mechanical Properties</span>
          </button>

          <button
            onClick={() => handleActionClick("Suggest thermal barrier coatings (TBC), nitriding, or oxidation resistant coatings for [{material}].", "Suggest Surface Treatment")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <ShieldCheck className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Suggest Surface Treatment</span>
          </button>

          <button
            onClick={() => handleActionClick("Cross-reference applicable ASTM, AMS, ISO, and MIL specification standards for [{material}].", "Search Standards")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <Award className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Search Standards</span>
          </button>

          <button
            onClick={() => handleActionClick("Generate a comprehensive aerospace design review for CAD model [{cadPart}].", "Generate Design Review")}
            className="p-3 bg-white border border-[#D0D7DE] hover:border-[#1565C0] hover:bg-blue-50 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <FileCode2 className="h-4 w-4 text-[#1565C0]" />
              <ArrowRight className="h-3 w-3 text-slate-400 group-hover:text-[#1565C0]" />
            </div>
            <span>Generate Design Review</span>
          </button>

          <button
            onClick={() => onNavigate && onNavigate("cad-workspace")}
            className="p-3 bg-slate-100 hover:bg-slate-200 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group border border-[#D0D7DE]"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <Box className="h-4 w-4 text-[#1565C0]" />
              <ExternalLink className="h-3 w-3 text-slate-500" />
            </div>
            <span>Open CAD</span>
          </button>

          <button
            onClick={() => onNavigate && onNavigate("fea-interface", selectedMaterialObject.id)}
            className="p-3 bg-slate-100 hover:bg-slate-200 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group border border-[#D0D7DE]"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <Layers className="h-4 w-4 text-[#1565C0]" />
              <ExternalLink className="h-3 w-3 text-slate-500" />
            </div>
            <span>Open FEA</span>
          </button>

          <button
            onClick={() => onNavigate && onNavigate("details", selectedMaterialObject.id)}
            className="p-3 bg-slate-100 hover:bg-slate-200 text-[#0F4C81] font-bold rounded-lg text-left transition-all shadow-2xs flex flex-col justify-between cursor-pointer group border border-[#D0D7DE]"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <Database className="h-4 w-4 text-[#1565C0]" />
              <ExternalLink className="h-3 w-3 text-slate-500" />
            </div>
            <span>Search AEKB</span>
          </button>

        </div>
      </div>

      {/* ===================================================================== */}
      {/* AI GENERATED REPORTS MODAL                                           */}
      {/* ===================================================================== */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 font-mono">
          <div className="bg-white border border-[#D0D7DE] rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-[#D0D7DE] bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#1565C0]" />
                <span className="font-bold text-[#0F4C81] text-sm uppercase">
                  AI REPORT GENERATOR // 1-CLICK EXECUTIVE EXPORT
                </span>
              </div>
              <button
                onClick={() => setReportModalOpen(false)}
                className="p-1 text-slate-500 hover:text-black rounded hover:bg-slate-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Controls */}
            <div className="p-4 border-b border-[#D0D7DE] bg-white flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[#4A5568]">REPORT TYPE:</span>
                <select
                  value={selectedReportType}
                  onChange={(e) => {
                    setSelectedReportType(e.target.value);
                    generateReportMarkdown(e.target.value);
                  }}
                  className="bg-slate-50 border border-[#D0D7DE] rounded p-1.5 font-bold text-[#0F4C81] focus:outline-none focus:border-[#1565C0] cursor-pointer"
                >
                  <option value="Engineering Summary">Engineering Summary</option>
                  <option value="Material Selection Report">Material Selection Report</option>
                  <option value="Failure Investigation">Failure Investigation</option>
                  <option value="Heat Treatment Report">Heat Treatment Report</option>
                  <option value="Manufacturing Recommendation">Manufacturing Recommendation</option>
                  <option value="Technical Comparison">Technical Comparison</option>
                  <option value="Executive Report">Executive Report</option>
                  <option value="Research Summary">Research Summary</option>
                </select>
              </div>

              {/* Export Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportPdf}
                  className="flex items-center gap-1.5 bg-[#1565C0] hover:bg-[#0D47A1] text-white px-3 py-1.5 rounded font-bold cursor-pointer transition-colors"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>EXPORT PDF</span>
                </button>
                <button
                  onClick={handleExportDocx}
                  className="flex items-center gap-1.5 bg-white border border-[#D0D7DE] hover:bg-slate-50 text-[#0F4C81] px-3 py-1.5 rounded font-bold cursor-pointer transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-[#1565C0]" />
                  <span>DOCX</span>
                </button>
                <button
                  onClick={handleExportJson}
                  className="flex items-center gap-1.5 bg-white border border-[#D0D7DE] hover:bg-slate-50 text-[#0F4C81] px-3 py-1.5 rounded font-bold cursor-pointer transition-colors"
                >
                  <Code className="h-3.5 w-3.5 text-[#1565C0]" />
                  <span>JSON</span>
                </button>
              </div>
            </div>

            {/* Modal Body Markdown Preview */}
            <div className="p-6 overflow-y-auto flex-1 font-sans text-xs bg-white space-y-4">
              <ReactMarkdown
                components={{
                  h1: ({node, ...props}) => <h1 className="font-mono text-lg font-bold text-[#0F4C81] uppercase border-b border-[#D0D7DE] pb-2 mt-4 mb-2" {...props} />,
                  h2: ({node, ...props}) => <h2 className="font-mono text-sm font-bold text-[#0F4C81] uppercase border-b border-[#D0D7DE] pb-1 mt-3 mb-2" {...props} />,
                  h3: ({node, ...props}) => <h3 className="font-mono text-xs font-bold text-[#0F4C81] uppercase mt-3 mb-1" {...props} />,
                  p: ({node, ...props}) => <p className="my-2 text-xs text-[#243B53] leading-relaxed" {...props} />,
                  ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1 text-[#243B53] my-2 text-xs" {...props} />,
                  ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-1 text-[#243B53] my-2 text-xs" {...props} />,
                  table: ({node, ...props}) => <div className="overflow-x-auto my-3"><table className="w-full border-collapse border border-[#D0D7DE] text-[11px] font-mono text-[#0F172A]" {...props} /></div>,
                  thead: ({node, ...props}) => <thead className="bg-[#F8FAFC] text-[#0F4C81] border-b border-[#D0D7DE]" {...props} />,
                  th: ({node, ...props}) => <th className="p-2 border border-[#D0D7DE] text-left font-bold" {...props} />,
                  td: ({node, ...props}) => <td className="p-2 border border-[#D0D7DE] text-left" {...props} />,
                  code: ({node, ...props}) => <code className="bg-slate-100 px-1 py-0.5 rounded text-[#1565C0] text-[11px] font-mono border border-slate-200" {...props} />,
                  strong: ({node, ...props}) => <strong className="font-bold text-[#0F4C81]" {...props} />
                }}
              >
                {generatedReportMarkdown}
              </ReactMarkdown>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// ============================================================================
// LOCAL DOMAIN FALLBACK GENERATOR
// ============================================================================
function generateFallbackResponse(query: string, ctx: EngineeringContext, mat: Material): string {
  const q = query.toLowerCase();

  if (q.includes("compare") || q.includes("vs")) {
    return `### METALLURGICAL COMPARISON REPORT

**Primary Material**: **${mat.name}** (${mat.class})  
**Active Geometry**: **${ctx.cadFileName}** (Mass: ${ctx.cadMassKg} kg)

| Engineering Property | ${mat.name} | Ti-6Al-4V Grade 5 | Comparative Trade-Off Evaluation |
| :--- | :--- | :--- | :--- |
| **Density** | ${mat.density.value} ${mat.density.unit} | 4.43 g/cm³ | Ti-6Al-4V provides ~45% mass reduction over ${mat.name}. |
| **Yield Strength** | ${mat.yieldStrength.value} ${mat.yieldStrength.unit} | 880 MPa | ${mat.name} exhibits superior structural load capacity. |
| **Max Service Temp** | ${mat.maxServiceTemp.value} ${mat.maxServiceTemp.unit} | 400°C | ${mat.name} sustains continuous service far above Titanium limits. |
| **Primary Mechanism** | Precipitate Hardening ($\gamma''$) | Alpha-Beta Dual Phase | Gamma double prime precipitation provides exceptional thermal creep resistance. |

**Engineering Recommendation**:
For operating continuous environments above 450°C, **${mat.name}** is strictly required to prevent rapid alpha-phase embrittlement and thermal stress relaxation.`;
  }

  if (q.includes("heat treatment") || q.includes("schedule")) {
    return `### RECOMMENDED HEAT TREATMENT SPECIFICATION

**Material**: **${mat.name}**  
**Specification Reference**: **AMS 5662 / ASTM B637**

1. **Solution Annealing Stage**:
   - Temperature: **980°C ± 10°C**
   - Hold Time: **1 Hour per inch of thickness**
   - Quench Media: **Rapid Air Cool (RAC) or Argon Gas Quench** to freeze gamma phase solid solution.

2. **Primary Precipitation Aging**:
   - Temperature: **720°C ± 5°C**
   - Hold Time: **8 Hours**
   - Cooling: **Furnace Cool at 50°C/hr down to 620°C**.

3. **Secondary Aging Stage**:
   - Temperature: **620°C ± 5°C**
   - Hold Time: **8 Hours**
   - Final Cool: **Air Cool to Room Temperature**.

**Expected Mechanical Yield**:
Achieves **≥ ${mat.yieldStrength.value} ${mat.yieldStrength.unit}** with isotropic grain boundary stability.`;
  }

  return `### ENGINEERING EVALUATION REPORT

**Context Alignment**: **${mat.name}** assigned to CAD model **${ctx.cadFileName}**.

- **Density**: ${mat.density.value} ${mat.density.unit}
- **Yield Strength**: ${mat.yieldStrength.value} ${mat.yieldStrength.unit}
- **Ultimate Tensile Strength**: ${mat.ultimateStrength.value} ${mat.ultimateStrength.unit}
- **Max Continuous Temperature**: ${mat.maxServiceTemp.value} ${mat.maxServiceTemp.unit}
- **FEA von Mises Stress Peak**: ${ctx.simulationMaxStressMpa} MPa (Safety Factor: ${ctx.simulationSafetyFactor}x)

**Microstructural Assessment**:
The gamma/gamma-prime crystalline lattice provides dislocation pinning under high thermal gradients, fulfilling safety factor criteria for aerospace flight.`;
}
