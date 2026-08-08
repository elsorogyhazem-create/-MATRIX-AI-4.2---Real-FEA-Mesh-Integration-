/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * GeometryNode — Engineering Geometry Model Base Class
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * Every object in the Engineering Geometry Model (CADDocument, Assembly,
 * Part, Body, Face, Edge, Vertex) extends this class. It provides the four
 * things every one of them needs identically:
 *
 *   1. A unique ID (generated once, at construction, never reused).
 *   2. Parent/children bookkeeping (the tree structure itself).
 *   3. A generic, open-ended metadata store.
 *   4. A `type` discriminant for safe narrowing without `instanceof` chains.
 *
 * WHY A GENERIC METADATA STORE (the key design decision of this task):
 * The mission requires that every node be able to LATER receive Material,
 * Mass, Density, Volume, Surface Area, Bounding Box, Manufacturing
 * Features, Simulation Results, and AI Evaluation data — WITHOUT modifying
 * the geometry classes when that happens. Hardcoding fields like
 * `material?: Material` directly onto `Body` would violate that
 * requirement immediately (adding the next attribute would mean editing
 * this file again). Instead, every node carries a `Map<string, unknown>`
 * that any future subsystem can write to and read from by a namespaced
 * key (e.g. `"materials.assignedMaterialId"`, `"simulation.feaResult"`),
 * with no change to this class or any subclass ever required. This is the
 * same pattern real CAD/PLM kernels use for extensible attributes on
 * geometry nodes.
 */

import { generateNodeId, type GeometryNodeType } from "./geometryTypes";

export abstract class GeometryNode {
  /** Genuinely unique, generated once at construction. Never reused, even
   *  if the node is later removed from a repository. */
  public readonly id: string;

  public readonly type: GeometryNodeType;

  public name: string;

  /** Null for a root node (a CADDocument with no parent). */
  private _parentId: string | null = null;

  /** Ordered list of child node IDs. Order is preserved because CAD
   *  assemblies are frequently order-sensitive (feature/body sequence). */
  private _childIds: string[] = [];

  /** The open-ended, future-proof attribute store described above. */
  private readonly _metadata = new Map<string, unknown>();

  protected constructor(type: GeometryNodeType, name: string) {
    this.id = generateNodeId(type);
    this.type = type;
    this.name = name;
  }

  // ---- Parent / child hierarchy -----------------------------------------

  get parentId(): string | null {
    return this._parentId;
  }

  /** Package-internal: only `GeometryRepository` should call this, so that
   *  the repository's index and a node's own bookkeeping never drift apart. */
  _setParentId(parentId: string | null): void {
    this._parentId = parentId;
  }

  get childIds(): readonly string[] {
    return this._childIds;
  }

  /** Package-internal: only `GeometryRepository` should call this. */
  _addChildId(childId: string): void {
    if (!this._childIds.includes(childId)) {
      this._childIds.push(childId);
    }
  }

  /** Package-internal: only `GeometryRepository` should call this. */
  _removeChildId(childId: string): void {
    this._childIds = this._childIds.filter((id) => id !== childId);
  }

  // ---- Extensible metadata -----------------------------------------------

  /**
   * Attach or overwrite a piece of metadata under a namespaced key.
   * Convention: `"<subsystem>.<attribute>"`, e.g. `"materials.assignedMaterialId"`,
   * `"simulation.feaMaxStressMpa"`, `"ai.confidenceScore"` — this keeps
   * future subsystems from colliding on generic key names.
   */
  setMetadata<T = unknown>(key: string, value: T): void {
    this._metadata.set(key, value);
  }

  getMetadata<T = unknown>(key: string): T | undefined {
    return this._metadata.get(key) as T | undefined;
  }

  hasMetadata(key: string): boolean {
    return this._metadata.has(key);
  }

  deleteMetadata(key: string): boolean {
    return this._metadata.delete(key);
  }

  /** Returns every metadata key currently set — useful for debugging/export
   *  tooling and for future Report Generation to enumerate what's known
   *  about a node without needing to guess key names in advance. */
  getMetadataKeys(): string[] {
    return Array.from(this._metadata.keys());
  }
}
