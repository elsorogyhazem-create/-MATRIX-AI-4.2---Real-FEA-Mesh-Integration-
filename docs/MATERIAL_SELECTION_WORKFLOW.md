# Material Selection Workflow Review

**Sprint 3 / Task 2 — Engineering Workflow Activation**
**Scope:** Study only. No code was modified to produce this document.
**Method:** Direct source inspection of `src/domains/materials/`, `src/domains/ai/components/EngineeringDecisionEngine.tsx`, and their integration points in `src/app/App.tsx`.

---

## 1. Does the Intended Pipeline Exist?

You asked whether the workflow supports: **CAD Geometry → Engineering Requirements → Material Filtering → Material Ranking → Engineering Decision.**

**Short answer: the middle and back half of this pipeline is real and functional. The front half (CAD → Requirements) does not exist as a connection, and the screen most obviously named for this pipeline is disconnected from the real engine.**

In detail:

- **CAD Geometry → Engineering Requirements: does not exist.** Confirmed by direct inspection of `CadWorkspace.tsx` (and all other CAD-domain files) — there is no navigation call, no shared state, and no data handoff anywhere that carries a CAD model's operating temperature, target stress, or any other requirement value into `RequirementSearch.tsx` or any other requirement-entry screen. A user must manually re-type any requirement values themselves; nothing flows automatically from the CAD side.

- **Engineering Requirements → Material Filtering → Material Ranking: fully real and functional.** `RequirementSearch.tsx` (routed as the `requirement` tab) collects constraints and calls `filterAndRankRequirements()` in `src/domains/materials/lib/searchEngine.ts`, which runs genuine, deterministic weighted scoring against the **live `MATERIALS_DATABASE`** — not simulated data. This is a real engineering tool, described in detail in §3.

- **Material Ranking → Engineering Decision: real, but implemented twice, independently.** `EngineeringDecisionEngine.tsx` (the `ede` tab) also computes match scores directly against `MATERIALS_DATABASE`, using its own separately-written scoring logic rather than calling the shared `filterAndRankRequirements()` function. See §4 for why this matters.

- **The screen named for this exact pipeline — `EngineeringSelectionWorkspace.tsx` (the `selection-workspace` tab, and at 2,534 lines the single largest file in the Materials domain) — is entirely disconnected from all of the above.** See §2.

---

## 2. Critical Finding: The "Selection Workspace" Is Not Actually Connected

`EngineeringSelectionWorkspace.tsx` takes **zero props** and has **zero imports** of `MATERIALS_DATABASE`, `filterAndRankRequirements`, `RequirementInput`, or any other live data or business logic. Every section, tab, and figure inside it (`activeTab` states like `"section-mission"`, accordion panels for mechanical/thermal properties, etc.) is pre-authored static content.

This means: the screen whose name most directly matches "material selection workflow," and which is by far the largest, most elaborately built screen in the entire Materials domain, is a **self-contained showcase/mockup** — not the live decision-support tool. The actual live tool is `RequirementSearch.tsx`, a comparatively modest 475-line screen. An engineer using the platform for the first time and looking for "the material selection workflow" would very plausibly land on the wrong screen for actual decision-making.

## 3. What's Genuinely Real: `RequirementSearch.tsx` + `searchEngine.ts`

This is the strongest part of the platform found in this entire review. `filterAndRankRequirements()`:

- Iterates the full live `MATERIALS_DATABASE`.
- Computes independent sub-scores for yield strength, tensile strength, service temperature, thermal conductivity, hardness, density, corrosion resistance, cost, and manufacturing-method match — each using real tolerance-band math (e.g., a material inside the requested tolerance band scores 100; one below the band is scored proportionally down; one above the band is penalized proportionally).
- Produces a genuine `passLog`/`penaltyLog` per material — human-readable reasoning strings that are generated from the actual computed values, not templated placeholder text.
- Maintains real indexes (`categoryIndex`, `keywordIndex`, `astmIndex`, `amsIndex`, etc.) built once via `rebuildSearchIndexes()` and reused across searches, plus a `constraintCache`/`resultCache` for repeated queries — this is genuine, sensible engineering, not decoration.

**One caveat worth flagging honestly:** the module also creates a real browser `Worker` instance (`initWebWorker()`) and reports a `workerStatus` of "WebWorker Active // Background Thread Enabled" in the telemetry panel — but the worker's own message handler for `RANK_CANDIDATES` does no actual computation (it immediately echoes the input back) and, more importantly, **`worker.postMessage()` is never called anywhere in the codebase.** All real filtering and ranking happens synchronously on the main thread. The "background thread" telemetry is cosmetic — the underlying filtering/ranking math it describes is real, but the parallelism claim is not. This doesn't affect correctness (single-threaded execution produces correct results), only the performance-transparency of what's shown to the user.

Also worth noting: a leftover "Stage 1: Density Check" code block near the top of `filterAndRankRequirements()` computes a condition and does nothing with it (comment: `// Skip or heavy penalty`) — harmless dead code, since density is correctly scored later in the same function via a separate, complete code path.

## 4. Two Independent Scoring Engines — A Consistency Risk

`EngineeringDecisionEngine.tsx`'s `calculatedMatches` and `searchEngine.ts`'s `filterAndRankRequirements()` both compute a materially similar thing (mechanical/thermal/density/corrosion/cost fit scores against `MATERIALS_DATABASE`) but are **two separately hand-written implementations**, not a shared function. A spot comparison shows they don't even weight sub-scores identically (e.g., `searchEngine.ts` blends yield/tensile into `mechScore` as a fixed 0.6/0.4 split; `EngineeringDecisionEngine.tsx` reassigns `mechScore` conditionally with a different blend order). **The practical consequence: the same material, given the same requirement inputs, could receive a different score depending on whether the engineer used the Requirement Search screen or the Engineering Decision Engine screen.** For a platform whose value proposition is trustworthy engineering decisions, two silently-divergent scoring formulas is the single most consequential finding in this review — an engineer has no way to know the two tools might disagree, or why.

## 5. Can an Engineer Make a Real Decision Today?

**Partially, and only if they use the right screen.** Using `RequirementSearch.tsx` directly, an engineer can enter genuine engineering constraints and receive a ranked, reasoned list of real candidate materials from the live database — this part of the platform is trustworthy. However:
- If they instead go to "Selection Workspace" (the most prominently-named option), they'll see a polished but static, non-interactive showcase with no connection to their actual requirements.
- If they cross-check a result in the Engineering Decision Engine, they may see a different score for the same material under the same inputs, with no explanation of the discrepancy (§4).
- Nothing carries forward from a CAD import (§1), so any geometry-derived requirement (e.g., an operating temperature read off a part) must be manually re-entered.

---

## Summary for a Chief Systems Engineer

The requirement-driven material search and ranking capability (`RequirementSearch.tsx` + `searchEngine.ts`) is genuinely one of the most solid, well-implemented pieces of engineering logic found anywhere in this platform — real math, real data, real reasoning output. The risk is not that the underlying capability is fake (unlike the CAD subsystem reviewed in Task 1) — it's that **the platform currently presents three different doors into "material selection," and they don't all lead to the same room:** one is fully functional, one is a disconnected showcase, and one duplicates the functional one's logic with different results. Before this workflow is presented to real engineers, the most valuable fix would not be new features — it would be consolidating these three into one authoritative path, exactly the kind of decision this study-only sprint is meant to surface rather than act on.
