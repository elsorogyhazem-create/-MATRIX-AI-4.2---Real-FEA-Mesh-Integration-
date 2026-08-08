# MATRIX AI Enterprise Platform — Architecture Blueprint

**Version:** V4 Sprint 1 (post-Task 3)
**Status:** Official — reflects the actual repository state as of this document's authoring
**Baseline lineage:** V3.6 certified → V4 Sprint 1 (Tasks 1–3 complete)
**Governing strategy:** Move Architecture, Not Functionality

This document is descriptive, not aspirational: every structure, contract, and file referenced below exists in the repository today and has been build/type/runtime-validated. Where a capability is *not yet* in place, it is explicitly marked as such rather than implied.

---

## 1. Overall Architecture

MATRIX AI is a single-page React 19 + TypeScript application, served by a lightweight Express server that also proxies AI requests to the Gemini API. It has no separate backend database — data is a version-controlled JSON file — and no external persistence layer.

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser Client                        │
│   React 19 SPA — lazy-loaded per-screen chunks (Vite)        │
└───────────────────────────┬───────────────────────────────────┘
                             │ HTTP (fetch)
┌───────────────────────────▼───────────────────────────────────┐
│                    Express Server (server.ts)                │
│  /api/chat · /api/recommendation-summary · /api/ede/analyze  │
│  Loads src/domains/materials/data/materials.json at startup  │
└───────────────────────────┬───────────────────────────────────┘
                             │ HTTPS
