/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  CheckCircle2, 
  Database, 
  Cpu, 
  Activity, 
  Zap, 
  HardDrive, 
  Search, 
  ShieldCheck 
} from "lucide-react";

export default function LiveStatusBar() {
  const statusItems = [
    { label: "AI READY", icon: Cpu, dotColor: "bg-emerald-500", textColor: "text-emerald-700 bg-emerald-50 border-emerald-200" },
    { label: "261 MATERIALS", icon: Database, dotColor: "bg-blue-500", textColor: "text-blue-700 bg-blue-50 border-blue-200" },
    { label: "120+ STANDARDS", icon: CheckCircle2, dotColor: "bg-emerald-500", textColor: "text-emerald-700 bg-emerald-50 border-emerald-200" },
    { label: "GPU ACCELERATED", icon: Zap, dotColor: "bg-amber-500", textColor: "text-amber-700 bg-amber-50 border-amber-200" },
    { label: "DECISION ENGINE ACTIVE", icon: ShieldCheck, dotColor: "bg-indigo-500", textColor: "text-indigo-700 bg-indigo-50 border-indigo-200" },
    { label: "SEARCH CACHE 98%", icon: Search, dotColor: "bg-emerald-500", textColor: "text-emerald-700 bg-emerald-50 border-emerald-200" }
  ];

  return (
    <div className="w-full border-y border-[#D0D7DE] bg-[#ECEFF1] py-2 px-4 shadow-2xs font-mono text-xs select-none">
      <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        
        <div className="flex items-center gap-2 font-bold text-[#1565C0]">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-600"></span>
          </span>
          <span className="tracking-wider uppercase text-[11px]">LIVE ENTERPRISE SYSTEM TELEMETRY</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] overflow-x-auto scrollbar-none py-0.5">
          {statusItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="flex items-center gap-1.5 whitespace-nowrap">
                <span className={`h-2 w-2 rounded-full ${item.dotColor} animate-pulse`}></span>
                <span className={`font-mono text-[10px] font-extrabold px-2 py-0.5 rounded border flex items-center gap-1 shadow-2xs ${item.textColor}`}>
                  <Icon className="h-3 w-3 shrink-0" />
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
