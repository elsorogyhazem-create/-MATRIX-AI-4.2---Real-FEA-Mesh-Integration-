/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import type { NavigateHandler, TabId } from "../navigation";
import { useLanguage } from "../i18n/LanguageContext";
import { 
  Activity, 
  LayoutDashboard, 
  Search, 
  SlidersHorizontal, 
  GitCompare, 
  FileText, 
  MessageSquareCode, 
  Milestone,
  Cpu,
  ChevronRight,
  Menu,
  X,
  Zap,
  Box,
  Layers,
  Target,
  Brain,
  Play,
  ShieldCheck,
  Sliders,
  BookOpen,
  Workflow,
  FileCode,
  ClipboardList,
  Globe,
  FolderOpen
} from "lucide-react";

interface NavigationProps {
  currentTab: TabId | string;
  setCurrentTab: NavigateHandler;
  systemStatus: string;
}

export default function Navigation({ currentTab, setCurrentTab, systemStatus }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t, dir } = useLanguage();

  // Executive UI Navigation list (V3.6 Enterprise Refinement)
  const navItems = [
    { id: "landing", label: t("nav.home"), icon: Activity },
    { id: "cad-center", label: t("nav.cadWorkspace"), icon: Box },
    { id: "engineering-analysis-center", label: t("nav.engineeringAnalysis"), icon: Brain },
    { id: "reports", label: t("nav.reportCenter"), icon: FileText },
    { id: "materials-center", label: t("nav.materialsCenter"), icon: SlidersHorizontal },
    { id: "project-repository", label: t("nav.projectRepository"), icon: FolderOpen },
  ];

  return (
    <header id="matrix-header" dir={dir} className="sticky top-0 z-50 w-full bg-white border-b border-[#D0D7DE] shadow-xs print:hidden">
      
      {/* MAIN CORPORATE IDENTITY & ACTION HEADER */}
      <div className="px-4 md:px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between border-b border-[#D0D7DE] gap-4 bg-white">
        
        {/* Left Side: Brand Identity Block */}
        <div 
          onClick={() => setCurrentTab("landing")} 
          className="flex cursor-pointer items-center gap-4 group select-none py-1"
        >
          {/* Text Identity Block */}
          <div className="flex flex-col justify-center">
            <h1 className="font-sans font-black text-[28px] sm:text-[34px] tracking-tight text-[#0F172A] leading-none group-hover:text-[#0B2D5C] transition-colors">
              MATRIX AI
            </h1>
            <div className="text-[14px] sm:text-[16px] font-bold text-[#0B2D5C] leading-tight font-sans mt-1">
              V4.2 Enterprise Engineering Platform
            </div>
          </div>
        </div>

        {/* Right Side: Co-Pilot Button */}
        <div className="flex items-center gap-3 self-end md:self-center">
          <button 
            onClick={() => setCurrentTab("ai-assistant")}
            className="hidden sm:flex items-center gap-2 border-2 border-[#0B2D5C] bg-white px-5 py-2.5 rounded-lg font-mono text-xs font-bold text-[#0B2D5C] shadow-2xs hover:bg-[#0B2D5C]/10 hover:shadow-[0_0_12px_rgba(21,101,192,0.2)] hover:border-[#0B2D5C] transition-all cursor-pointer"
          >
            <MessageSquareCode className="h-4 w-4 text-[#0B2D5C]" />
            <span>{t("nav.aiCopilot")}</span>
          </button>
          
          {/* Mobile Menu Toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="xl:hidden flex items-center justify-center p-2.5 border border-[#D0D7DE] bg-white text-[#0F172A] hover:text-[#0B2D5C] hover:border-[#0B2D5C] rounded-md shadow-2xs transition-colors cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* NAVIGATION BAR - No Numbering, Clean & Readable */}
      <div className="hidden xl:flex items-center px-4 md:px-6 bg-white overflow-x-auto scrollbar-none">
        <nav className="flex items-center h-12 gap-1 w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => setCurrentTab(item.id)}
                className={`relative flex h-full items-center gap-2 px-3.5 font-sans text-[13px] font-bold tracking-wide transition-all duration-200 hover:bg-[#F1F5F9] hover:text-[#0B2D5C] cursor-pointer rounded-t-md group
                  ${isActive ? "text-[#0B2D5C] bg-[#F8FAFC] font-extrabold" : "text-[#334155]"}`}
              >
                <Icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${isActive ? "text-[#0B2D5C]" : "text-zinc-500"}`} />
                <span className="whitespace-nowrap">{item.label}</span>
                
                {/* Active Blue Indicator Line */}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#0B2D5C] rounded-t-full shadow-[0_-2px_6px_rgba(21,101,192,0.4)]" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* MOBILE DRAWER NAVIGATION */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-[#D0D7DE] bg-white px-4 py-4 space-y-2 shadow-lg">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 p-3 font-sans text-sm font-bold border rounded-md transition-colors ${
                  isActive 
                    ? "border-[#0B2D5C] bg-[#0B2D5C]/5 text-[#0B2D5C]" 
                    : "border-[#D0D7DE] bg-white text-[#334155] hover:bg-[#F8FAFC]"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
          <button
            onClick={() => {
              setCurrentTab("ai-assistant");
              setMobileMenuOpen(false);
            }}
            className="flex w-full items-center justify-center gap-2 p-3 font-mono text-xs font-bold border-2 border-[#0B2D5C] bg-[#0B2D5C]/10 text-[#0B2D5C] rounded-md mt-3 cursor-pointer"
          >
            <MessageSquareCode className="h-4 w-4" />
            {t("nav.aiCopilot")}
          </button>
        </div>
      )}

    </header>
  );
}
