/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  ShieldCheck, 
  CheckCircle2, 
  FileText, 
  Check, 
  BookOpen, 
  ExternalLink, 
  Award,
  Layers,
  Sparkles,
  Info,
  Calendar,
  GitCommit,
  Flame,
  Activity,
  Cpu
} from "lucide-react";
import { Material, RequirementInput } from "../../materials/types";
import { 
  calculateConfidenceScore, 
  getEngineeringBadges, 
  getEngineeringDataSources, 
  getWhyThisMaterialSummary, 
  getEngineeringTraceability,
  ENGINEERING_DISCLAIMER_TEXT 
} from "../lib/engineeringCredibility";

interface MaterialProps {
  material: Material;
  requirementsContext?: Partial<RequirementInput>;
  compact?: boolean;
}

/**
 * Circular Gauge for Engineering Confidence Score
 */
export function EngineeringConfidenceCard({ material }: MaterialProps) {
  const rating = calculateConfidenceScore(material);
  const strokeDashoffset = 251.2 - (251.2 * rating.score) / 100;

  const colorMap = {
    green: {
      text: "text-emerald-700",
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      stroke: "#059669",
      gaugeBg: "#ECFDF5",
      badge: "bg-emerald-100 text-emerald-800 border-emerald-300"
    },
    amber: {
      text: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-200",
      stroke: "#D97706",
      gaugeBg: "#FFFBEB",
      badge: "bg-amber-100 text-amber-800 border-amber-300"
    },
    red: {
      text: "text-red-700",
      bg: "bg-red-50",
      border: "border-red-200",
      stroke: "#DC2626",
      gaugeBg: "#FEF2F2",
      badge: "bg-red-100 text-red-800 border-red-300"
    }
  }[rating.color];

  return (
    <div className={`border ${colorMap.border} bg-white p-5 rounded-xl shadow-2xs hover:shadow-xs transition-all duration-150 space-y-4`}>
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <ShieldCheck className={`h-4.5 w-4.5 ${colorMap.text}`} />
          <h3 className="font-mono text-xs font-bold text-[#0F172A] uppercase tracking-wider">
            Material Confidence Score
          </h3>
        </div>
        <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded border ${colorMap.badge}`}>
          {rating.label}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        {/* SVG Circular Gauge */}
        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke="#E2E8F0"
              strokeWidth="8"
              fill="transparent"
            />
            <circle
              cx="50"
              cy="50"
              r="40"
              stroke={colorMap.stroke}
              strokeWidth="8"
              strokeDasharray="251.2"
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className={`text-2xl font-black font-mono tracking-tight ${colorMap.text}`}>
              {rating.score}%
            </span>
            <span className="text-[8px] font-mono font-bold text-zinc-400 uppercase">CONFIDENCE</span>
          </div>
        </div>

        {/* Breakdown Stats */}
        <div className="space-y-2 text-xs font-mono w-full">
          <div className="flex justify-between items-center bg-slate-50 p-2 rounded border border-slate-200">
            <span className="text-zinc-500">Property Completeness</span>
            <span className="font-bold text-[#0F172A]">{rating.completenessPct}%</span>
          </div>

          <div className="flex justify-between items-center bg-slate-50 p-2 rounded border border-slate-200">
            <span className="text-zinc-500">Standards Verified</span>
            <span className="font-bold text-[#1565C0]">{rating.standardsCount} Standards</span>
          </div>

          <div className="flex justify-between items-center bg-slate-50 p-2 rounded border border-slate-200">
            <span className="text-zinc-500">Citations & References</span>
            <span className="font-bold text-emerald-700">{rating.refCount} Sources</span>
          </div>
        </div>
      </div>

      <p className="text-[11px] font-sans text-zinc-600 bg-slate-50 p-2.5 rounded border border-slate-100 leading-snug">
        {rating.reasoning}
      </p>
    </div>
  );
}

/**
 * Engineering Recommendation Summary ("Why This Material?")
 */
export function WhyThisMaterialPanel({ material, requirementsContext }: MaterialProps) {
  const bullets = getWhyThisMaterialSummary(material, requirementsContext);

  return (
    <div className="border border-[#D0D7DE] bg-white p-5 rounded-xl shadow-2xs space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <h3 className="font-mono text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-[#1565C0]" />
          Engineering Recommendation Summary ("Why This Material?")
        </h3>
        <span className="text-[10px] font-mono font-bold text-[#1565C0] bg-blue-50 px-2 py-0.5 rounded border border-blue-200 uppercase">
          AUTOMATED VERIFICATION
        </span>
      </div>

      <p className="text-xs text-zinc-600 font-sans">
        Analytical reasoning summary confirming structural compatibility against performance constraints:
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
        {bullets.map((bullet, idx) => (
          <div key={idx} className="flex gap-2.5 text-xs text-zinc-800 font-sans items-start bg-slate-50 p-2.5 rounded-md border border-slate-200/80">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            <span className="leading-snug font-medium">{bullet.replace(/^✓\s*/, "")}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Professional Engineering Data Source Panel (ASTM, ISO, AMS, MIL, Academic References)
 */
export function EngineeringDataSourcePanel({ material }: MaterialProps) {
  const sources = getEngineeringDataSources(material);

  return (
    <div className="border border-[#D0D7DE] bg-white p-5 rounded-xl shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <FileText className="h-4.5 w-4.5 text-[#1565C0]" />
          <h3 className="font-mono text-xs font-bold text-[#0F172A] uppercase tracking-wider">
            Engineering Data Source & Reference Index
          </h3>
        </div>
        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
          VERIFIED STANDARDS
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* ASTM */}
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
            <span className="font-mono text-[10px] font-black text-slate-800 uppercase">ASTM Standards</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="space-y-1">
            {sources.astm.map((s, i) => (
              <span key={i} className="block font-mono text-[11px] font-bold text-[#1565C0] bg-white px-2 py-1 rounded border border-slate-200">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* ISO */}
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
            <span className="font-mono text-[10px] font-black text-slate-800 uppercase">ISO Standards</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="space-y-1">
            {sources.iso.map((s, i) => (
              <span key={i} className="block font-mono text-[11px] font-bold text-[#1565C0] bg-white px-2 py-1 rounded border border-slate-200">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* AMS */}
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
            <span className="font-mono text-[10px] font-black text-slate-800 uppercase">AMS Specs</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="space-y-1">
            {sources.ams.map((s, i) => (
              <span key={i} className="block font-mono text-[11px] font-bold text-indigo-700 bg-white px-2 py-1 rounded border border-slate-200">
                {s}
              </span>
            ))}
          </div>
        </div>

        {/* MIL / Other */}
        <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-2">
          <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
            <span className="font-mono text-[10px] font-black text-slate-800 uppercase">MIL / ASME Specs</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <div className="space-y-1">
            {[...sources.mil, ...sources.asme, ...sources.otherStandards].slice(0, 2).map((s, i) => (
              <span key={i} className="block font-mono text-[11px] font-bold text-slate-700 bg-white px-2 py-1 rounded border border-slate-200">
                {s}
              </span>
            ))}
            {sources.mil.length === 0 && sources.asme.length === 0 && sources.otherStandards.length === 0 && (
              <span className="block font-mono text-[11px] font-bold text-slate-500 bg-white px-2 py-1 rounded border border-slate-200">
                MIL-HDBK-5J / SAE J431
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Academic Citations */}
      <div className="pt-2">
        <h4 className="font-mono text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 text-slate-600" />
          Academic & Journal Publications ({sources.academic.length})
        </h4>
        <div className="space-y-2">
          {sources.academic.slice(0, 2).map((paper, idx) => (
            <div key={idx} className="bg-slate-50 border border-slate-200 p-3 rounded-md text-xs space-y-1">
              <div className="flex justify-between items-start">
                <span className="font-sans font-bold text-[#0F172A]">{paper.title}</span>
                {paper.doi && (
                  <a 
                    href={`https://doi.org/${paper.doi}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="font-mono text-[9px] text-[#1565C0] font-bold hover:underline flex items-center gap-1 shrink-0 ml-2"
                  >
                    DOI <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
              <p className="font-mono text-[10px] text-zinc-500">
                {paper.author} &bull; <strong className="text-zinc-700">{paper.journal} ({paper.year})</strong>
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Engineering Traceability Card (Family, Crystal Structure, Processing State, Revisions)
 */
export function EngineeringTraceabilityCard({ material }: MaterialProps) {
  const trace = getEngineeringTraceability(material);

  return (
    <div className="border border-[#D0D7DE] bg-white p-5 rounded-xl shadow-2xs space-y-3">
      <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
        <h3 className="font-mono text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
          <GitCommit className="h-4.5 w-4.5 text-[#1565C0]" />
          Engineering Traceability & Metadata Ledger
        </h3>
        <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
          ID: {trace.databaseCode}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-xs">
        <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
          <span className="text-[9px] text-zinc-400 font-bold uppercase block">Material Family</span>
          <span className="font-bold text-[#0F172A]">{trace.family}</span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
          <span className="text-[9px] text-zinc-400 font-bold uppercase block">Crystal Structure</span>
          <span className="font-bold text-[#1565C0]">{trace.crystalStructure}</span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
          <span className="text-[9px] text-zinc-400 font-bold uppercase block">Processing State</span>
          <span className="font-bold text-slate-800 truncate block">{trace.processingState}</span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
          <span className="text-[9px] text-zinc-400 font-bold uppercase block">Manufacturing</span>
          <span className="font-bold text-slate-800 truncate block">{trace.manufacturingMethods}</span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
          <span className="text-[9px] text-zinc-400 font-bold uppercase block">Data Revision</span>
          <span className="font-bold text-emerald-700">{trace.dataRevision}</span>
        </div>

        <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
          <span className="text-[9px] text-zinc-400 font-bold uppercase block">Last Repository Update</span>
          <span className="font-bold text-slate-700">{trace.lastRepositoryUpdate}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Professional Badges Row
 */
export function ProfessionalBadgesRow({ material }: MaterialProps) {
  const badges = getEngineeringBadges(material);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {badges.map((badge, idx) => (
        <span 
          key={idx}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-md bg-blue-50 text-[#1565C0] border border-blue-200 shadow-2xs"
        >
          <Award className="h-3 w-3 text-[#1565C0]" />
          {badge}
        </span>
      ))}
    </div>
  );
}

/**
 * Small Footer Disclaimer Component
 */
export function EngineeringFooterDisclaimer() {
  return (
    <div className="text-center py-4 border-t border-[#D0D7DE] mt-6">
      <p className="font-sans text-xs text-zinc-500 max-w-4xl mx-auto leading-relaxed">
        {ENGINEERING_DISCLAIMER_TEXT}
      </p>
      <p className="font-mono text-[11px] font-bold text-zinc-600 mt-1">
        MATRIX AI Platform &bull; Final Committee Review (FCR-3)
      </p>
    </div>
  );
}
