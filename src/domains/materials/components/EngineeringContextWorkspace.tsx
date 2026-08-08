/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * EngineeringContextWorkspace
 *
 * Sprint 5 / Task 1 (Engineering Context Workspace) deliverable.
 *
 * This workspace's ONLY responsibility is collecting real engineering
 * design conditions that cannot be extracted from CAD geometry — it is
 * NOT an AI module, NOT a Material Selection module, and NOT a CAD
 * module. It performs field validation only; it contains no
 * recommendation logic, no AI, and no material matching (see
 * ../engineeringContext/validation.ts and futureIntegrationHooks.ts for
 * the explicit, honest scope boundary).
 *
 * Nine sections: the six specified for this task (Operating Environment,
 * Mechanical Loading, Thermal Conditions, Manufacturing Method,
 * Production Information, Priority Ranking) plus three retained from the
 * model's first draft (Safety Factor, Applicable Standards, Engineering
 * Notes), per explicit instruction to merge rather than fully replace.
 *
 * Reuses the Sprint 1 Design System Card primitive for every section.
 */

import React, { useState, useEffect } from "react";
import {
  Globe2,
  Gauge,
  Thermometer,
  Factory,
  Boxes,
  ListOrdered,
  ShieldAlert,
  BookMarked,
  StickyNote,
  CheckCircle2,
  AlertTriangle,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { Card } from "../../../shared/design-system";
import type { NavigateHandler } from "../../../shared/navigation";
import {
  createEmptyEngineeringContext,
  validateEngineeringContext,
  OPERATING_ENVIRONMENT_OPTIONS,
  MECHANICAL_LOADING_OPTIONS,
  MANUFACTURING_METHOD_OPTIONS,
  PRODUCTION_VOLUME_OPTIONS,
  type EngineeringContext,
  type OperatingEnvironmentOption,
  type MechanicalLoadingOption,
  type ManufacturingMethodOption,
  type ProductionVolume,
  type PriorityFactor,
} from "../engineeringContext";
import { useEngineeringSession } from "../../cad/session/EngineeringSessionContext";

interface EngineeringContextWorkspaceProps {
  onNavigate?: NavigateHandler;
}

const inputClass =
  "w-full bg-white border border-[#D0D7DE] text-xs font-mono text-[#0F172A] rounded-md py-2 px-2";
const labelClass = "flex flex-col gap-1.5 text-xs font-mono text-zinc-700 font-bold";
const sectionHeaderClass =
  "text-xs font-bold text-[#0F172A] uppercase tracking-wider border-b border-[#D0D7DE] pb-2 mb-4 flex items-center gap-2";
const checklistItemClass =
  "flex items-center gap-2 text-xs font-mono text-zinc-700 p-2 border border-[#D0D7DE] rounded-md bg-slate-50";

function toggleInArray<T>(array: T[], value: T): T[] {
  return array.includes(value) ? array.filter((v) => v !== value) : [...array, value];
}

export default function EngineeringContextWorkspace({ onNavigate }: EngineeringContextWorkspaceProps) {
  const { setEngineeringContext } = useEngineeringSession();
  const [context, setContext] = useState<EngineeringContext>(() =>
    createEmptyEngineeringContext(`CTX-${Date.now().toString(36).toUpperCase()}`)
  );
  const [validation, setValidation] = useState<{ valid: boolean; errors: string[] } | null>(null);

  // Additive real-time sync: makes the currently-entered EngineeringContext
  // available to the downstream analysis/decision process (the shared
  // EngineeringSessionContext) without changing anything about this
  // component's own existing local behavior/validation.
  useEffect(() => {
    setEngineeringContext(context);
  }, [context, setEngineeringContext]);

  const update = <K extends keyof EngineeringContext>(key: K, value: EngineeringContext[K]) => {
    setContext((prev) => ({ ...prev, [key]: value }));
    setValidation(null);
  };

  const runValidation = () => setValidation(validateEngineeringContext(context));

  const movePriority = (index: number, direction: -1 | 1) => {
    const newOrder = [...context.priorityRanking.orderedPriorities];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;
    [newOrder[index], newOrder[targetIndex]] = [newOrder[targetIndex], newOrder[index]];
    update("priorityRanking", { orderedPriorities: newOrder });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div>
        <h1 className="font-sans font-black text-2xl text-[#0F172A]">Engineering Context</h1>
        <p className="text-xs font-mono text-zinc-500 mt-1">
          Context ID: {context.contextId} — collects real engineering design conditions that cannot be
          derived from CAD geometry alone.
        </p>
      </div>

      <Card hoverable={false}>
        <label className={labelClass}>
          Application Description
          <input
            type="text"
            className={inputClass}
            placeholder="e.g. Structural bracket for outdoor solar mounting frame"
            value={context.applicationDescription}
            onChange={(e) => update("applicationDescription", e.target.value)}
          />
        </label>
      </Card>

      {/* 1. Operating Environment */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <Globe2 className="h-4 w-4 text-[#1565C0]" /> 1. Operating Environment
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {OPERATING_ENVIRONMENT_OPTIONS.map((option: OperatingEnvironmentOption) => (
            <label key={option} className={checklistItemClass}>
              <input
                type="checkbox"
                checked={context.operatingEnvironment.selected.includes(option)}
                onChange={() =>
                  update("operatingEnvironment", {
                    selected: toggleInArray(context.operatingEnvironment.selected, option),
                  })
                }
              />
              {option}
            </label>
          ))}
        </div>
      </Card>

      {/* 2. Mechanical Loading */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <Gauge className="h-4 w-4 text-[#1565C0]" /> 2. Mechanical Loading
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {MECHANICAL_LOADING_OPTIONS.map((option: MechanicalLoadingOption) => (
            <label key={option} className={checklistItemClass}>
              <input
                type="checkbox"
                checked={context.mechanicalLoading.selected.includes(option)}
                onChange={() =>
                  update("mechanicalLoading", {
                    selected: toggleInArray(context.mechanicalLoading.selected, option),
                  })
                }
              />
              {option}
            </label>
          ))}
        </div>
      </Card>

      {/* 3. Thermal Conditions */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <Thermometer className="h-4 w-4 text-[#1565C0]" /> 3. Thermal Conditions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <label className={labelClass}>
            Operating Temperature (°C)
            <input
              type="number"
              className={inputClass}
              value={context.thermalConditions.operatingTempC ?? ""}
              onChange={(e) =>
                update("thermalConditions", {
                  ...context.thermalConditions,
                  operatingTempC: e.target.value === "" ? undefined : Number(e.target.value),
                })
              }
            />
          </label>
          <label className={labelClass}>
            Maximum Temperature (°C)
            <input
              type="number"
              className={inputClass}
              value={context.thermalConditions.maxTempC ?? ""}
              onChange={(e) =>
                update("thermalConditions", {
                  ...context.thermalConditions,
                  maxTempC: e.target.value === "" ? undefined : Number(e.target.value),
                })
              }
            />
          </label>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <label className={checklistItemClass}>
            <input
              type="checkbox"
              checked={context.thermalConditions.thermalCyclingExpected}
              onChange={(e) =>
                update("thermalConditions", { ...context.thermalConditions, thermalCyclingExpected: e.target.checked })
              }
            />
            Thermal Cycling
          </label>
          <label className={checklistItemClass}>
            <input
              type="checkbox"
              checked={context.thermalConditions.thermalShockExpected}
              onChange={(e) =>
                update("thermalConditions", { ...context.thermalConditions, thermalShockExpected: e.target.checked })
              }
            />
            Thermal Shock
          </label>
          <label className={checklistItemClass}>
            <input
              type="checkbox"
              checked={context.thermalConditions.heatTransferImportant}
              onChange={(e) =>
                update("thermalConditions", { ...context.thermalConditions, heatTransferImportant: e.target.checked })
              }
            />
            Heat Transfer Important
          </label>
        </div>
      </Card>

      {/* 4. Manufacturing Method */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <Factory className="h-4 w-4 text-[#1565C0]" /> 4. Manufacturing Method
        </h2>
        <label className={labelClass}>
          Primary Method
          <select
            className={inputClass}
            value={context.manufacturingMethod.primaryMethod}
            onChange={(e) => update("manufacturingMethod", { primaryMethod: e.target.value as ManufacturingMethodOption })}
          >
            {MANUFACTURING_METHOD_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </Card>

      {/* 5. Production Information */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <Boxes className="h-4 w-4 text-[#1565C0]" /> 5. Production Information
        </h2>
        <label className={labelClass}>
          Production Volume
          <select
            className={inputClass}
            value={context.productionInformation.volume}
            onChange={(e) => update("productionInformation", { volume: e.target.value as ProductionVolume })}
          >
            {PRODUCTION_VOLUME_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </Card>

      {/* 6. Priority Ranking */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <ListOrdered className="h-4 w-4 text-[#1565C0]" /> 6. Priority Ranking
        </h2>
        <p className="text-[10px] font-mono text-zinc-500 mb-3">
          Ranked highest priority first. Use the arrows to reorder.
        </p>
        <ol className="space-y-1.5">
          {context.priorityRanking.orderedPriorities.map((priority: PriorityFactor, index: number) => (
            <li
              key={priority}
              className="flex items-center justify-between gap-2 text-xs font-mono text-[#0F172A] p-2 border border-[#D0D7DE] rounded-md bg-slate-50"
            >
              <span>
                <span className="text-[#1565C0] font-bold mr-2">#{index + 1}</span>
                {priority}
              </span>
              <span className="flex gap-1">
                <button
                  type="button"
                  aria-label={`Move ${priority} up`}
                  disabled={index === 0}
                  onClick={() => movePriority(index, -1)}
                  className="p-1 rounded border border-[#D0D7DE] bg-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed hover:bg-slate-100"
                >
                  <ArrowUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${priority} down`}
                  disabled={index === context.priorityRanking.orderedPriorities.length - 1}
                  onClick={() => movePriority(index, 1)}
                  className="p-1 rounded border border-[#D0D7DE] bg-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed hover:bg-slate-100"
                >
                  <ArrowDown className="h-3 w-3" />
                </button>
              </span>
            </li>
          ))}
        </ol>
      </Card>

      {/* 7. Safety Factor */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <ShieldAlert className="h-4 w-4 text-[#1565C0]" /> 7. Safety Factor
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className={labelClass}>
            Required Safety Factor (must be greater than 1)
            <input
              type="number"
              step="0.1"
              className={inputClass}
              value={context.safetyFactor.requiredSafetyFactor}
              onChange={(e) =>
                update("safetyFactor", { ...context.safetyFactor, requiredSafetyFactor: Number(e.target.value) })
              }
            />
          </label>
          <label className={labelClass}>
            Standard Reference
            <input
              type="text"
              className={inputClass}
              placeholder="e.g. ASME BPVC Section VIII"
              value={context.safetyFactor.standardReference ?? ""}
              onChange={(e) => update("safetyFactor", { ...context.safetyFactor, standardReference: e.target.value })}
            />
          </label>
        </div>
      </Card>

      {/* 8. Applicable Standards */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <BookMarked className="h-4 w-4 text-[#1565C0]" /> 8. Applicable Standards
        </h2>
        <label className={labelClass}>
          Standards (comma-separated)
          <input
            type="text"
            className={inputClass}
            placeholder="e.g. ASTM A36, AMS 4911, ISO 9001"
            value={context.standards.standards.join(", ")}
            onChange={(e) =>
              update("standards", {
                standards: e.target.value
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </label>
      </Card>

      {/* 9. Engineering Notes */}
      <Card hoverable={false}>
        <h2 className={sectionHeaderClass}>
          <StickyNote className="h-4 w-4 text-[#1565C0]" /> 9. Engineering Notes
        </h2>
        <textarea
          className={`${inputClass} min-h-[100px]`}
          placeholder="Any additional engineering context not captured above..."
          value={context.engineeringNotes.notes}
          onChange={(e) => update("engineeringNotes", { notes: e.target.value })}
        />
      </Card>

      {/* Validation */}
      <div className="flex flex-col gap-3">
        <button
          onClick={runValidation}
          className="self-start bg-[#1565C0] text-white text-xs font-mono font-bold uppercase tracking-wider px-5 py-2.5 rounded-md hover:bg-[#0D47A1] transition-colors cursor-pointer"
        >
          Validate Engineering Context
        </button>
        {validation && (
          <div
            className={`border rounded-md p-4 text-xs font-mono ${
              validation.valid
                ? "border-[#2E7D32]/30 bg-[#2E7D32]/5 text-[#2E7D32]"
                : "border-[#C62828]/30 bg-[#C62828]/5 text-[#C62828]"
            }`}
          >
            <div className="flex items-center gap-2 font-bold mb-2">
              {validation.valid ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              {validation.valid ? "Engineering Context is valid." : `${validation.errors.length} validation issue(s):`}
            </div>
            {!validation.valid && (
              <ul className="list-disc list-inside space-y-1">
                {validation.errors.map((err: string, i: number) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
