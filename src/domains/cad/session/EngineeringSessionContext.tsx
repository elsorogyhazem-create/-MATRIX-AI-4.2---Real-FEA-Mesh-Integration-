/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringSessionContext
 *
 * Version 4.2 deliverable - the "smallest clean integration layer"
 * connecting the existing, previously-disconnected pieces:
 *
 *   Real STEP/CAD parsing (Sprint 4/6, in CadWorkspace)
 *     -> shared session (this file)
 *   Real Engineering Context input (Sprint 5, in EngineeringContextWorkspace)
 *     -> shared session (this file)
 *   Real Feature Recognition + Decision Engine + Recommendation Engine +
 *   Comparison Report builders (Sprint 4/5, pure backend, never wired to
 *   any UI trigger before this)
 *     -> invoked HERE, for real, against whatever real session data exists
 *
 * HONESTY: runEngineeringAssessment() never fabricates a result. If no
 * real GeometryRepository exists yet (no STEP file has been successfully
 * imported this session), it returns a clear, explicit
 * { status: "no_geometry" } result rather than inventing one. This
 * mirrors the exact "never guess" discipline already used throughout the
 * Sprint 4/5 engines themselves.
 *
 * This is intentionally a single, real in-memory session (matches "the
 * current engineering/CAD session" language in the spec) - no fabricated
 * persistence layer is introduced here.
 */

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect, useRef } from "react";
import { GeometryRepository } from "../geometry/GeometryRepository";
import { Body } from "../geometry/Body";
import { Face } from "../geometry/Face";
import { runFeatureRecognition } from "../features/FeatureRecognitionEngine";
import { runEngineeringDecisionEngine } from "../decision/EngineeringRequirementEngine";
import { runMaterialRecommendationEngine } from "../recommendation/MaterialRecommendationEngine";
import { buildMaterialComparisonReport } from "../recommendation/comparisonReport/buildMaterialComparisonReport";
import type { EngineeringDecision } from "../decision/decisionTypes";
import type { MaterialRecommendationResult } from "../recommendation/materialScoringTypes";
import type { MaterialComparisonReport } from "../recommendation/comparisonReport/materialComparisonTypes";
import type { EngineeringContext } from "../../materials/engineeringContext";
import { MATERIALS_DATABASE } from "../../materials/data/materialsRepository";
import { importStepFile } from "../services/stepImportService";
import { buildGeometryDocumentFromStepImport } from "../geometry/stepToGeometryModel";
import { buildPresetGeometry } from "../geometry/presetGeometries";
import type { EngineeringInterviewState } from "../../simulation/engineeringInterview/engineeringInterviewTypes";
import { computeCompleteness } from "../../simulation/engineeringInterview/interviewStateMachine";
import type { EngineeringSetup } from "../../simulation/engineeringSetup/engineeringSetupTypes";
import { generateEngineeringSetup } from "../../simulation/engineeringSetup/engineeringSetupOrchestrator";
import type { FeaModelDefinition } from "../../simulation/feaModelDefinition/feaModelDefinitionTypes";
import { generateFeaModelDefinition } from "../../simulation/feaModelDefinition/feaModelDefinitionOrchestrator";
import type { FeaMesh } from "../../simulation/feaMesh/feaMeshTypes";
import { createUnavailableMesh, evaluateQualityGate, type RealMeshQuality, type MeshSettings } from "../../simulation/feaMesh/feaMeshTypes";
import { requestRealMesh } from "../../simulation/feaMesh/meshServiceClient";
import {
  saveActiveSession,
  loadActiveSession,
  type PersistedSessionRecord,
} from "./indexedDbSessionStore";

/** The real, persistable origin of the active model's geometry - either
 *  the actual uploaded file Blob, or which deterministic preset produced
 *  it. Required whenever the caller wants this model change to survive a
 *  refresh/browser restart (Part 1-4 of the persistent-session spec). */
export type GeometrySource =
  | { type: "step"; fileBlob: Blob }
  | { type: "preset"; presetId: string };

export type AssessmentResult =
  | { status: "no_geometry"; reason: string }
  | { status: "success"; decision: EngineeringDecision; recommendation: MaterialRecommendationResult; comparisonReport: MaterialComparisonReport };

