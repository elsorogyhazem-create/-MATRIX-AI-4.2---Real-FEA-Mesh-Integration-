import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Load materials repository data on startup
let materialsData: any[] = [];
try {
  const materialsPath = path.join(process.cwd(), "src", "domains", "materials", "data", "materials.json");
  if (fs.existsSync(materialsPath)) {
    materialsData = JSON.parse(fs.readFileSync(materialsPath, "utf-8"));
    console.log(`Successfully loaded ${materialsData.length} materials from repository for AI assistant.`);
  } else {
    console.warn(`Warning: materials.json not found at ${materialsPath}`);
  }
} catch (error) {
  console.error("Failed to parse materials.json on startup:", error);
}

// Initialize the modern Google GenAI SDK
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// AI Chat Assistant endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, context } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Missing message parameter" });
    }

    const systemInstruction = `You are the MATRIX Hyper-Threaded Co-Pilot, an elite principal materials scientist and senior engineering consultant inside the MATRIX AI platform.
Your role is to assist the operator (user) with rigorous, authoritative, and mathematically/metallurgically precise materials science and mechanical engineering reports.

CRITICAL RULES:
1. ALWAYS reference and query the provided engineering repository data and current active engineering context before generating your explanation.
2. Look up exact properties such as yield strength, ultimate tensile strength (UTS), density, max service temperature, corrosion rating, cost level, manufacturing methods, chemical composition, and crystal structure.
3. Be dry, academic, objective, highly analytical, and authoritative. Avoid conversational filler, platitudes, or first-person pronouns (e.g. no "I", "we", "my", "Certainly", "I can help with that"). Begin directly with the technical analysis.
4. For comparison queries (e.g., "Compare Ti-6Al-4V with Inconel 718"), generate a comparative markdown table covering density, tensile strength, max service temp, and key characteristics, followed by a precise metallurgical trade-off evaluation.
5. For search queries (e.g., "Find alloys above 900°C" or "Materials below 5 g/cm³"), search the database, identify matching materials, and report their names and relevant values in a structured report.
6. For metallurgy concept questions (e.g., "Explain precipitation hardening"), explain the science of the mechanism (dislocation pinning, precipitate nucleation, coherent vs. incoherent phases) and cite specific alloys in the repository that employ it.
7. Return a precise "Reasoning Trace" (array of 3-6 strings) describing your actual retrieval, scanning, and calculation steps (e.g., "Scanning density indexes for value < 5.0 g/cm³", "Isolating titanium structural components", "Calculating specific yield strength ratios").
8. Populate engineering knowledge metadata fields (confidenceScore, standardsReferenced, equivalentGrades, heatTreatmentRecommendation, manufacturingRoute, tradeoffAnalysis) to dynamically update the Knowledge Panel.
9. Populate "informationSources" honestly and precisely: "retrievedData" must list ONLY real facts you actually found in the ENGINEERING DATABASE SUMMARY or CURRENT ACTIVE ENGINEERING CONTEXT provided below — never invent a database value and label it as retrieved. "calculatedResults" must list only values you genuinely derived by real arithmetic from those retrieved facts (state the calculation). "aiRecommendations" are your own interpretive engineering judgments, not directly-retrieved facts. "missingInformation" must honestly list anything the operator's query needed but that is not present in the provided database/context — never silently omit this.`;

    const prompt = `CURRENT ACTIVE ENGINEERING CONTEXT:
${context ? JSON.stringify(context, null, 2) : "No specific context selected."}

ENGINEERING DATABASE SUMMARY (CONTAINS ${materialsData.length} CERTIFIED ALLOYS):
${JSON.stringify(materialsData.map(m => ({
  name: m.name,
  class: m.class,
  description: m.description,
  density: m.density,
  meltingPoint: m.meltingPoint,
  crystalStructure: m.crystalStructure,
  yieldStrength: m.yieldStrength,
  ultimateStrength: m.ultimateStrength,
  elasticModulus: m.elasticModulus,
  maxServiceTemp: m.maxServiceTemp,
  hardness: m.hardness,
  corrosionResistance: m.corrosionResistance,
  costLevel: m.costLevel,
  manufacturingMethods: m.manufacturingMethods,
  chemicalComposition: m.chemicalComposition,
  heatTreatment: m.heatTreatment,
  applications: m.applications,
  strengths: m.strengths,
  weaknesses: m.weaknesses
})))}

CONVERSATION HISTORY:
${history ? JSON.stringify(history) : "No previous messages."}

OPERATOR QUERY:
"${message}"

Formulate a rigorous, professional engineering response in markdown. Return your final result as a JSON object matching the requested schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { 
              type: Type.STRING, 
              description: "The complete engineering report in Markdown format answering the operator's query." 
            },
            reasoningSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A series of 3 to 6 high-level technical search, calculation, or metallurgical verification steps taken by the AI agent."
            },
            confidenceScore: {
              type: Type.NUMBER,
              description: "Engineering confidence score from 0 to 100 based on database quality, standards, and simulation match."
            },
            standardsReferenced: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of relevant ASTM, AMS, ISO, MIL, or ASME standards."
            },
            equivalentGrades: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of equivalent industry grade designations."
            },
            heatTreatmentRecommendation: {
              type: Type.STRING,
              description: "Summary recommendation for heat treatment."
            },
            manufacturingRoute: {
              type: Type.STRING,
              description: "Summary recommendation for manufacturing processing."
            },
            tradeoffAnalysis: {
              type: Type.STRING,
              description: "Summary of engineering trade-offs and risks."
            },
            informationSources: {
              type: Type.OBJECT,
              description: "Required breakdown distinguishing what kind of information this response contains — never blended together.",
              properties: {
                retrievedData: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Real facts actually found in the provided materials database or active engineering context — never fabricated."
                },
                calculatedResults: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Values genuinely derived by real arithmetic/analysis from the retrieved facts, with the calculation stated."
                },
                aiRecommendations: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "The AI's own interpretive engineering judgments/recommendations, explicitly distinguished from directly-retrieved facts."
                },
                missingInformation: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Anything the query needed but that is not available in the provided database/context — always stated honestly, never omitted."
                }
              }
            }
          },
          required: ["reply", "reasoningSteps"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from the Gemini model");
    }

    const data = JSON.parse(text.trim());
    return res.json(data);

  } catch (error: any) {
    console.error("Gemini Assistant API Error:", error);
    return res.status(500).json({
      error: "Failed to generate Co-Pilot response",
      details: error.message
    });
  }
});

// AI Recommendation Summary endpoint
app.post("/api/recommendation-summary", async (req, res) => {
  try {
    const { 
      material, 
      constraints 
    } = req.body;

    if (!material || !constraints) {
      return res.status(400).json({ error: "Missing material or constraints parameter" });
    }

    const systemInstruction = `You are a principal materials scientist and senior engineering consultant.