┌───────────────────────────▼───────────────────────────────────┐
│                  Google Gemini API (external)                │
└─────────────────────────────────────────────────────────────┘
```

There is no dedicated database service, no authentication/authorization layer, and no CI pipeline as of this document (all flagged under Technical Debt, §13).

---

## 2. Domain Architecture

As of Sprint 1 / Task 1, the codebase is organized into six engineering domains plus three cross-cutting layers, matching the target architecture commissioned for this migration:

| Domain | Path | Responsibility |
|---|---|---|
| **Engineering Materials** | `src/domains/materials/` | Material schema, dataset, enrichment logic, search/repository utilities, material-facing screens (Lookup, Comparison, Details, Requirement Search, Selection Workspace) |
| **CAD Engineering** | `src/domains/cad/` | CAD workspace, geometry recognition/validation, multi-CAD import, metadata validation |
| **AI Engineering** | `src/domains/ai/` | AI Assistant, AI evaluation/assessment workspaces, decision engine, spectral analyzer |
| **CAE / Simulation** | `src/domains/simulation/` | FEA interface, simulations screen, live material simulation, crystal structure viewer |
| **Engineering Knowledge Center** | `src/domains/knowledge/` | Knowledge center, credibility panels/scoring logic, intelligence overview |
| **Reports & Decision Engine** | `src/domains/reports/` | Report center, decision-evidence workspace, what-if analysis, package workspace, print header/footer |
| **Shared (cross-domain)** | `src/shared/` | Navigation bar, landing page, dashboard, error boundary, workflow orchestration, design system, navigation contracts |
| **App shell** | `src/app/` | Entry point (`main.tsx`), root component and router (`App.tsx`), global stylesheets |
| **Core (reserved)** | `src/core/` | Placeholder seams for future service/contract/infrastructure layers — see §14 |

**Domain boundary rule enforced in Sprint 1:** no domain directory imports another domain's internals directly; the only cross-domain consumer is `src/shared/components/EngineeringWorkflowAutomation.tsx`, which legitimately orchestrates screens across all six domains as a workflow shell, and `src/app/App.tsx`, which is the router and is expected to reference every domain.

---

## 3. Layer Architecture

```
┌───────────────────────────────────────────────────────────┐
│  App Shell (src/app)                                       │
│  Router / entry point — depends on Shared + all Domains    │
├───────────────────────────────────────────────────────────┤
│  Shared (src/shared)                                        │
│  components/  — Navigation, LandingPage, Dashboard, etc.    │
│  design-system/ — tokens, Card, Panel, Button, Table (new)  │
│  navigation/  — TabId registry, NavigateHandler contract(new)│
├───────────────────────────────────────────────────────────┤
│  Domains (src/domains/*)                                    │
│  Each domain: components/ (+ lib/ or data/ where relevant)  │
│  materials/ also owns the platform's central types.ts       │
├───────────────────────────────────────────────────────────┤
│  Core (src/core) — reserved, currently empty scaffolding    │
│  services/ · contracts/ · infrastructure/                    │
└───────────────────────────────────────────────────────────┘
```

**Important honesty note:** the Core layer exists structurally but is not yet populated. `src/domains/materials/types.ts` still combines type definitions, the live enriched dataset, and business-rule tables in one file, exactly as it did in the V3.6 baseline — Sprint 1 relocated this file into its domain but did **not** decouple its internal responsibilities. That decoupling is scoped as future work (§14, formerly "V4.2" in the migration master plan) and has intentionally not been attempted yet.

---

## 4. Folder Structure

```
src/
├── app/
│   ├── App.tsx                  (router / root component)
│   ├── main.tsx                 (entry point)
│   ├── index.css                (global styles + design tokens)
│   ├── devCopyMode.css
│   └── globalPrintPdf.css
├── core/
│   ├── services/README.md       (reserved — empty)
│   ├── contracts/README.md      (reserved — empty)
│   └── infrastructure/README.md (reserved — empty)
├── domains/
│   ├── materials/
│   │   ├── types.ts              (types + data + enrichment — not yet split)
│   │   ├── data/materials.json
│   │   ├── generate-materials.ts
│   │   ├── lib/{repositoryManager,searchEngine}.ts
│   │   └── components/{MaterialLookup,MaterialComparison,MaterialDetailsView,
│   │                    RequirementSearch,EngineeringSelectionWorkspace}.tsx
│   ├── cad/components/{CadWorkspace,CadWorkspaceActivation,
│   │                    CadIntegrationLayerWorkspace,CadMetadataValidationWorkspace,
│   │                    MultiCadImportWorkspace,GeometryRecognitionWorkspace,
│   │                    GeometryValidationWorkspace,EngineeringImportValidationTab}.tsx
│   ├── ai/components/{AIAssistant,AIEngineeringEvaluationWorkspace,
│   │                   AiEngineeringAssessmentWorkspace,EngineeringDecisionEngine,
│   │                   SpectralAlloyAnalyzer}.tsx
│   ├── simulation/components/{FeaInterface,EngineeringSimulations,
│   │                           LiveMaterialSimulationWindow,CrystalViewer}.tsx
│   ├── knowledge/
│   │   ├── lib/engineeringCredibility.ts
│   │   └── components/{EngineeringKnowledgeCenter,EngineeringCredibilityPanels,
│   │                     EngineeringIntelligenceOverview}.tsx
│   └── reports/components/{ReportCenter,EngineeringDecisionEvidenceWorkspace,
│                             EngineeringWhatIfAnalysisWorkspace,
│                             EngineeringPackageWorkspace,GlobalPrintHeader,
│                             GlobalPrintFooter}.tsx
└── shared/
    ├── components/{Navigation,LandingPage,Dashboard,LiveStatusBar,
    │                AppErrorBoundary,ExecutiveDemonstrationCenter,
    │                EngineeringWorkflowAutomation,EngineeringOperationsCenter,
    │                Roadmap,DeveloperConsole}.tsx
    ├── design-system/{tokens,Card,Panel,Button,Table,index}.ts(x)
    └── navigation/{routes,types,index}.ts
```

Root-level files (`server.ts`, `index.html`, `package.json`, `vite.config.ts`, `tsconfig.json`) are unchanged in location from the V3.6 baseline; only their internal references to moved files were updated (`index.html`'s script tag, `server.ts`'s materials-path).

---

## 5. Dependency Graph

```
                     src/app/App.tsx  (router)
                             │
        ┌────────────────────┼────────────────────────────────┐
        ▼                    ▼                                 ▼
 src/shared/*          src/domains/{materials,cad,ai,   src/domains/reports/
 (nav, landing,         simulation,knowledge}/*          {GlobalPrintHeader,
  dashboard, ...)                                          GlobalPrintFooter}
        │                    │
        │                    ▼
        │           src/domains/materials/types.ts  ◄── still the single
        │           (types + data + enrichment)          highest fan-in
        │                    ▲                            module (see §13)
        │                    │
        └──── src/shared/navigation/* (routes.ts, types.ts) ──┐
                    ▲                                          │
                    └── consumed by App.tsx + Navigation.tsx ──┘
                        (leaf domain components not yet wired in)

        src/shared/design-system/* ── created, zero consumers yet (see §9)
```

**Fan-in observations (unchanged from the original audit except where noted):**
- `src/domains/materials/types.ts` is still imported by the same 17 files as in V3.6 — only their import *paths* changed, not the coupling itself.
- `src/shared/navigation/{routes,types}.ts` (new) is consumed by exactly 2 files: `App.tsx` and `Navigation.tsx` — the navigation layer itself. No leaf screen imports it yet.
- `src/shared/design-system/*` (new) has zero consumers by design — see §9.

**No circular dependencies were introduced or detected** (verified in Task 5, §12).

---

## 6. Module Relationships

- **App shell → Shared → Domains**: the router lazily imports every domain's top-level screen components directly (via `React.lazy`), and imports `Navigation`/`LandingPage`/print header-footer from Shared/Reports for the persistent chrome.
- **EngineeringWorkflowAutomation** (Shared) is the one legitimate cross-domain orchestrator, importing screens from Materials, AI, Reports, Knowledge, CAD, and Simulation to sequence a guided workflow. This was flagged and accepted in the original audit as a correct architectural pattern (an orchestrator is expected to depend on many domains; a domain depending on another domain's internals would not be).
- **Materials domain is the platform's data spine**: CAD, AI, Simulation, and Reports domains all read `Material`/`MATERIALS_DATABASE` from `domains/materials/types.ts`, but none of them write to or mutate it — read-only fan-out from a single domain, which is a defensible pattern architecturally even though the *internal* organization of that file remains a debt item (§13).

---

## 7. Shared Components

| Component | Location | Purpose |
|---|---|---|
| `Navigation` | `shared/components/Navigation.tsx` | Global nav bar; now typed against the shared `NavigateHandler`/`TabId` contract |
| `LandingPage` | `shared/components/LandingPage.tsx` | Entry screen |
| `Dashboard` | `shared/components/Dashboard.tsx` | Cross-domain summary/quick-actions screen |
| `LiveStatusBar` | `shared/components/LiveStatusBar.tsx` | Status indicator strip |
| `AppErrorBoundary` | `shared/components/AppErrorBoundary.tsx` | Top-level error boundary (wraps `<App />` in `main.tsx`) |
| `ExecutiveDemonstrationCenter` | `shared/components/ExecutiveDemonstrationCenter.tsx` | Demo-mode walkthrough screen |
| `EngineeringWorkflowAutomation` | `shared/components/EngineeringWorkflowAutomation.tsx` | Cross-domain guided workflow orchestrator |
| `EngineeringOperationsCenter` | `shared/components/EngineeringOperationsCenter.tsx` | Operations overview screen |
| `Roadmap` | `shared/components/Roadmap.tsx` | Product roadmap screen |
| `DeveloperConsole` | `shared/components/DeveloperConsole.tsx` | Developer-facing diagnostics screen |

---

## 8. Shared Contracts

Introduced in Task 3. Location: `src/shared/navigation/`.

| Contract | Type | Purpose |
|---|---|---|
| `TabId` | `type` | Union of all 32 valid tab identifiers/aliases, extracted verbatim from `App.tsx`'s routing switch |
| `TAB_IDS` | `const array` | Runtime-accessible list backing `TabId` |
| `TAB_ALIAS_GROUPS` | `const array` | Documents which tab IDs are aliases of one another (e.g. `"what-if"` / `"whatif-workspace"`) |
| `NavigateHandler` | `type` | `(tab, materialId?) => void` — the canonical navigation callback signature |
| `SetStatusHandler` | `type` | `(status: string) => void` — the canonical status-update callback signature |

**Adoption status:** wired into `App.tsx` (router) and `Navigation.tsx` (nav bar) only. The ~20 leaf workspace screens still declare their own local, structurally-identical inline types for the `onNavigate` prop rather than importing these shared ones. This was a deliberate scope decision (documented in the Task 3 validation report) to keep that task's blast radius small; retrofitting all leaf components is future work (§14).

---

## 9. Design System Architecture

Introduced in Task 2. Location: `src/shared/design-system/`.

- **Tokens** (`tokens.ts` + extended `@theme` block in `src/app/index.css`): formalizes 16 additional colors plus a spacing and radius scale, all matching hex/rem values already in active use across the app (verified against a repository-wide frequency audit before being named).
- **Primitives**: `Card`, `Panel`, `Button` (primary/secondary/outline variants), and `Table`/`TableHead`/`TableRow`/`TableCell`, each styled to reproduce an existing, already-repeated visual pattern (e.g. `Card` matches the exact classes used by `Dashboard.tsx`'s metric cards).

**Adoption status:** zero. No existing screen imports from `design-system/` yet. Verified via compiled-CSS inspection that the new tokens are tree-shaken out of the production bundle by Tailwind v4's JIT engine, since nothing references them — confirming genuinely zero footprint on the shipped application. This is intentional: the foundation exists and is ready, but retrofitting ~40 components' hardcoded Tailwind classes onto shared primitives is a materially higher-risk activity than creating the primitives, and is correctly sequenced as separate future work rather than bundled into this stage-gated sprint.

---

## 10. Data Layer Overview

- **Source of truth:** `src/domains/materials/data/materials.json` — 253 records, ~812 KB, statically imported into the client bundle via `src/domains/materials/types.ts` and independently re-read from disk by `server.ts` at process startup.
- **No shared schema validation** exists between the client's TypeScript `Material` interface and the server's untyped (`any[]`) load of the same file — a pre-existing gap, unchanged by Sprint 1.
- **No database, no versioning, no query layer.** All lookups (`repositoryManager.ts`, `searchEngine.ts`) operate over the full in-memory array.
- This remains the single largest scalability constraint identified in the original audit and is unchanged in kind by this sprint — Sprint 1 relocated these files, it did not re-architect the data access pattern.

---

## 11. AI / CAD / Simulation / Materials Layer Overviews

**AI Layer** (`domains/ai/`): client-side workspaces call three Express endpoints (`/api/chat`, `/api/recommendation-summary`, `/api/ede/analyze`) defined in `server.ts`, each of which serializes the *entire* materials dataset into the Gemini prompt on every request. No retrieval/indexing layer exists. Unchanged by Sprint 1.

**CAD Layer** (`domains/cad/`): built directly on raw `three.js` (no LOD/instancing abstraction). Handles workspace activation, multi-file import, geometry recognition, and metadata validation as independent screens. No cross-CAD-screen shared geometry-processing utility currently exists — each screen contains its own logic. Unchanged by Sprint 1.

**Simulation Layer** (`domains/simulation/`): `FeaInterface.tsx` is the only FEA-capable screen; no solver plug-in interface exists yet, so a second solver (CFD, optimization) would currently require a new, independent screen rather than conforming to a shared contract. Unchanged by Sprint 1.

**Materials Layer** (`domains/materials/`): the data spine for the whole platform (see §10). Contains the richest domain logic (enrichment, temper factors, aliasing) of any domain, currently undifferentiated from its type definitions in a single `types.ts` file.

---

## 12. Current Technical Debt

Carried over from the original architecture audit, **explicitly not resolved by Sprint 1** (Sprint 1's mandate was structural relocation and contract introduction only):

1. `domains/materials/types.ts` remains a combined types + data + business-logic module with 17-file fan-in — same coupling profile as V3.6, just relocated.
2. Duplicated `tempersByClass` table still exists in both `types.ts` and `repositoryManager.ts` — Sprint 1 did not touch business logic, so this duplication was carried over unchanged.
3. No automated test suite and no CI pipeline exist.
4. No client/server shared data schema/validation for materials data.
5. Five components still exceed 1,000 lines (one exceeds 5,000) — file size was not addressed by this sprint.
6. AI endpoints still serialize the full materials database per request.
7. Design system and navigation contracts exist but have near-zero adoption outside their own layer — real de-duplication benefit is not yet realized platform-wide.

**New, Sprint-1-specific debt to track:**
8. `src/core/{services,contracts,infrastructure}/` exist only as documented empty scaffolding — if left unpopulated for multiple future sprints, they risk becoming stale/misleading structure. Recommend either populating per the roadmap below or removing if deprioritized.

---

## 13. Future Architecture Roadmap

This blueprint's forward path aligns with the previously approved MATRIX V4 Enterprise Master Plan:

- **Near-term (next sprint candidate):** extract `types.ts` into separate type-contract, data-access, and business-rules modules within `domains/materials/` (resolves debt items 1–2); begin retrofitting leaf-component `onNavigate` props onto the shared `NavigateHandler` contract in small, domain-by-domain batches.
- **Mid-term:** stand up CI (build + type-check + smoke tests per domain), add a client/server shared materials schema with runtime validation, begin adopting `design-system/` primitives in one domain at a time (recommend starting with Reports, the smallest domain by component count, as the lowest-risk pilot).
- **Longer-term:** service-based materials data layer with retrieval-based AI prompting (replacing full-database serialization), a formal solver/module interface derived from `FeaInterface.tsx`, and deep-linkable navigation state built additively on top of the existing tab model.

---

## 14. Additional Documentation Recommended (Architect's Note)

Beyond the items requested, the following would materially improve enterprise readiness and are flagged here for future scoping rather than acted on now, per this sprint's "recommend, don't apply" instruction:

- **A Component Inventory & Ownership Map** — a single table of all ~55 components, their domain, line count, and last-reviewed date, to make the "five components exceed 1,000 lines" debt item trackable over time rather than anecdotal.
- **An API Contract Reference** for the three Express endpoints (`/api/chat`, `/api/recommendation-summary`, `/api/ede/analyze`) — request/response shapes are currently only discoverable by reading `server.ts` directly.
- **A Decision Log (ADR-style)** — Sprint 1 made several judgment calls (e.g., classifying `EngineeringSelectionWorkspace` as Materials-domain, deferring leaf-component contract adoption) that are currently only recorded in validation reports/chat history, not in the repository itself. A lightweight `docs/decisions/` folder would preserve this reasoning for future contributors.

---

*This blueprint reflects repository state after Sprint 1, Task 3. It will be superseded by an updated version if Sprint 2 is commissioned and executed.*