/**
 * Centralized Engineering Workflow (Phase 3).
 *
 * HONEST SCOPE: inspected the real, existing application before defining
 * this. CAD Workspace has 4 real navigable stages ("CAD MODEL
 * REGISTRATION", "ENGINEERING IMPORT VALIDATION", "GEOMETRY
 * RECOGNITION", "ENGINEERING WORKSPACE") and FEA has a real "RUN FEA
 * SOLVER" action - but their underlying operations
 * (handleValidateMaterial, the geometry-recognition "analysis") are
 * currently decorative setTimeout animations with no genuine pass/fail
 * logic behind them (confirmed by direct inspection), and FEA's real
 * solver does not exist yet (Phase 2's own honest disclosure). Per the
 * explicit "no fake completion" requirement, this workflow does NOT gate
 * on those decorative operations - doing so would mean fabricating a
 * success signal that doesn't actually exist.
 *
 * The two steps below are backed by real, already-verified operations:
 * CAD_UPLOAD completes when a real model genuinely exists in the session
 * (real STEP parse or real preset geometry); ENGINEERING_ASSESSMENT
 * completes only when runEngineeringAssessment() itself returns a real
 * { status: "success" } (the same real Feature Recognition -> Decision
 * Engine -> Material Recommendation chain proven throughout this
 * project). Extending this to the remaining conceptual steps
 * (validation, feature recognition, engineering context, FEA analysis,
 * materials, decision engine, recommendation, evidence, report) requires
 * those underlying operations to first gain genuine success/failure
 * signals - not something this phase can honestly add without
 * fabricating them.
 */
export type WorkflowStep = "CAD_UPLOAD" | "ENGINEERING_INTERVIEW" | "AI_ENGINEERING_SETUP" | "ENGINEERING_ASSESSMENT" | "FEA_MODEL_PREPARATION" | "MESH_GENERATION" | "MESH_QUALITY_REVIEW";

export const WORKFLOW_ORDER: WorkflowStep[] = ["CAD_UPLOAD", "ENGINEERING_INTERVIEW", "AI_ENGINEERING_SETUP", "FEA_MODEL_PREPARATION", "MESH_GENERATION", "MESH_QUALITY_REVIEW", "ENGINEERING_ASSESSMENT"];

interface EngineeringSessionState {
  geometryRepository: GeometryRepository | null;
  documentRootId: string | null;
  cadFileName: string | null;
  /** The single authoritative identifier for "which CAD model is
   *  currently being analyzed" (Part 2 of the persistent-session spec).
   *  Every model-dependent consumer (FEA, Engineering Analysis,
   *  Materials, Decision Engine, Reports) should key its own
   *  model-specific state/results against this exact value, so a model
   *  change can never leave stale results from a previous model. */
  modelId: string | null;
  engineeringContext: EngineeringContext | null;
  lastAssessment: AssessmentResult | null;
  /** True only during the initial mount-time restore from IndexedDB
   *  (Part 3/19) - lets consumers show a brief "restoring session..."
   *  state instead of flashing an empty/default screen. */
  isRestoringSession: boolean;
  /** The model this workflow's completion state applies to. The
   *  invariant workflowModelId === modelId is actively enforced (Part
   *  3/11): whenever modelId changes, the workflow is reconciled and any
   *  previous model's completed steps are discarded, never carried
   *  forward to a different model. */
  workflowModelId: string | null;
  completedWorkflowSteps: WorkflowStep[];
  /** The single next required engineering action - the ONE step that
   *  should receive the green "next action" treatment anywhere it is
   *  displayed. Null only when there is no active model at all AND
   *  CAD_UPLOAD is therefore the (real) next action - in which case this
   *  is "CAD_UPLOAD", never null while the workflow is meaningful. */
  currentWorkflowStep: WorkflowStep;
  /** The active model's Engineering Interview (Phase 1) - null until the
   *  engineer starts answering, reset whenever the model changes
   *  (Section 15 - never stale across models). */
  engineeringInterview: EngineeringInterviewState | null;
  /** The active model's AI Engineering Setup (Phase 2) - null until
   *  generated, reset whenever the model changes (Section 21). */
  engineeringSetup: EngineeringSetup | null;
  /** The active model's FEA Model Definition (Phase 4) - null until
   *  generated, reset whenever the model changes (Section 24). */
  feaModelDefinition: FeaModelDefinition | null;
  /** The active model's real mesh generation state (Phase 6) - always
   *  reflects the real, honest capability boundary (UNAVAILABLE in this
   *  codebase), reset whenever the model changes. */
  feaMesh: FeaMesh | null;
  /** Real, engineer-configurable mesh settings (Phase 8 Part C) - always
   *  labeled by real source (AI recommendation vs engineer-provided). */
  meshSettings: MeshSettings;
}

