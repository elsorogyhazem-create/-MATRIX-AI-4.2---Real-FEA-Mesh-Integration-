/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Activity, 
  Tv, 
  Cpu, 
  Layers, 
  Globe, 
  Network,
  Calendar,
  ChevronRight,
  TrendingUp,
  Settings
} from "lucide-react";

export default function FutureRoadmap() {
  const [activeStage, setActiveStage] = useState<number>(0);

  const roadmapStages = [
    {
      id: 1,
      version: "v1.2 // CO-SIMULATION",
      title: "Grain Boundary Micro-Simulation",
      date: "Q4 2026",
      status: "COMPILING PRESETS",
      icon: Activity,
      desc: "Simulate dislocation densities and slip-plane friction under multiaxial cyclic fatigue loading. Connect nanoscale crystalline defects directly to macro-yield predictions.",
      metrics: ["Nanoscale grain boundaries modeled", "Shear-force friction solvers", "Dislocation slip coefficients"]
    },
    {
      id: 2,
      version: "v1.5 // TELEMETRY LINK",
      title: "Sensor-Fed Digital Twin",
      date: "Q2 2027",
      status: "PLANNED CORE",
      icon: Tv,
      desc: "Map actual physical sensor feeds—like high-frequency strain gauges and thermocouple temperature gradients—onto dynamic CAD meshes in real-time. Predict structural fatigue life dynamically.",
      metrics: ["Real-time sensor API sync", "Fatigue-life degradation models", "Live strain gauge telemetry overlays"]
    },
    {
      id: 3,
      version: "v2.0 // GENERATIVE DESIGN",
      title: "Generative AI Metallurgy Assistant",
      date: "Q4 2027",
      status: "PLANNED CORE",
      icon: Cpu,
      desc: "Inverse-design alloy composition percentages. Define macro-structural parameters (such as weight, stiffness, yield limit), and the generative deep-learning engine outputs the exact alloy composition required.",
      metrics: ["Inverse property solving", "Elemental composition optimizer", "Alloy heat profile predictor"]
    },
    {
      id: 4,
      version: "v2.5 // FEM PIPELINES",
      title: "Finite Element Integration",
      date: "Q2 2028",
      status: "SPECIFIED STABLE",
      icon: Layers,
      desc: "Establish live material parameter sockets linking directly to Abaqus, ANSYS Workbench, and NASTRAN solvers. Completely bypass the need for raw CSV or manual material property compilation.",
      metrics: ["1-click Nastran material cards", "Abaqus input file integration", "Real-time solver feedback sockets"]
    },
    {
      id: 5,
      version: "v3.0 // EXPONENT SYSTEM",
      title: "High-Throughput Discovery Screen",
      date: "Q4 2028",
      status: "CONCEPT TESTING",
      icon: Globe,
      desc: "Run thousands of parallel thermal-structural tests on untried multi-principal element alloys (MPEAs) in a supercomputing cloud partition. Identify candidate structures for space thrust chambers.",
      metrics: ["Multi-element alloy testing", "HPC cloud partition screening", "Space-grade structural qualifiers"]
    }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 bg-[#F5F7FA] min-h-[calc(100vh-5.75rem)] space-y-8 text-[#0F172A]">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A] font-mono uppercase">MATRIX ENGINEERING ROADMAP</h1>
        <p className="text-xs text-zinc-500 mt-1">
          Explore upcoming structural solver expansions, digital twin sockets, and generative materials discovery modules.
        </p>
      </div>

      {/* Interactive horizontal timeline chart (Kept dark visual backgrounds for chart feel, surrounded by light theme border) */}
      <div className="border border-[#D0D7DE] bg-white p-6 space-y-6 rounded-md shadow-xs">
        <div className="font-mono text-xs text-zinc-500 border-b border-[#D0D7DE] pb-3 flex justify-between">
          <span className="font-bold">PIPELINE ENGINE TIMELINE</span>
          <span className="text-[#1565C0] font-bold">CLICK NODE TO HIGHLIGHT PROFILE</span>
        </div>

        {/* Visual timeline nodes */}
        <div className="relative flex flex-col md:flex-row justify-between items-center py-6 gap-6 md:gap-4">
          
          {/* Horizontal progress background line */}
          <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-[#D0D7DE] -translate-y-1/2 hidden md:block"></div>

          {roadmapStages.map((stage, idx) => {
            const Icon = stage.icon;
            const isSelected = activeStage === idx;
            return (
              <div 
                key={stage.id} 
                onClick={() => setActiveStage(idx)}
                className="relative z-10 cursor-pointer flex flex-col items-center text-center group transition-transform duration-150 active:scale-95 w-full md:w-auto"
              >
                {/* Node icon circle */}
                <div className={`h-11 w-11 flex items-center justify-center border transition-all duration-150 rounded-md
                  ${isSelected 
                    ? "border-[#1565C0] bg-[#1565C0]/10 text-[#1565C0] shadow-md" 
                    : "border-[#D0D7DE] bg-white text-zinc-500 group-hover:border-[#1565C0] group-hover:text-[#1565C0]"}`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                {/* Info overlays */}
                <p className="font-mono text-[9px] text-zinc-500 uppercase mt-2.5 font-bold">{stage.version.split(" // ")[0]}</p>
                <h4 className="font-sans font-bold text-xs text-zinc-700 group-hover:text-[#1565C0] mt-1 max-w-[120px] leading-tight">
                  {stage.title.split(" ").slice(0, 2).join(" ")}...
                </h4>
              </div>
            );
          })}
        </div>
      </div>

      {/* Highlight panel for selected node */}
      {(() => {
        const currentStage = roadmapStages[activeStage];
        const IconComponent = currentStage.icon;
        return (
          <div className="border border-[#D0D7DE] bg-white p-8 grid lg:grid-cols-12 gap-8 items-start rounded-md shadow-sm">
            
            {/* Stage Summary info (Left 5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <span className="font-mono text-xs font-bold text-[#1565C0] uppercase bg-[#1565C0]/10 px-2.5 py-1 border border-[#1565C0]/20 rounded-md">
                {currentStage.version}
              </span>
              
              <h2 className="text-xl font-extrabold text-[#0F172A] font-mono uppercase">{currentStage.title}</h2>
              
              <p className="text-xs text-zinc-600 font-sans leading-relaxed pt-1">
                {currentStage.desc}
              </p>

              <div className="font-mono text-xs grid grid-cols-2 gap-4 pt-4 border-t border-[#D0D7DE] text-zinc-500">
                <div>
                  <p className="text-[10px] uppercase font-bold text-zinc-400">TARGET QUARTER</p>
                  <p className="text-[#0F172A] font-bold">{currentStage.date}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-zinc-400">DEVELOPER STATUS</p>
                  <p className="text-[#F9A825] font-bold">{currentStage.status}</p>
                </div>
              </div>
            </div>

            {/* Metrics Checklist (Right 7 cols) */}
            <div className="lg:col-span-7 border-l border-[#D0D7DE] pl-0 lg:pl-8 space-y-4 w-full">
              <h3 className="font-mono text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Planned Solvers & Integrations</h3>
              
              <div className="grid sm:grid-cols-2 gap-4">
                {currentStage.metrics.map((metric, idx) => (
                  <div key={idx} className="bg-[#F5F7FA] border border-[#D0D7DE] p-4 rounded-md space-y-1.5 font-mono">
                    <span className="text-[9px] text-[#1565C0] font-bold uppercase">SOLVER SPEC 0{idx + 1}</span>
                    <p className="text-xs text-zinc-800 font-sans leading-tight font-semibold">{metric}</p>
                  </div>
                ))}
              </div>

              {/* Roadmap informational quote */}
              <div className="border border-[#D0D7DE] bg-zinc-50 p-4 rounded-md font-sans text-xs text-zinc-500 flex items-start gap-3">
                <Network className="h-5 w-5 text-[#1565C0] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  These modules are mapped out in tandem with academic partners and aerospace safety boards. To submit additional module queries or vote on the active solver pipeline priority, message your operator coordinator.
                </p>
              </div>
            </div>

          </div>
        );
      })()}

    </div>
  );
}
