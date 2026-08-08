/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import EngineeringOperationsCenter from "./EngineeringOperationsCenter";
import { useLanguage } from "../i18n/LanguageContext";

interface LandingPageProps {
  onStartSearch: (tab: string) => void;
  selectedMaterialId?: string;
}

export default function LandingPage({ onStartSearch }: LandingPageProps) {
  const { language, setLanguage, dir } = useLanguage();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      dir={dir}
      className="h-full w-full bg-white text-[#0F172A] flex flex-col justify-between overflow-y-auto pt-2.5 pb-4 px-4 md:pt-3 md:pb-5 md:px-5 select-none"
    >
      {/* Per the Final Information Architecture directive: Home keeps
          ONLY the animated engineering-process visual. The descriptive
          header, the "Engineering Workflow Launcher" direct-entry CTA,
          and platform KPI/statistics are hidden here (not deleted —
          EngineeringOperationsCenter's underlying code/state is fully
          intact and reused unchanged; `minimal` just hides its header,
          view-mode toggles, and metrics/compliance row). */}
      <div className="flex-1 mt-0.5 mb-1 flex flex-col justify-center min-h-0 relative">
        {/* Language Selector — compact, does not disrupt the workflow animation */}
        <div className="absolute top-1 left-1 z-10 flex items-center bg-white/80 border border-[#E3DFD3] rounded-md overflow-hidden font-mono text-[10px] font-bold">
          <button
            onClick={() => setLanguage("en")}
            className={`px-2 py-0.5 cursor-pointer transition-colors ${
              language === "en" ? "bg-[#0B2D5C] text-white" : "text-[#4A5568] hover:bg-slate-50"
            }`}
          >
            EN
          </button>
          <button
            onClick={() => setLanguage("ar")}
            className={`px-2 py-0.5 cursor-pointer transition-colors ${
              language === "ar" ? "bg-[#0B2D5C] text-white" : "text-[#4A5568] hover:bg-slate-50"
            }`}
          >
            العربية
          </button>
        </div>

        <EngineeringOperationsCenter minimal />
      </div>
    </motion.div>
  );
}

