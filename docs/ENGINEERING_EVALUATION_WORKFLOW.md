# Engineering Evaluation Workflow Review

**Sprint 3 / Task 3 — Engineering Workflow Activation**
**Scope:** Analysis first, then only safe, zero-behavior-change internal cleanup if genuinely found. No UI, styling, layout, feature, or external behavior was changed.
**Method:** Direct source inspection of `AIEngineeringEvaluationWorkspace.tsx`, `EngineeringDecisionEvidenceWorkspace.tsx`, `EngineeringKnowledgeCenter.tsx`, `EngineeringDecisionEngine.tsx`, `RequirementSearch.tsx`, `EngineeringCredibilityPanels.tsx`, `engineeringCredibility.ts`, and `MATERIALS_DATABASE`.

---

## 1. Complete Workflow Map

```
                    ┌─────────────────────────┐
                    │   Requirement Search     │  (materials domain, "requirement" tab)
                    │   REAL — live database   │
                    └────────────┬────────────┘
                                 │ (no automatic handoff — see §4)
                                 ▼
   ┌──────────────────────────────────────────────────────────┐
   │              "Engineering Evaluation" surface              │
   │                                                              │
   │  AI Engineering Evaluation Workspace   (ai domain, "ai-evaluation")│
   │  Engineering Decision Evidence          (reports domain, "decision-evidence")│
   │  Engineering Knowledge Center           (knowledge domain, "knowledge-center")│
   │  Engineering Decision Engine            (ai domain, "ede")        │
   │                                                              │
   │  All FOUR independently reference a fixed illustrative      │
   │  example ("Ti-6Al-4V Grade 5") rather than a shared,        │
   │  passed-in selected material — see §2.                      │
   └──────────────────────────────────────────────────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │  Material Detail /        │  (uses EngineeringCredibilityPanels +
                    │  Credibility Panels       │   engineeringCredibility.ts — REAL,
                    │  REAL — live material     │   computes from actual Material data)
                    └─────────────────────────┘
```

## 2. Involved Components

| Component | Domain | Route | Connected to live `MATERIALS_DATABASE`? |
|---|---|---|---|
| `RequirementSearch.tsx` | materials | `requirement` | ✅ Yes (confirmed in Task 2 review) |
| `AIEngineeringEvaluationWorkspace.tsx` | ai | `ai-evaluation` / `ai-evaluation-workspace` | ❌ No — defines its own local `CandidateMaterial[]` array of illustrative example data |
| `EngineeringDecisionEvidenceWorkspace.tsx` | reports | `decision-evidence` | ❌ No — `selectedMaterial` and all figures are hardcoded to "Ti-6Al-4V Grade 5 Titanium" |
| `EngineeringKnowledgeCenter.tsx` | knowledge | `knowledge-center` / `engineering-knowledge` | ❌ No — "Material Knowledge Profile," "Material Traceability" sections are hardcoded to the same fixed example |
| `EngineeringDecisionEngine.tsx` | ai | `ede` | ✅ Yes — `calculatedMatches = MATERIALS_DATABASE.map(...)`, genuine computation |
| `EngineeringCredibilityPanels.tsx` + `engineeringCredibility.ts` | knowledge | (embedded in `MaterialDetailsView`) | ✅ Yes — takes a real `Material` object and computes confidence/badges/traceability from its actual field values |

## 3. Data Flow (as it actually exists today)

- **Real path:** `RequirementSearch.tsx` → `filterAndRankRequirements()` → ranked list of real `Material` objects → user can navigate to `MaterialDetailsView` → real `EngineeringCredibilityPanels`/`engineeringCredibility.ts` compute genuine confidence scores, data-source attribution, and traceability from that specific material's actual fields.
- **Separate, real path:** `EngineeringDecisionEngine.tsx` independently re-scores the entire `MATERIALS_DATABASE` against user-entered constraints (its own implementation, not calling `filterAndRankRequirements()` — already flagged as a consistency risk in the Task 2 review) and can navigate to `ReportCenter` with a selected material ID.
- **Disconnected path:** `AIEngineeringEvaluationWorkspace.tsx`, `EngineeringDecisionEvidenceWorkspace.tsx`, and `EngineeringKnowledgeCenter.tsx` render polished, professional-looking evaluation/evidence/knowledge content, but **none of it is derived from whatever material the user actually selected upstream.** All three independently hardcode the same illustrative example ("Ti-6Al-4V Grade 5"). Navigating to any of these three screens after selecting a *different* material via Requirement Search or the Decision Engine will show the same fixed Ti-6Al-4V example regardless.

## 4. Dependencies