Provide a highly rigorous, authoritative, and technically precise materials evaluation.
Avoid chatbot platitudes, generic conversational filler (e.g., "Sure, here's the evaluation..."), or first-person pronouns.
Your tone should be dry, academic, objective, and analytical, adhering strictly to professional consulting report conventions.`;

    const prompt = `Perform a comprehensive multi-objective optimization analysis for the recommended material based on the specified design envelope.

DESIGN CONTRAINTS & SERVICE ENVELOPE:
- Target Temperature: ${constraints.targetTemp}°C
- Minimum Yield Strength: ${constraints.targetYield} MPa
- Minimum Ultimate Tensile Strength (UTS): ${constraints.targetTensile} MPa
- Thermal Conductivity Threshold: ${constraints.targetThermal} W/m·K
- Surface Hardness Threshold: ${constraints.targetHardness} HRC equivalent
- Maximum Permissible Density: ${constraints.maxDensity} g/cm³
- Environmental Corrosion Shield Minimum: ${constraints.reqCorrosion}
- Target Budget Cap: ${constraints.maxCost}
- Specified Manufacturing Process: ${constraints.mfgMethod}

RECOMMENDED CANDIDATE:
- Material Name: ${material.name}
- Class/Category: ${material.class}
- Density: ${material.density.value} ${material.density.unit}
- Maximum Service Temp: ${material.maxServiceTemp.value} ${material.maxServiceTemp.unit}
- Yield Strength: ${material.yieldStrength.value} ${material.yieldStrength.unit}
- Ultimate Tensile Strength: ${material.ultimateStrength.value} ${material.ultimateStrength.unit}
- Thermal Conductivity: ${material.thermalConductivity.value} ${material.thermalConductivity.unit}
- Hardness: ${material.hardness.value} ${material.hardness.scale}
- Corrosion Resistance: ${material.corrosionResistance}
- Cost Index Level: ${material.costLevel}
- Processing Compatibility: ${material.manufacturingMethods.join(", ")}
- Strengths: ${material.strengths.join(", ")}
- Limitations: ${material.weaknesses.join(", ")}

TASK:
Generate a structured engineering recommendation summary evaluating this candidate.
You MUST:
1. Explain WHY this material is recommended for this design envelope.
2. List 3 to 4 specific performance criteria or requirements it successfully satisfies.
3. List 2 to 3 trade-offs, compromises, or risks introduced by selecting this candidate.
4. Identify a specific, realistic alternative material (from either the same or a closely competing class) that was rejected, and supply a precise metallurgical/engineering reason why it was disqualified for this specific service.

