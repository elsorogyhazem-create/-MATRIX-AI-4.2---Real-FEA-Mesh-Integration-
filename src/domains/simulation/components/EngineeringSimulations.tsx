/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { Flame, Activity, ShieldCheck, Gauge, ArrowRight } from "lucide-react";

export default function EngineeringSimulations() {
  const thermalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stressCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pipelineCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [simActive, setSimActive] = useState(true);
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  // 12-second auto cycle between the 3 simulation cards
  useEffect(() => {
    if (!simActive) return;
    const timer = setInterval(() => {
      setActiveCardIndex((prev) => (prev + 1) % 3);
    }, 12000); // 12 seconds auto cycle
    return () => clearInterval(timer);
  }, [simActive]);

  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();
    const fpsInterval = 1000 / 30;

    let frame = 0;

    const render = (currentTime: number) => {
      animId = requestAnimationFrame(render);

      if (document.hidden || !simActive) return;

      const elapsed = currentTime - lastTime;
      if (elapsed < fpsInterval) return;
      lastTime = currentTime - (elapsed % fpsInterval);

      frame += 1;
      const t = frame * 0.05;

      // 1. THERMAL SIMULATION CANVAS
      const tc = thermalCanvasRef.current;
      if (tc) {
        const ctx = tc.getContext("2d");
        if (ctx) {
          const w = tc.width;
          const h = tc.height;
          ctx.clearRect(0, 0, w, h);

          ctx.strokeStyle = "rgba(208, 215, 222, 0.2)";
          ctx.lineWidth = 0.5;
          for (let x = 0; x < w; x += 20) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
          }

          const slabX = 20;
          const slabY = 20;
          const slabW = w - 40;
          const slabH = h - 50;

          const thermalShift = Math.sin(t * 0.8) * 15;
          const grad = ctx.createLinearGradient(slabX, 0, slabX + slabW + thermalShift, 0);
          grad.addColorStop(0.0, "#1E40AF");
          grad.addColorStop(0.3, "#059669");
          grad.addColorStop(0.65, "#D97706");
          grad.addColorStop(1.0, "#DC2626");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.roundRect(slabX, slabY, slabW, slabH, 6);
          ctx.fill();

          ctx.strokeStyle = "#0F172A";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
          ctx.lineWidth = 1;
          for (let i = 1; i <= 5; i++) {
            const ix = slabX + (slabW / 6) * i + Math.sin(t + i) * 3;
            ctx.beginPath();
            ctx.moveTo(ix, slabY);
            ctx.lineTo(ix, slabY + slabH);
            ctx.stroke();
          }

          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          const particleOffset = (t * 25) % (slabW / 4);
          for (let row = 0; row < 2; row++) {
            const py = slabY + 14 + row * 18;
            for (let px = slabX + 10 + particleOffset; px < slabX + slabW - 10; px += slabW / 4) {
              ctx.beginPath();
              ctx.arc(px, py, 2, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          const scaleY = h - 18;
          const scaleGrad = ctx.createLinearGradient(slabX, 0, slabX + slabW, 0);
          scaleGrad.addColorStop(0.0, "#1E40AF");
          scaleGrad.addColorStop(0.33, "#059669");
          scaleGrad.addColorStop(0.66, "#D97706");
          scaleGrad.addColorStop(1.0, "#DC2626");

          ctx.fillStyle = scaleGrad;
          ctx.fillRect(slabX, scaleY, slabW, 5);
          ctx.font = "bold 8px monospace";
          ctx.fillStyle = "#475569";
          ctx.fillText("20°C", slabX, scaleY + 12);
          ctx.fillText("600°C", slabX + slabW * 0.5, scaleY + 12);
          ctx.fillText("1200°C", slabX + slabW - 30, scaleY + 12);
        }
      }

      // 2. FATIGUE SIMULATION CANVAS (S-N Curve & Cyclic Stress Wave)
      const sc = stressCanvasRef.current;
      if (sc) {
        const ctx = sc.getContext("2d");
        if (ctx) {
          const w = sc.width;
          const h = sc.height;
          ctx.clearRect(0, 0, w, h);

          // Grid
          ctx.strokeStyle = "rgba(208, 215, 222, 0.2)";
          ctx.lineWidth = 0.5;
          for (let x = 0; x < w; x += 25) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
          }

          // Cyclic fatigue stress wave
          ctx.strokeStyle = "#DC2626";
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = 15; x < w - 15; x++) {
            const y = h / 2 + Math.sin((x + t * 40) * 0.05) * 28 * Math.cos(t * 0.5);
            if (x === 15) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // S-N Limit threshold line
          ctx.strokeStyle = "#059669";
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(15, h / 2 - 30);
          ctx.lineTo(w - 15, h / 2 - 30);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(15, h / 2 + 30);
          ctx.lineTo(w - 15, h / 2 + 30);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.font = "bold 8px monospace";
          ctx.fillStyle = "#059669";
          ctx.fillText("ENDURANCE LIMIT S_e = 380 MPa", 20, h / 2 - 34);

          ctx.fillStyle = "#DC2626";
          ctx.fillText("CYCLES N = 10^7 // R = -1", 20, h - 10);
        }
      }

      // 3. ENGINEERING PIPELINE CANVAS
      const pc = pipelineCanvasRef.current;
      if (pc) {
        const ctx = pc.getContext("2d");
        if (ctx) {
          const w = pc.width;
          const h = pc.height;
          ctx.clearRect(0, 0, w, h);

          // Pipeline Flow Stages
          const stages = ["REQ", "AI SOLVE", "PARETO", "REPORT"];
          const nodeDist = (w - 40) / 3;

          // Connecting line
          ctx.strokeStyle = "#1565C0";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(20, h / 2);
          ctx.lineTo(w - 20, h / 2);
          ctx.stroke();

          // Animated pulse along line
          const pulseX = 20 + ((t * 60) % (w - 40));
          ctx.fillStyle = "#00E1F0";
          ctx.beginPath();
          ctx.arc(pulseX, h / 2, 5, 0, Math.PI * 2);
          ctx.fill();

          stages.forEach((stg, i) => {
            const nx = 20 + i * nodeDist;
            const ny = h / 2;

            ctx.fillStyle = i <= Math.floor((t * 0.8) % 4) ? "#1565C0" : "#94A3B8";
            ctx.beginPath();
            ctx.arc(nx, ny, 10, 0, Math.PI * 2);
            ctx.fill();

            ctx.font = "bold 8px monospace";
            ctx.fillStyle = "#0F172A";
            ctx.textAlign = "center";
            ctx.fillText(stg, nx, ny + 22);
          });
          ctx.textAlign = "left";

          ctx.font = "bold 8px monospace";
          ctx.fillStyle = "#1565C0";
          ctx.fillText("AUTOMATED DATA PIPELINE 100% OK", 20, 20);
        }
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [simActive]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-2">
        <div>
          <h2 className="font-mono text-sm font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#1565C0] animate-pulse" />
            Engineering Multi-Physics Simulation Area (12s Auto Cycle)
          </h2>
        </div>

        <button
          onClick={() => setSimActive(!simActive)}
          className="text-[10px] font-mono font-bold px-2.5 py-1 rounded border border-[#D0D7DE] bg-white hover:bg-slate-50 text-zinc-700 transition-colors cursor-pointer"
        >
          {simActive ? "PAUSE SIMULATIONS" : "RESUME SIMULATIONS"}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* CARD 1: Thermal Simulation */}
        <div className={`glass-panel p-4 rounded-lg flex flex-col justify-between h-[260px] relative overflow-hidden group border transition-all duration-500 ${
          activeCardIndex === 0 ? "border-[#1565C0] shadow-md ring-2 ring-[#1565C0]/20 bg-blue-50/20" : "border-[#D0D7DE] bg-white"
        }`}>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-50 border border-blue-200 rounded text-[#1565C0]">
                <Flame className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-[#0F172A] group-hover:text-[#1565C0] transition-colors">
                  Thermal Simulation
                </h3>
                <p className="font-mono text-[9.5px] text-zinc-500">Heat Propagation Gradient</p>
              </div>
            </div>
            <span className="font-mono text-[9px] font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
              q = -k ∇T
            </span>
          </div>

          <div className="h-32 w-full bg-slate-50 border border-slate-200 rounded overflow-hidden relative my-auto">
            <canvas ref={thermalCanvasRef} width={320} height={128} className="w-full h-full block" />
          </div>

          <div className="pt-2 border-t border-slate-100 flex justify-between items-center font-mono text-[10px] text-zinc-600">
            <span>FLUX: 142.8 W/m²</span>
            <span className="text-emerald-700 font-bold">STABLE // OK</span>
          </div>
        </div>

        {/* CARD 2: Fatigue Simulation */}
        <div className={`glass-panel p-4 rounded-lg flex flex-col justify-between h-[260px] relative overflow-hidden group border transition-all duration-500 ${
          activeCardIndex === 1 ? "border-[#1565C0] shadow-md ring-2 ring-[#1565C0]/20 bg-blue-50/20" : "border-[#D0D7DE] bg-white"
        }`}>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-emerald-50 border border-emerald-200 rounded text-emerald-700">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-[#0F172A] group-hover:text-emerald-700 transition-colors">
                  Fatigue Simulation
                </h3>
                <p className="font-mono text-[9.5px] text-zinc-500">S-N Endurance Limit Curve</p>
              </div>
            </div>
            <span className="font-mono text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
              σ_e = 380 MPa
            </span>
          </div>

          <div className="h-32 w-full bg-slate-50 border border-slate-200 rounded overflow-hidden relative my-auto">
            <canvas ref={stressCanvasRef} width={320} height={128} className="w-full h-full block" />
          </div>

          <div className="pt-2 border-t border-slate-100 flex justify-between items-center font-mono text-[10px] text-zinc-600">
            <span>CYCLES: 10^7</span>
            <span className="text-emerald-700 font-bold">PASS // INFINITE LIFE</span>
          </div>
        </div>

        {/* CARD 3: Engineering Pipeline */}
        <div className={`glass-panel p-4 rounded-lg flex flex-col justify-between h-[260px] relative overflow-hidden group border transition-all duration-500 ${
          activeCardIndex === 2 ? "border-[#1565C0] shadow-md ring-2 ring-[#1565C0]/20 bg-blue-50/20" : "border-[#D0D7DE] bg-white"
        }`}>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-purple-50 border border-purple-200 rounded text-purple-700">
                <Gauge className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-sans font-bold text-sm text-[#0F172A] group-hover:text-purple-700 transition-colors">
                  Engineering Pipeline
                </h3>
                <p className="font-mono text-[9.5px] text-zinc-500">Automated Data Synthesis Flow</p>
              </div>
            </div>
            <span className="font-mono text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> READY
            </span>
          </div>

          <div className="h-32 w-full bg-slate-50 border border-slate-200 rounded overflow-hidden relative my-auto">
            <canvas ref={pipelineCanvasRef} width={320} height={128} className="w-full h-full block" />
          </div>

          <div className="pt-2 border-t border-slate-100 flex justify-between items-center font-mono text-[10px] text-zinc-600">
            <span>STAGES: 4 COMPLETED</span>
            <span className="text-emerald-700 font-bold">PIPELINE NOMINAL</span>
          </div>
        </div>

      </div>
    </div>
  );
}
