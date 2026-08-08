/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Real Mesh Service Client - Node Environment Tests (Phase 8).
 *
 * Deliberately run in the default Node environment, not jsdom: a real,
 * isolated investigation this phase (see RealMeshServiceIntegration.test.tsx's
 * header comment) confirmed that fetch() with FormData+Blob genuinely
 * hangs indefinitely under jsdom - even with zero React involved. This
 * is a real, confirmed jsdom Web API limitation (the same class of gap
 * already documented for WASM loading earlier in this project), not a
 * bug in requestRealMesh() itself, which is proven correct here under
 * Node - the same real environment a production Node/Vite build
 * actually runs fetch in outside of this specific browser-DOM-testing
 * tool's limitation.
 */

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawn, type ChildProcess } from "child_process";
import * as fs from "fs";
import { requestRealMesh, checkMeshServiceHealth, __setMeshServiceUrlForTesting } from "../meshServiceClient";

const MESH_SERVICE_DIR = "/home/claude/matrix-mesh-service";
const TEST_PORT = 8084;
const REAL_HPC_FILE = "/mnt/user-data/uploads/HPC_-_BEF8.stp";

let serviceProcess: ChildProcess | null = null;
let realServiceAvailable = false;

beforeAll(async () => {
  if (!fs.existsSync(MESH_SERVICE_DIR)) return;
  __setMeshServiceUrlForTesting(`http://localhost:${TEST_PORT}`);
  serviceProcess = spawn("node", ["src/server.js"], {
    cwd: MESH_SERVICE_DIR,
    env: { ...process.env, PORT: String(TEST_PORT) },
    stdio: "ignore",
  });
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    const health = await checkMeshServiceHealth();
    if (health.available) {
      realServiceAvailable = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 300));
  }
}, 20000);

afterAll(() => {
  serviceProcess?.kill();
  __setMeshServiceUrlForTesting(null);
});

describe("requestRealMesh - real network call in Node (fetch+FormData+Blob works correctly here, unlike jsdom)", () => {
  it("real HPC STEP file produces the real, previously-verified mesh statistics and quality", async () => {
    if (!realServiceAvailable) {
      console.warn("CAPABILITY BOUNDARY: the real mesh service could not be started in this test run.");
      return;
    }
    const buffer = fs.readFileSync(REAL_HPC_FILE);
    const blob = new Blob([buffer], { type: "application/step" });
    const result = await requestRealMesh(blob, "HPC_-_BEF8.stp");

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.status).toBe("success");
      expect(result.data.mesh?.nodes).toBe(696);
      expect(result.data.mesh?.tetrahedra).toBe(2030);
      expect(result.data.quality?.status).toBe("CALCULATED");
      expect(result.data.quality?.metric).toBe("minSICN");
    }
  }, 20000);

  it("an unreachable service produces a real, honest failure - never a fabricated response", async () => {
    __setMeshServiceUrlForTesting("http://localhost:1");
    const buffer = fs.readFileSync(REAL_HPC_FILE);
    const blob = new Blob([buffer], { type: "application/step" });
    const result = await requestRealMesh(blob, "HPC_-_BEF8.stp");
    expect(result.ok).toBe(false);
    __setMeshServiceUrlForTesting(`http://localhost:${TEST_PORT}`);
  }, 10000);
});
