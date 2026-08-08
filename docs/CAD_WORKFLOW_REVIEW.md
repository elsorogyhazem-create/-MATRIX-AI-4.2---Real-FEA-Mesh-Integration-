# CAD Workflow Review

**Sprint 3 / Task 1 — Engineering Workflow Activation**
**Scope:** Study only. No code was modified to produce this document.
**Method:** Direct source inspection of every file in `src/domains/cad/`, plus its integration points in `src/app/App.tsx` and `src/shared/components/ExecutiveDemonstrationCenter.tsx`.

---

## 1. What Actually Exists, and How It's Actually Wired

The pipeline you described (Import → Geometry Recognition → Metadata → Validation → CAD Workspace) does **not exist as a single connected flow** in the running application. What actually exists is three separate things:

**A. Three independently-routed top-level screens** (reachable from the main navigation via `App.tsx`):
- `cad-workspace` → `CadWorkspace.tsx` — has its own **internal** 3-tab structure: `registration` (file upload/preset selection) → `validation` (renders `EngineeringImportValidationTab`) → `recognition` (renders `GeometryRecognitionWorkspace`).
- `cad-metadata-validation` / `metadata-validation` → `CadMetadataValidationWorkspace.tsx` — a **separate, standalone** metadata review screen, not connected to `CadWorkspace`'s internal tabs.
- `multi-cad-import` / `multi-cad` → `MultiCadImportWorkspace.tsx` — a **separate, standalone** multi-vendor format picker/demo screen.

**B. Two components used only inside the Executive Demo walkthrough**, not in the real user-facing navigation: `CadIntegrationLayerWorkspace.tsx` and `CadWorkspaceActivation.tsx`.

