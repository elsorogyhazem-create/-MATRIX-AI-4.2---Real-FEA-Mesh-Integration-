/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Assessment Report Builder
 *
 * Version 4.2 deliverable. Converts a real AssessmentResult (produced by
 * computeEngineeringAssessment, itself backed entirely by the real,
 * tested Sprint 4/5 engines) into the shared ReportData structure this
 * platform's one reusable ReportModal renders.
 *
 * Uses the exact professional terminology required: "Engineering
 * Assessment," "Engineering Recommendation," "Design Considerations,"
 * "Identified Risks," "Required Verification." Never claims a design is
 * absolutely "safe" or "certified" - every conclusion is qualified by
 * its real, already-computed confidence level and evidence.
 */

import type { AssessmentResult } from "../../cad/session/EngineeringSessionContext";
import type { ReportData, ReportSection } from "../../../shared/reporting/reportData";

export function buildEngineeringAssessmentReport(result: AssessmentResult): ReportData {
  if (result.status === "no_geometry") {
    return {
      title: "Engineering Assessment",
      subtitle: "Data Limitations",
      generatedAt: new Date().toISOString(),
      sections: [
        {
          heading: "Data Limitations",
          lines: [result.reason, "No Engineering Assessment can be produced until real CAD/STEP geometry is available in this session."],
        },
      ],
    };
  }

  const { decision, comparisonReport } = result;
  const sections: ReportSection[] = [];

  sections.push({
    heading: "Engineering Requirements Identified",
    lines: decision.derivedRequirements
      .filter((r) => r.confidence > 0)
      .map((r) => `${r.requirementName} (source: ${r.decisionSource}, confidence: ${(r.confidence * 100).toFixed(0)}%) - ${r.reason}`),
  });

  sections.push({
    heading: "Recognized Geometry Evidence",
    lines: decision.geometryEvidence,
  });

  sections.push({
    heading: "Engineering Context Evidence",
    lines: decision.engineeringContextEvidence,
  });

  comparisonReport.entries.forEach((entry) => {
    sections.push({
      heading: `Engineering Recommendation - Rank #${entry.rank}: ${entry.materialName}`,
      lines: [
        `Recommendation Score: ${entry.recommendationScore.toFixed(1)}/100 (Confidence: ${entry.confidenceLevel})`,
        `Engineering Suitability: ${entry.engineeringSuitability}`,
        `Rationale: ${entry.decisionRationale}`,
        ...entry.knownEvidence.requirementEvidence.map((e) => `Requirement evidence: ${e}`),
        ...entry.advantages.map((a) => `Advantage: ${a}`),
        ...entry.limitations.map((l) => `Design Consideration / Identified Risk: ${l}`),
        ...entry.contextDependentAssumptions.map((a) => `Assumption: ${a}`),
      ],
    });
  });

  const missing = [...decision.unknownInformation, ...comparisonReport.overallMissingInformation, ...comparisonReport.rejectedOrphanRecommendations];
  sections.push({
    heading: "Data Limitations / Required Verification",
    lines:
      missing.length > 0
        ? Array.from(new Set(missing))
        : ["No specific data limitations were identified from the available inputs - this does not constitute a safety certification."],
  });

  return {
    title: "Engineering Assessment",
    subtitle: `Decision ${decision.decisionId} - Priority: ${decision.priority}`,
    generatedAt: new Date().toISOString(),
    sections,
  };
}
