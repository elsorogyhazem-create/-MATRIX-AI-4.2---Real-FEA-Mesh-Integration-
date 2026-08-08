# Product Consolidation Blueprint

**Sprint 6 / Task 1 — Analysis Only. Zero code changes, zero deletions, zero navigation changes made in this task.**

---

## 1. Executive Summary

This platform's routing table (`TAB_IDS`) registers 34 tab identifiers, but tracing every actual navigation call site (not just filenames or route registrations) reveals something more important than duplication: **several fully-built, functional screens have zero reachable entry point anywhere in the live application** — a user starting at the landing page and using only the visible UI can never reach them, regardless of how long they click around. This is a more consequential finding than the previously-known "7 orphaned files" (which were never wired into routing at all) — these are *routed, working* screens that are nonetheless practically invisible. Most strikingly: `RequirementSearch` — independently verified in the Sprint 3 architecture review as the single most genuinely functional, well-built screen in the entire platform — is one of them.

## 2. Current Platform Mission

Per this task's own framing: "Given an engineering component and its actual geometry, engineering context, and requirements, which materials are suitable, why are they suitable, what evidence supports the decision, and what information is still missing?" The Sprint 4-5 backend work (Geometry/Feature/Decision/Recommendation/Comparison engines) answers this question with real, evidenced logic - but almost none of it is connected to the visible UI yet (documented honestly in every Sprint 4/5 report). This blueprint's job is to sort the *existing UI surface* before that connection work happens.

## 3. Core Engineering Workflow