**C. One fully-built file that is wired into nothing at all:** `GeometryValidationWorkspace.tsx` — a 675-line geometry validation screen (wall-thickness checks, tolerance/mating-gap checks) that matches exactly the "Validation" stage you described in your pipeline diagram, but has zero references anywhere in the app or the demo center (confirmed in Sprint 2's technical debt audit as Category C — historical/needs-decision, not touched here).

**Finding:** the "Validation" stage in your intended pipeline currently has **two different, disconnected candidates** — `EngineeringImportValidationTab` (wired, but validates *import/format* concerns) and `GeometryValidationWorkspace` (unwired, validates *geometric* concerns like wall thickness) — and neither is the other's continuation. There is also an unused `onProceedToValidation?: () => void` prop on `GeometryRecognitionWorkspace` that is never actually passed a handler by `CadWorkspace.tsx` — a dangling hook suggesting a transition was planned but never completed.

---

## 2. What Already Works

- **File selection UI** accepts a real file via a styled drag-and-drop/browse input (`CadWorkspace.tsx`, `accept=".step,.stp,.iges,.igs,.x_t,.x_b,.sldprt,.sldasm,.catpart,.catproduct,.prt,.stl,.obj,.ply,.dxf,.dwg"`), reads the real `File.name` and `File.size`, and infers a format label from the extension.
- **Five polished preset models** (turbine blade, hydraulic strut assembly, sabot projectile, etc.) with a full mock dataset each, letting a user explore the full workflow end-to-end without needing a real file.
- **Material name matching**: uploaded/selected models are matched against `MATERIALS_DATABASE` by fuzzy name lookup, and the matched material's real properties (yield strength, standards, manufacturing methods) are surfaced in the workspace.
- **Export functionality**: CSV, and referenced PDF/JSON export paths for validation reports (`CadWorkspace.tsx` line ~1547).
- **Three professional-grade UI stages** (registration, format/import validation, geometry recognition) with consistent, on-brand presentation and a real 3D viewport (Three.js) showing a procedurally-built representative mesh.

## 3. What Is Simulated, Not Computed (Critical Finding)

This is the single most important finding for CAD test readiness (directly relevant to Task 4):

**No file uploaded through the UI is actually parsed.** `handleFileUpload()` in `CadWorkspace.tsx` reads only `file.name` and `file.size`. Every other field — volume, surface area, bounding box, face count, edge count, mass, complexity score — is a **fixed, hardcoded value** (`240.0 cm³`, `660.0 cm² `, `215×88×45 mm`, `420 faces`, `980 edges`, `8.2/10 complexity`) assigned identically regardless of what file is actually uploaded. Material assignment for a custom upload is a **filename string-match** (looks for "titanium"/"aluminum"/"copper" in the filename; defaults to Inconel 718 otherwise) — not derived from the file's contents in any way.

The 3D viewport does not render the uploaded geometry either: it draws one of several **hardcoded procedural Three.js primitive assemblies** (boxes, cylinders, cones) selected by matching the *preset ID*, not by parsing the file. A genuinely new custom upload has no corresponding custom-built mesh.

Similarly, the "Manufacturing Specs: Available / Estimated" labels shown during import validation (`EngineeringImportValidationTab.tsx`) are a **static lookup table keyed by file format** (e.g., STEP → "Available", certain others → "Estimated") — not a result of analyzing the actual part.

**This means: the CAD pipeline today is a fully-designed, professional-quality UI shell and workflow demonstration, built to validate the user experience and data model — but it has no real CAD-parsing engine behind it.** This is a completely reasonable and common way to build and validate a workflow before integrating a real parser, and is not a defect — but it is the critical fact that must be understood before "loading real engineering examples," which is exactly what Task 4 will address.

## 4. Accepted File Formats (as declared in the UI)

| Format | Declared Support | Where |
|---|---|---|
| STEP (.step, .stp) — AP203/AP214/AP242 | ✅ Listed, `accept` attribute, and format-detection logic | CadWorkspace, MultiCadImportWorkspace |
| IGES (.igs, .iges) | ✅ Listed and format-detection logic | CadWorkspace, MultiCadImportWorkspace |
| Parasolid (.x_t, .x_b) | ✅ Listed and format-detection logic | CadWorkspace |
| SolidWorks (.sldprt, .sldasm) | ✅ Listed and format-detection logic | CadWorkspace, MultiCadImportWorkspace |
| CATIA (.CATPart, .CATProduct) | ✅ Listed and format-detection logic | CadWorkspace, MultiCadImportWorkspace |
| Creo/NX (.prt) | ✅ Listed and format-detection logic | CadWorkspace |
| STL / OBJ / PLY (mesh formats) | ✅ Listed and format-detection logic | CadWorkspace, GeometryRecognitionWorkspace |
| DXF / DWG (2D drawing formats) | ✅ Listed and format-detection logic | CadWorkspace, MultiCadImportWorkspace |

**Important distinction:** "supported" here means the UI recognizes the extension and displays an appropriate label — it does **not** mean the file's actual geometry is parsed or read (see §3). No CAD-parsing library (e.g., an OpenCascade/STEP-parsing package) exists anywhere in `package.json`.

## 5. Missing Engineering Information

- **No real geometry extraction**: volume, mass, surface area, bounding box, and topology counts are never actually computed from an uploaded file (§3).
- **No stable material linkage**: materials are matched by fuzzy string comparison against a name, not a persisted material ID/reference. If no name match is found, the system **silently falls back to `MATERIALS_DATABASE[0]`** with no warning to the user — a real correctness risk if this were used with real data (wrong material silently assumed).
- **No manufacturability/DFM analysis performed on real geometry**: wall-thickness, draft-angle, and tolerance checks exist only in the unwired `GeometryValidationWorkspace.tsx`, and even there they are static example values, not computed from an actual mesh.
- **No units validation**: `units: "mm" | "in"` exists as a field but there's no logic verifying it against the actual file's embedded unit system.
- **No revision/version tracking**: no field or screen captures CAD file revision, PLM state, or change history — consistent with the "no PLM layer" finding from the original architecture audit.
- **No assembly/multi-body decomposition**: `bodiesCount` exists as a field but is only ever a hardcoded number, never derived from actually walking an assembly tree.

## 6. Missing Geometry Analysis
Genuinely absent, not just simulated: mesh/B-Rep topology traversal, feature recognition (holes, fillets, ribs), interference/clash detection between bodies, and any actual dimensional measurement. Everything currently labeled "recognition" is pre-authored descriptive text tied to the preset's identity, not a result of analyzing geometry.

## 7. Missing Manufacturability Information
No real DFM (design-for-manufacture) rule evaluation exists against actual geometry. The closest artifact (`GeometryValidationWorkspace.tsx`'s wall-thickness/tolerance checks) is unwired and, even if connected, currently operates on static example data rather than a real mesh.

## 8. Missing Material Linkage (Summary)
CAD-to-material association is name-based and fragile (see §5). A production-ready version would need a stable material ID reference set at CAD-authoring time (e.g., embedded in the file's metadata or a separate mapping table) rather than inferring it from a filename or display name at import time.

---

## Summary for a Chief Systems Engineer

The CAD subsystem is a **well-designed workflow and information-architecture prototype**: the screens, data model (`CadModelData`), and user journey are coherent and professionally built, and they correctly anticipate most of the real fields an engineering team would eventually need (mass, tolerances, manufacturing route, material standards). What does **not** yet exist is the actual CAD-parsing engine that would populate those fields from a real file — today, every number after "file name" and "file size" is illustrative, not computed. Before any real CAD model is loaded (Task 4), this gap — not the UI or workflow structure — is the one that matters.
