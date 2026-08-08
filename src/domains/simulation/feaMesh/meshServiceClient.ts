/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Real Mesh Service Client (Phase 8).
 *
 * Makes a genuine HTTP request to the isolated Gmsh mesh service
 * (Phase 7C/7D). Never fabricates a response - a network failure,
 * unreachable service, or non-success HTTP status all produce a real,
 * honest UNAVAILABLE/FAILED result, never a synthetic mesh.
 *
 * The service URL is configurable - defaults to the real, local
 * development instance proven in Phase 7C/7D, since no real Cloud Run
 * deployment exists yet (Phase 7D's own disclosed conclusion).
 */

import type { RealMeshQuality } from "./feaMeshTypes";

export interface MeshServiceResponse {
  status: "success" | "error";
  generator: { name: string; available: boolean; version: string | null };
  mesh?: { status: string; nodes: number | null; tetrahedra: number | null; elements: number | null; surfaceTriangles: number | null };
  quality?: RealMeshQuality;
  execution?: { durationMs: number };
  errors: string[];
}

let testUrlOverride: string | null = null;

/** Test-only override - allows integration tests to point the client at
 *  a real, locally-spawned instance of the mesh service on a specific
 *  port, without relying on environment-variable injection tricks that
 *  don't reliably reach this module under Vitest's transform. Not used
 *  anywhere in real application code paths. */
export function __setMeshServiceUrlForTesting(url: string | null): void {
  testUrlOverride = url;
}

export function getMeshServiceUrl(): string {
  if (testUrlOverride) return testUrlOverride;
  const configured = typeof import.meta !== "undefined" ? (import.meta as any).env?.VITE_MESH_SERVICE_URL : undefined;
  return configured || "http://localhost:8081";
}

export async function requestRealMesh(
  stepFileBlob: Blob,
  fileName: string,
  settings: { minimumMeshSize?: number; maximumMeshSize?: number } = {}
): Promise<{ ok: true; data: MeshServiceResponse } | { ok: false; reason: string }> {
  const url = `${getMeshServiceUrl()}/api/mesh/generate`;

  try {
    const formData = new FormData();
    formData.append("file", stepFileBlob, fileName);
    if (settings.minimumMeshSize !== undefined) formData.append("minimumMeshSize", String(settings.minimumMeshSize));
    if (settings.maximumMeshSize !== undefined) formData.append("maximumMeshSize", String(settings.maximumMeshSize));

    const response = await fetch(url, { method: "POST", body: formData });
    const data = (await response.json()) as MeshServiceResponse;

    if (!response.ok) {
      return { ok: false, reason: data.errors?.join("; ") || `Mesh service returned HTTP ${response.status}.` };
    }
    return { ok: true, data };
  } catch (err) {
    return { ok: false, reason: `Could not reach the mesh service at ${url}: ${String((err as Error)?.message || err)}` };
  }
}

export async function checkMeshServiceHealth(): Promise<{ available: boolean; version: string | null; reason?: string }> {
  const url = `${getMeshServiceUrl()}/health`;
  try {
    const response = await fetch(url, { method: "GET" });
    if (!response.ok) return { available: false, version: null, reason: `Health check returned HTTP ${response.status}.` };
    const data = await response.json();
    return { available: !!data?.gmsh?.available, version: data?.gmsh?.version ?? null };
  } catch (err) {
    return { available: false, version: null, reason: `Could not reach the mesh service at ${url}: ${String((err as Error)?.message || err)}` };
  }
}
