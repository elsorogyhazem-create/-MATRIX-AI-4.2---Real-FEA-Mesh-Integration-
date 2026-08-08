/**
 * MATRIX AI Mesh Service - Proof of Concept
 *
 * COMPLETELY ISOLATED from the main MATRIX AI application. Does not
 * import, reference, or modify EngineeringSessionContext, IndexedDB,
 * the workflow state machine, or any existing frontend code.
 */

import express from "express";
import multer from "multer";
import fs from "fs";
import os from "os";
import path from "path";
import { checkGmshAvailability, generateRealMesh } from "./gmshEngine.js";

const app = express();
const PORT = Number(process.env.PORT) || 8081;

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".stp", ".step"]);

const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error(`Unsupported file extension: ${ext}. Only .stp/.step files are accepted.`));
    }
    cb(null, true);
  },
});

app.use(express.json());

app.get("/health", async (_req, res) => {
  const gmsh = await checkGmshAvailability();
  res.json({
    service: "MATRIX AI Mesh Service (POC - isolated, not connected to main app)",
    status: "ok",
    gmsh: {
      available: gmsh.available,
      version: gmsh.version,
      reason: gmsh.available ? undefined : gmsh.reason,
    },
    runtime: {
      node: process.version,
      platform: process.platform,
    },
  });
});

app.post("/api/mesh/generate", upload.single("file"), async (req, res) => {
  const startTime = Date.now();

  const gmsh = await checkGmshAvailability();
  if (!gmsh.available) {
    return res.status(503).json({
      status: "error",
      generator: { name: "Gmsh", available: false, version: null },
      errors: [`Gmsh is not available in this environment: ${gmsh.reason}`],
    });
  }

  if (!req.file) {
    return res.status(400).json({ status: "error", errors: ["No file uploaded. Expected multipart/form-data field 'file'."] });
  }

  const safeTempPath = req.file.path;

  try {
    const meshSettings = {
      minimumMeshSize: req.body.minimumMeshSize ? Number(req.body.minimumMeshSize) : undefined,
      maximumMeshSize: req.body.maximumMeshSize ? Number(req.body.maximumMeshSize) : undefined,
    };

    const result = await generateRealMesh(safeTempPath, meshSettings);

    const response = {
      status: result.status === "GENERATED" ? "success" : "error",
      generator: { name: "Gmsh", available: true, version: gmsh.version },
      input: { filename: path.basename(req.file.originalname), format: "STEP" },
      mesh: {
        status: result.status,
        nodes: result.nodes ?? null,
        tetrahedra: result.tetrahedra ?? null,
        elements: result.elements ?? null,
        surfaceTriangles: result.surfaceTriangles ?? null,
      },
      quality: result.quality ?? { status: "NOT_AVAILABLE", minimum: null, maximum: null, average: null, invalidElements: null },
      execution: { durationMs: result.durationMs ?? Date.now() - startTime },
      errors: result.errors ?? [],
    };

    res.status(result.status === "GENERATED" ? 200 : 500).json(response);
  } finally {
    fs.unlink(safeTempPath, () => {});
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`MATRIX AI Mesh Service (POC) listening on http://0.0.0.0:${PORT}`);
});

// Real, explicit error handler - must be registered last. Prevents
// Express's default behavior of returning a raw stack trace (which
// would leak internal file paths) to the client on any upload/multer
// error or unhandled exception in a route.
app.use((err, _req, res, _next) => {
  console.error("Mesh service error:", err.message);
  res.status(400).json({
    status: "error",
    errors: [err.message || "An unexpected error occurred while processing the request."],
  });
});