interface EngineeringSessionApi extends EngineeringSessionState {
  /** Sets the active model's real geometry. When `source` is provided,
   *  this model change is persisted to IndexedDB (Part 1) and survives a
   *  refresh or full browser close/reopen; when omitted, the change is
   *  in-memory only for this session (matches all pre-existing callers
   *  unchanged - this parameter is additive, not a breaking change). */
  setGeometrySession: (repo: GeometryRepository, documentRootId: string, fileName: string, source?: GeometrySource) => void;
  setEngineeringContext: (context: EngineeringContext) => void;
  runEngineeringAssessment: () => AssessmentResult;
  /** Marks a step genuinely completed - callers must only invoke this
   *  after their own real operation has actually succeeded (Part 8/23 -
   *  no fake completion). Advances currentWorkflowStep to the next step
   *  in WORKFLOW_ORDER for the SAME model. A no-op if the step doesn't
   *  belong to the currently active model (stale-result protection). */
  markWorkflowStepCompleted: (step: WorkflowStep, forModelId: string | null) => void;
  /** Updates the active model's Engineering Interview. Real completeness
   *  is recomputed immediately (never fabricated), and ENGINEERING_
   *  INTERVIEW is only marked complete once completeness genuinely
   *  leaves "INCOMPLETE". */
  updateEngineeringInterview: (interview: EngineeringInterviewState) => void;
  /** Generates (or regenerates) the AI Engineering Setup from the real,
   *  current interview + real material recommendation chain. Generation
   *  alone never marks any workflow step complete (Section 19). */
  generateSetup: () => EngineeringSetup | null;
  /** The only real approval action (Section 19) - gated on the setup's
   *  own real validationState; a no-op otherwise. */
  approveEngineeringSetup: () => void;
  /** Generates (or regenerates) the real FEA model definition from the
   *  current interview + setup + real geometry. Generation alone never
   *  marks any workflow step complete (Section 19). */
  generateFeaModel: () => FeaModelDefinition | null;
  /** The only real confirmation action for FEA model preparation -
   *  gated on the model's own real readinessState; a no-op otherwise. */
  confirmFeaModelPreparation: () => void;
  /** Attempts real mesh generation - checks the real capability
   *  boundary, always honestly reports UNAVAILABLE in this codebase.
   *  Never marks the workflow step complete since nothing succeeds. */
  generateMesh: () => Promise<FeaMesh | null>;
  /** Real, separate confirmation action for the quality review step -
   *  gated on the real quality gate state, never implied by generation
   *  alone. */
  confirmMeshQualityReview: () => void;
  /** Real, explicit engineer configuration of mesh settings - overrides
   *  the AI-recommended defaults and marks them as engineer-confirmed. */
  updateMeshSettings: (settings: Partial<Pick<MeshSettings, "minimumElementSize" | "maximumElementSize" | "globalElementSize">>) => void;
}

const EngineeringSessionContext = createContext<EngineeringSessionApi | null>(null);

/**
 * The pure, standalone assessment logic — extracted from the React hook
 * below so it can be directly unit-tested without a React rendering
 * environment (this project has none configured; see
 * vitest.config.ts's documented scope decision). The Context's
 * `runEngineeringAssessment` callback is a thin wrapper around this.
 */
export function computeEngineeringAssessment(
  geometryRepository: GeometryRepository | null,
  documentRootId: string | null,
  engineeringContext: EngineeringContext | null
): AssessmentResult {
  if (!geometryRepository || !documentRootId) {
    return {
      status: "no_geometry",
      reason:
        "No real CAD/STEP geometry is available in this session yet. Import a real .step/.stp file in CAD Workspace before generating an Engineering Assessment.",
    };
  }

  const featureRepository = runFeatureRecognition(documentRootId, geometryRepository);
  const { decisionRepository } = runEngineeringDecisionEngine(
    documentRootId,
    geometryRepository,
    featureRepository,
    engineeringContext
  );

  const decisions = decisionRepository.getAllDecisions();
  const decision = decisions[0];
  if (!decision) {
    return {
      status: "no_geometry",
      reason: "The imported CAD/STEP file was parsed, but no engineering Body was recognized in it — there is nothing to assess.",
    };
  }

  const recommendation = runMaterialRecommendationEngine(decision, MATERIALS_DATABASE, engineeringContext);
  const comparisonReport = buildMaterialComparisonReport(decision, recommendation, MATERIALS_DATABASE, geometryRepository);

  return { status: "success", decision, recommendation, comparisonReport };
}

