# Engineering Geometry Model — Architecture

**Sprint 4 / Task 2 — CAD Geometry Kernel**

---

## 1. Class Hierarchy

```
                     GeometryNode (abstract)
                            │
        ┌──────────┬────────┼────────┬─────────┬─────────┐
        ▼          ▼        ▼        ▼         ▼         ▼
  CADDocument  Assembly   Part     Body      Face      Edge   Vertex
```

All seven concrete types extend a single abstract base, `GeometryNode` (`src/domains/cad/geometry/GeometryNode.ts`), which provides everything every node needs identically: a unique ID, parent/children bookkeeping, and an extensible metadata store. No subclass re-implements any of that — each one only adds what's genuinely specific to it:

| Class | Adds beyond GeometryNode |
|---|---|
| `CADDocument` | `sourceFileName`, `sourceFormat` |
| `Assembly` | nothing — a pure grouping node |
| `Part` | nothing — a pure grouping node |
| `Body` | `geometry?: GeometryReference` (real positions/indices/boundingBox) |
| `Face` | `firstTriangleIndex`, `lastTriangleIndex` (a real sub-range of its parent Body's mesh) |
| `Edge` | `startVertexId?`, `endVertexId?` (structurally ready, not yet populated — see §5) |
| `Vertex` | `position?: [x,y,z]` (structurally ready, not yet populated — see §5) |

## 2. Relationships

```
CADDocument  (root; parentId = null)
   └─ Assembly
        └─ Part            (one per parsed mesh/body)
             └─ Body       (holds the real GeometryReference)
                  └─ Face  (one per real B-Rep face, when known)
                       [Edge, Vertex: reserved, not yet populated by any converter]
```

- Every relationship is bidirectional and repository-managed: a child's `parentId` and its parent's `childIds` are updated together, in one place (`GeometryRepository.addNode`), so they cannot drift out of sync.
- `Face` does not duplicate geometry — it references a triangle-index sub-range of its parent `Body`'s real mesh, avoiding memory duplication for models with many faces.
- `Edge.startVertexId`/`endVertexId` and any future cross-references are stored as **ID strings**, resolved through the repository — never as direct object references — so the model remains serializable (a real requirement for eventually persisting or transmitting a document).

## 3. Data Flow

```
Real STEP file (bytes)
      │
      ▼
stepImportService.importStepFile()          [Sprint 4 / Task 1]
      │  → CadImportResult { meshes: ParsedCadMesh[] with real
      │     positions, indices, boundingBox, and brepFaces }
      ▼
stepToGeometryModel.buildGeometryDocumentFromStepImport()   [Sprint 4 / Task 2]
      │  → walks importResult.meshes, creates one
      │     CADDocument → Assembly → Part → Body → Face(s) tree,
      │     registering every node in a GeometryRepository
      ▼
GeometryRepository
      │  → single source of truth; supports getNode / getChildren /
      │     getParent / getAllByType / search / traverse / select
      ▼
(future) Materials / AI / Simulation / Reports subsystems
      │  → attach their own data via node.setMetadata(namespacedKey, value)
      │     — NO change to any geometry class required, ever
```

Task 1 (`stepImportService.ts`) and Task 2 (this model) remain cleanly decoupled: neither imports from the other's "identity." The only bridge is the one converter function, `buildGeometryDocumentFromStepImport`, which is the single place that knows both shapes. This means a future IGES importer (Task 1-equivalent for IGES) needs only its own near-identical converter function — the `GeometryNode` classes and `GeometryRepository` require zero changes.

## 4. Geometry Lifecycle

1. **Import** — a format-specific service (`stepImportService.ts` today) parses a file and returns a `CadImportResult`.
2. **Conversion** — a format-specific converter (`stepToGeometryModel.ts` today) builds a `CADDocument` tree from that result and registers every node in a `GeometryRepository`.
3. **Population** — over time, other subsystems attach metadata to existing nodes (`node.setMetadata(...)`) — this is additive and never requires re-importing or re-converting.
4. **Query** — any subsystem retrieves nodes via the repository (`getNode`, `getAllByType`, `search`, `traverse`) rather than holding its own reference to the tree, so the repository genuinely remains the single source of truth described in the mission.
5. **Mutation** (future) — `removeNode` exists today for basic lifecycle completeness; a full edit history/undo system is explicitly not built in this task.

## 5. Future Extension Points

- **New CAD formats (IGES, STL, OBJ, Parasolid):** each needs only its own import service (Task 1 pattern) and its own converter function (Task 2 pattern) targeting the *same* `GeometryNode` classes and the *same* `GeometryRepository`. STL/OBJ converters would skip the `Face` level entirely (those formats have no B-Rep face concept) — this is already naturally supported, since `stepToGeometryModel.ts` only creates `Face` children when `brepFaces` is present, and a `Body` with zero `Face` children is a valid, expected state.
- **Real Edge/Vertex population:** `Edge` and `Vertex` are structurally complete but intentionally unpopulated by today's converter — occt-import-js's triangulated-mesh API doesn't expose true B-Rep edge curves or vertex points, only the flat triangulation (see the honesty notes in `Edge.ts`/`Vertex.ts`). A future task could populate these via a direct B-Rep topology walk (a different, lower-level API than the one used here) without changing either class.
- **Every future subsystem's data** (Material, Mass, Density, Volume, Surface Area, Bounding Box, Manufacturing Features, Simulation Results, AI Evaluation): all attach via `setMetadata`/`getMetadata` under a namespaced key (e.g. `"materials.assignedMaterialId"`, `"simulation.feaMaxStressMpa"`) — this was the mission's explicit requirement, and it's satisfied structurally today, verified by tests that simulate exactly this usage pattern.
- **Assembly nesting:** `Assembly.childIds` may already contain other `Assembly` nodes (nothing prevents it) — multi-level product structures are supported without any class change, even though today's STEP converter only ever produces one flat Assembly level.