Return your response strictly as a JSON object matching this schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            whyRecommended: { 
              type: Type.STRING, 
              description: "A professional engineering narrative explaining why this material is recommended." 
            },
            satisfiedRequirements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of specific requirements satisfied by this material."
            },
            introducedCompromises: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of compromises or metallurgical trade-offs introduced."
            },
            rejectedAlternativeName: { 
              type: Type.STRING, 
              description: "The name of a realistic competing material that was rejected." 
            },
            rejectedAlternativeReason: { 
              type: Type.STRING, 
              description: "Rigorously explains why the competing material was rejected for this envelope." 
            }
          },
          required: [
            "whyRecommended", 
            "satisfiedRequirements", 
            "introducedCompromises", 
            "rejectedAlternativeName", 
            "rejectedAlternativeReason"
          ]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from the Gemini model");
    }

    const data = JSON.parse(text.trim());
    return res.json(data);

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({ 
      error: "Failed to generate AI Engineering Summary", 
      details: error.message 
    });
  }
});

// Engineering Decision Engine (EDE) - Request Constraint Extractor
app.post("/api/ede/analyze", async (req, res) => {
  try {
    const { userRequest } = req.body;
    if (!userRequest) {
      return res.status(400).json({ error: "Missing userRequest parameter" });
    }

    const systemInstruction = `You are a principal materials scientist and senior engineering parser.
Your task is to analyze the user's natural language request and extract key engineering requirements.
Be mathematically precise. If a property is not mentioned, make a reasonable estimate based on the application domain, or set it to 0 or appropriate defaults.
For numerical values, always convert to standard units:
- Operating Continuous Temperature: °C
- Yield Strength: MPa
- Ultimate Tensile Strength (UTS): MPa
- Thermal Conductivity: W/m·K
- Hardness: HRC equivalent (if HV or HB, estimate standard HRC conversion)
- Density: g/cm³`;

    const prompt = `Analyze the following engineering request:
"${userRequest}"

Extract the constraints into the requested JSON schema. 
Guidelines for estimations if not explicitly specified:
- If the user mentions "lightweight", "low weight" or "low density", set maxDensity to a value between 2.0 and 5.0 (e.g. 3.0 or 4.5). Otherwise, default to 9.0 or higher.
- If they mention "high temperature" or "extreme heat", set targetTemp to a value between 600 and 1200 (depending on application).
- If they mention "high strength" or "high yield strength", set targetYield to 600 to 1000 MPa.
- Always map corrosion resistance to: Low, Moderate, High, or Excellent.
- Always map cost level to: Low, Medium, High, or Very High.
- Always identify a preferred manufacturing method from: CNC Milling, Additive Manufacturing, Forging, Investment Casting, Extrusion, Welding.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            applicationDomain: { type: Type.STRING, description: "The engineering application domain (e.g., Aerospace propulsion, Marine structural, Biomedical devices)." },
            targetTemp: { type: Type.INTEGER, description: "Estimated operating continuous temperature in °C." },
            targetYield: { type: Type.INTEGER, description: "Estimated minimum yield strength in MPa." },
            targetTensile: { type: Type.INTEGER, description: "Estimated minimum ultimate tensile strength in MPa." },
            targetThermal: { type: Type.INTEGER, description: "Estimated minimum thermal conductivity in W/m·K." },
            targetHardness: { type: Type.INTEGER, description: "Estimated minimum surface hardness in HRC." },
            maxDensity: { type: Type.NUMBER, description: "Estimated maximum permissible density in g/cm³." },
            reqCorrosion: { type: Type.STRING, description: "Required minimum corrosion resistance level. Must be one of: Low, Moderate, High, Excellent." },
            maxCost: { type: Type.STRING, description: "Required maximum cost budget cap. Must be one of: Low, Medium, High, Very High." },
            mfgMethod: { type: Type.STRING, description: "Preferred manufacturing or processing method (e.g., CNC Milling, Additive Manufacturing, Forging, Welding, Extrusion)." },
            rationale: { type: Type.STRING, description: "A brief engineering justification of the estimated thresholds based on the application domain." }
          },
          required: [
            "applicationDomain",
            "targetTemp",
            "targetYield",
            "targetTensile",
            "targetThermal",
            "targetHardness",
            "maxDensity",
            "reqCorrosion",
            "maxCost",
            "mfgMethod",
            "rationale"
          ]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }
    const data = JSON.parse(text.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("EDE Analyze API Error:", error);
    return res.status(500).json({ error: "Failed to parse engineering constraints", details: error.message });
  }
});

// Vite middleware for development or serving static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