- `AIEngineeringEvaluationWorkspace.tsx` imports `EngineeringPackageWorkspace` (cross-domain: ai → reports) to render a packaging/export step at the end of its flow — this is the one genuine structural link between two of the four "evaluation surface" screens.
- None of the four evaluation-surface screens accept a `selectedMaterialId` or `Material` prop that would let them display the material actually chosen elsewhere in the app (contrast with `MaterialDetailsView`, `ReportCenter`, and `FeaInterface`, which all correctly accept and use `selectedMaterialId`/`initialMaterialId`).
- No component in this workflow calls into `engineeringCredibility.ts` — that real computational logic is currently only reached via `MaterialDetailsView`.

## 5. Weak Points

1. **The four "evaluation surface" screens are presentation-only and materially disconnected from whatever material the user is actually evaluating.** This is the most significant weak point: a user could select Inconel 718 in Requirement Search, then open the AI Engineering Evaluation Workspace or Knowledge Center and see analysis of Ti-6Al-4V instead, with no indication that the content is illustrative rather than live.
2. **Two independently-implemented scoring engines** (`searchEngine.ts` and `EngineeringDecisionEngine.tsx`) can score the same material differently for the same inputs — already identified in the Task 2 review, and directly relevant here since the Decision Engine is part of this same evaluation surface.
3. **No shared "currently evaluated material" concept exists across this workflow** — each screen either hardcodes an example or (for the two real ones) manages its own local selection independently.

## 6. Architectural Observations

- The genuinely-connected parts of the platform (`RequirementSearch` → `searchEngine.ts`, `EngineeringDecisionEngine.tsx`, `MaterialDetailsView` → `EngineeringCredibilityPanels`/`engineeringCredibility.ts`) demonstrate a consistent, sound pattern: accept a material or constraints as input, compute honestly from real data, render the result. Where this pattern is followed, the code quality is genuinely good.
- The four "evaluation surface" screens instead follow a documentation/demo pattern: fully-authored illustrative content with no live inputs. This isn't a defect in isolation — it's a reasonable way to prototype a UI's visual design before wiring it to data — but it means these four screens are not yet doing the job their names and navigation placement imply.

### On the requested duplication removal
Per your instruction to remove *internal architectural duplication if found* while preserving *exactly the same external behavior*, I inspected all four evaluation-surface files plus their immediate dependencies for genuinely safe consolidation opportunities (in the same spirit as the `tempersByClass` and `CadModelData` fixes completed in Sprint 2). **I did not find any.** The two candidates that superficially look like duplication do not qualify as *safe* to touch under this task's constraints:
- The two scoring engines (`searchEngine.ts` vs. `EngineeringDecisionEngine.tsx`) are not byte-identical duplicates — they use different weighting formulas and currently produce different scores for the same input. Consolidating them would necessarily change the displayed output of at least one screen, which directly conflicts with "produce exactly the same external behaviour." This requires a product decision (which formula is correct), not a code cleanup.
- Connecting the three static screens to live material data would be adding new functionality (a live data binding that doesn't exist today), explicitly out of scope for this task.

No other repeated helper functions, constant tables, or logic blocks were found duplicated verbatim across these files. **Consistent with "never assume, inspect the codebase first," I made zero source-code modifications in this task** — there was nothing to safely change without either altering behavior or expanding scope beyond what was authorized.

## 7. Future Expansion Opportunities

1. **Introduce a single "active evaluation material" concept** (e.g., extending the existing `selectedMaterialId` pattern already used by `MaterialDetailsView`/`ReportCenter`/`FeaInterface`) and thread it through the four evaluation-surface screens, replacing their hardcoded example with the real selection. This is the highest-value, most obviously-scoped next step.
2. **Resolve the two-scoring-engines question** identified in Task 2 and reinforced here — decide which formula is authoritative and have both screens call one shared function.
3. **Wire `engineeringCredibility.ts`'s real computations into the Knowledge Center and Decision Evidence screens**, once they accept a real material, so their "confidence"/"traceability" content becomes genuinely computed rather than illustrative.

---

## Summary for a Chief Systems Engineer

The Engineering Evaluation workflow, as it exists in the running application today, is really two different things wearing a matching visual style: a small, genuinely-functional decision core (Requirement Search, the Decision Engine, and the Material Detail credibility panels), and a larger, polished-but-static evaluation/evidence/knowledge surface that currently always shows the same illustrative Ti-6Al-4V example regardless of what the user actually selected. No safe internal cleanup was available to perform without either changing an engine's output or building a data connection that doesn't exist yet — both of which fall outside this task's boundaries. The most valuable next step is threading the real selected material through the static screens, which Task 4 or a future sprint can scope as an explicit, reviewable feature — not a "duplication cleanup."
