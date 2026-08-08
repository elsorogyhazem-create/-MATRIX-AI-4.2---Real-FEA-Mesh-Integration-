/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * FEA MODEL WORKSPACE
 *
 * Phase 1 of the FEA modernization program. Replaces the "form"
 * mentality with an adaptive, one-question-at-a-time Engineering
 * Interview, driven entirely by the real state machine in
 * interviewStateMachine.ts (no decorative logic, no fabricated
 * completion). The green next-action state is derived directly from the
 * centralized EngineeringSessionContext workflow state - not a second,
 * independent highlighting mechanism.
 */

import React, { useState } from "react";
import { CheckCircle2, HelpCircle, Box, AlertTriangle, XCircle } from "lucide-react";
import WorkflowStatusPanel from "./WorkflowStatusPanel";
import { useEngineeringSession } from "../../cad/session/EngineeringSessionContext";
import { createEmptyInterview, type EngineeringInterviewState, type InterviewAnswer } from "../engineeringInterview/engineeringInterviewTypes";
import { getNextQuestion, computeCompleteness, getQuestionProgress, type InterviewQuestionId } from "../engineeringInterview/interviewStateMachine";
import { Body } from "../../cad/geometry/Body";

interface QuestionDefinition {
  id: InterviewQuestionId;
  prompt: string;
  whyItMatters: string;
  options: string[];
  multiSelect: boolean;
  field: keyof EngineeringInterviewState;
}

const QUESTIONS: Record<InterviewQuestionId, QuestionDefinition> = {
  COMPONENT_FUNCTION: {
    id: "COMPONENT_FUNCTION",
    prompt: "What is the primary function of this component?",
    whyItMatters: "The component's function helps determine the relevant physical behavior and candidate analysis types.",
    options: ["Structural load-bearing component", "Support / mounting component", "Motion / rotating component", "Pressure-containing component", "Thermal / heat-transfer component", "Flow-related component", "Connection / joint component", "Other"],
    multiSelect: false,
    field: "componentFunction",
  },
  ENGINEERING_OBJECTIVE: {
    id: "ENGINEERING_OBJECTIVE",
    prompt: "What do you want to verify about this component?",
    whyItMatters: "The engineering objective determines which results and criteria the analysis should focus on.",
    options: ["Strength", "Maximum stress", "Deformation", "Safety factor", "Fatigue resistance", "Buckling resistance", "Thermal performance", "Multiple objectives", "Other"],
    multiSelect: true,
    field: "engineeringObjectives",
  },
  OPERATING_CONDITION: {
    id: "OPERATING_CONDITION",
    prompt: "How does the component normally operate?",
    whyItMatters: "Operating condition affects whether a static, dynamic, or fatigue-based analysis approach is relevant.",
    options: ["Static / nearly constant loading", "Variable loading", "Impact / shock loading", "Rotating", "Vibrating", "Cyclic operation", "Thermal cycling", "Multiple conditions", "Unknown"],
    multiSelect: false,
    field: "operatingCondition",
  },
  LOAD_TYPE: {
    id: "LOAD_TYPE",
    prompt: "What type of external loading does the component experience?",
    whyItMatters: "Load type determines what boundary conditions and load cases will eventually be relevant.",
    options: ["Force", "Pressure", "Torque", "Gravity / weight", "Thermal loading", "Contact loading", "Multiple load types", "Unknown"],
    multiSelect: true,
    field: "loadTypes",
  },
  LOAD_INFORMATION: {
    id: "LOAD_INFORMATION",
    prompt: "Do you know the approximate magnitude of this load?",
    whyItMatters: "A known magnitude, even approximate, helps scope the analysis - but a precise value is not required now.",
    options: ["Known approximate value", "Unknown"],
    multiSelect: false,
    field: "loadInformation",
  },
  CONNECTION_SUPPORT: {
    id: "CONNECTION_SUPPORT",
    prompt: "How is this component connected to the surrounding system?",
    whyItMatters: "This captures the physical description only - it is not yet a validated FEA boundary condition.",
    options: ["Fixed / rigidly attached", "Bolted", "Pinned", "Welded", "Bearing-supported", "Sliding", "Contacting another component", "Multiple connection types", "Unknown"],
    multiSelect: true,
    field: "connectionTypes",
  },
  OPERATING_TEMPERATURE: {
    id: "OPERATING_TEMPERATURE",
    prompt: "What temperature does the component experience during operation?",
    whyItMatters: "Temperature affects material behavior and whether thermal effects need consideration.",
    options: ["Approximately room temperature", "Elevated temperature", "Low temperature", "Variable temperature", "Known temperature range", "Unknown"],
    multiSelect: false,
    field: "temperatureCondition",
  },
  TEMPERATURE_RANGE: {
    id: "TEMPERATURE_RANGE",
    prompt: "What is the minimum and maximum temperature?",
    whyItMatters: "A real range helps identify thermal-cycling or material-limit concerns.",
    options: [],
    multiSelect: false,
    field: "temperatureRange",
  },
  ENVIRONMENT: {
    id: "ENVIRONMENT",
    prompt: "What environment does the component operate in?",
    whyItMatters: "Environment affects corrosion, material compatibility, and degradation considerations.",
    options: ["Normal indoor environment", "Outdoor environment", "Corrosive environment", "High humidity", "High temperature", "Low temperature", "Vacuum", "Fluid environment", "Other", "Unknown"],
    multiSelect: false,
    field: "environment",
  },
  SERVICE_LIFE: {
    id: "SERVICE_LIFE",
    prompt: "How is the component expected to be used?",
    whyItMatters: "This will later support fatigue and service-life reasoning.",
    options: ["Short-duration operation", "Continuous operation", "Repeated operation", "Cyclic operation", "Long service life", "Unknown"],
    multiSelect: false,
    field: "serviceLife",
  },
  DESIGN_CONSTRAINTS: {
    id: "DESIGN_CONSTRAINTS",
    prompt: "Are there known design constraints?",
    whyItMatters: "Constraints help scope realistic recommendations later.",
    options: ["Maximum weight", "Maximum dimensions", "Cost limitation", "Manufacturing limitation", "Available material limitation", "Existing manufacturing process", "Required service life", "Required safety factor", "No known constraint"],
    multiSelect: true,
    field: "designConstraints",
  },
  ENGINEERING_TARGET: {
    id: "ENGINEERING_TARGET",
    prompt: "If a specific engineering target is known, what is it?",
    whyItMatters: "A known target (e.g. a maximum deformation or minimum safety factor) helps focus the analysis - this is optional.",
    options: ["Maximum allowable deformation", "Minimum safety factor", "Maximum stress", "Maximum temperature", "Maximum weight", "Required service life", "Not specified"],
    multiSelect: false,
    field: "engineeringTarget",
  },
};

