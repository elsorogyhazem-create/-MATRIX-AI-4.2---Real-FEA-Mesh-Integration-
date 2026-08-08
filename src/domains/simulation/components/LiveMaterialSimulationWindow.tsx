/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { 
  Flame, 
  Activity, 
  ShieldCheck, 
  Gauge, 
  Sparkles, 
  Zap, 
  Grid, 
  TrendingUp, 
  Maximize2, 
  Play, 
  Pause,
  RotateCcw
} from "lucide-react";

export type SimulationType = 
  | "thermal_expansion" 
  | "heat_distribution" 
  | "stress_concentration" 
  | "fe_mesh" 
  | "pressure_distribution" 
  | "fatigue_crack" 
  | "deformation";

interface SimulationConfig {
  id: SimulationType;
  title: string;
  subtitle: string;
  unit: string;
  icon: React.ElementType;
  primaryColor: string;
  secondaryColor: string;
}

const SIMULATIONS: SimulationConfig[] = [
  {
    id: "thermal_expansion",
    title: "1. Thermal Expansion & Volumetric Strain",
    subtitle: "Lattice dilatation & anisotropic CTE coefficient under thermal load",
    unit: "ΔL/L0: +0.00184 m/m",
    icon: Flame,
    primaryColor: "#DC2626",
    secondaryColor: "#1565C0"
  },
  {
    id: "heat_distribution",
    title: "2. Transient Heat Distribution & Fourier Flux",
    subtitle: "Thermal boundary flux gradient across 3D substrate matrix",
    unit: "q: 420.5 W/m² @ T_max 1,250°C",
    icon: Zap,
    primaryColor: "#D97706",
    secondaryColor: "#059669"
  },
  {
    id: "stress_concentration",
    title: "3. Von Mises Stress Concentration",
    subtitle: "Notch stress intensity K_t & elastoplastic yield boundary",
    unit: "σ_vm: 785.4 MPa (Yield 820 MPa)",
    icon: Activity,
    primaryColor: "#E11D48",
    secondaryColor: "#3B82F6"
  },
  {
    id: "fe_mesh",
    title: "4. Finite Element Mesh & Nodal Adaptive Refinement",
    subtitle: "Tetrahedral elementJacobian optimization & residual error norm",
    unit: "Elements: 124,800 | Jacobian: >0.85",
    icon: Grid,
    primaryColor: "#2563EB",
    secondaryColor: "#7C3AED"
  },
  {
    id: "pressure_distribution",
    title: "5. Hydrostatic & Hoop Pressure Field",
    subtitle: "Radial wall deformation & yield safety envelope verification",
    unit: "P_internal: 45.2 MPa (Safety: 2.14x)",
    icon: Gauge,
    primaryColor: "#059669",
    secondaryColor: "#D97706"
  },
  {
    id: "fatigue_crack",
    title: "6. Fatigue Crack Growth & Paris Law Propagation",
    subtitle: "Micro-crack tip stress intensity factor ΔK & S-N cycle lifespan",
    unit: "da/dN: 1.2e-6 mm/cycle | K_IC: 54 MPa√m",
    icon: ShieldCheck,
    primaryColor: "#C026D3",
    secondaryColor: "#E11D48"
  },
  {
    id: "deformation",
    title: "7. Elastic-Plastic Large Deformation",
    subtitle: "3D bending moment strain tensor & springback recovery vector",
    unit: "Deflection δ: 4.85 mm @ Load 15.0 kN",
    icon: TrendingUp,
    primaryColor: "#0284C7",
    secondaryColor: "#059669"
  }
];

