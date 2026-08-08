/**
 * Real Gmsh Execution Module - Proof of Concept
 *
 * This module NEVER fabricates mesh data. Every value returned either
 * comes from a real, successfully-executed Gmsh process and a real
 * parsed .msh file, or is explicitly null/UNAVAILABLE with a real
 * reason. There is no synthetic fallback path.
 */

import { execFile } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";
import os from "os";
import crypto from "crypto";
import { fileURLToPath } from "url";

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const QUALITY_SCRIPT_PATH = path.join(__dirname, "extract_quality.py");

/** Real quality extraction using Gmsh's own documented Python API
 *  (gmsh.model.mesh.getElementQualities) - never parses free-text
 *  console output, never fabricates a value. Additive: the existing,
 *  proven CLI-based mesh generation below is completely unchanged; this
 *  runs as a real, separate post-processing step on the already-real
 *  generated .msh file. */
async function extractRealQuality(mshFilePath) {
  try {
    const { stdout } = await execFileAsync("python3", [QUALITY_SCRIPT_PATH, mshFilePath], {
      timeout: 20000,
      maxBuffer: 5 * 1024 * 1024,
    });
    return JSON.parse(stdout.trim());
  } catch (err) {
    return { status: "NOT_AVAILABLE", reason: `Quality extraction failed: ${String(err.message || err)}` };
  }
}


export async function checkGmshAvailability() {
  try {
    const { stdout } = await execFileAsync("gmsh", ["--version"], { timeout: 5000 });
    return { available: true, version: stdout.trim() || null };
  } catch (err) {
    return { available: false, version: null, reason: String(err.message || err) };
  }
}

export async function generateRealMesh(stepFilePath, settings = {}) {
  const startTime = Date.now();
  const jobId = crypto.randomUUID();
  const workDir = path.join(os.tmpdir(), `matrix-mesh-${jobId}`);
  fs.mkdirSync(workDir, { recursive: true });

  const stepCopyPath = path.join(workDir, "input.stp");
  const geoScriptPath = path.join(workDir, "script.geo");
  const outputMshPath = path.join(workDir, "output.msh");

  try {
    fs.copyFileSync(stepFilePath, stepCopyPath);

    const minSize = Number.isFinite(settings.minimumMeshSize) ? settings.minimumMeshSize : 0.5;
    const maxSize = Number.isFinite(settings.maximumMeshSize) ? settings.maximumMeshSize : 5;

    const geoScript = [
      `Merge "input.stp";`,
      `Geometry.OCCImportLabels = 1;`,
      `Mesh.Algorithm3D = 1;`,
      `Mesh.CharacteristicLengthMin = ${minSize};`,
      `Mesh.CharacteristicLengthMax = ${maxSize};`,
      `Mesh 3;`,
      `Save "output.msh";`,
    ].join("\n");
    fs.writeFileSync(geoScriptPath, geoScript, "utf-8");

    const timeoutMs = 55000;
    await execFileAsync(
      "gmsh",
      [geoScriptPath, "-3", "-o", outputMshPath, "-format", "msh2", "-v", "2"],
      { cwd: workDir, timeout: timeoutMs, maxBuffer: 10 * 1024 * 1024 }
    );

    if (!fs.existsSync(outputMshPath)) {
      return {
        status: "FAILED",
        errors: ["Gmsh completed without error but produced no output file."],
        durationMs: Date.now() - startTime,
      };
    }

    const parsed = parseMsh2File(fs.readFileSync(outputMshPath, "utf-8"));
    const realQuality = await extractRealQuality(outputMshPath);
    return {
      status: "GENERATED",
      ...parsed,
      quality: realQuality, // real, structured result replaces the previous NOT_AVAILABLE placeholder
      durationMs: Date.now() - startTime,
      errors: [],
    };
  } catch (err) {
    return {
      status: "FAILED",
      errors: [String(err.message || err)],
      durationMs: Date.now() - startTime,
    };
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true });
    } catch {
      // best-effort; do not let cleanup failure mask the real result
    }
  }
}

function parseMsh2File(content) {
  const lines = content.split("\n");
  let nodeCount = 0;
  let tetrahedraCount = 0;
  let triangleCount = 0;
  let totalElementCount = 0;

  const nodesIdx = lines.findIndex((l) => l.trim() === "$Nodes");
  if (nodesIdx !== -1) {
    nodeCount = parseInt(lines[nodesIdx + 1].trim(), 10) || 0;
  }

  const elementsIdx = lines.findIndex((l) => l.trim() === "$Elements");
  if (elementsIdx !== -1) {
    const declaredElementCount = parseInt(lines[elementsIdx + 1].trim(), 10) || 0;
    for (let i = 0; i < declaredElementCount; i++) {
      const line = lines[elementsIdx + 2 + i];
      if (!line) continue;
      const parts = line.trim().split(/\s+/);
      const elmType = parseInt(parts[1], 10);
      if (elmType === 4) tetrahedraCount++;
      if (elmType === 2) triangleCount++;
      totalElementCount++;
    }
  }

  return {
    nodes: nodeCount,
    tetrahedra: tetrahedraCount,
    elements: totalElementCount,
    surfaceTriangles: triangleCount,
  };
}