function makeAnswer<T>(value: T, status: "answered" | "unknown" = "answered"): InterviewAnswer<T> {
  return { value: status === "unknown" ? null : value, status, source: "engineer", confidence: "confirmed" };
}

export default function FeaModelWorkspace() {
  const { modelId, cadFileName, engineeringInterview, updateEngineeringInterview, currentWorkflowStep, engineeringSetup, generateSetup, approveEngineeringSetup, feaModelDefinition, generateFeaModel, confirmFeaModelPreparation, geometryRepository, feaMesh, generateMesh, confirmMeshQualityReview, meshSettings, updateMeshSettings } = useEngineeringSession();
  const [selected, setSelected] = useState<string[]>([]);

  const interview = engineeringInterview ?? (modelId ? createEmptyInterview(modelId) : null);
  const nextQuestion = interview ? getNextQuestion(interview) : null;
  const completeness = interview ? computeCompleteness(interview) : "INCOMPLETE";
  const progress = interview ? getQuestionProgress(interview) : { answered: 0, total: 0 };
  const isNextRequiredAction = currentWorkflowStep === "ENGINEERING_INTERVIEW";

  if (!modelId || !interview) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center bg-[#FAF8F3] p-8 text-center gap-3">
        <Box className="h-8 w-8 text-[#4A5568]" />
        <h1 className="text-xl font-bold text-[#0B2D5C] font-mono">FEA MODEL WORKSPACE</h1>
        <p className="text-xs text-[#4A5568] font-mono">No active CAD model. Upload or select a model in CAD Workspace first.</p>
      </div>
    );
  }

  function submitAnswer(question: QuestionDefinition, status: "answered" | "unknown" = "answered") {
    const updated: EngineeringInterviewState = { ...interview!, updatedAt: new Date().toISOString() };
    const value: string | string[] = question.multiSelect ? selected : selected[0];
    if (question.field === "loadInformation") {
      // Real fix: loadInformation is a nested LoadInformation object
      // (magnitude/direction/variability sub-fields), not a plain
      // InterviewAnswer - writing a plain InterviewAnswer here (as the
      // generic path below does) would silently corrupt the shape
      // feaModelDefinitionOrchestrator.ts's buildLoads() expects to read
      // (interview.loadInformation?.magnitude?.status), making a real
      // "Unknown" answer here invisible to the real magnitude-required
      // check downstream.
      updated.loadInformation = { magnitude: makeAnswer(status === "unknown" ? null : (value as string), status) };
    } else {
      (updated as any)[question.field] = makeAnswer(status === "unknown" ? null : value, status);
    }
    updated.completeness = computeCompleteness(updated);
    updateEngineeringInterview(updated);
    setSelected([]);
  }

  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[#FAF8F3] p-4 space-y-3 font-sans">
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-xl font-bold tracking-tight text-[#0B2D5C] font-mono">FEA MODEL WORKSPACE</h1>
        <span className="text-[11px] font-mono text-[#4A5568]">
          Active Model: <strong className="text-[#0B2D5C]">{cadFileName ?? "Unknown"}</strong>
        </span>
      </div>

      <WorkflowStatusPanel />

      {/* ACTIVE MODEL — Section 5. Reuses the real geometryRepository
          already in the session; never re-parses the STEP file. */}
      <div className="bg-white border border-[#E3DFD3] rounded-md px-3 py-2 flex items-center justify-between text-[11px] font-mono shrink-0">
        <div className="flex items-center gap-2 text-[#4A5568]">
          <Box className="h-3.5 w-3.5" />
          <span>Source File: <strong className="text-[#0B2D5C]">{cadFileName ?? "Unknown"}</strong></span>
        </div>
        <span className="text-[#4A5568]">
          Geometry Status: <strong className="text-[#0B2D5C]">{geometryRepository ? `${(geometryRepository.getAllByType("Body") as Body[]).length} real body/bodies` : "No active CAD model"}</strong>
        </span>
      </div>

      <div className="flex items-center justify-between bg-white border border-[#E3DFD3] rounded-md px-3 py-2 text-[11px] font-mono shrink-0">
        <span className="text-[#4A5568]">Engineering Interview Progress: {progress.answered}/{progress.total}</span>
        <span
          className={`font-bold px-2 py-0.5 rounded ${
            completeness === "READY_FOR_AI_SETUP"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
              : completeness === "REQUIRES_ENGINEER_CONFIRMATION"
              ? "bg-amber-50 text-amber-700 border border-amber-300"
              : "bg-slate-100 text-[#4A5568] border border-slate-300"
          }`}
        >
          {completeness.replace(/_/g, " ")}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto">
        {nextQuestion ? (
          <div
            className={`bg-white border rounded-lg p-5 space-y-4 transition-all ${
              isNextRequiredAction ? "border-emerald-400 ring-2 ring-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]" : "border-[#E3DFD3]"
            }`}
          >
            <div className="flex items-center gap-2">
              {isNextRequiredAction && <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" title="Next required action" />}
              <h2 className="text-sm font-bold text-[#0B2D5C] font-mono">{QUESTIONS[nextQuestion].prompt}</h2>
            </div>

            <div className="flex items-start gap-2 bg-slate-50 border border-slate-200 rounded-md p-2.5">
              <HelpCircle className="h-4 w-4 text-[#4A5568] shrink-0 mt-0.5" />
              <p className="text-[11px] text-[#4A5568]">
                <strong>Why this matters:</strong> {QUESTIONS[nextQuestion].whyItMatters}
              </p>
            </div>

            {QUESTIONS[nextQuestion].options.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {QUESTIONS[nextQuestion].options.map((opt) => {
                  const isSelected = selected.includes(opt);
                  return (
                    <button
                      key={opt}
                      onClick={() => {
                        if (QUESTIONS[nextQuestion].multiSelect) {
                          setSelected((prev) => (isSelected ? prev.filter((o) => o !== opt) : [...prev, opt]));
                        } else {
                          setSelected([opt]);
                        }
                      }}
                      className={`text-left text-[11px] font-mono px-3 py-2 rounded-md border transition-colors cursor-pointer ${
                        isSelected ? "bg-[#0B2D5C] text-white border-[#0B2D5C]" : "bg-white border-[#E3DFD3] text-[#243B53] hover:bg-slate-50"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 border-t border-[#E3DFD3]">
              <button
                onClick={() => submitAnswer(QUESTIONS[nextQuestion])}
                disabled={selected.length === 0}
                className="bg-[#C9992A] hover:bg-[#B3841E] disabled:opacity-40 disabled:cursor-not-allowed text-[#0B2D5C] font-mono text-xs font-bold px-4 py-2 rounded-md cursor-pointer"
              >
                CONFIRM ANSWER
              </button>
              <button
                onClick={() => submitAnswer(QUESTIONS[nextQuestion], "unknown")}
                className="text-[#4A5568] hover:text-[#0B2D5C] font-mono text-[11px] font-bold px-3 py-2 rounded-md cursor-pointer border border-[#E3DFD3]"
              >
                Unknown / I don't know
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="bg-white border border-emerald-300 rounded-lg p-6 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
              <h2 className="text-sm font-bold text-[#0B2D5C] font-mono">Engineering Interview Complete</h2>
              <p className="text-[11px] text-[#4A5568]">
                {completeness === "REQUIRES_ENGINEER_CONFIRMATION"
                  ? "Some critical answers are 'Unknown' - please review before AI FEA Setup."
                  : "This engineering description is ready for AI FEA Setup."}
              </p>
            </div>

            {/* AI Engineering Setup */}
            <div
              className={`bg-white border rounded-lg p-5 space-y-4 ${
                currentWorkflowStep === "AI_ENGINEERING_SETUP" ? "border-emerald-400 ring-2 ring-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]" : "border-[#E3DFD3]"
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0B2D5C] font-mono flex items-center gap-2">
                  {currentWorkflowStep === "AI_ENGINEERING_SETUP" && <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" title="Next required action" />}
                  AI ENGINEERING SETUP
                </h2>
                <button
                  onClick={() => generateSetup()}
                  className="bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] font-mono text-xs font-bold px-3.5 py-2 rounded-md cursor-pointer"
                >
                  {engineeringSetup ? "REGENERATE SETUP" : "GENERATE AI ENGINEERING SETUP"}
                </button>
              </div>

              {engineeringSetup && (
                <>
                  {/* Analysis Type Recommendation */}
                  <div className="border border-[#E3DFD3] rounded-md p-3 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Analysis Type — AI Recommendation</span>
                    <p className="text-sm font-bold text-[#0B2D5C] font-mono">{engineeringSetup.analysisRecommendation?.analysisType ?? "Not yet determined"}</p>
                    <p className="text-[11px] text-[#4A5568]">{engineeringSetup.analysisRecommendation?.reason}</p>
                    {engineeringSetup.analysisRecommendation && !engineeringSetup.analysisRecommendation.solverAvailable && (
                      <p className="text-[10px] text-amber-700 font-mono font-bold">Solver implementation not yet available.</p>
                    )}
                  </div>

                  {/* Material Candidates */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Material Candidates — AI Recommendation</span>
                    {engineeringSetup.materialCandidates.slice(0, 5).map((c) => (
                      <div key={c.materialId} className="border border-[#E3DFD3] rounded-md p-2.5 text-[11px] font-mono">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#0B2D5C]">{c.materialName}</span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                              c.tier === "RECOMMENDED" ? "bg-emerald-50 text-emerald-700 border border-emerald-300" :
                              c.tier === "REJECTED" ? "bg-red-50 text-red-700 border border-red-300" :
                              "bg-amber-50 text-amber-700 border border-amber-300"
                            }`}
                          >
                            {c.tier.replace(/_/g, " ")}
                          </span>
                        </div>
                        <div className="text-[#4A5568] mt-1">Cost: {c.costLevel} · Availability: {c.availability} (requires verification)</div>
                        {c.reasons.map((r, i) => <div key={i} className="text-[#4A5568] mt-0.5">- {r}</div>)}
                      </div>
                    ))}
                  </div>

                  {/* Assumptions */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Assumptions</span>
                    {engineeringSetup.assumptions.map((a, i) => (
                      <div key={i} className="text-[11px] text-[#4A5568] font-mono flex items-center gap-2">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300">{a.state.replace(/_/g, " ")}</span>
                        {a.description}
                      </div>
                    ))}
                  </div>

                  {/* Validation + Approval */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#E3DFD3]">
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-1 rounded ${
                        engineeringSetup.validationState === "READY_FOR_ENGINEER_APPROVAL" ? "bg-emerald-50 text-emerald-700 border border-emerald-300" : "bg-slate-100 text-[#4A5568] border border-slate-300"
                      }`}
                    >
                      {engineeringSetup.validationState.replace(/_/g, " ")}
                    </span>
                    <button
                      onClick={() => approveEngineeringSetup()}
                      disabled={engineeringSetup.validationState !== "READY_FOR_ENGINEER_APPROVAL" || engineeringSetup.engineerApproval.approved}
                      className={`font-mono text-xs font-bold px-4 py-2 rounded-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                        engineeringSetup.validationState === "READY_FOR_ENGINEER_APPROVAL" && !engineeringSetup.engineerApproval.approved
                          ? "bg-emerald-500 hover:bg-emerald-600 text-white ring-2 ring-emerald-300"
                          : "bg-slate-200 text-[#4A5568]"
                      }`}
                    >
                      {engineeringSetup.engineerApproval.approved ? "APPROVED" : "APPROVE FEA SETUP"}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* FEA MODEL DEFINITION (Phase 5) — real Phase 4 engine, only
                displayed once the AI Engineering Setup exists. */}
            {engineeringSetup && (
              <div
                className={`bg-white border rounded-lg p-5 space-y-4 ${
                  currentWorkflowStep === "FEA_MODEL_PREPARATION" ? "border-emerald-400 ring-2 ring-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]" : "border-[#E3DFD3]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B2D5C] font-mono flex items-center gap-2">
                    {currentWorkflowStep === "FEA_MODEL_PREPARATION" && <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" title="Next required action" />}
                    FEA MODEL DEFINITION
                  </h2>
                  <button
                    onClick={() => generateFeaModel()}
                    className="bg-[#C9992A] hover:bg-[#B3841E] text-[#0B2D5C] font-mono text-xs font-bold px-3.5 py-2 rounded-md cursor-pointer"
                  >
                    {feaModelDefinition ? "REGENERATE FEA MODEL" : "PREPARE FEA MODEL"}
                  </button>
                </div>

                {feaModelDefinition && (
                  <>
                    {/* Boundary Conditions — Section 9 */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Boundary Conditions</span>
                      {feaModelDefinition.boundaryConditions.length === 0 ? (
                        <div className="text-[11px] font-mono text-red-700 bg-red-50 border border-red-300 rounded-md p-2">
                          BLOCKED — BOUNDARY CONDITION REQUIRED
                        </div>
                      ) : (
                        feaModelDefinition.boundaryConditions.map((bc, i) => (
                          <div key={i} className="border border-[#E3DFD3] rounded-md p-2 text-[11px] font-mono">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[#0B2D5C]">{bc.type}</span>
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-300">
                                {bc.confirmation === "confirmed" ? "CONFIRMED" : "REQUIRES CONFIRMATION"}
                              </span>
                            </div>
                            <div className="text-[#4A5568] mt-0.5">{bc.targetDescription}</div>
                            <div className="text-[#4A5568]">DOF: {bc.degreesOfFreedom}</div>
                            <div className="text-[9px] text-slate-400 mt-0.5">Source: {bc.source === "ai_recommendation" ? "AI RECOMMENDATION" : "ENGINEER PROVIDED"}</div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Loads — Section 10 */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Loads</span>
                      {feaModelDefinition.loads.length === 0 ? (
                        <div className="text-[11px] font-mono text-red-700 bg-red-50 border border-red-300 rounded-md p-2">BLOCKED — LOAD REQUIRED</div>
                      ) : (
                        feaModelDefinition.loads.map((load, i) => (
                          <div key={i} className="border border-[#E3DFD3] rounded-md p-2 text-[11px] font-mono">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[#0B2D5C]">{load.loadType}</span>
                              {load.magnitudeRequired ? (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-50 text-red-700 border border-red-300">LOAD MAGNITUDE REQUIRED</span>
                              ) : (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-300">REQUIRES CONFIRMATION</span>
                              )}
                            </div>
                            <div className="text-[#4A5568] mt-0.5">Direction: {load.direction ?? "Not specified"}</div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Temperature — Section 11 */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Temperature / Thermal Conditions</span>
                      {!feaModelDefinition.temperature ? (
                        <div className="text-[11px] font-mono text-[#4A5568] bg-slate-50 border border-slate-200 rounded-md p-2">TEMPERATURE CONDITION NOT REQUIRED</div>
                      ) : feaModelDefinition.temperature.rangeRequired ? (
                        <div className="text-[11px] font-mono text-red-700 bg-red-50 border border-red-300 rounded-md p-2">BLOCKED — TEMPERATURE RANGE REQUIRED</div>
                      ) : (
                        <div className="border border-[#E3DFD3] rounded-md p-2 text-[11px] font-mono">
                          <span className="font-bold text-[#0B2D5C]">{feaModelDefinition.temperature.minC}°C – {feaModelDefinition.temperature.maxC}°C</span>
                          <div className="text-[9px] text-slate-400 mt-0.5">
                            {feaModelDefinition.temperature.source === "ai_recommendation" ? "AI ASSUMPTION" : "ENGINEER PROVIDED"} ·{" "}
                            {feaModelDefinition.temperature.confirmation === "confirmed" ? "CONFIRMED" : "ENGINEER CONFIRMATION REQUIRED"}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Contacts — Section 12 */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Contacts</span>
                      {!feaModelDefinition.contacts ? (
                        <div className="text-[11px] font-mono text-[#4A5568] bg-slate-50 border border-slate-200 rounded-md p-2">Single-body geometry — no contact review needed.</div>
                      ) : (
                        <div className="text-[11px] font-mono text-amber-700 bg-amber-50 border border-amber-300 rounded-md p-2">
                          CONTACT REVIEW REQUIRED — {feaModelDefinition.contacts.bodyCount} real bodies detected. No automatic contact-detection algorithm exists; no friction/behavior assumption is made.
                        </div>
                      )}
                    </div>

                    {/* Mesh Strategy — Section 13 */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Mesh Strategy Recommendation</span>
                      <div className="border border-[#E3DFD3] rounded-md p-2 text-[11px] font-mono">
                        <span className="font-bold text-[#0B2D5C]">{feaModelDefinition.mesh.strategy}</span>
                        <div className="text-[#4A5568] mt-0.5">{feaModelDefinition.mesh.reason}</div>
                        <div className="text-[9px] text-slate-400 mt-1">Mesh Status: NOT GENERATED · Mesh Quality: NOT AVAILABLE (no mesh generator exists in this codebase)</div>
                      </div>
                    </div>

                    {/* Critical Assumptions — Section 14 */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono font-bold text-[#4A5568] uppercase">Critical Assumptions / Confirmation Required</span>
                      {feaModelDefinition.confirmationRequired.length === 0 && feaModelDefinition.blockingReasons.length === 0 ? (
                        <div className="text-[11px] font-mono text-emerald-700 bg-emerald-50 border border-emerald-300 rounded-md p-2">No pending confirmations.</div>
                      ) : (
                        <>
                          {feaModelDefinition.blockingReasons.map((r, i) => (
                            <div key={`b${i}`} className="text-[11px] font-mono text-red-700 flex items-center gap-1.5">
                              <XCircle className="h-3 w-3 shrink-0" /> BLOCKED: {r}
                            </div>
                          ))}
                          {feaModelDefinition.confirmationRequired.map((r, i) => (
                            <div key={`c${i}`} className="text-[11px] font-mono text-amber-700 flex items-center gap-1.5">
                              <AlertTriangle className="h-3 w-3 shrink-0" /> {r}
                            </div>
                          ))}
                        </>
                      )}
                    </div>

                    {/* Validation + Readiness + Confirmation — Sections 16/17/15 */}
                    <div className="pt-2 border-t border-[#E3DFD3] space-y-2">
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-1 rounded ${
                            feaModelDefinition.readinessState === "INCOMPLETE"
                              ? "bg-red-50 text-red-700 border border-red-300"
                              : feaModelDefinition.readinessState === "REQUIRES_ENGINEER_CONFIRMATION"
                              ? "bg-amber-50 text-amber-700 border border-amber-300"
                              : "bg-slate-100 text-[#4A5568] border border-slate-300"
                          }`}
                        >
                          {feaModelDefinition.readinessState === "SOLVER_NOT_AVAILABLE"
                            ? "FEA MODEL PREPARATION COMPLETE — SOLVER NOT AVAILABLE"
                            : feaModelDefinition.readinessState.replace(/_/g, " ")}
                        </span>
                        <button
                          onClick={() => confirmFeaModelPreparation()}
                          disabled={feaModelDefinition.readinessState === "INCOMPLETE" || !!feaModelDefinition.engineerConfirmations.all}
                          className={`font-mono text-xs font-bold px-4 py-2 rounded-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            feaModelDefinition.readinessState !== "INCOMPLETE" && !feaModelDefinition.engineerConfirmations.all
                              ? "bg-emerald-500 hover:bg-emerald-600 text-white ring-2 ring-emerald-300"
                              : "bg-slate-200 text-[#4A5568]"
                          }`}
                        >
                          {feaModelDefinition.engineerConfirmations.all ? "CONFIRMED" : "CONFIRM FEA MODEL PREPARATION"}
                        </button>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">NUMERICAL FEA SOLVER NOT AVAILABLE — this codebase has no real numerical solver implementation.</div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* MESH GENERATION & QUALITY (Phase 8) — real integration with
                the isolated Gmsh mesh service. Only shown once FEA Model
                Preparation has been confirmed, matching the real
                prerequisite chain. */}
            {feaModelDefinition?.engineerConfirmations.all && (
              <div
                className={`bg-white border rounded-lg p-5 space-y-3 ${
                  currentWorkflowStep === "MESH_GENERATION" || currentWorkflowStep === "MESH_QUALITY_REVIEW"
                    ? "border-emerald-400 ring-2 ring-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.25)]"
                    : "border-[#E3DFD3]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#0B2D5C] font-mono flex items-center gap-2">
                    {(currentWorkflowStep === "MESH_GENERATION" || currentWorkflowStep === "MESH_QUALITY_REVIEW") && (
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shrink-0" title="Next required action" />
                    )}
                    MESH GENERATION &amp; QUALITY
                  </h2>
                  <button
                    onClick={() => generateMesh()}
                    disabled={currentWorkflowStep !== "MESH_GENERATION" && !feaMesh}
                    className="bg-[#C9992A] hover:bg-[#B3841E] disabled:opacity-40 disabled:cursor-not-allowed text-[#0B2D5C] font-mono text-xs font-bold px-3.5 py-2 rounded-md cursor-pointer"
                  >
                    {feaMesh ? "REGENERATE MESH" : "GENERATE MESH"}
                  </button>
                </div>

                {/* Real, engineer-configurable mesh settings (Part C) */}
                <div className="border border-[#E3DFD3] rounded-md p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">Mesh Settings</span>
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${meshSettings.source === "ai_recommendation" ? "bg-amber-50 text-amber-700 border border-amber-300" : "bg-emerald-50 text-emerald-700 border border-emerald-300"}`}>
                      {meshSettings.source === "ai_recommendation" ? "AI RECOMMENDATION" : "ENGINEER CONFIRMED"}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    <label className="flex flex-col gap-0.5">
                      <span className="text-[9px] text-slate-400">Minimum Element Size (mm)</span>
                      <input
                        type="number"
                        step="0.1"
                        min="0.01"
                        value={meshSettings.minimumElementSize ?? ""}
                        onChange={(e) => updateMeshSettings({ minimumElementSize: e.target.value === "" ? null : Number(e.target.value) })}
                        className="border border-[#E3DFD3] rounded px-2 py-1 text-[#0B2D5C] font-bold"
                      />
                    </label>
                    <label className="flex flex-col gap-0.5">
                      <span className="text-[9px] text-slate-400">Maximum Element Size (mm)</span>
                      <input
                        type="number"
                        step="0.5"
                        min="0.01"
                        value={meshSettings.maximumElementSize ?? ""}
                        onChange={(e) => updateMeshSettings({ maximumElementSize: e.target.value === "" ? null : Number(e.target.value) })}
                        className="border border-[#E3DFD3] rounded px-2 py-1 text-[#0B2D5C] font-bold"
                      />
                    </label>
                  </div>
                </div>

                {feaMesh && (
                  <>
                    {feaMesh.generationStatus === "UNAVAILABLE" || feaMesh.generationStatus === "FAILED" ? (
                      <div className="border border-red-300 bg-red-50 rounded-md p-2.5 text-[11px] font-mono text-red-700">
                        {feaMesh.generationStatus === "UNAVAILABLE" ? "REAL MESH GENERATOR / SERVICE NOT AVAILABLE" : "MESH GENERATION FAILED"}
                        <div className="text-[10px] text-red-600 mt-1">{feaMesh.statusReason}</div>
                      </div>
                    ) : (
                      <>
                        {/* Real, measured mesh statistics from the real Gmsh service */}
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                          <div className="border border-[#E3DFD3] rounded-md p-2">
                            <span className="text-[9px] text-slate-400 uppercase">Real Nodes</span>
                            <div className="font-bold text-[#0B2D5C]">{feaMesh.nodeCount ?? "—"}</div>
                          </div>
                          <div className="border border-[#E3DFD3] rounded-md p-2">
                            <span className="text-[9px] text-slate-400 uppercase">Real Tetrahedral Elements</span>
                            <div className="font-bold text-[#0B2D5C]">{feaMesh.tetrahedraCount ?? "—"}</div>
                          </div>
                        </div>

                        {/* Real, measured quality — explicitly labeled minSICN, never renamed */}
                        <div className="border border-[#E3DFD3] rounded-md p-2.5 text-[11px] font-mono space-y-1">
                          <span className="text-[9px] text-slate-400 uppercase">Measured Mesh Quality (minSICN)</span>
                          {feaMesh.quality.status === "CALCULATED" ? (
                            <>
                              <div className="text-[#0B2D5C]">
                                Min: <strong>{feaMesh.quality.minimum?.toFixed(4)}</strong> · Max: <strong>{feaMesh.quality.maximum?.toFixed(4)}</strong> · Avg: <strong>{feaMesh.quality.average?.toFixed(4)}</strong>
                              </div>
                              <div className="text-[#4A5568]">Invalid/inverted elements: {feaMesh.quality.invalidElements}</div>
                              <div className="text-[9px] text-slate-400 mt-1">
                                MIN SICN (Minimum Signed Inverse Condition Number): 1.0 = ideal reference shape · 0.0 = degenerate · negative = inverted/invalid element.
                              </div>
                            </>
                          ) : (
                            <div className="text-amber-700">{feaMesh.quality.status} — {feaMesh.quality.reason ?? "Quality could not be measured."}</div>
                          )}
                        </div>

                        {/* Real quality gate — measured result vs configurable engineering criterion, clearly distinguished */}
                        <div className="flex items-center justify-between pt-2 border-t border-[#E3DFD3]">
                          <span
                            className={`text-[10px] font-mono font-bold px-2 py-1 rounded ${
                              feaMesh.qualityGateState === "PASS"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                                : feaMesh.qualityGateState === "WARNING"
                                ? "bg-amber-50 text-amber-700 border border-amber-300"
                                : feaMesh.qualityGateState === "FAIL"
                                ? "bg-red-50 text-red-700 border border-red-300"
                                : "bg-slate-100 text-[#4A5568] border border-slate-300"
                            }`}
                            title="PASS/WARNING/FAIL are derived from a configurable engineering acceptance criterion, not a universal physical law - the one universal rule is that any invalid/inverted element always produces FAIL."
                          >
                            QUALITY GATE: {feaMesh.qualityGateState}
                          </span>
                          <button
                            onClick={() => confirmMeshQualityReview()}
                            disabled={feaMesh.qualityGateState === "FAIL" || feaMesh.qualityGateState === "UNAVAILABLE" || feaMesh.qualityGateState === "NOT_GENERATED"}
                            className={`font-mono text-xs font-bold px-4 py-2 rounded-md cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                              feaMesh.qualityGateState === "PASS" || feaMesh.qualityGateState === "WARNING"
                                ? "bg-emerald-500 hover:bg-emerald-600 text-white ring-2 ring-emerald-300"
                                : "bg-slate-200 text-[#4A5568]"
                            }`}
                          >
                            CONFIRM MESH QUALITY REVIEW
                          </button>
                        </div>
                        {feaMesh.qualityGateState === "FAIL" && (
                          <div className="text-[10px] font-mono text-red-700">BLOCKED — a real invalid/inverted element was detected. Review is not possible until the mesh is regenerated without invalid elements.</div>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
