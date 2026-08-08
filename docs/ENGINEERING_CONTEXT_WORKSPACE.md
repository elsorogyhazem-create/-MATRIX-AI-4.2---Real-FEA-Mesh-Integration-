# Engineering Context Workspace

**Sprint 5 / Task 1 — Foundation Only**

---

## Purpose

Collects real engineering design conditions that cannot be extracted from CAD geometry — the missing link in the chain:

```
CAD Geometry → Engineering Context → Engineering Decision Engine → Material Recommendation → AI Evaluation
```

It is explicitly **not** an AI module, not a Material Selection module, and not a CAD module — its only job is structured data collection with field-level validation.

## Responsibilities

- Present a 10-section enterprise form (Service Conditions, Mechanical Loads, Temperature, Environment, Manufacturing Process, Required Engineering Properties, Cost & Priority, Safety Factor, Applicable Standards, Engineering Notes).
- Hold the `EngineeringContext` data model as the single, officially-typed contract for this information.
- Validate field-level structural correctness only (temperature ranges, safety factor > 1, non-negative numeric values, mandatory fields) — never business/recommendation logic.

**Explicitly out of scope for this task** (per its own mandate): no AI inference, no material recommendation, no connection to the Sprint 4 Engineering Decision Engine. Three placeholder interfaces (`EngineeringDecisionEngineHook`, `MaterialRecommendationEngineHook`, `AIEvaluationHook` — see `futureIntegrationHooks.ts`) exist as clean extension points only; nothing in the codebase implements or calls them yet.

## Inputs

User-entered form data only, via the new `engineering-context` screen. No CAD/geometry data currently flows in automatically (`EngineeringContext.linkedBodyId` is a reserved, unpopulated field for a future integration).

## Outputs

An in-memory `EngineeringContext` object (React component state) plus a `{ valid, errors }` validation result, both entirely local to the workspace in this phase — nothing is persisted, submitted, or sent to any other subsystem yet.

## Architecture

- **Data model**: `src/domains/materials/engineeringContext/EngineeringContext.ts` — pure types, following the exact "types only, no data, no logic" discipline established for the Materials domain in Sprint 2.
- **Validation**: `src/domains/materials/engineeringContext/validation.ts` — structural field validation, returning the same `{ valid, errors }` shape convention used by `cadFileValidation.ts` (Sprint 4).
- **Future integration hooks**: `src/domains/materials/engineeringContext/futureIntegrationHooks.ts` — three unimplemented interfaces, explicitly not connected.
- **UI**: `src/domains/materials/components/EngineeringContextWorkspace.tsx` — the first real adoption of the Sprint 1 Design System `Card` primitive outside its own layer, as flagged as the natural next step in every prior Sprint 1/2 report.

## Registration (per this task's explicit requirement)

- **Navigation**: added as `{ id: "engineering-context", label: "Engineering Context", icon: ClipboardList }` in `Navigation.tsx`'s visible menu.
- **App routing**: registered as tab `"engineering-context"` in the central `TAB_IDS` registry (`shared/navigation/routes.ts`) and the router switch in `App.tsx` — verified consistent by the existing automated contract test (`shared/__tests__/navigation.test.ts`), which cross-checks the registry against the live router.
- **Shared exports**: `src/domains/materials/engineeringContext/index.ts` barrel exposes the full public interface.
- **Documentation**: this file.

## Future Integrations

1. **Engineering Decision Engine (Sprint 4)**: a completed `EngineeringContext` (real load/temperature/environment data) can convert the five currently "insufficient evidence" requirements (High Strength, High Hardness, Wear Resistance, Corrosion Resistance, Heat Resistance) into real, evidenced conclusions.
2. **Material Recommendation Engine**: consumes an `EngineeringContext` alongside `MATERIALS_DATABASE` to populate `EngineeringDecision.futureMaterialCandidates` (currently an explicit empty placeholder).
3. **AI Evaluation**: uses an `EngineeringContext` as real, structured, non-hallucinated input alongside geometry/feature data.

None of these three are implemented or connected in this task — only the clean extension points exist, per this task's explicit "foundation only" mandate.
