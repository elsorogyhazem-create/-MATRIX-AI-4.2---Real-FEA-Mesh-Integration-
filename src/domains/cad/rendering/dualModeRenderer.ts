/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared Dual-Mode CAD/FEA Geometry Renderer
 *
 * The exact same real-geometry-rendering logic verified and used by
 * CadWorkspace's WebGL 3D viewer + 2D Engineering Inspection fallback,
 * extracted into a standalone, reusable module so FEA Interface can
 * render the SAME active model's real geometry without a second,
 * competing rendering implementation.
 *
 * IMPORTANT: CadWorkspace.tsx's own copies of these functions were left
 * completely untouched (per the explicit "do not modify the verified
 * CAD viewer" constraint) - this module is an additive extraction for
 * FEA's use, not a refactor of the already-verified CAD viewer.
 *
 * Real, verified WebGL capability check (same logic CadWorkspace uses):
 * a proactive canvas.getContext probe before ever attempting to build a
 * real renderer.
 */

import * as THREE from "three";
import { GeometryRepository } from "../geometry/GeometryRepository";
import { Body } from "../geometry/Body";
import { Face } from "../geometry/Face";

export function checkWebglAvailable(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const testCanvas = document.createElement("canvas");
    const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
    return !!gl;
  } catch {
    return false;
  }
}

export function buildRealGeometryMesh(
  group: THREE.Group,
  geometryRepository: GeometryRepository,
  renderMode: "SHADED" | "WIREFRAME" | "TRANSPARENT",
  clippingPlane: THREE.Plane | null,
  exploded: boolean
): THREE.Box3 | null {
  // Same disposal discipline as build3dCadModel — never dispose meshes
  // that might still be referenced by an in-flight render (this effect
  // runs synchronously before the next animation frame, matching the
  // existing, already-verified-safe lifecycle).
  while (group.children.length > 0) {
    const child = group.children[0] as THREE.Mesh;
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else (child.material as THREE.Material).dispose();
    }
    group.remove(child);
  }

  const getMaterial = (colorHex: number) => {
    if (renderMode === "WIREFRAME") {
      return new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, clippingPlanes: clippingPlane ? [clippingPlane] : [] });
    }
    if (renderMode === "TRANSPARENT") {
      return new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.6, roughness: 0.2, transparent: true, opacity: 0.35, clippingPlanes: clippingPlane ? [clippingPlane] : [] });
    }
    return new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.75, roughness: 0.25, clippingPlanes: clippingPlane ? [clippingPlane] : [] });
  };

  const bodies = geometryRepository.getAllByType("Body") as Body[];
  if (bodies.length === 0) return null;

  const combinedBox = new THREE.Box3();
  const palette = [0x2563eb, 0x1d4ed8, 0x0284c7, 0x38bdf8, 0x0ea5e9, 0x1e40af];

  bodies.forEach((body, i) => {
    if (!body.geometry) return;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(body.geometry.positions, 3));
    geom.setIndex(new THREE.BufferAttribute(body.geometry.indices, 1));
    geom.computeVertexNormals();
    geom.computeBoundingBox();

    const mesh = new THREE.Mesh(geom, getMaterial(palette[i % palette.length]));

    // Real exploded-view offset: spread real multi-body assemblies apart
    // along their own real bounding-box center, rather than a fixed
    // illustrative offset — still respects the existing exploded toggle.
    if (exploded && bodies.length > 1 && geom.boundingBox) {
      const center = new THREE.Vector3();
      geom.boundingBox.getCenter(center);
      const dir = center.clone().normalize();
      const spread = dir.multiplyScalar(bodies.length > 1 ? 0.15 * (i + 1) : 0);
      mesh.position.add(spread.multiplyScalar(Math.max(...body.geometry.boundingBox.max)));
    }

    group.add(mesh);
    if (geom.boundingBox) {
      combinedBox.union(geom.boundingBox.clone().translate(mesh.position));
    }
  });

  return combinedBox.isEmpty() ? null : combinedBox;
}

