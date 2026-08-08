# CAD Import Architecture

**Sprint 4 / Task 1 — STEP File Reader Foundation**

This document explains the design of the new CAD import foundation added in this task, why it's structured the way it is, and exactly how it extends to IGES, STL, OBJ, and Parasolid in future tasks.

---

## 1. What Was Built

Four new, purely additive files under `src/domains/cad/services/`:

| File | Role |
|---|---|
| `cadImportTypes.ts` | The **CAD Import Interface** — a format-agnostic result contract (`CadImportResult`, `ParsedCadMesh`, `CadBoundingBox`) that every future format-specific reader returns |
| `cadFileValidation.ts` | The **File Validation Layer** — real structural checks (file size, extension, and a genuine ISO-10303-21 STEP header check on the actual bytes) that run *before* any parsing is attempted |
| `stepImportService.ts` | The **STEP Import Service** — wraps `occt-import-js` (a real WebAssembly build of the Open CASCADE geometry kernel) to perform genuine STEP file parsing |
| `occt-import-js.d.ts` | Ambient TypeScript types for `occt-import-js`, which ships no types of its own — transcribed from its documented result structure, not guessed |

Plus two new test files (20 tests total) that exercise the **real** parser against **real** STEP files bundled as fixtures with `occt-import-js` itself — not mocks.

**Nothing else in the codebase was touched.** `CadWorkspace.tsx` and every other existing CAD screen continue to use their existing illustrative data exactly as before. Confirmed via production build inspection: `occt-import-js` (an ~11 MB WASM dependency) does not appear anywhere in the shipped client bundle, because nothing in the live application imports these new files yet.

## 2. Why This Library

`occt-import-js` is the real WebAssembly build of Open CASCADE Technology (OCCT) — an industry-standard, decades-old, open-source geometry kernel used throughout the CAD industry (it's part of the foundation of FreeCAD, among other tools). This exact package is the engine behind the publicly-known [Online 3D Viewer](https://3dviewer.net) project. Choosing it means this platform's STEP support is backed by a genuine geometry kernel, not a hand-rolled or partial parser — STEP's full EXPRESS-schema/B-Rep complexity is not something safe or realistic to reimplement from scratch.

## 3. Design Principle: Parsing Is Separate From Rendering

`stepImportService.ts` has zero dependency on React, three.js, or any UI concern. It returns plain data: `Float32Array` vertex positions and `Uint32Array` triangle indices. A future task that wires this into `CadWorkspace.tsx`'s viewport would write a small, separate conversion step (`positions`/`indices` → `THREE.BufferGeometry`) — that conversion code does not belong in this service, and deliberately wasn't written in this task, since Task 1's scope is import/parsing only.

## 4. Design Principle: Safe Rejection Before Parsing

`validateStepFile()` always runs first. It checks, against the actual file bytes:
1. The file is non-empty.
2. The file is under a configured size ceiling (`MAX_CAD_FILE_SIZE_BYTES`, currently 250 MB).
3. The file extension is `.step` or `.stp`.
4. **The file's first bytes genuinely match the ISO 10303-21 standard's mandated header token** (`"ISO-10303-21;"`, after stripping a possible UTF-8 BOM) — this is a real structural check, not a trust-the-extension heuristic. A `.step`-named file containing arbitrary text is correctly rejected here, before the (comparatively expensive) WASM kernel is even initialized.

If validation fails, `importStepFile()` returns immediately with `status: "invalid_file"` — the geometry kernel is never invoked. If the kernel itself fails on a structurally-valid-looking-but-corrupt file, that's caught separately and returned as `status: "parse_error"`. **The function never throws** — every failure mode is represented in the typed return value, verified by tests that deliberately feed it empty, wrong-extension, and malformed inputs.

## 5. Extension Path for IGES, STL, OBJ, Parasolid (not built in this task)

| Format | Extension approach | Effort relative to STEP |
|---|---|---|
| **IGES** | `occt-import-js` already exposes `ReadIgesFile` via the *exact same* WASM module already installed for this task. A future `igesImportService.ts` would be nearly a copy of `stepImportService.ts` with that one function swapped, and an IGES-specific header check (IGES files begin differently, per its own physical file format spec) added to a sibling validation function. | Low — the hard part (installing and wrapping a geometry kernel) is already done |
| **STL** | This project already depends on `three`, which ships `STLLoader` in its examples. STL is a plain triangle-soup format with no B-Rep, units, or metadata — no geometry kernel is needed at all, just a mesh reader. | Low, and lighter-weight than STEP/IGES |
| **OBJ** | Same reasoning as STL — `three`'s `OBJLoader` is already available. | Low |
| **Parasolid (.x_t/.x_b)** | **No open-source parser exists for this format.** Parasolid is a proprietary Siemens kernel; genuine support would require a commercial license and SDK. This is a real, external constraint — not a gap in this implementation. Any future work here should be scoped as a licensing/procurement decision, not an engineering task. |

## 6. What This Task Deliberately Did Not Do

- Did not wire any of this into `CadWorkspace.tsx` or any other existing screen — no existing workflow was touched, per the task's explicit constraint.
- Did not perform any engineering analysis (volume, mass, manufacturability) on the parsed geometry — only raw mesh + bounding box, as scoped. Engineering metadata extraction is Task 3's explicit responsibility.
- Did not build the IGES/STL/OBJ readers themselves — only confirmed and documented that the architecture supports adding them cheaply, per the task's "support future readers" requirement.
- Did not solve in-browser WASM asset delivery (e.g., configuring Vite to serve `occt-import-js.wasm` as a static asset). This was validated end-to-end in a Node/Vitest environment against real files; browser deployment wiring is a reasonable, separate concern for whichever future task actually connects this service to the live upload UI.