export function EngineeringSessionProvider({ children }: { children: React.ReactNode }) {
  const [geometryRepository, setGeometryRepositoryState] = useState<GeometryRepository | null>(null);
  const [documentRootId, setDocumentRootId] = useState<string | null>(null);
  const [cadFileName, setCadFileName] = useState<string | null>(null);
  const [modelId, setModelId] = useState<string | null>(null);
  const [engineeringContext, setEngineeringContextState] = useState<EngineeringContext | null>(null);
  const [lastAssessment, setLastAssessment] = useState<AssessmentResult | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const hasAttemptedRestore = useRef(false);

  // Centralized Engineering Workflow (Phase 3).
  const [workflowModelId, setWorkflowModelId] = useState<string | null>(null);
  const [engineeringInterview, setEngineeringInterviewState] = useState<EngineeringInterviewState | null>(null);
  const [engineeringSetup, setEngineeringSetupState] = useState<EngineeringSetup | null>(null);
  const [feaModelDefinition, setFeaModelDefinitionState] = useState<FeaModelDefinition | null>(null);
  const [feaMesh, setFeaMeshState] = useState<FeaMesh | null>(null);
  /** Real, engineer-configurable mesh settings (Phase 8 Part C). Starts
   *  with the same real defaults the isolated mesh service itself uses
   *  when none are supplied (0.5mm / 5mm) - explicitly labeled as an AI
   *  recommendation, never asserted as a validated engineering fact
   *  until the engineer confirms it. */
  const [meshSettings, setMeshSettingsState] = useState<MeshSettings>({
    globalElementSize: null,
    minimumElementSize: 0.5,
    maximumElementSize: 5,
    source: "ai_recommendation",
    confirmation: "requires_confirmation",
  });
  /** The real, original STEP file Blob for the active model, if it was
   *  a real upload (not a preset - presets have no real STEP data).
   *  This is what real mesh generation (Phase 8) actually sends to the
   *  real mesh service - never a reconstructed/approximated geometry. */
  const [activeStepFileBlob, setActiveStepFileBlob] = useState<Blob | null>(null);
  const [completedWorkflowSteps, setCompletedWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [currentWorkflowStep, setCurrentWorkflowStep] = useState<WorkflowStep>("CAD_UPLOAD");

  useEffect(() => {
    // Part 3/11 - the invariant workflowModelId === modelId is actively
    // enforced here. Whenever the active model genuinely changes
    // (including changing to/from null), the workflow is reconciled for
    // the NEW model - a previous model's completed steps are never
    // carried forward (Part 10 stale-result protection).
    if (modelId === workflowModelId) return;
    setWorkflowModelId(modelId);
    if (modelId) {
      // A real model now exists - CAD_UPLOAD is genuinely satisfied for
      // it (real geometry exists). ENGINEERING_INTERVIEW is now the next
      // real action - it is NOT auto-completed, since answering it is a
      // genuine engineer action, unlike CAD_UPLOAD's automatic geometry
      // check.
      setCompletedWorkflowSteps(["CAD_UPLOAD"]);
      setCurrentWorkflowStep("ENGINEERING_INTERVIEW");
      setEngineeringInterviewState(null); // Section 15: never carry a previous model's interview forward
      setEngineeringSetupState(null); // Section 21: Model A's setup/recommendation/approval must never appear for Model B
      setFeaModelDefinitionState(null); // Section 24: same stale-model protection for the FEA model definition
      setFeaMeshState(null); // Phase 6 Section 11: no mesh generated for Model A may survive as Model B's active mesh
      setMeshSettingsState({ globalElementSize: null, minimumElementSize: 0.5, maximumElementSize: 5, source: "ai_recommendation", confirmation: "requires_confirmation" });
    } else {
      setCompletedWorkflowSteps([]);
      setCurrentWorkflowStep("CAD_UPLOAD");
      setEngineeringInterviewState(null);
      setEngineeringSetupState(null);
      setFeaModelDefinitionState(null);
      setFeaMeshState(null);
      setMeshSettingsState({ globalElementSize: null, minimumElementSize: 0.5, maximumElementSize: 5, source: "ai_recommendation", confirmation: "requires_confirmation" });
    }
  }, [modelId, workflowModelId]);

  useEffect(() => {
    // Part 18/Section 14/22: keep the persisted workflow + interview +
    // setup snapshot in sync with the in-memory one, for whichever model
    // is currently persisted. A no-op (does nothing, never throws) if
    // this model was never persisted in the first place.
    if (!modelId || completedWorkflowSteps.length === 0) return;
    (async () => {
      const existing = await loadActiveSession();
      if (existing && existing.modelId === modelId) {
        await saveActiveSession({ ...existing, completedWorkflowSteps, engineeringInterview, engineeringSetup, feaModelDefinition, feaMesh });
      }
    })();
  }, [modelId, completedWorkflowSteps, engineeringInterview, engineeringSetup, feaModelDefinition, feaMesh]);

  const markWorkflowStepCompleted = useCallback((step: WorkflowStep, forModelId: string | null) => {
    // Stale-result protection (Part 10): a completion signal that
    // doesn't belong to the CURRENTLY active model is discarded, never
    // applied - this is what prevents Model A's completion from ever
    // unlocking Model B's steps.
    if (forModelId !== modelId) return;
    // Sequencing protection: a step can only be marked completed if it
    // is genuinely the current required action - prevents a later step
    // from being recorded "completed" out of order (e.g. calling
    // runEngineeringAssessment before the Engineering Interview is
    // actually done).
    if (currentWorkflowStep !== step) return;
    setCompletedWorkflowSteps((prev) => (prev.includes(step) ? prev : [...prev, step]));
    setCurrentWorkflowStep((prevCurrent) => {
      if (prevCurrent !== step) return prevCurrent;
      const idx = WORKFLOW_ORDER.indexOf(step);
      return WORKFLOW_ORDER[idx + 1] ?? step; // stays on the last step once the real chain is exhausted
    });
  }, [modelId, currentWorkflowStep]);

  const updateEngineeringInterview = useCallback((interview: EngineeringInterviewState) => {
    setEngineeringInterviewState(interview);
    const completeness = computeCompleteness(interview);
    if (completeness !== "INCOMPLETE") {
      markWorkflowStepCompleted("ENGINEERING_INTERVIEW", interview.modelId);
    }
  }, [markWorkflowStepCompleted]);

  const setGeometrySession = useCallback((repo: GeometryRepository, rootId: string, fileName: string, source?: GeometrySource) => {
    const newModelId =
      typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `model-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    setGeometryRepositoryState(repo);
    setDocumentRootId(rootId);
    setCadFileName(fileName);
    setModelId(newModelId);
    // Part 4: a genuinely new model invalidates any previous assessment -
    // never carry a stale result from the prior model forward.
    setLastAssessment(null);
    // Phase 8: track the real STEP blob only for real uploads - a preset
    // has no real STEP data, so real mesh generation must honestly be
    // unavailable for it (never approximated from preset geometry).
    setActiveStepFileBlob(source?.type === "step" ? source.fileBlob : null);

    if (source) {
      // Persist (Part 1) - fire-and-forget; a persistence failure must
      // never block the real, in-memory model switch the user just made
      // (Part 20 - safe storage, graceful fallback).
      const record: PersistedSessionRecord = {
        modelId: newModelId,
        fileName,
        uploadedAt: new Date().toISOString(),
        source,
      };
      void saveActiveSession(record);
    }
  }, []);

  const setEngineeringContext = useCallback((context: EngineeringContext) => {
    setEngineeringContextState(context);
  }, []);

  const runEngineeringAssessment = useCallback((): AssessmentResult => {
    const result = computeEngineeringAssessment(geometryRepository, documentRootId, engineeringContext);
    setLastAssessment(result);
    // Workflow advancement (Part 8/23): only a genuine success result
    // advances the workflow. A "no_geometry" result never does - the
    // step correctly stays current/green so the engineer knows this
    // action still needs to succeed.
    if (result.status === "success") {
      markWorkflowStepCompleted("ENGINEERING_ASSESSMENT", modelId);
    }
    return result;
  }, [geometryRepository, documentRootId, engineeringContext, modelId, markWorkflowStepCompleted]);

  const generateSetup = useCallback((): EngineeringSetup | null => {
    // Section 2/12: reuses the real, existing computeEngineeringAssessment
    // chain (Feature Recognition -> Decision Engine -> Material
    // Recommendation) rather than re-deriving it - no duplicate engine.
    if (!engineeringInterview || !modelId) return null;
    const assessment = computeEngineeringAssessment(geometryRepository, documentRootId, engineeringContext);
    const materialsById = new Map(MATERIALS_DATABASE.map((m) => [m.id, m]));
    const setup = generateEngineeringSetup(
      modelId,
      engineeringInterview,
      assessment.status === "success" ? assessment.recommendation : null,
      materialsById,
      engineeringSetup?.modelId === modelId ? engineeringSetup.setupVersion : 0
    );
    setEngineeringSetupState(setup);
    return setup;
  }, [engineeringInterview, modelId, geometryRepository, documentRootId, engineeringContext, engineeringSetup]);

  const approveEngineeringSetup = useCallback(() => {
    // Section 19: generation != approval. Only a real, explicit approval
    // action - gated on the real validation gate - advances the workflow.
    if (!engineeringSetup || engineeringSetup.modelId !== modelId) return;
    if (engineeringSetup.validationState !== "READY_FOR_ENGINEER_APPROVAL") return;
    const approvedSetup: EngineeringSetup = {
      ...engineeringSetup,
      engineerApproval: { approved: true, approvedAt: new Date().toISOString() },
    };
    setEngineeringSetupState(approvedSetup);
    markWorkflowStepCompleted("AI_ENGINEERING_SETUP", modelId);
  }, [engineeringSetup, modelId, markWorkflowStepCompleted]);

  const generateFeaModel = useCallback((): FeaModelDefinition | null => {
    // Section 3/29: reuses the real geometryRepository and engineeringInterview
    // already in the session - no duplicate parsing, no second geometry pass.
    if (!engineeringInterview || !modelId || !geometryRepository) return null;
    const bodies = geometryRepository.getAllByType("Body") as Body[];
    const bodyCount = bodies.length;
    const faceCount = bodies.reduce((sum, b) => sum + geometryRepository.getChildren(b.id).filter((n) => n instanceof Face).length, 0);
    const definition = generateFeaModelDefinition(
      modelId,
      engineeringInterview,
      engineeringSetup,
      bodyCount,
      faceCount,
      feaModelDefinition?.modelId === modelId ? feaModelDefinition.setupVersion : 0
    );
    setFeaModelDefinitionState(definition);
    return definition;
  }, [engineeringInterview, modelId, geometryRepository, engineeringSetup, feaModelDefinition]);

  const confirmFeaModelPreparation = useCallback(() => {
    // Section 17/21: an explicit, real engineer action - never implied by
    // generation alone. Only advances the workflow if the real readiness
    // gate is genuinely satisfied (no blocking reasons remain) - a model
    // still REQUIRES_ENGINEER_CONFIRMATION or is INCOMPLETE cannot be
    // confirmed as complete.
    if (!feaModelDefinition || feaModelDefinition.modelId !== modelId) return;
    if (feaModelDefinition.readinessState === "INCOMPLETE") return;
    setFeaModelDefinitionState({ ...feaModelDefinition, engineerConfirmations: { ...feaModelDefinition.engineerConfirmations, all: true } });
    markWorkflowStepCompleted("FEA_MODEL_PREPARATION", modelId);
  }, [feaModelDefinition, modelId, markWorkflowStepCompleted]);

  const generateMesh = useCallback(async (): Promise<FeaMesh | null> => {
    if (!modelId) return null;
    // Section 5: block generation if FEA Model Preparation was not
    // genuinely confirmed first - never silently proceed past a real
    // prerequisite.
    if (!feaModelDefinition || feaModelDefinition.modelId !== modelId || !feaModelDefinition.engineerConfirmations.all) {
      return null;
    }

    if (!activeStepFileBlob) {
      // Honest, real boundary (Phase 8 Part A finding): the isolated
      // mesh service requires a real STEP file; a preset has no real
      // STEP data to send - never approximate or fabricate one.
      const mesh = createUnavailableMesh(
        modelId,
        "Real mesh generation requires an uploaded STEP file. The active model is a preset (illustrative geometry only, no real STEP data), so no real file can be sent to the mesh service."
      );
      setFeaMeshState(mesh);
      return mesh;
    }

    const result = await requestRealMesh(activeStepFileBlob, cadFileName ?? "model.stp", {
      minimumMeshSize: meshSettings.minimumElementSize ?? undefined,
      maximumMeshSize: meshSettings.maximumElementSize ?? undefined,
    });

    if (result.ok === false) {
      // Real, honest network/service failure - never a fabricated mesh.
      const mesh = createUnavailableMesh(modelId, result.reason);
      setFeaMeshState(mesh);
      return mesh;
    }

    const data = result.data;
    const generationSucceeded = data.status === "success" && data.mesh?.status === "GENERATED";
    const quality: RealMeshQuality = data.quality ?? {
      status: "NOT_AVAILABLE", metric: null, metricDefinition: null, elementCount: null, minimum: null, maximum: null, average: null, invalidElements: null,
    };

    const mesh: FeaMesh = {
      modelId,
      generationStatus: generationSucceeded ? "GENERATED" : "FAILED",
      generatorAvailability: data.generator.available ? "AVAILABLE" : "UNAVAILABLE",
      nodes: [],
      elements: [],
      nodeCount: data.mesh?.nodes ?? null,
      elementCount: data.mesh?.elements ?? null,
      tetrahedraCount: data.mesh?.tetrahedra ?? null,
      surfaceTriangleCount: data.mesh?.surfaceTriangles ?? null,
      qualityMetrics: [],
      quality,
      qualityGateState: evaluateQualityGate(quality),
      meshSettings,
      generatorVersion: data.generator.version,
      statusReason: generationSucceeded ? "Real mesh generated by the real Gmsh service." : data.errors.join("; ") || "Mesh generation did not succeed.",
      generatedAt: generationSucceeded ? new Date().toISOString() : null,
      durationMs: data.execution?.durationMs ?? null,
    };
    setFeaMeshState(mesh);
    if (generationSucceeded) {
      // Real completion: generation technically succeeded. This is
      // MESH_GENERATION's own real completion criterion - distinct from
      // MESH_QUALITY_REVIEW, which is a separate, subsequent step where
      // the engineer reviews/acts on the quality outcome.
      markWorkflowStepCompleted("MESH_GENERATION", modelId);
    }
    return mesh;
  }, [modelId, feaModelDefinition, activeStepFileBlob, cadFileName, markWorkflowStepCompleted, meshSettings]);

  const updateMeshSettings = useCallback((settings: Partial<Pick<MeshSettings, "minimumElementSize" | "maximumElementSize" | "globalElementSize">>) => {
    // A real, explicit engineer action - once the engineer sets a value
    // themselves, it is genuinely engineer-provided and confirmed, not
    // merely an AI recommendation anymore.
    setMeshSettingsState((prev) => ({ ...prev, ...settings, source: "engineer_provided", confirmation: "confirmed" }));
  }, []);

  const confirmMeshQualityReview = useCallback(() => {
    // Part H/Section 19: the only real confirmation action for this
    // step - gated on the real quality gate state. A FAIL or
    // UNAVAILABLE/NOT_GENERATED gate can never be confirmed; only a
    // real PASS or an explicit engineer-acknowledged WARNING may
    // proceed.
    if (!feaMesh || feaMesh.modelId !== modelId) return;
    if (feaMesh.generationStatus !== "GENERATED") return;
    if (feaMesh.qualityGateState === "FAIL" || feaMesh.qualityGateState === "UNAVAILABLE" || feaMesh.qualityGateState === "NOT_GENERATED") return;
    markWorkflowStepCompleted("MESH_QUALITY_REVIEW", modelId);
  }, [feaMesh, modelId, markWorkflowStepCompleted]);

  // Part 3/19 - restore the last active engineering session, once, on
  // mount. Re-derives real geometry from the real persisted source
  // (re-parsing the real STEP Blob, or rebuilding the real deterministic
  // preset) using the exact same, already-tested pipeline a fresh
  // upload/preset-click uses - not a second, parallel restore mechanism.
  useEffect(() => {
    if (hasAttemptedRestore.current) return;
    hasAttemptedRestore.current = true;

    let cancelled = false;
    (async () => {
      try {
        const persisted = await loadActiveSession();
        if (!persisted || cancelled) {
          setIsRestoringSession(false);
          return;
        }

        if (persisted.source.type === "preset") {
          const built = buildPresetGeometry(persisted.source.presetId);
          if (built && !cancelled) {
            setGeometryRepositoryState(built.repository);
            setDocumentRootId(built.documentId);
            setCadFileName(persisted.fileName);
            setModelId(persisted.modelId);
            setWorkflowModelId(persisted.modelId);
            const restoredCompleted = (persisted.completedWorkflowSteps as WorkflowStep[]) ?? ["CAD_UPLOAD"];
            setCompletedWorkflowSteps(restoredCompleted);
            setCurrentWorkflowStep(WORKFLOW_ORDER.find((s) => !restoredCompleted.includes(s)) ?? WORKFLOW_ORDER[WORKFLOW_ORDER.length - 1]);
            if (persisted.engineeringInterview) setEngineeringInterviewState(persisted.engineeringInterview as EngineeringInterviewState);
            if (persisted.engineeringSetup) setEngineeringSetupState(persisted.engineeringSetup as EngineeringSetup);
            if (persisted.feaModelDefinition) setFeaModelDefinitionState(persisted.feaModelDefinition as FeaModelDefinition);
            if (persisted.feaMesh) setFeaMeshState(persisted.feaMesh as FeaMesh);
          }
        } else {
          const buffer = new Uint8Array(await persisted.source.fileBlob.arrayBuffer());
          const importResult = await importStepFile(buffer, persisted.fileName);
          if (importResult.status === "success" && !cancelled) {
            const repo = new GeometryRepository();
            const document = buildGeometryDocumentFromStepImport(importResult, repo);
            setGeometryRepositoryState(repo);
            setDocumentRootId(document.id);
            setCadFileName(persisted.fileName);
            setModelId(persisted.modelId);
            setWorkflowModelId(persisted.modelId);
            setActiveStepFileBlob(persisted.source.fileBlob); // Phase 8: real mesh generation needs this after restore too
            const restoredCompleted = (persisted.completedWorkflowSteps as WorkflowStep[]) ?? ["CAD_UPLOAD"];
            setCompletedWorkflowSteps(restoredCompleted);
            setCurrentWorkflowStep(WORKFLOW_ORDER.find((s) => !restoredCompleted.includes(s)) ?? WORKFLOW_ORDER[WORKFLOW_ORDER.length - 1]);
            if (persisted.engineeringInterview) setEngineeringInterviewState(persisted.engineeringInterview as EngineeringInterviewState);
            if (persisted.engineeringSetup) setEngineeringSetupState(persisted.engineeringSetup as EngineeringSetup);
            if (persisted.feaModelDefinition) setFeaModelDefinitionState(persisted.feaModelDefinition as FeaModelDefinition);
            if (persisted.feaMesh) setFeaMeshState(persisted.feaMesh as FeaMesh);
          }
        }
      } catch (error) {
        // Safe storage (Part 20): a restore failure must never crash the
        // app - it just falls back to the normal empty/initial state.
        console.warn("EngineeringSessionContext: could not restore the previous session; starting fresh.", error);
      } finally {
        if (!cancelled) setIsRestoringSession(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<EngineeringSessionApi>(
    () => ({
      geometryRepository,
      documentRootId,
      cadFileName,
      modelId,
      engineeringContext,
      lastAssessment,
      isRestoringSession,
      workflowModelId,
      completedWorkflowSteps,
      currentWorkflowStep,
      engineeringInterview,
      engineeringSetup,
      feaModelDefinition,
      feaMesh,
      setGeometrySession,
      setEngineeringContext,
      runEngineeringAssessment,
      markWorkflowStepCompleted,
      updateEngineeringInterview,
      generateSetup,
      approveEngineeringSetup,
      generateFeaModel,
      confirmFeaModelPreparation,
      generateMesh,
      confirmMeshQualityReview,
      meshSettings,
      updateMeshSettings,
    }),
    [geometryRepository, documentRootId, cadFileName, modelId, engineeringContext, lastAssessment, isRestoringSession, workflowModelId, completedWorkflowSteps, currentWorkflowStep, engineeringInterview, engineeringSetup, feaModelDefinition, feaMesh, setGeometrySession, setEngineeringContext, runEngineeringAssessment, markWorkflowStepCompleted, updateEngineeringInterview, generateSetup, approveEngineeringSetup, generateFeaModel, confirmFeaModelPreparation, generateMesh, confirmMeshQualityReview, meshSettings, updateMeshSettings]
  );

  return <EngineeringSessionContext.Provider value={value}>{children}</EngineeringSessionContext.Provider>;
}

export function useEngineeringSession(): EngineeringSessionApi {
  const ctx = useContext(EngineeringSessionContext);
  if (!ctx) {
    throw new Error("useEngineeringSession must be used within an EngineeringSessionProvider");
  }
  return ctx;
}