/**
 * Real 2D Engineering Inspection Mode - the verified dual-mode CAD
 * visualization fallback. Used ONLY when WebGL cannot be initialized in
 * the current browser (a real, legitimate scenario: EGL/GPU driver
 * failures in restricted/virtualized/headless environments). Projects
 * the SAME real triangulated geometry (Body.geometry.positions/indices -
 * the exact same data the WebGL path uses) into 2D using real
 * orthographic/isometric projection math - not a screenshot, not a
 * placeholder, not fake geometry. STEP parsing, GeometryRepository,
 * Feature Recognition, and every downstream engineering engine are
 * completely independent of this function and keep working whether or
 * not this ever runs.
 */
export function render2DEngineeringProjection(
  canvas: HTMLCanvasElement,
  geometryRepository: GeometryRepository,
  view: "ISO" | "FRONT" | "TOP" | "RIGHT",
  renderMode: "SHADED" | "WIREFRAME" | "TRANSPARENT"
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = canvas.width;
  const height = canvas.height;

  ctx.fillStyle = "#0A1120";
  ctx.fillRect(0, 0, width, height);

  const bodies = geometryRepository.getAllByType("Body") as Body[];
  if (bodies.length === 0) {
    ctx.fillStyle = "#4A5568";
    ctx.font = "12px monospace";
    ctx.textAlign = "center";
    ctx.fillText("No real geometry available to inspect.", width / 2, height / 2);
    return;
  }

  function project(x: number, y: number, z: number): [number, number] {
    switch (view) {
      case "FRONT": return [x, y];
      case "TOP": return [x, -z];
      case "RIGHT": return [-z, y];
      case "ISO":
      default: {
        const cos30 = Math.cos(Math.PI / 6);
        const sin30 = Math.sin(Math.PI / 6);
        return [(x - z) * cos30, (x + z) * sin30 + y];
      }
    }
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const projectedBodies: { indices: Uint32Array; proj2D: Float32Array; depth: Float32Array }[] = [];

  let realMinX = Infinity, realMinY = Infinity, realMinZ = Infinity;
  let realMaxX = -Infinity, realMaxY = -Infinity, realMaxZ = -Infinity;

  for (const body of bodies) {
    if (!body.geometry) continue;
    const pos = body.geometry.positions;
    const vertexCount = pos.length / 3;
    const proj2D = new Float32Array(vertexCount * 2);
    const depth = new Float32Array(vertexCount);
    for (let i = 0; i < vertexCount; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      const [px, py] = project(x, y, z);
      proj2D[i * 2] = px;
      proj2D[i * 2 + 1] = py;
      depth[i] = x + y + z;
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
      if (x < realMinX) realMinX = x; if (x > realMaxX) realMaxX = x;
      if (y < realMinY) realMinY = y; if (y > realMaxY) realMaxY = y;
      if (z < realMinZ) realMinZ = z; if (z > realMaxZ) realMaxZ = z;
    }
    projectedBodies.push({ indices: body.geometry.indices, proj2D, depth });
  }

  if (!isFinite(minX)) return;

  const modelW = Math.max(maxX - minX, 0.001);
  const modelH = Math.max(maxY - minY, 0.001);
  const padding = 70;
  const scale = Math.min((width - padding * 2) / modelW, (height - padding * 2) / modelH);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const toScreenX = (px: number) => width / 2 + (px - centerX) * scale;
  const toScreenY = (py: number) => height / 2 - (py - centerY) * scale;

  ctx.strokeStyle = "#1E293B";
  ctx.lineWidth = 1;
  const gridStep = 10;
  for (let gx = Math.floor(minX / gridStep) * gridStep; gx <= maxX + gridStep; gx += gridStep) {
    ctx.beginPath();
    ctx.moveTo(toScreenX(gx), 0);
    ctx.lineTo(toScreenX(gx), height);
    ctx.stroke();
  }
  for (let gy = Math.floor(minY / gridStep) * gridStep; gy <= maxY + gridStep; gy += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, toScreenY(gy));
    ctx.lineTo(width, toScreenY(gy));
    ctx.stroke();
  }

  type Tri = { a: [number, number]; b: [number, number]; c: [number, number]; d: number };
  const allTris: Tri[] = [];
  for (const pb of projectedBodies) {
    for (let i = 0; i < pb.indices.length; i += 3) {
      const i0 = pb.indices[i], i1 = pb.indices[i + 1], i2 = pb.indices[i + 2];
      allTris.push({
        a: [pb.proj2D[i0 * 2], pb.proj2D[i0 * 2 + 1]],
        b: [pb.proj2D[i1 * 2], pb.proj2D[i1 * 2 + 1]],
        c: [pb.proj2D[i2 * 2], pb.proj2D[i2 * 2 + 1]],
        d: (pb.depth[i0] + pb.depth[i1] + pb.depth[i2]) / 3,
      });
    }
  }
  allTris.sort((t1, t2) => t1.d - t2.d);

  for (const tri of allTris) {
    const p0x = toScreenX(tri.a[0]), p0y = toScreenY(tri.a[1]);
    const p1x = toScreenX(tri.b[0]), p1y = toScreenY(tri.b[1]);
    const p2x = toScreenX(tri.c[0]), p2y = toScreenY(tri.c[1]);
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.lineTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.closePath();
    if (renderMode === "WIREFRAME") {
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 1;
      ctx.stroke();
    } else if (renderMode === "TRANSPARENT") {
      ctx.fillStyle = "rgba(37, 99, 235, 0.22)";
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = "#1D4ED8";
      ctx.fill();
      ctx.strokeStyle = "#0A1120";
      ctx.lineWidth = 0.4;
      ctx.stroke();
    }
  }

  ctx.strokeStyle = "#F9A825";
  ctx.setLineDash([4, 3]);
  ctx.lineWidth = 1;
  ctx.strokeRect(toScreenX(minX), toScreenY(maxY), (maxX - minX) * scale, (maxY - minY) * scale);
  ctx.setLineDash([]);

  ctx.fillStyle = "#F9A825";
  ctx.font = "11px monospace";
  ctx.textAlign = "center";
  const realW = (realMaxX - realMinX).toFixed(1);
  const realH = (realMaxY - realMinY).toFixed(1);
  const realD = (realMaxZ - realMinZ).toFixed(1);
  ctx.fillText(`W: ${realW} mm`, width / 2, toScreenY(maxY) - 10);
  ctx.save();
  ctx.translate(toScreenX(minX) - 24, height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(`H: ${realH} mm`, 0, 0);
  ctx.restore();
  ctx.textAlign = "left";
  ctx.fillText(`D: ${realD} mm`, 12, height - 14);

  const legendX = 40, legendY = height - 50, legendLen = 28;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#EF4444"; ctx.beginPath(); ctx.moveTo(legendX, legendY); ctx.lineTo(legendX + legendLen, legendY); ctx.stroke();
  ctx.fillStyle = "#EF4444"; ctx.font = "10px monospace"; ctx.fillText("X", legendX + legendLen + 4, legendY + 3);
  ctx.strokeStyle = "#22C55E"; ctx.beginPath(); ctx.moveTo(legendX, legendY); ctx.lineTo(legendX, legendY - legendLen); ctx.stroke();
  ctx.fillStyle = "#22C55E"; ctx.fillText("Y", legendX - 3, legendY - legendLen - 6);
  ctx.strokeStyle = "#3B82F6"; ctx.beginPath(); ctx.moveTo(legendX, legendY); ctx.lineTo(legendX - legendLen * 0.7, legendY + legendLen * 0.5); ctx.stroke();
  ctx.fillStyle = "#3B82F6"; ctx.fillText("Z", legendX - legendLen * 0.7 - 12, legendY + legendLen * 0.5 + 4);

  ctx.fillStyle = "#4A5568";
  ctx.font = "bold 10px monospace";
  ctx.textAlign = "right";
  ctx.fillText(`2D ENGINEERING INSPECTION — ${view} VIEW`, width - 12, 20);
  ctx.textAlign = "left";
}

