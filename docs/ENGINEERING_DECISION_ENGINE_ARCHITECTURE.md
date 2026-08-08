# Engineering Decision Engine (Phase 1) — Architecture

**Sprint 4 / Task 4**

---

## 1. Decision Pipeline

```
Real STEP file
      │
      ▼
Geometry Repository (Task 2)  +  Feature Repository (Task 3)
      │
      ▼
computeBodyMeasurements(body)   [NEW in this task]
      │  real volume (divergence theorem), real surface area (triangle
      │  sum), real bounding-box aspect ratio, real compactness ratio —
      │  all computed from the SAME real mesh data, nothing new fabricated
      ▼
runEngineeringDecisionEngine(documentRootId, geometryRepository, featureRepository)
      │  for every real Body, runs every registered RequirementRule:
      │
      ├─ ManufacturabilityRule       (real: surface-type variety + hole/boss count)
      ├─ GoodMachinabilityRule       (same real evidence, complementary framing)
      ├─ LowDensityRule              (real: compactness ratio)
      ├─ DimensionalStabilityRule    (real: bounding-box aspect ratio)
      ├─ FatigueResistanceRule       (real: recognized Hole features)
      └─ ContextDependentRequirementsRule × 5
           (High Strength, High Hardness, Wear Resistance, Corrosion
            Resistance, Heat Resistance — honestly confidence 0, since
            geometry alone cannot determine these)
      │
      ▼
EngineeringDecisionRepository (one EngineeringDecision per Body)
```

## 2. Requirement Flow

Every one of the 10 requested requirement types is produced for every Body, every time — there is no silent omission. Five are genuinely evidenced from real geometry/feature data; five are explicit, honest "insufficient evidence" results. This mirrors Task 3's `TopologyDependentFeaturesRecognizer` pattern exactly, for the same reason: **the mission's "never guess" rule is honored by explicitly reporting what cannot be determined, not by omitting it.**

| Requirement | Evidence source | Real signal used |
|---|---|---|
| Manufacturability | Feature Repository | Distinct surface-type count + Hole/Boss count |
| Good Machinability | Feature Repository | Same evidence, complementary framing |
| Low Density | New geometry measurements | Real compactness ratio (surface area vs. equal-volume sphere) |
| Dimensional Stability | New geometry measurements | Real bounding-box aspect ratio |
| Fatigue Resistance | Feature Repository | Real recognized Hole features (stress concentration principle) |
| High Strength | — | Insufficient evidence: needs real load data |
| High Hardness | — | Insufficient evidence: needs real contact/wear data |
| Wear Resistance | — | Insufficient evidence: needs real sliding/contact load data |
| Corrosion Resistance | — | Insufficient evidence: needs real service-environment data |
| Heat Resistance | — | Insufficient evidence: needs real thermal-load data |

**A real validation was performed before building the rules**: `computeBodyMeasurements`'s volume/surface-area formulas were checked against the known 10×10×10mm cube fixture and matched exactly (1000 mm³, 600 mm², compactness ratio 1.2407 — the textbook cube-to-sphere constant), confirming the math is correct before any requirement rule depends on it.

## 3. Repository Structure

`EngineeringDecisionRepository` mirrors `GeometryRepository` (Task 2) and `FeatureRepository` (Task 3) exactly: one central store, indexed by body. Each `EngineeringDecision` record contains every field the mission requires (Decision ID, Derived Requirements, Supporting Evidence, Priority, Confidence, an explicit empty `futureMaterialCandidates` placeholder, and Future AI Notes).

`priority` is derived from the highest confidence among the body's requirements (High ≥0.7, Medium ≥0.5, Low >0, Informational if every requirement is insufficient-evidence) — a real, transparent rule, not an opaque score.

## 4. Evidence Traceability

Every `EngineeringRequirement` carries `contributingFeatureIds` and `contributingGeometryIds` — real IDs that resolve against the actual `FeatureRepository`/`GeometryRepository`, verified by tests. This satisfies the mission's explicit requirement: "every requirement must explain WHY it was generated" and "never generate a requirement without evidence" — even the confidence-0 requirements carry an `evidence` array explaining exactly what's missing, rather than an empty result.

## 5. Future Extension Points

- **Material Ranking (Phase 2)**: reads `EngineeringDecision.derivedRequirements` and populates the currently-empty `futureMaterialCandidates` — no change to this task's engine, rules, or repository needed.
- **AI Engineering Evaluation**: can combine these geometry-evidenced requirements with load-case/environmental context to convert the five "insufficient evidence" requirements into real, evidenced ones — at that point, `ContextDependentRequirementsRule` should be *deleted* (not extended), and five new dedicated rules take its place, following the same pattern as `FatigueResistanceRule`.
- **Simulation Feedback**: a future rule could re-evaluate `High Strength`/`Fatigue Resistance` confidence once real FEA stress results are available, by adding a new `RequirementRule` that reads simulation output alongside geometry — the plugin architecture requires no redesign.
- **Optimization / Digital Twin**: both would consume `EngineeringDecisionRepository.getAllDecisions()` as a real, structured input rather than needing to re-derive anything from raw geometry.
