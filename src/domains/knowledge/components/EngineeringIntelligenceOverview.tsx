/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { 
  Box, 
  Layers, 
  Database, 
  Brain, 
  Workflow, 
  CheckCircle2, 
  Play, 
  Pause, 
  RotateCcw, 
  Cpu, 
  Activity, 
  Sparkles, 
  FileText, 
  ShieldCheck,
  Zap,
  ChevronRight
} from "lucide-react";

interface SceneConfig {
  id: string;
  num: string;
  title: string;
  shortTitle: string;
  icon: React.ElementType;
  desc: string;
}

const SCENES: SceneConfig[] = [
  {
    id: "cad",
    num: "01",
    title: "3D CAD Assembly & Tolerances",
    shortTitle: "3D CAD",
    icon: Box,
    desc: "Mechanical gear wireframe, blueprint dimensions & GDT tolerances"
  },
  {
    id: "fea",
    num: "02",
    title: "Finite Element Stress Analysis (FEA)",
    shortTitle: "FEA Stress",
    icon: Layers,
    desc: "von Mises stress heatmap contours, mesh deformation & load vectors"
  },
  {
    id: "materials",
    num: "03",
    title: "Material Intelligence & Lattice",
    shortTitle: "Material AI",
    icon: Database,
    desc: "3D atomic HCP lattice, spectral XRD wave & alloy radar comparison"
  },
  {
    id: "ai",
    num: "04",
    title: "AI Constraint Solver & Neural Network",
    shortTitle: "AI Solver",
    icon: Brain,
    desc: "Multi-objective Pareto solver, decision graph & neural signal path"
  },
  {
    id: "mfg",
    num: "05",
    title: "Digital Twin & Additive Manufacturing",
    shortTitle: "Digital Twin",
    icon: Workflow,
    desc: "5-axis laser sintering toolpath, layer slices & CNC G-code sync"
  },
  {
    id: "report",
    num: "06",
    title: "Engineering Report & Compliance",
    shortTitle: "Compliance",
    icon: CheckCircle2,
    desc: "ASTM / ISO / MIL verified dossier with cryptographic digital signature"
  }
];

