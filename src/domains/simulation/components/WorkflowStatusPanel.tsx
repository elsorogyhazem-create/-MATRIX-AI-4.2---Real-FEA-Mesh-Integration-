/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * WorkflowStatusPanel (Section 21/31).
 *
 * A minimal, non-invasive status display: check completed / green next
 * action / circle later. Every value shown is derived directly from
 * useEngineeringSession()'s real currentWorkflowStep and
 * completedWorkflowSteps - nothing here is independently tracked state
 * (Section 17), and nothing here decides completion - it only displays
 * the real, already-computed state.
 */

import React from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { useEngineeringSession, WORKFLOW_ORDER } from "../../cad/session/EngineeringSessionContext";
import { WORKFLOW_ACTION_REGISTRY } from "../../cad/session/workflowActionRegistry";

export default function WorkflowStatusPanel() {
  const { currentWorkflowStep, completedWorkflowSteps, modelId } = useEngineeringSession();

  if (!modelId) return null;

  return (
    <div className="bg-white border border-[#E3DFD3] rounded-md p-3 space-y-1.5 font-mono text-[11px]">
      <span className="text-[10px] font-bold text-[#4A5568] uppercase tracking-wide block mb-1">Engineering Workflow</span>
      {WORKFLOW_ORDER.map((step) => {
        const def = WORKFLOW_ACTION_REGISTRY[step];
        const isCompleted = completedWorkflowSteps.includes(step);
        const isCurrent = !isCompleted && currentWorkflowStep === step;
        return (
          <div
            key={step}
            className={`flex items-center gap-2 ${isCurrent ? "text-emerald-700 font-bold" : isCompleted ? "text-[#0B2D5C]" : "text-[#4A5568]"}`}
          >
            {isCompleted ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            ) : isCurrent ? (
              <span className="h-3.5 w-3.5 rounded-full bg-emerald-500 shrink-0 inline-block" title="Next required action" />
            ) : (
              <Circle className="h-3.5 w-3.5 text-slate-300 shrink-0" />
            )}
            <span>{def.completedLabel}</span>
            {isCurrent && <span className="text-[9px] text-emerald-600">← next action</span>}
          </div>
        );
      })}
    </div>
  );
}
