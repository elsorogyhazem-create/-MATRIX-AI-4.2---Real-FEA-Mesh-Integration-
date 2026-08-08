# CAD Sample Readiness & Engineering Validation Foundation

**Sprint 3 / Task 4 — Engineering Workflow Activation**
**Scope:** Documentation only. Zero files modified, zero behavior changed.
**Method:** Direct source inspection of the full `src/domains/cad/` subsystem, its call sites into `src/app/App.tsx`, and every downstream screen it currently attempts to reach (Material Selection, AI Evaluation, FEA, Reports).

---

## 1. Current CAD Architecture

Seven files make up the CAD subsystem, in three tiers of actual integration:

| Tier | Files | Status |
|---|---|---|
| **Routed (reachable from main navigation)** | `CadWorkspace.tsx`, `CadMetadataValidationWorkspace.tsx`, `MultiCadImportWorkspace.tsx` | Live, reachable today |
| **Embedded (reachable only from inside another CAD screen)** | `GeometryRecognitionWorkspace.tsx`, `EngineeringImportValidationTab.tsx` | Live, but only as internal tabs of `CadWorkspace.tsx` |
| **Demo-only** | `CadIntegrationLayerWorkspace.tsx`, `CadWorkspaceActivation.tsx` | Reachable only inside the Executive Demonstration Center walkthrough, not from normal navigation |
| **Unwired** | `GeometryValidationWorkspace.tsx` | Fully built, zero references anywhere (confirmed in Sprint 2's technical debt audit) |

All CAD-domain types now live in `src/domains/cad/types.ts` (`CadModelData`), extracted in Sprint 2 to eliminate a circular import — this is the correct, single source of truth for the CAD data shape going forward.

## 2. Current CAD Workflow (exact data movement)

```
CadWorkspace.tsx (top-level, 3 internal tabs)
│
├─ Tab "registration" — user either:
│    (a) picks one of 5 hardcoded CAD_PRESETS, or
│    (b) uploads a real file via <input accept=".step,.stp,...">
│         → handleFileUpload() reads ONLY file.name and file.size
│         → every other field (volume, mass, bounding box, face/edge
│           counts, complexity score) is a FIXED CONSTANT, identical
│           regardless of the actual file's contents
│         → material is assigned by a filename substring match
│           ("titanium"/"aluminum"/"copper" → else Inconel 718)
│    → result stored in local state: activeModel: CadModelData
│
├─ Tab "validation" → renders <EngineeringImportValidationTab activeModel={activeModel} />
│    → derives format-specific display labels (PMI/tolerance/manufacturing
│      "Available"/"Estimated") from a STATIC lookup table keyed by format,
│      not from analyzing the file
│
└─ Tab "recognition" → renders <GeometryRecognitionWorkspace activeModel={activeModel} />
     → displays pre-authored descriptive text keyed to the preset's identity
       (no actual geometry traversal occurs)

Separately (not connected to the above):
CadMetadataValidationWorkspace.tsx  — standalone metadata review screen
MultiCadImportWorkspace.tsx         — standalone multi-vendor format picker
GeometryValidationWorkspace.tsx     — standalone wall-thickness/tolerance
                                        checks screen, UNWIRED (orphan)
```

`activeModel` (the one piece of real state) never leaves `CadWorkspace.tsx` except as a single derived `matchedMatrixMaterial.id` string passed to `onNavigate("fea-interface", id)` — see §5 for what happens to it downstream.

## 3. Existing Interfaces

- **`CadModelData`** (`src/domains/cad/types.ts`) — the single, well-formed data contract already used consistently across all CAD screens (id, fileName, fileSize, format, units, creationSoftware, assignedMaterial, densityGcm3, massKg, volumeCm3, surfaceAreaCm2, boundingBoxMm, bodiesCount, facesCount, edgesCount, targetApplication, designOperatingTempC, designYieldTargetMpa, designMaxStressMpa, fatigueCyclicTarget, complexityScore).
- **File `accept` attribute** already lists every format in scope for this readiness effort: `.step,.stp,.iges,.igs,.x_t,.x_b,.sldprt,.sldasm,.catpart,.catproduct,.prt,.stl,.obj,.ply,.dxf,.dwg`.
- **`NavigateHandler` shared contract** (Sprint 2) — all CAD screens already use the platform-standard navigation callback signature, so any future analysis screen they connect to will receive a consistently-typed call.
- **Material name-matching** against live `MATERIALS_DATABASE` (`CadWorkspace.tsx`'s `matchedMatrixMaterial`) — functional today, though fragile (fuzzy string match, silent fallback to index `[0]` on no match — flagged in Task 1's review).

## 4. Missing Interfaces (per format, for real CAD support)

None of the six formats below have an actual parser today — the "support" that exists is limited to extension recognition and a display label. For each, what's missing to go from "recognized" to "actually read":

| Format | What exists today | What's missing |
|---|---|---|
| **STEP / STP** (ISO 10303) | Extension detection, format label, AP203/AP214/AP242 naming in `MultiCadImportWorkspace` | A STEP/B-Rep reader (e.g., an OpenCascade-based library) to extract real geometry, mass properties, and PMI (product manufacturing information) |
| **IGES** | Extension detection, format label | An IGES geometry reader; IGES has no native mass-property data, so a geometry kernel would still be needed to compute volume/mass/bounding box |
| **Parasolid (.x_t/.x_b)** | Extension detection, format label | A Parasolid kernel binding (typically licensed from Siemens) — no open-source equivalent exists; this is the most costly format to genuinely support |
| **STL** | Extension detection, format label | A triangulated-mesh reader (comparatively simple — STL has no units/material metadata by definition, only raw geometry, so a units-input UI step would also be needed) |
| **OBJ** | Extension detection, format label | An OBJ mesh reader (similarly simple to STL; also lacks native units/material data) |

**Common missing piece across all six:** none of the current three.js usage in `CadWorkspace.tsx` renders anything derived from a parsed file — the viewport only draws hardcoded procedural primitives keyed to a preset ID (confirmed in Task 1). Real support requires both (a) a parser per format and (b) a genuine mesh-to-three.js conversion step, which does not exist for any format today.

## 5. Future Integration Points (connection-point discoveries only — none implemented)

This is the most concrete, evidence-based part of this report: I traced every `onNavigate(...)` call originating from a CAD screen to see exactly what happens on the receiving end.

| From (CAD screen) | Calls | To (destination tab) | What actually happens today |
|---|---|---|---|
| `CadWorkspace.tsx` | `onNavigate("fea-interface", matchedMatrixMaterial.id)` | FEA Interface | **Fully functional today.** `App.tsx`'s router calls `setSelectedMaterialId(materialId)` before switching tabs, and `FeaInterface` genuinely accepts and uses `initialMaterialId`. This is a real, working connection point already — a template for how the others should work. |
| `GeometryRecognitionWorkspace.tsx` | `onNavigate("fea-interface")` | FEA Interface | **Partially functional.** No material ID argument is passed at all, so FEA falls back to its own default (`MAT-000003` / Inconel 718) regardless of what was actually recognized. |
| `CadMetadataValidationWorkspace.tsx` | `onNavigate("ai-evaluation-workspace", selectedMaterialId)` | AI Engineering Evaluation Workspace | **Dead end.** `App.tsx`'s router renders `<AIEngineeringEvaluationWorkspace />` with **no props at all** (confirmed: the component takes zero props), so the passed material ID is silently discarded before it ever reaches the component. |
| `MultiCadImportWorkspace.tsx` | `onNavigate("ai-evaluation-workspace", selectedMaterialId)` | AI Engineering Evaluation Workspace | Same dead end as above. |

**Connection points for the other requested destinations, evaluated:**
- **Material Selection:** no CAD screen currently calls into `requirement`, `lookup`, or `selection-workspace` at all — this connection point doesn't exist yet in any form, functional or broken.
- **Engineering Evaluation:** exists as a call (see table) but is a dead end at the router/component level.
- **AI Engineering Assistant** (`ai-assistant` tab): no CAD screen calls this today.
- **Report Generation** (`reports` tab): no CAD screen calls this today; `ReportCenter.tsx` does accept `selectedMaterialId`, so if a future CAD screen added this call, the receiving end would already work — same pattern as the working FEA connection.

## 6. Future Extension Map

```
   CAD Model (CadModelData)
         │
         │  [MISSING] no call site exists yet
         ▼
   Material Selection (RequirementSearch / MaterialLookup)
         │
         │  [EXISTS, FUNCTIONAL] real filterAndRankRequirements() engine (Task 2 review)
         ▼
   Engineering Evaluation (AI Evaluation Workspace / Decision Evidence / Knowledge Center)
         │
         │  [BROKEN TODAY] call exists (CAD → ai-evaluation-workspace) but router drops
         │  the material ID and the destination component accepts no props (Task 3 review)
         ▼
   AI Analysis (AI Assistant / Engineering Decision Engine)
         │
         │  [MISSING] no call site exists from CAD or Evaluation screens today
         ▼
   FEA (FeaInterface)
         │
         │  [EXISTS, FUNCTIONAL] CadWorkspace → fea-interface is a real, working
         │  template connection (materialId flows end-to-end correctly)
         ▼
   Report Generation (ReportCenter)
         │
         │  [MISSING call site, but WOULD WORK] ReportCenter already accepts
         │  selectedMaterialId — only the outbound call from upstream screens is absent
         ▼
   (end of chain)
```

**Key insight for planning Sprint 4 or beyond:** the working `CadWorkspace → FEA` connection is a proven, real template for exactly how the other four should be built (pass a real material ID through `onNavigate`, ensure `App.tsx` forwards it via `setSelectedMaterialId`, ensure the destination component actually declares and uses the corresponding prop). The Evaluation Workspace link shows what happens when only two of those three requirements are met — a call that looks complete but silently does nothing.

## 7. CAD Readiness Assessment

**Not ready for real CAD samples today, but the reason is narrower and more specific than "the CAD system doesn't work."** The UI shell, data model, format recognition, and navigation plumbing between screens are all sound and largely already correct. The one missing capability — an actual geometry-parsing engine for any of the six target formats — is a well-isolated, well-understood gap, not a systemic architecture problem. `CadModelData` is already shaped correctly to receive real parsed values in place of today's constants; a real parser could populate the same fields without requiring changes to any downstream consumer (FEA, material matching, export logic) — this is the one genuinely good architectural finding to end on.

## 8. Recommendations for Sprint 3 (i.e., what should be scoped next, not implemented now)

1. **Fix the two broken/incomplete connections** (Evaluation Workspace dead end; missing material ID on the Geometry Recognition → FEA call) — low-risk, high-value, and directly informed by the working FEA template already in the codebase.
2. **Prototype a single real parser for one format first** (STL or OBJ are the cheapest to genuinely support — no license cost, simple geometry-only data, good proof of concept) before attempting STEP/IGES/Parasolid, which all require a much larger investment (a geometry kernel).
3. **Add the missing CAD → Material Selection connection** using the same proven pattern as CAD → FEA.
4. **Decide the fate of `GeometryValidationWorkspace.tsx`** (unwired) and the two demo-only screens before real CAD testing begins, so testers aren't confused by screens that look production-ready but aren't reachable in the real workflow.
5. **Resolve the two-scoring-engine inconsistency** (from the Task 2/3 reviews) before real engineering decisions are made from any of this data, since real CAD samples will make discrepancies between the two engines visible to real users for the first time.

---

## Summary for a Chief Systems Engineer

The platform's CAD subsystem is best understood as a **fully-designed cockpit with no engine installed yet** — every screen, data field, and navigation path an engineer would expect is present and mostly wired correctly, but the one thing that turns a filename into real engineering data (a geometry parser) doesn't exist for any format. This report deliberately did not touch any code; it exists so that whoever scopes the next sprint's actual parser integration work can do so against a precise, evidence-based map of what's real, what's illustrative, and where the wiring already works versus where it silently doesn't.
