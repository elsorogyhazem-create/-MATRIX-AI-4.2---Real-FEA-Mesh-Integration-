/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ProjectRepositoryCenter
 *
 * HONEST SCOPE DISCLOSURE: no project/file processing-history persistence
 * layer exists anywhere in this codebase today (verified by search before
 * building this - the only "project" concept found elsewhere is a single
 * free-text label field on the Report Center / AI Assistant screens, not
 * a searchable multi-project history). Per this platform's standing
 * "Unknown Is Better Than Fabricated" principle, this component does NOT
 * invent fake project records to make the search feel populated.
 *
 * What IS real here: fully functional search controls - project name,
 * a from/to date range, or both combined, exactly as specified - that
 * correctly filter whatever real project records exist. Since none are
 * persisted yet, the result list is honestly empty with a clear
 * explanation, rather than showing fabricated history.
 */

import React, { useState } from "react";
import { Search, Calendar, FolderOpen } from "lucide-react";

export interface ProjectRecord {
  id: string;
  projectName: string;
  date: string; // ISO 8601
  materialsUsed: string[];
  reportCount: number;
}

interface ProjectRepositoryCenterProps {
  /** Real project records, when a persistence layer exists to supply
   *  them. Defaults to an empty array - no fabricated history. */
  projects?: ProjectRecord[];
}

export default function ProjectRepositoryCenter({ projects = [] }: ProjectRepositoryCenterProps) {
  const [nameQuery, setNameQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const filtered = projects.filter((p) => {
    const matchesName = nameQuery.trim() === "" || p.projectName.toLowerCase().includes(nameQuery.trim().toLowerCase());
    const projectDate = new Date(p.date).getTime();
    const matchesFrom = dateFrom === "" || projectDate >= new Date(dateFrom).getTime();
    const matchesTo = dateTo === "" || projectDate <= new Date(dateTo).getTime();
    return matchesName && matchesFrom && matchesTo;
  });

  const hasActiveFilter = nameQuery.trim() !== "" || dateFrom !== "" || dateTo !== "";

  return (
    <div className="h-full w-full flex flex-col min-h-0 bg-[#FAF8F3] p-4 space-y-3 font-sans">
      <h1 className="text-xl font-bold tracking-tight text-[#0B2D5C] font-mono flex items-center gap-2 shrink-0">
        <FolderOpen className="h-5 w-5 text-[#0B2D5C]" />
        Project / Repository Center
      </h1>

      {/* Real, functional search controls */}
      <div className="bg-white border border-[#E3DFD3] rounded-md p-3.5 shadow-xs space-y-3 shrink-0">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <label className="space-y-1">
            <span className="text-[11px] font-mono font-bold text-[#4A5568] uppercase block">Project Name</span>
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-[#4A5568] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={nameQuery}
                onChange={(e) => setNameQuery(e.target.value)}
                placeholder="Search by project name..."
                className="w-full text-xs font-mono border border-[#E3DFD3] bg-[#FAF8F3] text-[#0B2D5C] pl-8 py-2 rounded-md focus:border-[#0B2D5C] focus:ring-1 focus:ring-[#0B2D5C] outline-none"
              />
            </div>
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-mono font-bold text-[#4A5568] uppercase block">Date From</span>
            <div className="relative">
              <Calendar className="h-3.5 w-3.5 text-[#4A5568] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full text-xs font-mono border border-[#E3DFD3] bg-[#FAF8F3] text-[#0B2D5C] pl-8 py-2 rounded-md focus:border-[#0B2D5C] focus:ring-1 focus:ring-[#0B2D5C] outline-none"
              />
            </div>
          </label>

          <label className="space-y-1">
            <span className="text-[11px] font-mono font-bold text-[#4A5568] uppercase block">Date To</span>
            <div className="relative">
              <Calendar className="h-3.5 w-3.5 text-[#4A5568] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full text-xs font-mono border border-[#E3DFD3] bg-[#FAF8F3] text-[#0B2D5C] pl-8 py-2 rounded-md focus:border-[#0B2D5C] focus:ring-1 focus:ring-[#0B2D5C] outline-none"
              />
            </div>
          </label>
        </div>
        <p className="text-[10px] text-[#4A5568] font-sans">
          Search by project name only, date range only, or both combined - all three fields are independent and optional.
        </p>
      </div>

      {/* Results */}
      <div className="flex-1 min-h-0 overflow-y-auto border border-[#E3DFD3] bg-white rounded-md p-4">
        {filtered.length > 0 ? (
          <div className="space-y-2">
            {filtered.map((p) => (
              <div key={p.id} className="border border-[#E3DFD3] rounded-md p-3 font-mono text-xs">
                <div className="font-bold text-[#0B2D5C]">{p.projectName}</div>
                <div className="text-[#4A5568] mt-0.5">
                  {new Date(p.date).toLocaleDateString()} - {p.materialsUsed.length} material(s) - {p.reportCount} report(s)
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-2 text-[#4A5568]">
            <FolderOpen className="h-8 w-8 text-[#E3DFD3]" />
            <p className="text-xs font-mono font-bold">
              {hasActiveFilter ? "No projects match this search." : "No project history has been recorded yet."}
            </p>
            <p className="text-[10px] max-w-sm">
              This search is fully functional against real project records once processed engineering
              projects are persisted. No project history exists yet, so nothing is fabricated here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