**Recommended workflow** (validated against what's actually implemented, not aspirational):

```
Materials Lookup/Search  ->  CAD Geometry Import  ->  Engineering Context  ->
Engineering Evaluation (Decision Engine)  ->  Material Recommendation  ->  Comparison Report
```

This matches the task's suggested 7-step journey closely, with one evidence-based adjustment: **"Requirements" and "Materials" should be presented as one combined step**, not two - `RequirementSearch` (materials domain) already *is* the requirements-to-materials tool; a separate standalone "Requirements" step would duplicate it. The suggested workflow is directionally correct; the current *navigation* does not yet express it (see Section 6).

## 4. Complete Feature Inventory

### 4a. Reachable from the visible Navigation bar (14 items)
`landing`, `fea-interface`, `selection-workspace`, `ai-evaluation-workspace`, `decision-evidence`, `what-if`, `knowledge-center`, `comparison`, `reports`, `details`, `ede`, `engineering-context`, `ai-assistant`, `roadmap`.

### 4b. Reachable only via a secondary in-screen link (not primary nav)
`cad-workspace` - reachable via a button inside `AIAssistant` and inside `FeaInterface`. This is intentional cross-linking, not an oversight.

### 4c. Routed, but with ZERO reachable entry point in the live UI (the key finding)
Traced exhaustively (every `onNavigate("<tab>")`/`onStartSearch("<tab>")` call site in the codebase, not just the router):
- **`dashboard`** - `Dashboard.tsx` exists, is fully built, and is wired into the router, but no screen anywhere calls `onNavigate("dashboard")` except Dashboard's own self-referential button. Unreachable from a cold start.
- **`lookup`** (`MaterialLookup.tsx`) - reachable only via Dashboard's own button. Since Dashboard is itself unreachable, this is a dead end two levels deep.
- **`requirement`** (`RequirementSearch.tsx`) - same situation as `lookup`: reachable only via the unreachable Dashboard. This is the platform's most functionally solid screen (Sprint 3 finding), currently invisible to every real user.
- **`cad-metadata-validation`**, **`multi-cad-import`**, **`ai-engineering-assessment`**, **`executive-demo`**, **`developer`** - zero navigation calls anywhere in the codebase target these tabs.
- **`workflow-automation`** - reachable only from inside `AiEngineeringAssessmentWorkspace`, which is itself unreachable (see above). Dead end two levels deep.

### 4d. Never routed at all (confirmed build-time orphans, tracked since Sprint 1/2)
`generate-materials.ts`, `EngineeringIntelligenceOverview.tsx`, `GeometryValidationWorkspace.tsx`, `LiveMaterialSimulationWindow.tsx`, `EngineeringSimulations.tsx`, `CrystalViewer.tsx`, `LiveStatusBar.tsx`.

### 4e. Embedded inside a reachable screen (not standalone routes, but genuinely live)
- `SpectralAlloyAnalyzer` - embedded in `MaterialDetailsView` (`details`, reachable via nav).
- `EngineeringOperationsCenter` - embedded directly in `LandingPage` (always visible on load).
- `EngineeringCredibilityPanels` - embedded in `MaterialDetailsView`, `MaterialComparison`, `ReportCenter`.
- `EngineeringPackageWorkspace` - embedded in `AIEngineeringEvaluationWorkspace` (reachable via nav) and in the unreachable `ExecutiveDemonstrationCenter`. Reachable overall, via the first path.
- `CadIntegrationLayerWorkspace`, `CadWorkspaceActivation`, `GeometryRecognitionWorkspace`, `EngineeringImportValidationTab` - internal tabs/children of `CadWorkspace` (reachable) and separately used as standalone demo steps inside the unreachable `ExecutiveDemonstrationCenter`.

### 4f. New Sprint 4-5 backend capabilities (zero UI wiring, by design, disclosed honestly in every prior report)
STEP import service, Engineering Geometry Model + Repository, Feature Recognition Engine + Repository, Engineering Decision Engine + Repository + Requirement Repository, Material Recommendation Engine, Material Comparison Report builder. The `engineering-context` data-collection UI is live and in-nav, but nothing yet feeds a real `EngineeringContext` into the Decision Engine automatically from that screen - the wiring between them is a real, known future task, not a defect of this one.

## 5. Classification Matrix

| Feature / Screen | Location | Primary Purpose | Used By | Relation to Core Workflow | User Value | Duplication | Current Status | Recommended Classification | Reason | Dependencies | Risk of Hiding | Risk of Removal |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Landing Page | shared | Entry point | Router default | Entry | High | None | Live, reachable | KEEP_VISIBLE | Sole entry point | EngineeringOperationsCenter | N/A | High - breaks app entry |
| FEA Interface | simulation | Simulation UI | Nav, cad-workspace, geometry-recognition | Adjacent (post-material) | Medium | None | Live, reachable | KEEP_VISIBLE | Real cross-links exist to/from it | Materials DB | Low | Medium |
| Engineering Selection Workspace | materials | Static showcase | Landing (only CTA button!) | None - disconnected (Sprint 3 finding) | Low (misleading) | High (overlaps RequirementSearch conceptually) | Live but non-functional | HIDE_FROM_PRIMARY_NAVIGATION or MERGE | It's the app's only landing CTA yet is a static demo, not the real tool | None (self-contained) | Low | Medium - it's currently the front door |
| AI Evaluation Workspace | ai | AI-evaluation UI | Nav | Core | Medium | Overlaps AI Assessment Workspace | Live, reachable | KEEP_VISIBLE | Only reachable AI-evaluation screen | EngineeringPackageWorkspace | Low | Medium |
| Decision Evidence Workspace | reports | Evidence display | Nav | Core-adjacent | Medium | - | Live, reachable | KEEP_VISIBLE | - | - | Low | Medium |
| What-If Analysis | reports | Scenario exploration | Nav | Adjacent | Medium | - | Live, reachable | KEEP_VISIBLE | - | - | Low | Medium |
| Knowledge Center | knowledge | Reference content | Nav | Supporting | Medium | Overlaps Intelligence Overview (orphan) | Live, reachable | KEEP_VISIBLE | Only reachable knowledge screen | - | Low | Low |
| Material Comparator | materials | Side-by-side compare | Nav | Core | High | - | Live, reachable | KEEP_VISIBLE | Directly serves core mission | Materials DB, Credibility Panels | Low | Medium |
| Report Center | reports | Report generation | Nav | Core | High | - | Live, reachable, now hosts Comparison Report attachment | KEEP_VISIBLE | Central deliverable screen | Materials DB, Credibility, new Comparison Report | Low | High |
| Material Details ("Spectra Specs") | materials | Deep-dive per material | Nav, many cross-links | Core | High | - | Live, reachable | KEEP_VISIBLE | Heavily cross-linked hub | SpectralAlloyAnalyzer, Credibility Panels | Low | High |
| Engineering Decision Engine (legacy UI) | ai | AI-computed material scoring | Nav | Core, but duplicates logic of Sprint 5 Decision/Recommendation Engines | Medium | High - independently-implemented scoring vs. new pipeline (flagged since Sprint 5/Task 2) | Live, reachable | HIDE_FROM_PRIMARY_NAVIGATION (pending) or MERGE | Two scoring systems can disagree on the same input (documented risk since Sprint 5) | Materials DB | Medium - it's currently a nav item | Medium |
| Engineering Context Workspace | materials | Collect design conditions | Nav | Core (Sprint 5) | High (once wired) | - | Live, reachable, not yet feeding the Decision Engine automatically | KEEP_VISIBLE | New, correctly-placed core step | Decision Engine (not yet connected) | Low | Medium |
| AI Assistant / Copilot | ai | Conversational Q&A | Nav | Supporting | Medium | - | Live, reachable | KEEP_VISIBLE | Distinct, real capability | Materials DB, Gemini API | Low | Low |
| Roadmap | shared | Product roadmap | Nav | None | Low | - | Live, reachable | ADMIN_ONLY or DEMO_ONLY | Exposes internal planning to end users | - | Low | Low |
| CAD Workspace | cad | CAD import/inspect | Secondary links (AIAssistant, FeaInterface) | Core | High | - | Live, reachable (not via primary nav) | KEEP_VISIBLE (promote to primary nav) | Genuinely functional, currently underexposed | occt-import-js infra (Sprint 4, unwired) | Medium | High |
| Dashboard | shared | Overview/quick-links | Nothing (self-only) | Would be core | Medium (if reachable) | Overlaps Landing's role | Live, unreachable | HIDE_FROM_PRIMARY_NAVIGATION -> candidate to become the real post-CTA landing target | Fully built but orphaned by omission | Lookup, Requirement, Comparison, Reports, AI Assistant | Low (already hidden in practice) | Medium |
| Material Lookup | materials | Direct material search | Dashboard only (unreachable) | Core | High | - | Live, practically unreachable | KEEP_VISIBLE (needs a real entry point) | Solid, simple tool, currently invisible | Materials DB | Low | High (once exposed) |
| Requirement Search | materials | Requirement-driven material search | Dashboard only (unreachable) | Core | Highest of any screen (Sprint 3 finding) | - | Live, practically unreachable | KEEP_VISIBLE (highest priority to re-expose) | The platform's best-evidenced, most real tool is currently invisible | searchEngine.ts (real, well-built) | Low | Highest - this is the platform's strongest asset |
| CAD Metadata Validation | cad | Metadata review | None | Core-adjacent | Medium | Overlaps EngineeringImportValidationTab | Live, unreachable | MERGE into CadWorkspace, or HIDE | Standalone screen duplicating an already-embedded CadWorkspace tab | - | Low | Low |
| Multi-CAD Import | cad | Multi-vendor import demo | None | Core-adjacent | Low-Medium | Overlaps CadWorkspace's own upload | Live, unreachable | HIDE_FROM_PRIMARY_NAVIGATION | Demo-flavored, real CadWorkspace already handles import | - | Low | Low |
| AI Engineering Assessment | ai | AI assessment UI | None (chain-dead via workflow-automation) | Core-adjacent | Medium | Overlaps AI Evaluation Workspace | Live, unreachable | MERGE with AI Evaluation Workspace or HIDE | Two similarly-named AI evaluation screens; only one is reachable | EngineeringPackageWorkspace | Low | Medium |
| Executive Demonstration Center | shared | Guided sales/demo walkthrough | None | None (by design) | Demo-only | Wraps CadIntegrationLayerWorkspace, CadWorkspaceActivation, GeometryRecognitionWorkspace, EngineeringPackageWorkspace | Live, unreachable | DEMO_ONLY | Legitimate demo tool, correctly not in a normal user's path | Multiple CAD/AI/report components | Low (already hidden) | Low if a demo link is preserved elsewhere |
| Engineering Workflow Automation | shared | Guided cross-domain workflow | None directly (only via unreachable AI Assessment) | Would be core (it's an orchestrator) | Medium-High (if reachable) | - | Live, unreachable | HIDE_FROM_PRIMARY_NAVIGATION -> strong candidate to become THE core-workflow entry point | Legitimately orchestrates Requirement Search, AI Evaluation, Decision Evidence, CAD, FEA, Reports | All of the above | Low | Medium - it's an unusually well-designed orchestrator going unused |
| Developer Console | shared | Diagnostics | None | None | Internal only | - | Live, unreachable | ADMIN_ONLY | Correctly not user-facing already | RepositoryManager, searchEngine | Low | Low |
| generate-materials.ts | materials | Dev data-gen script | CLI only (by design) | None | Internal tooling | - | Not routed (correct) | INTERNAL_BACKEND | Confirmed intentional (Sprint 2 Task 4 audit) | - | N/A | N/A |
| Engineering Intelligence Overview | knowledge | Overview dashboard | None | Overlaps Knowledge Center | Unknown | Possible duplicate of Knowledge Center | Never routed | DEPRECATE (pending confirmation) | No reachable path since inception | - | Low | Low - genuinely dead |
| Geometry Validation Workspace | cad | Wall-thickness/tolerance checks | None | Would be core (CAD DFM) | High if wired | Overlaps EngineeringImportValidationTab conceptually | Never routed | HIDE_FROM_PRIMARY_NAVIGATION candidate once wired; currently INTERNAL_BACKEND/DEPRECATE-pending | Real, substantial DFM logic sitting unused | - | Low | Medium - real capability, don't discard casually |
| Live Material Simulation Window | simulation | Live sim view | None | Overlaps EngineeringSimulations | Unknown | Yes, with EngineeringSimulations | Never routed | DEPRECATE (pending) - likely superseded | - | Low | Low |
| Engineering Simulations | simulation | Simulation screen | None | Overlaps LiveMaterialSimulationWindow | Unknown | Yes | Never routed | DEPRECATE (pending) - likely superseded | - | Low | Low |
| Crystal Viewer | simulation | 3D crystal-lattice viewer | None | Genuinely novel, no overlap | High if wired (unique capability) | None found | Never routed | HIDE/INTERNAL - do not deprecate | Sprint 1 audit already flagged this as a polished, complete, non-duplicated feature | three.js | Low | High - this is a unique, well-built capability, not clutter |
| Live Status Bar | shared | Status indicator | None | None | Low | Superseded by App.tsx's inline footer status bar (Sprint 2 finding) | Never routed | DEPRECATE (highest-confidence deprecation candidate) | Directly superseded by functionally-identical inline code | - | Low | Lowest risk of removal of any item in this table |

## 6. Recommended Primary Navigation

**Not implemented in this task** (analysis only). Evidence supports restructuring toward:

1. **Landing** (unchanged entry point)
2. **Materials** (merge `lookup` + `requirement` into one visible entry, likely via a revived, simplified `Dashboard` or directly promoting `RequirementSearch`)
3. **CAD / Geometry** (promote `cad-workspace` to primary nav - it's real and currently under-exposed)
4. **Engineering Context** (already correctly placed)
5. **Engineering Evaluation** (consolidate `ede` + `ai-evaluation-workspace`, resolving the two-engine duplication flagged since Sprint 5)
6. **Material Recommendation / Comparison** (once Sprint 4/5 backend engines are wired to a screen - not yet built)
7. **Reports** (unchanged)

`Roadmap` and `Developer Console` move to an admin/about area, not primary nav.

## 7. Hidden/Internal Capabilities (recommended, not yet applied)

`Dashboard`, `CadMetadataValidationWorkspace`, `MultiCadImportWorkspace`, `AiEngineeringAssessmentWorkspace`, `ExecutiveDemonstrationCenter`, `EngineeringWorkflowAutomation`, `DeveloperConsole` - all currently unreachable already in practice; formally reclassifying them as hidden (rather than leaving them as silently-dead routes) is lower-risk than either deleting them or pretending they're active navigation.

## 8. Duplicate Functionality Analysis

| Pair | Overlap | Recommended Action |
|---|---|---|
| `EngineeringDecisionEngine` (ai domain, legacy) vs. Sprint 5 Decision+Recommendation Engines | Both score materials against requirements; independently implemented, can disagree (documented risk since Sprint 5/Task 2) | MERGE once the new engines are UI-wired; until then, KEEP BOTH but flag prominently |
| `AIEngineeringEvaluationWorkspace` (reachable) vs. `AiEngineeringAssessmentWorkspace` (unreachable) | Near-identical naming and purpose | HIDE the unreachable one permanently (already effectively hidden); do not merge blindly without reading both fully first |
| `EngineeringSelectionWorkspace` (static, reachable via Landing) vs. `RequirementSearch` (real, unreachable) | `RequirementSearch` is the real version of what `EngineeringSelectionWorkspace` only simulates (Sprint 3 finding) | MERGE - make Landing's CTA lead to the real tool |
| `EngineeringSimulations` vs. `LiveMaterialSimulationWindow` | Both orphaned, overlapping simulation screens (Sprint 2 finding) | DEPRECATE one - needs a human decision on which, per Sprint 2's own unresolved flag |
| `CadMetadataValidationWorkspace` (standalone, unreachable) vs. `EngineeringImportValidationTab` (embedded in CadWorkspace, reachable) | Same conceptual function | HIDE the standalone one; the embedded one already serves this need |

## 9. Legacy/Demo Functionality
`ExecutiveDemonstrationCenter` and its embedded demo-step components are legitimate, correctly-scoped demo tooling - not clutter, just correctly kept out of the primary path already (by omission, not by design intent, but the effect is right). `Roadmap` exposes internal planning to end users and should move to an admin/about surface. `DeveloperConsole` is correctly diagnostic-only.

## 10. Orphaned File Review

| File | Classification | Reasoning |
|---|---|---|
| `generate-materials.ts` | MUST_RETAIN (internal backend) | Confirmed intentional CLI tooling since Sprint 2 |
| `EngineeringIntelligenceOverview.tsx` | SAFE_TO_DEPRECATE (pending confirmation) | No reachable path since inception; likely superseded by Knowledge Center, but not proven identical |
| `GeometryValidationWorkspace.tsx` | USEFUL_INTERNAL_CAPABILITY | Real DFM logic (wall-thickness/tolerance checks); should be evaluated for wiring into the CAD pipeline before any deprecation |
| `LiveMaterialSimulationWindow.tsx` | LEGACY (pending) | Likely superseded by a sibling file; needs a human decision (Sprint 2 flagged, unresolved) |
| `EngineeringSimulations.tsx` | LEGACY (pending) | Same as above |
| `CrystalViewer.tsx` | MUST_RETAIN | Polished, complete, non-duplicated 3D capability - explicitly flagged as valuable in the original Sprint 1 audit |
| `LiveStatusBar.tsx` | SAFE_TO_DEPRECATE | Directly superseded by functionally-identical inline code in `App.tsx` (Sprint 2 finding) - the single highest-confidence deprecation in this entire review |

## 11. Recommended Merges
`EngineeringSelectionWorkspace` -> `RequirementSearch` (make the real tool the landing destination); `AiEngineeringAssessmentWorkspace` -> `AIEngineeringEvaluationWorkspace` (pending a side-by-side read of both, not yet performed); `CadMetadataValidationWorkspace` -> `EngineeringImportValidationTab`.

## 12. Recommended Hidden Screens
`Dashboard`, `CadMetadataValidationWorkspace`, `MultiCadImportWorkspace`, `AiEngineeringAssessmentWorkspace`, `ExecutiveDemonstrationCenter`, `EngineeringWorkflowAutomation`, `DeveloperConsole`, `Roadmap` (-> admin area).

## 13. Recommended Deprecations (pending, not performed)
`LiveStatusBar.tsx` (highest confidence), `EngineeringIntelligenceOverview.tsx` (pending confirmation against Knowledge Center), one of `EngineeringSimulations.tsx`/`LiveMaterialSimulationWindow.tsx` (pending which-is-canonical decision), the legacy `EngineeringDecisionEngine.tsx` scoring path (pending the new pipeline's UI wiring).

## 14. Features That Must NOT Be Removed
`CrystalViewer.tsx` (unique, polished capability); `RequirementSearch.tsx` (the platform's strongest asset, currently just misplaced in navigation, not weak); `GeometryValidationWorkspace.tsx` (real DFM logic, not yet wired but not dead weight); all Sprint 4/5 backend engines (Geometry/Feature/Decision/Recommendation/Comparison) - genuinely valuable, simply pre-UI.

## 15. Risks
Hiding `Dashboard`/`lookup`/`requirement` formally changes nothing in practice (they're already unreachable) but removes the appearance that they're live features - low risk. The real risk is inaction: leaving the platform's best tool (`RequirementSearch`) undiscoverable is a bigger risk than any proposed hide/merge. Merging the two AI evaluation workspaces without first fully reading both risks losing real logic - flagged as "pending" rather than decided here for exactly that reason.

## 16. Migration Order (proposed, not performed)
1. Re-expose `RequirementSearch` and `MaterialLookup` with a real entry point (highest value, lowest risk).
2. Promote `CadWorkspace` to primary nav.
3. Formally hide (not delete) the confirmed-unreachable screens.
4. Resolve the `EngineeringSimulations`/`LiveMaterialSimulationWindow` and `AIEngineeringEvaluationWorkspace`/`AiEngineeringAssessmentWorkspace` duplications with a human decision.
5. Wire Sprint 4/5 backend engines to a real screen.
6. Only then consider any deletion, starting with `LiveStatusBar.tsx`.

## 17. Rollback Strategy
Every recommendation in this document is HIDE-before-REMOVE by design; since navigation entries are centrally defined in `shared/navigation/routes.ts` and `Navigation.tsx`, any hide operation is a small, reversible diff. No component file is proposed for deletion in this task.

## 18. Final Recommended Platform Structure (target state, not yet implemented)
A ~7-item primary navigation matching Section 6, with `RequirementSearch`/`MaterialLookup` and `CadWorkspace` newly visible, the legacy AI Decision Engine and duplicate CAD/AI screens hidden, `Roadmap`/`DeveloperConsole` moved to an admin surface, and the Sprint 4/5 backend engines eventually surfaced as the "Material Recommendation / Comparison" step once UI work is explicitly commissioned.