export default function EngineeringIntelligenceOverview() {
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isVisibleRef = useRef(true);
  const elapsedTimeRef = useRef(0);
  const activeSceneIndexRef = useRef(0);
  const isPlayingRef = useRef(true);

  // Sync isPlaying state with ref
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Total duration of full workflow loop is 15 seconds (2.5s per scene)
  const SCENE_DURATION = 2.5; 
  const TOTAL_DURATION = 15;

  // IntersectionObserver to pause when off-screen
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisibleRef.current = entry.isIntersecting;
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // Manual scene selection
  const handleSelectScene = (index: number) => {
    activeSceneIndexRef.current = index;
    elapsedTimeRef.current = index * SCENE_DURATION;
    setActiveSceneIndex((prev) => (prev !== index ? index : prev));
  };

  // 60 FPS HTML5 Canvas Rendering Engine & Loop Clock
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let lastTime = performance.now();

    const render = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (isVisibleRef.current && !document.hidden) {
        if (isPlayingRef.current) {
          elapsedTimeRef.current += delta;
          if (elapsedTimeRef.current >= TOTAL_DURATION) {
            elapsedTimeRef.current = 0;
          }

          const currentIdx = Math.min(5, Math.floor(elapsedTimeRef.current / SCENE_DURATION));
          if (currentIdx !== activeSceneIndexRef.current) {
            activeSceneIndexRef.current = currentIdx;
            setActiveSceneIndex((prev) => (prev !== currentIdx ? currentIdx : prev));
          }
        }
      }

      const width = canvas.width;
      const height = canvas.height;
      const t = elapsedTimeRef.current; // continuous time in seconds
      const sceneIndex = Math.min(5, Math.floor(t / SCENE_DURATION));
      const localProgress = (t % SCENE_DURATION) / SCENE_DURATION; // 0 to 1 inside current scene

      // Check reduced motion
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const motionScale = prefersReducedMotion ? 0.1 : 1.0;

      // 1. Clear background & draw blueprint grid
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, width, height);

      // Subtle Grid
      ctx.strokeStyle = "rgba(15, 23, 42, 0.03)";
      ctx.lineWidth = 0.5;
      const gridSpacing = 24;
      for (let x = 0; x < width; x += gridSpacing) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSpacing) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
      }

      // 2. Blueprint Telemetry Overlay
      ctx.fillStyle = "#0F172A";
      ctx.font = "bold 10px monospace";
      ctx.fillText(`EVX 2.0 // SCENE 0${sceneIndex + 1}: ${SCENES[sceneIndex].shortTitle.toUpperCase()}`, 12, 18);

      ctx.fillStyle = "#1565C0";
      ctx.font = "bold 9px monospace";
      ctx.fillText(`TIME: ${t.toFixed(2)}s / 15.00s | FPS: 60`, width - 180, 18);

      // Corner crosshairs
      ctx.strokeStyle = "rgba(21, 101, 192, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(8, 24); ctx.lineTo(18, 24); ctx.moveTo(12, 20); ctx.lineTo(12, 30);
      ctx.moveTo(width - 12, 24); ctx.lineTo(width - 22, 24); ctx.moveTo(width - 16, 20); ctx.lineTo(width - 16, 30);
      ctx.stroke();

      // 3. Render Specific Scene Visuals
      const centerX = width / 2;
      const centerY = height / 2 + 10;

      if (sceneIndex === 0) {
        // SCENE 1: 3D CAD Mechanical Gear & Tolerances
        const angle = t * 0.8 * motionScale;
        const gearRadius = 55;
        const teeth = 12;

        ctx.save();
        ctx.translate(centerX, centerY);

        // 3D Isometric Projection Tilt
        ctx.scale(1, 0.6);

        // Gear Outer Circle & Teeth
        ctx.strokeStyle = "#1565C0";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < teeth; i++) {
          const a1 = (i / teeth) * Math.PI * 2 + angle;
          const a2 = ((i + 0.3) / teeth) * Math.PI * 2 + angle;
          const a3 = ((i + 0.5) / teeth) * Math.PI * 2 + angle;
          const a4 = ((i + 0.8) / teeth) * Math.PI * 2 + angle;

          const r1 = gearRadius;
          const r2 = gearRadius + 12;

          const x1 = Math.cos(a1) * r1, y1 = Math.sin(a1) * r1;
          const x2 = Math.cos(a2) * r2, y2 = Math.sin(a2) * r2;
          const x3 = Math.cos(a3) * r2, y3 = Math.sin(a3) * r2;
          const x4 = Math.cos(a4) * r1, y4 = Math.sin(a4) * r1;

          if (i === 0) ctx.moveTo(x1, y1);
          else ctx.lineTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.lineTo(x4, y4);
        }
        ctx.closePath();
        ctx.stroke();

        // Inner Hub & Spokes
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.stroke();

        for (let s = 0; s < 4; s++) {
          const sa = (s / 4) * Math.PI * 2 + angle;
          ctx.moveTo(Math.cos(sa) * 22, Math.sin(sa) * 22);
          ctx.lineTo(Math.cos(sa) * gearRadius, Math.sin(sa) * gearRadius);
        }
        ctx.stroke();

        ctx.restore();

        // Dimension callouts & tolerances
        ctx.strokeStyle = "rgba(2, 132, 199, 0.6)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);

        // Dimension line top
        ctx.beginPath();
        ctx.moveTo(centerX - gearRadius - 12, centerY - 45);
        ctx.lineTo(centerX + gearRadius + 12, centerY - 45);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = "#0284C7";
        ctx.font = "bold 9px monospace";
        ctx.fillText("Ø 134.00 mm ± 0.02 [GDT PARALLELISM 0.005]", centerX - 110, centerY - 50);

        // Subtext CAD callout
        ctx.fillStyle = "#475569";
        ctx.font = "9px monospace";
        ctx.fillText("MATERIAL SPEC: Ti-6Al-4V GRADE 5 | SOLID MODEL ROTATION", 16, height - 12);
      } 
      else if (sceneIndex === 1) {
        // SCENE 2: FEA Stress Analysis Mesh & von Mises Heatmap
        const cols = 8;
        const rows = 5;
        const cellW = 38;
        const cellH = 26;
        const startX = centerX - (cols * cellW) / 2;
        const startY = centerY - (rows * cellH) / 2 - 5;

        // Wave stress center
        const stressWave = Math.sin(t * 3 * motionScale) * 0.2 + 0.8;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const px = startX + c * cellW;
            const py = startY + r * cellH;

            // Distance from stress hotspot (col 5, row 2)
            const dist = Math.hypot(c - 5, r - 2);
            const intensity = Math.max(0, 1 - dist / 4.5) * stressWave;

            // von Mises Stress Color Scale: Blue -> Cyan -> Yellow -> Red
            let color = "#1E40AF"; // low stress
            if (intensity > 0.75) color = "#DC2626"; // high stress
            else if (intensity > 0.5) color = "#F59E0B"; // medium-high
            else if (intensity > 0.25) color = "#0284C7"; // medium

            // Triangulated Mesh cell
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.35 + intensity * 0.45;

            // Triangle 1
            ctx.beginPath();
            ctx.moveTo(px, py); ctx.lineTo(px + cellW, py); ctx.lineTo(px, py + cellH);
            ctx.closePath();
            ctx.fill();

            // Triangle 2
            ctx.beginPath();
            ctx.moveTo(px + cellW, py); ctx.lineTo(px + cellW, py + cellH); ctx.lineTo(px, py + cellH);
            ctx.closePath();
            ctx.fill();

            ctx.globalAlpha = 1.0;
            ctx.strokeStyle = "rgba(15, 23, 42, 0.4)";
            ctx.lineWidth = 0.8;
            ctx.strokeRect(px, py, cellW, cellH);
            ctx.beginPath();
            ctx.moveTo(px + cellW, py); ctx.lineTo(px, py + cellH);
            ctx.stroke();
          }
        }

        // Boundary conditions & force arrow
        ctx.fillStyle = "#10B981";
        for (let r = 0; r <= rows; r++) {
          // Green triangles at fixed left edge
          ctx.beginPath();
          ctx.moveTo(startX - 8, startY + r * cellH - 4);
          ctx.lineTo(startX, startY + r * cellH);
          ctx.lineTo(startX - 8, startY + r * cellH + 4);
          ctx.closePath();
          ctx.fill();
        }

        // Red force arrow at hotspot
        const forceX = startX + 5 * cellW + cellW / 2;
        const forceY = startY + 2 * cellH;
        ctx.strokeStyle = "#DC2626";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(forceX, forceY - 35);
        ctx.lineTo(forceX, forceY - 5);
        ctx.stroke();
        ctx.fillStyle = "#DC2626";
        ctx.beginPath();
        ctx.moveTo(forceX - 5, forceY - 5);
        ctx.lineTo(forceX + 5, forceY - 5);
        ctx.lineTo(forceX, forceY + 2);
        ctx.closePath();
        ctx.fill();

        ctx.font = "bold 9px monospace";
        ctx.fillText("F_MAX = 125.0 kN", forceX - 35, forceY - 40);

        // Legend bar
        const legendX = width - 130;
        const legendY = centerY - 35;
        ctx.fillStyle = "#0F172A";
        ctx.font = "bold 8px monospace";
        ctx.fillText("von Mises (MPa)", legendX, legendY - 6);

        const grad = ctx.createLinearGradient(legendX, legendY, legendX + 110, legendY);
        grad.addColorStop(0, "#1E40AF");
        grad.addColorStop(0.33, "#0284C7");
        grad.addColorStop(0.66, "#F59E0B");
        grad.addColorStop(1, "#DC2626");

        ctx.fillStyle = grad;
        ctx.fillRect(legendX, legendY, 110, 10);
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 0.5;
        ctx.strokeRect(legendX, legendY, 110, 10);

        ctx.fillStyle = "#475569";
        ctx.font = "8px monospace";
        ctx.fillText("20", legendX, legendY + 20);
        ctx.fillText("320", legendX + 45, legendY + 20);
        ctx.fillText("580 (Yield)", legendX + 70, legendY + 20);

        ctx.fillText("FEA MESH SOLVER // 18,420 NODES // CONVERGED", 16, height - 12);
      } 
      else if (sceneIndex === 2) {
        // SCENE 3: Material Intelligence & Crystal Lattice
        const latAngle = t * 0.6 * motionScale;
        const latR = 32;

        ctx.save();
        ctx.translate(centerX - 80, centerY);

        // 3D Atomic Lattice Nodes
        const atoms = [
          { x: -latR, y: -latR, z: -latR }, { x: latR, y: -latR, z: -latR },
          { x: latR, y: latR, z: -latR }, { x: -latR, y: latR, z: -latR },
          { x: -latR, y: -latR, z: latR }, { x: latR, y: -latR, z: latR },
          { x: latR, y: latR, z: latR }, { x: -latR, y: latR, z: latR },
          { x: 0, y: 0, z: 0 } // Center atom
        ];

        // Projected 2D points
        const projAtoms = atoms.map((a) => {
          const cosA = Math.cos(latAngle);
          const sinA = Math.sin(latAngle);
          const rx = a.x * cosA - a.z * sinA;
          const rz = a.x * sinA + a.z * cosA;
          const ry = a.y;

          const scale = 1.2 + rz / 150;
          return { x: rx * scale, y: ry * scale, rz };
        });

        // Draw bonds
        ctx.strokeStyle = "rgba(21, 101, 192, 0.4)";
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(projAtoms[i].x, projAtoms[i].y);
          ctx.lineTo(projAtoms[(i + 1) % 4].x, projAtoms[(i + 1) % 4].y);
          ctx.lineTo(projAtoms[(i + 1) % 4 + 4].x, projAtoms[(i + 1) % 4 + 4].y);
          ctx.lineTo(projAtoms[i + 4].x, projAtoms[i + 4].y);
          ctx.stroke();

          // Connect center atom
          ctx.beginPath();
          ctx.moveTo(projAtoms[8].x, projAtoms[8].y);
          ctx.lineTo(projAtoms[i].x, projAtoms[i].y);
          ctx.stroke();
        }

        // Draw atomic spheres
        projAtoms.forEach((pa, idx) => {
          ctx.fillStyle = idx === 8 ? "#DC2626" : "#1565C0";
          ctx.beginPath();
          ctx.arc(pa.x, pa.y, idx === 8 ? 7 : 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        ctx.restore();

        // Spectral XRD / Property Graph on right
        const specX = centerX + 40;
        const specY = centerY - 35;
        const specW = 140;
        const specH = 70;

        ctx.fillStyle = "#F8FAFC";
        ctx.fillRect(specX, specY, specW, specH);
        ctx.strokeStyle = "#CBD5E1";
        ctx.lineWidth = 1;
        ctx.strokeRect(specX, specY, specW, specH);

        // XRD Spectrum Line
        ctx.strokeStyle = "#1565C0";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x < specW; x++) {
          const normX = x / specW;
          // Spectral peaks
          let peak = Math.sin(normX * 12) * 4;
          if (Math.abs(normX - 0.3) < 0.05) peak += 25;
          if (Math.abs(normX - 0.65) < 0.04) peak += 35;
          if (Math.abs(normX - 0.82) < 0.03) peak += 18;

          const y = specY + specH - 10 - peak;
          if (x === 0) ctx.moveTo(specX + x, y);
          else ctx.lineTo(specX + x, y);
        }
        ctx.stroke();

        ctx.fillStyle = "#0F172A";
        ctx.font = "bold 8px monospace";
        ctx.fillText("XRD SPECTRAL INDEXING (α/β PHASE)", specX + 6, specY + 12);
        ctx.fillStyle = "#10B981";
        ctx.fillText("Ti-6Al-4V HCP LATTICE // MATCH 99.8%", specX + 6, specY + 22);

        ctx.fillStyle = "#475569";
        ctx.font = "9px monospace";
        ctx.fillText("10,701 MATERIALS INDEXED // MICROSTRUCTURAL ALLOY IDENTIFIER", 16, height - 12);
      } 
      else if (sceneIndex === 3) {
        // SCENE 4: AI Neural Network & Constraint Solver
        const layers = [3, 4, 3, 2];
        const layerX = [centerX - 120, centerX - 40, centerX + 40, centerX + 120];

        // Draw connections
        ctx.lineWidth = 1;
        for (let l = 0; l < layers.length - 1; l++) {
          const count1 = layers[l];
          const count2 = layers[l + 1];

          for (let i = 0; i < count1; i++) {
            const y1 = centerY - ((count1 - 1) * 26) / 2 + i * 26;
            for (let j = 0; j < count2; j++) {
              const y2 = centerY - ((count2 - 1) * 26) / 2 + j * 26;

              const activePulse = (Math.sin(t * 5 + i * 0.5 + j * 0.8) + 1) / 2;
              ctx.strokeStyle = `rgba(21, 101, 192, ${0.15 + activePulse * 0.45})`;
              ctx.beginPath();
              ctx.moveTo(layerX[l], y1);
              ctx.lineTo(layerX[l + 1], y2);
              ctx.stroke();
            }
          }
        }

        // Draw nodes
        layers.forEach((count, l) => {
          for (let i = 0; i < count; i++) {
            const y = centerY - ((count - 1) * 26) / 2 + i * 26;
            const x = layerX[l];

            const isOutput = l === layers.length - 1;
            ctx.fillStyle = isOutput ? "#10B981" : "#1565C0";
            ctx.beginPath();
            ctx.arc(x, y, isOutput ? 8 : 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        });

        // AI Callouts
        ctx.fillStyle = "#0F172A";
        ctx.font = "bold 9px monospace";
        ctx.fillText("INPUT CONSTRAINTS", layerX[0] - 30, centerY - 50);
        ctx.fillText("PARETO SOLVER", layerX[1] - 15, centerY - 65);
        ctx.fillStyle = "#10B981";
        ctx.fillText("OPTIMAL ALLOY SELECTION", layerX[3] - 40, centerY - 40);

        ctx.fillStyle = "#475569";
        ctx.font = "9px monospace";
        ctx.fillText("MULTI-OBJECTIVE CONSTRAINTS // WEIGHT -18% // SAFETY FACTOR 1.85", 16, height - 12);
      } 
      else if (sceneIndex === 4) {
        // SCENE 5: Digital Twin & 5-Axis Additive Manufacturing Toolpath
        const laserX = centerX + Math.sin(t * 4 * motionScale) * 70;
        const laserY = centerY - 15 + Math.cos(t * 2 * motionScale) * 15;

        // Build plate
        const plateW = 220;
        const plateH = 8;
        ctx.fillStyle = "#94A3B8";
        ctx.fillRect(centerX - plateW / 2, centerY + 30, plateW, plateH);
        ctx.strokeStyle = "#475569";
        ctx.strokeRect(centerX - plateW / 2, centerY + 30, plateW, plateH);

        // Layer Slices
        const layersCount = 6;
        for (let l = 0; l < layersCount; l++) {
          const lw = 140 - l * 8;
          ctx.fillStyle = l === layersCount - 1 ? "#38BDF8" : "#1565C0";
          ctx.fillRect(centerX - lw / 2, centerY + 30 - (l + 1) * 5, lw, 4);
        }

        // Laser head
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(laserX - 12, centerY - 60, 24, 20);

        // Laser beam
        ctx.strokeStyle = "#0284C7";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#38BDF8";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(laserX, centerY - 40);
        ctx.lineTo(laserX, centerY + 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Spark particles
        for (let p = 0; p < 6; p++) {
          const px = laserX + (Math.random() - 0.5) * 20;
          const py = centerY + 2 + (Math.random() - 0.5) * 15;
          ctx.fillStyle = "#F59E0B";
          ctx.fillRect(px, py, 2, 2);
        }

        ctx.fillStyle = "#0F172A";
        ctx.font = "bold 9px monospace";
        ctx.fillText("G-CODE SYNC // LAYER 412 / 1200", centerX - 180, centerY - 40);
        ctx.fillText("FEED RATE: 1200 mm/min | POWER: 400W", centerX - 180, centerY - 26);

        ctx.fillStyle = "#475569";
        ctx.font = "9px monospace";
        ctx.fillText("5-AXIS CNC & ADDITIVE DIGITAL TWIN TELEMETRY ACTIVE", 16, height - 12);
      } 
      else if (sceneIndex === 5) {
        // SCENE 6: Final Engineering Report & Compliance
        const docW = 180;
        const docH = 110;
        const docX = centerX - docW / 2;
        const docY = centerY - docH / 2 - 5;

        // Document background
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(docX, docY, docW, docH);
        ctx.strokeStyle = "#1565C0";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(docX, docY, docW, docH);

        // Document Header
        ctx.fillStyle = "#1565C0";
        ctx.fillRect(docX, docY, docW, 20);

        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 9px monospace";
        ctx.fillText("MATRIX AI // ENGINEERING DOSSIER", docX + 8, docY + 14);

        // Compliance checkmarks
        const checks = [
          "ASTM F136 TITANIUM ALLOY VERIFIED",
          "ISO 5832-3 AEROSPACE COMPLIANT",
          "MIL-HDBK-5J STRUCTURAL APPROVED",
          "AMS 4928 SPECIFICATION MATCH"
        ];

        checks.forEach((chk, idx) => {
          ctx.fillStyle = "#10B981";
          ctx.font = "bold 8px monospace";
          ctx.fillText("✓", docX + 10, docY + 36 + idx * 16);

          ctx.fillStyle = "#0F172A";
          ctx.font = "8px monospace";
          ctx.fillText(chk, docX + 22, docY + 36 + idx * 16);
        });

        // Digital Signature Stamp
        const stampX = docX + docW - 55;
        const stampY = docY + docH - 32;
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(stampX, stampY, 48, 24);

        ctx.fillStyle = "#10B981";
        ctx.font = "bold 7px monospace";
        ctx.fillText("AUDIT READY", stampX + 3, stampY + 10);
        ctx.fillText("SIG: MAT-2.0", stampX + 3, stampY + 19);

        ctx.fillStyle = "#475569";
        ctx.font = "9px monospace";
        ctx.fillText("AUTOMATED HIGH-FIDELITY PDF REPORT SYNTHESIS COMPLETE", 16, height - 12);
      }

      // Progress bar at bottom of canvas
      const barY = height - 4;
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(0, barY, width, 4);

      ctx.fillStyle = "#1565C0";
      ctx.fillRect(0, barY, (t / TOTAL_DURATION) * width, 4);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="w-full h-full flex flex-col justify-between bg-white border border-[#D0D7DE] rounded-xl p-5 shadow-xs hover:border-[#1565C0]/40 transition-all duration-150 relative overflow-hidden select-none">
      
      {/* Top Header Bar */}
      <div className="w-full flex flex-wrap items-center justify-between border-b border-[#D0D7DE] pb-2.5 mb-2 gap-2">
        <div className="flex items-center gap-2">
          <Workflow className="h-4 w-4 text-[#1565C0]" />
          <span className="font-mono text-xs font-bold text-[#0F172A] uppercase tracking-wider">
            EVX RENDERING ENGINE // EXECUTIVE WORKFLOW
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="flex items-center gap-1 font-mono text-[10px] font-bold text-[#1565C0] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded hover:bg-blue-100 transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{isPlaying ? "PAUSE LOOP" : "RESUME LOOP"}</span>
          </button>

          <button 
            onClick={() => handleSelectScene(0)}
            className="flex items-center gap-1 font-mono text-[10px] font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>RESET</span>
          </button>

          <span className="font-mono text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-bold flex items-center gap-1">
            <span className="h-1.5 w-1.5 bg-emerald-600 rounded-full animate-ping" />
            60 FPS GPU
          </span>
        </div>
      </div>

      {/* Main Interactive Canvas Area */}
      <div className="relative w-full h-[270px] bg-white rounded-lg border border-slate-200 overflow-hidden flex items-center justify-center">
        <canvas 
          ref={canvasRef} 
          width={520} 
          height={270} 
          className="w-full h-full block cursor-pointer"
          onClick={() => {
            const nextIdx = (activeSceneIndexRef.current + 1) % 6;
            handleSelectScene(nextIdx);
          }}
        />
      </div>

      {/* 6-STAGE INTERACTIVE WORKFLOW SCRUBBER BAR */}
      <div className="mt-3 pt-2 border-t border-[#D0D7DE]">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {SCENES.map((sc, idx) => {
            const Icon = sc.icon;
            const isActive = activeSceneIndex === idx;

            return (
              <button
                key={sc.id}
                onClick={() => handleSelectScene(idx)}
                className={`flex flex-col items-center justify-between p-1.5 rounded-md border text-center transition-all cursor-pointer ${
                  isActive
                    ? "bg-[#1565C0] border-[#1565C0] text-white shadow-xs font-bold ring-2 ring-[#1565C0]/20"
                    : "bg-[#F8FAFC] border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-[#1565C0]/50"
                }`}
              >
                <div className="flex items-center gap-1">
                  <Icon className={`h-3 w-3 ${isActive ? "text-white" : "text-[#1565C0]"}`} />
                  <span className="font-mono text-[10px] tracking-tight">{sc.num} {sc.shortTitle}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ANIMATED PIPELINE WORKFLOW (CONTINUOUS TRAVELING PULSES) */}
      <div className="mt-3 pt-2.5 border-t border-[#D0D7DE] flex items-center justify-between gap-1 text-[10px] font-mono overflow-x-auto scrollbar-none">
        {SCENES.map((sc, idx) => {
          const isActive = activeSceneIndex === idx;
          return (
            <React.Fragment key={`pipe-${sc.id}`}>
              <div 
                onClick={() => handleSelectScene(idx)}
                className={`flex items-center gap-1 px-2 py-1 rounded cursor-pointer whitespace-nowrap transition-colors ${
                  isActive ? "bg-blue-50 border border-blue-300 text-[#1565C0] font-bold" : "text-slate-600 hover:text-[#1565C0]"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-[#1565C0] animate-ping" : "bg-slate-300"}`} />
                <span>{sc.shortTitle}</span>
              </div>
              {idx < 5 && (
                <ChevronRight className="h-3 w-3 text-slate-400 shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>

    </div>
  );
}