export default function LiveMaterialSimulationWindow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [currentSimIndex, setCurrentSimIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const currentSim = SIMULATIONS[currentSimIndex];

  // 12-second automatic rotation timer
  useEffect(() => {
    if (isPaused) return;

    const rotationInterval = 12000; // 12 seconds
    const tickTime = 50;
    const step = (100 * tickTime) / rotationInterval;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + step;
        if (next >= 100) {
          return 100;
        }
        return next;
      });
    }, tickTime);

    return () => clearInterval(timer);
  }, [isPaused]);

  useEffect(() => {
    if (progress >= 100) {
      setCurrentSimIndex((idx) => (idx + 1) % SIMULATIONS.length);
      setProgress(0);
    }
  }, [progress]);

  // GPU-accelerated Canvas render loop (60 FPS with document hidden detection)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    const render = () => {
      animId = requestAnimationFrame(render);
      if (document.hidden) return;

      frame += 1;
      const t = frame * 0.04;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Deep scientific dark blue-gray background
      ctx.fillStyle = "#090D16";
      ctx.fillRect(0, 0, w, h);

      // CAD Blueprint Coordinate Grid
      ctx.strokeStyle = "rgba(56, 189, 248, 0.08)";
      ctx.lineWidth = 0.5;
      const gridSpacing = 24;
      for (let x = 0; x < w; x += gridSpacing) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += gridSpacing) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Render mode-specific high-fidelity visualization
      switch (currentSim.id) {
        case "thermal_expansion": {
          // 1. THERMAL EXPANSION
          const cx = w / 2;
          const cy = h / 2;
          const expansionPulse = Math.sin(t * 1.5) * 12 + 60;
          const r0 = 45;
          const r1 = r0 + expansionPulse * 0.25;

          // Outer expansion boundary
          ctx.strokeStyle = "rgba(220, 38, 38, 0.4)";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(cx, cy, r1 + 15, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Thermal gradient slab
          const grad = ctx.createRadialGradient(cx, cy, 5, cx, cy, r1);
          grad.addColorStop(0, "#F97316");
          grad.addColorStop(0.6, "#DC2626");
          grad.addColorStop(1, "#1E3A8A");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r1, 0, Math.PI * 2);
          ctx.fill();

          // Thermal flux expansion vectors
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1.5;
          for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
            const vx1 = cx + Math.cos(a) * (r1 * 0.4);
            const vy1 = cy + Math.sin(a) * (r1 * 0.4);
            const vx2 = cx + Math.cos(a) * (r1 + 8);
            const vy2 = cy + Math.sin(a) * (r1 + 8);

            ctx.beginPath(); ctx.moveTo(vx1, vy1); ctx.lineTo(vx2, vy2); ctx.stroke();

            // Arrow head
            ctx.fillStyle = "#FFFFFF";
            ctx.beginPath();
            ctx.arc(vx2, vy2, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.font = "bold 10px monospace";
          ctx.fillStyle = "#F8FAFC";
          ctx.fillText(`T = ${(1250 + Math.sin(t) * 150).toFixed(0)}°C`, cx - 30, cy + 4);
          break;
        }

        case "heat_distribution": {
          // 2. TRANSIENT HEAT DISTRIBUTION
          const cols = 16;
          const rows = 10;
          const cellW = w / cols;
          const cellH = h / rows;

          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const x = c * cellW;
              const y = r * cellH;

              // Heat wave propagating from left (hot) to right (cool)
              const heat = Math.sin((c / cols) * Math.PI - t + (r / rows) * 0.5);
              const heatNorm = Math.max(0, Math.min(1, (1 - c / cols) * 0.7 + heat * 0.3));

              let color = `rgb(${Math.floor(heatNorm * 235)}, ${Math.floor((1 - heatNorm) * 120)}, ${Math.floor((1 - heatNorm) * 200)})`;
              ctx.fillStyle = color;
              ctx.fillRect(x + 1, y + 1, cellW - 2, cellH - 2);

              ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
              ctx.lineWidth = 0.5;
              ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
            }
          }

          // Isothermal flux wave line
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let r = 0; r < rows; r++) {
            const py = r * cellH + cellH / 2;
            const px = (w * 0.4) + Math.sin(r * 0.5 + t) * 25;
            if (r === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          break;
        }

        case "stress_concentration": {
          // 3. VON MISES STRESS CONCENTRATION AT NOTCH
          const cx = w / 2;
          const cy = h / 2;

          // Plate with notch
          ctx.fillStyle = "#1E293B";
          ctx.fillRect(20, 20, w - 40, h - 40);

          // Center notch circular cutout
          const notchR = 28;
          ctx.save();
          ctx.globalCompositeOperation = "destination-out";
          ctx.beginPath(); ctx.arc(cx, cy, notchR, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // Von Mises stress rings around notch
          const stressAmp = Math.sin(t * 2) * 0.2 + 0.8;
          for (let i = 5; i >= 1; i--) {
            const r = notchR + i * 14 * stressAmp;
            let color = "rgba(59, 130, 246, 0.3)";
            if (i === 1) color = "rgba(225, 29, 72, 0.75)";
            else if (i === 2) color = "rgba(217, 119, 6, 0.6)";
            else if (i === 3) color = "rgba(16, 185, 129, 0.5)";

            ctx.strokeStyle = color;
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
          }

          // Tension Load arrows on left and right
          const loadOffset = Math.sin(t * 3) * 3;
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 2;

          [-1, 1].forEach((dir) => {
            for (let y = 35; y < h - 35; y += 22) {
              const lx1 = dir === -1 ? 25 : w - 25;
              const lx2 = dir === -1 ? 10 - loadOffset : w - 10 + loadOffset;
              ctx.beginPath(); ctx.moveTo(lx1, y); ctx.lineTo(lx2, y); ctx.stroke();
            }
          });
          break;
        }

        case "fe_mesh": {
          // 4. FINITE ELEMENT MESH (TETRAHEDRAL)
          const cols = 10;
          const rows = 6;
          const nodes: { x: number; y: number }[][] = [];

          for (let r = 0; r <= rows; r++) {
            nodes[r] = [];
            for (let c = 0; c <= cols; c++) {
              const bx = 30 + (c / cols) * (w - 60);
              const by = 25 + (r / rows) * (h - 50);
              const dx = Math.sin(t + c * 0.5 + r * 0.3) * 4;
              const dy = Math.cos(t * 1.2 + r * 0.5 + c * 0.2) * 4;
              nodes[r][c] = { x: bx + dx, y: by + dy };
            }
          }

          // Render triangles
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const p1 = nodes[r][c];
              const p2 = nodes[r][c + 1];
              const p3 = nodes[r + 1][c];
              const p4 = nodes[r + 1][c + 1];

              // Triangle 1
              ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
              ctx.fillStyle = "rgba(37, 99, 235, 0.12)";
              ctx.lineWidth = 0.8;

              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(p3.x, p3.y); ctx.closePath();
              ctx.fill(); ctx.stroke();

              // Triangle 2
              ctx.beginPath();
              ctx.moveTo(p2.x, p2.y); ctx.lineTo(p4.x, p4.y); ctx.lineTo(p3.x, p3.y); ctx.closePath();
              ctx.fill(); ctx.stroke();

              // Nodal highlight dots
              ctx.fillStyle = "#38BDF8";
              ctx.beginPath(); ctx.arc(p1.x, p1.y, 2, 0, Math.PI * 2); ctx.fill();
            }
          }
          break;
        }

        case "pressure_distribution": {
          // 5. HOOP & HYDROSTATIC PRESSURE FIELD
          const cx = w / 2;
          const cy = h / 2;
          const baseR = 55;
          const pulseR = baseR + Math.sin(t * 2) * 4;

          // Inner pressure chamber
          ctx.fillStyle = "rgba(5, 150, 105, 0.25)";
          ctx.beginPath(); ctx.arc(cx, cy, pulseR, 0, Math.PI * 2); ctx.fill();

          // Wall thickness
          ctx.strokeStyle = "#059669";
          ctx.lineWidth = 10;
          ctx.beginPath(); ctx.arc(cx, cy, pulseR + 8, 0, Math.PI * 2); ctx.stroke();

          // Radial pressure arrows
          ctx.strokeStyle = "#34D399";
          ctx.lineWidth = 1.5;
          for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
            const rx1 = cx + Math.cos(a) * (pulseR - 15);
            const ry1 = cy + Math.sin(a) * (pulseR - 15);
            const rx2 = cx + Math.cos(a) * (pulseR + 18);
            const ry2 = cy + Math.sin(a) * (pulseR + 18);

            ctx.beginPath(); ctx.moveTo(rx1, ry1); ctx.lineTo(rx2, ry2); ctx.stroke();
          }

          ctx.font = "bold 11px monospace";
          ctx.fillStyle = "#6EE7B7";
          ctx.fillText("P_INT = 45.2 MPa", cx - 45, cy + 4);
          break;
        }

        case "fatigue_crack": {
          // 6. FATIGUE CRACK GROWTH
          const startX = 30;
          const startY = h / 2;
          const crackLength = (t * 15) % (w - 100) + 40;

          // Substrate block
          ctx.fillStyle = "#1E293B";
          ctx.fillRect(20, 20, w - 40, h - 40);

          // Crack path line
          ctx.strokeStyle = "#F43F5E";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(startX, startY);

          let currentX = startX;
          let currentY = startY;
          for (let i = 0; i < crackLength; i += 10) {
            currentX += 10;
            currentY += (Math.sin(i * 0.3) * 3);
            ctx.lineTo(currentX, currentY);
          }
          ctx.stroke();

          // Crack tip plastic zone radius
          ctx.fillStyle = "rgba(225, 29, 72, 0.4)";
          ctx.beginPath(); ctx.arc(currentX, currentY, 18, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#FB7185";
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.font = "bold 9px monospace";
          ctx.fillStyle = "#FB7185";
          ctx.fillText(`a = ${(crackLength * 0.1).toFixed(2)} mm`, currentX - 15, currentY - 24);
          break;
        }

        case "deformation": {
          // 7. ELASTIC-PLASTIC LARGE DEFORMATION
          const margin = 40;
          const beamW = w - margin * 2;
          const beamY = h / 2 - 10;
          const flexure = Math.sin(t * 1.5) * 22;

          // Simple beam deflection curve
          ctx.strokeStyle = "#38BDF8";
          ctx.lineWidth = 8;
          ctx.beginPath();
          for (let x = 0; x <= beamW; x += 5) {
            const normX = x / beamW;
            const defY = beamY + Math.sin(normX * Math.PI) * flexure;
            if (x === 0) ctx.moveTo(margin + x, defY);
            else ctx.lineTo(margin + x, defY);
          }
          ctx.stroke();

          // Applied central bending point load
          const midX = w / 2;
          const midY = beamY + flexure;
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(midX, midY - 35);
          ctx.lineTo(midX, midY - 4);
          ctx.stroke();

          ctx.fillStyle = "#EF4444";
          ctx.beginPath();
          ctx.moveTo(midX - 5, midY - 8);
          ctx.lineTo(midX + 5, midY - 8);
          ctx.lineTo(midX, midY - 2);
          ctx.fill();

          ctx.font = "bold 9px monospace";
          ctx.fillStyle = "#38BDF8";
          ctx.fillText(`δ = ${Math.abs(flexure * 0.22).toFixed(2)} mm`, midX - 25, midY + 22);
          break;
        }

        default:
          break;
      }
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [currentSimIndex, currentSim.id]);

  const IconComponent = currentSim.icon;

  return (
    <div className="border border-slate-700/60 bg-[#090D16] text-white rounded-xl overflow-hidden shadow-2xl relative space-y-0 select-none">
      
      {/* Top Header & Simulation Controls */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800 bg-[#0F172A] px-4 py-3 gap-3">
        
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <IconComponent className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black tracking-wider uppercase text-blue-400">
                LIVE GPU SIMULATION STREAM
              </span>
              <span className="text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase">
                60 FPS ACTIVE
              </span>
            </div>
            <h3 className="font-sans text-sm sm:text-base font-bold text-white tracking-tight">
              {currentSim.title}
            </h3>
          </div>
        </div>

        {/* Live Metrics Readout & Play/Pause */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right font-mono">
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest">LIVE METER READOUT</p>
            <p className="text-xs font-extrabold text-blue-400">{currentSim.unit}</p>
          </div>

          <button 
            onClick={() => setIsPaused(!isPaused)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-zinc-200 border border-slate-700 px-3 py-1.5 rounded-md font-mono text-xs font-bold transition-all cursor-pointer"
          >
            {isPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5 text-amber-400" />}
            <span>{isPaused ? "RESUME" : "PAUSE"}</span>
          </button>
        </div>
      </div>

      {/* 12-Second Progress Bar */}
      <div className="relative w-full h-1 bg-slate-800 overflow-hidden">
        <div 
          style={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 transition-all duration-75"
        />
      </div>

      {/* Main Canvas Simulation Stage */}
      <div className="relative w-full h-56 sm:h-64 bg-[#090D16] flex items-center justify-center overflow-hidden">
        <canvas 
          ref={canvasRef}
          width={520}
          height={256}
          className="w-full h-full block object-cover"
        />

        {/* Dynamic HUD Overlay */}
        <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-md text-[10px] font-mono font-bold text-zinc-300 space-y-0.5 pointer-events-none">
          <p className="text-blue-400">{currentSim.subtitle}</p>
          <p className="text-zinc-500">STAGE 0{currentSimIndex + 1} / 07 // 12S AUTO REPEAT</p>
        </div>

        <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-md text-[10px] font-mono font-bold text-emerald-400 pointer-events-none">
          {currentSim.unit}
        </div>
      </div>

      {/* Mode Selector Tabs Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 border-t border-slate-800 bg-[#0B132B] p-1.5 gap-1.5">
        {SIMULATIONS.map((sim, idx) => {
          const isActive = idx === currentSimIndex;
          return (
            <button
              key={sim.id}
              onClick={() => {
                setCurrentSimIndex(idx);
                setProgress(0);
              }}
              className={`p-2 rounded-md font-mono text-[10px] font-bold text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                isActive 
                  ? "bg-blue-600 text-white shadow-md border border-blue-400" 
                  : "bg-slate-900/60 text-zinc-400 hover:bg-slate-800 hover:text-zinc-200 border border-slate-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <span>0{idx + 1}</span>
                {isActive && <Sparkles className="h-3 w-3 text-cyan-300 animate-spin-slow" />}
              </div>
              <p className="truncate mt-1 text-[9.5px] uppercase">{sim.title.split(". ")[1]}</p>
            </button>
          );
        })}
      </div>

    </div>
  );
}
