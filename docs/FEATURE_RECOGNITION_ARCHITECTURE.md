# Engineering Feature Recognition Layer — Architecture

**Sprint 4 / Task 3**

---

## 1. Recognition Pipeline

```
Real STEP file
      │
      ▼
stepImportService (Task 1) → GeometryRepository (Task 2, real Body/Face tree)
      │
      ▼
runFeatureRecognition(documentRootId, geometryRepository)
      │  finds every Body in the document's subtree, then for each Body
      │  runs every registered FeatureRecognizer in sequence:
      │
      ├─ PrimitiveFaceRecognizer        → Planar/Spherical/Cylindrical/Conical/Unknown
      │    (real geometric fitting — see faceClassifier.ts)
      ├─ HoleBossRecognizer             → Hole/Boss
      │    (real normal-direction heuristic on top of Cylindrical faces)
      ├─ SymmetryRecognizer             → Symmetry
      │    (real point-cloud mirror check)
      ├─ RepeatedFeatureRecognizer      → RepeatedFeatureGroup
      │    (real grouping of matching Cylindrical/Spherical measurements)
      └─ TopologyDependentFeaturesRecognizer → Unknown (x8, one per requested
           type that needs face-adjacency data this task's input doesn't have)
      │
      ▼
FeatureRepository (every EngineeringFeature, indexed by body/type/face)
      │
      ▼
classifyEngineeringDocument() → real statistics (no AI)
```

A single recognizer throwing an exception is caught by `FeatureRecognitionEngine` and does not stop recognition for the remaining recognizers or bodies — verified by a dedicated test that deliberately injects a throwing recognizer.

## 2. Feature Hierarchy

There is no class hierarchy for features (unlike the geometry model's `GeometryNode` tree) — `EngineeringFeature` is a single flat interface, because features don't have parent/child relationships among themselves the way geometry does; they *reference* geometry (via `associatedFaceIds`/`associatedEdgeIds`) and belong to exactly one `parentBodyId`. The "hierarchy" that matters here is the **recognition pipeline's tiering**:

- **Tier 1 — base surface classification** (`PrimitiveFaceRecognizer`): operates directly on real mesh geometry.
- **Tier 2 — derived interpretation** (`HoleBossRecognizer`, `RepeatedFeatureRecognizer`): re-examines the same real geometry through the lens of an already-established primitive type (only cylindrical faces are considered for Hole/Boss; only cylindrical/spherical faces are considered for repetition grouping).
- **Tier 3 — whole-body analysis** (`SymmetryRecognizer`): considers the entire body's point cloud rather than individual faces.
- **Tier 4 — honest non-recognition** (`TopologyDependentFeaturesRecognizer`): explicitly reports what cannot yet be determined.

## 3. Repository Structure

`FeatureRepository` mirrors `GeometryRepository`'s design exactly: one central `Map<featureId, EngineeringFeature>`, with secondary indexes by `parentBodyId`, `featureType`, and each entry of `associatedFaceIds` — supporting the query patterns a future Materials/Simulation/AI/Reports consumer will actually need (e.g. "give me every Hole in this body," "what features reference this specific face").

## 4. What Is Genuinely Real vs. Honestly Disclosed as Not Yet Possible

| Feature | Status | Method |
|---|---|---|
| Planar | ✅ Real | Triangle-normal variance fit |
| Spherical | ✅ Real | Algebraic least-squares sphere fit |
| Cylindrical | ✅ Real | Normal-covariance axis estimation + constant-radius check |
| Conical | ✅ Real | Same axis estimation + linear radius-vs-axial-position fit |
| Hole / Boss | ✅ Real (disclosed heuristic) | Real triangle-normal direction relative to the fitted cylinder axis |
| Symmetry | ✅ Real (axis-aligned only) | Real point-cloud mirror check |
| RepeatedFeatureGroup | ✅ Real | Grouping of matching real measurements (radius) |
| Fillet, Chamfer, Pocket, Slot, Revolved, Extruded, ThinWall, Rib | ⚠️ Honestly reported "Unknown" | Requires face-adjacency/edge topology this task's input data does not provide (see Task 2's `Edge.ts`/`Vertex.ts` disclosure) |

**A real bug was found and fixed during this task's development**: the initial cylinder/cone axis-estimation used an *uncentered* second-moment matrix of triangle normals, which is only mathematically valid for cylinders (where normals are exactly perpendicular to the axis). Testing against the real `conical-surface.step` fixture caught a genuine cone being misclassified as Spherical. The fix — using the *mean-centered* covariance matrix — is mathematically correct for both shapes and is now covered by a permanent regression test (`faceClassifier.test.ts`).

## 5. Future Extension Points

- **New recognizers** (Threads, Gear Teeth, Bearings, Welds, Cast/Forging/Sheet-Metal/Injection-Molding features): each is a new object implementing `FeatureRecognizer`, registered in `DEFAULT_RECOGNIZERS` in `FeatureRecognitionEngine.ts`. No existing recognizer, the engine's orchestration logic, or `FeatureRepository` needs to change.
- **Real Fillet/Chamfer/Pocket/Slot/Revolved/Extruded/ThinWall/Rib recognition**: becomes possible once real face-adjacency/edge topology is populated (a documented Task 2 extension point). At that point, `TopologyDependentFeaturesRecognizer` should be *deleted*, not extended — each of the 8 types gets its own dedicated recognizer following the same real-geometry-fitting pattern established here.
- **Measurements-driven downstream use**: every feature's `measurements` (e.g. a Cylindrical face's real fitted radius) and `futureAiNotes` are already structured for a future AI Evaluation subsystem to consume directly, without needing to re-derive them from raw geometry.
