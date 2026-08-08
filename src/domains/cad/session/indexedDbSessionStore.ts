/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * indexedDbSessionStore
 *
 * Real, persistent browser storage for the Active Engineering Session,
 * using IndexedDB (not localStorage - a real STEP file Blob can be
 * several MB, well beyond what localStorage is meant to hold; and not
 * sessionStorage, since that is cleared when the browser/tab closes,
 * which is exactly the persistence gap this module exists to close).
 *
 * DESIGN: rather than attempting to serialize the entire
 * GeometryRepository object graph (class instances, Float32Array/
 * Uint32Array, Maps - not natively JSON-safe, and would create a
 * version-skew risk if the geometry model classes ever change), this
 * store persists the real SOURCE the geometry was derived from (the
 * actual uploaded file Blob, or which preset was selected) plus the
 * authoritative modelId/fileName/timestamp. On restore, the real,
 * already-tested parsing pipeline (importStepFile / buildPresetGeometry)
 * re-derives the exact same GeometryRepository from that source - reusing
 * proven code instead of inventing a second, parallel serialization
 * format for the geometry graph.
 *
 * SAFE STORAGE (Part 20): every operation is wrapped so that a missing/
 * unavailable IndexedDB, a quota error, or a corrupted record never
 * throws out to the caller or crashes the app - callers always get a
 * clean success/failure result and fall back to in-memory-only state.
 */

const DB_NAME = "matrix_ai_engineering_session";
const DB_VERSION = 1;
const STORE_NAME = "active_session";
const ACTIVE_SESSION_KEY = "current";

export interface PersistedSessionRecord {
  modelId: string;
  fileName: string;
  uploadedAt: string;
  source:
    | { type: "step"; fileBlob: Blob }
    | { type: "preset"; presetId: string };
  /** Phase 3: the workflow's completed-steps snapshot for this exact
   *  modelId, persisted alongside the model itself (Part 18) so a
   *  refresh/restart restores both together, never independently. */
  completedWorkflowSteps?: string[];
  /** Phase 1: the Engineering Interview snapshot for this exact modelId,
   *  persisted alongside the model (Section 14) so it survives a
   *  refresh/restart together with everything else, never independently. */
  engineeringInterview?: unknown;
  /** Phase 2: the AI Engineering Setup snapshot for this exact modelId,
   *  persisted alongside everything else so it survives a refresh/
   *  restart together, never independently. */
  engineeringSetup?: unknown;
  /** Phase 4: the FEA Model Definition snapshot for this exact modelId. */
  feaModelDefinition?: unknown;
  /** Phase 6: the real mesh generation state (always the honest
   *  UNAVAILABLE capability boundary in this codebase). */
  feaMesh?: unknown;
}

function openDb(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === "undefined") {
      resolve(null);
      return;
    }
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveActiveSession(record: PersistedSessionRecord): Promise<boolean> {
  try {
    const db = await openDb();
    if (!db) return false;
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).put(record, ACTIVE_SESSION_KEY);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
        tx.onabort = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  } catch {
    return false;
  }
}

export async function loadActiveSession(): Promise<PersistedSessionRecord | null> {
  try {
    const db = await openDb();
    if (!db) return null;
    return await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readonly");
        const request = tx.objectStore(STORE_NAME).get(ACTIVE_SESSION_KEY);
        request.onsuccess = () => {
          const result = request.result;
          if (
            result &&
            typeof result.modelId === "string" &&
            typeof result.fileName === "string" &&
            result.source &&
            (result.source.type === "step" || result.source.type === "preset")
          ) {
            resolve(result as PersistedSessionRecord);
          } else {
            resolve(null);
          }
        };
        request.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  } catch {
    return null;
  }
}

export async function clearActiveSession(): Promise<void> {
  try {
    const db = await openDb();
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).delete(ACTIVE_SESSION_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {
    // no-op - clearing is best-effort
  }
}
