/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * GeometryRepository — the single source of truth for geometry inside MATRIX AI.
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 *
 * Every geometry node (of every type) that exists anywhere in the running
 * application must be added through this repository. It is the only
 * component permitted to mutate a node's parent/child bookkeeping
 * (`_setParentId`/`_addChildId`/`_removeChildId` are intentionally
 * underscore-prefixed "package-internal" methods on `GeometryNode` for
 * exactly this reason) — this guarantees the tree structure can never
 * drift out of sync with itself.
 *
 * Responsibilities (per the task's required capability list):
 *   - Loading:    `addDocument` / `addNode`
 *   - Indexing:   automatic, by ID and by type, on every `addNode` call
 *   - Searching:  `search(predicate)`
 *   - Traversing: `traverse(rootId, visitor)`
 *   - Selecting:  `select(id)` (an explicit alias for `getNode`, since
 *                 "selection" is a distinct CAD-UI concept from raw lookup,
 *                 even though the implementation is currently identical —
 *                 kept separate so a future selection-state feature, e.g.
 *                 highlighting, can extend `select` without touching `getNode`)
 *   - Retrieving: `getNode`, `getChildren`, `getParent`, `getAllByType`
 */

import { GeometryNode } from "./GeometryNode";
import type { GeometryNodeType } from "./geometryTypes";

export class GeometryRepository {
  private readonly nodesById = new Map<string, GeometryNode>();
  private readonly idsByType = new Map<GeometryNodeType, Set<string>>();

  // ---- Loading / indexing -------------------------------------------------

  /**
   * Adds a single node to the repository and, if a parent is given, links
   * it into that parent's children — updating both sides of the
   * relationship consistently. This is the only way a node's parent/child
   * bookkeeping should ever be modified.
   */
  addNode(node: GeometryNode, parentId: string | null = null): void {
    if (this.nodesById.has(node.id)) {
      throw new Error(`GeometryRepository: a node with id "${node.id}" already exists.`);
    }
    if (parentId !== null && !this.nodesById.has(parentId)) {
      throw new Error(
        `GeometryRepository: cannot add node "${node.id}" under unknown parent "${parentId}".`
      );
    }

    this.nodesById.set(node.id, node);

    if (!this.idsByType.has(node.type)) {
      this.idsByType.set(node.type, new Set());
    }
    this.idsByType.get(node.type)!.add(node.id);

    node._setParentId(parentId);
    if (parentId !== null) {
      this.nodesById.get(parentId)!._addChildId(node.id);
    }
  }

  /** Removes a node and detaches it from its parent. Does NOT recursively
   *  remove children — callers must decide how to handle orphaned
   *  subtrees, since "delete the whole subtree" vs. "re-parent children"
   *  are both legitimate real-world CAD-editing operations. */
  removeNode(id: string): void {
    const node = this.nodesById.get(id);
    if (!node) return;

    if (node.parentId !== null) {
      this.nodesById.get(node.parentId)?._removeChildId(id);
    }
    this.idsByType.get(node.type)?.delete(id);
    this.nodesById.delete(id);
  }

  // ---- Retrieving ----------------------------------------------------------

  getNode(id: string): GeometryNode | undefined {
    return this.nodesById.get(id);
  }

  /** See class-level doc comment for why this is a distinct method from `getNode`. */
  select(id: string): GeometryNode | undefined {
    return this.getNode(id);
  }

  getParent(id: string): GeometryNode | undefined {
    const node = this.nodesById.get(id);
    if (!node || node.parentId === null) return undefined;
    return this.nodesById.get(node.parentId);
  }

  getChildren(id: string): GeometryNode[] {
    const node = this.nodesById.get(id);
    if (!node) return [];
    return node.childIds
      .map((childId) => this.nodesById.get(childId))
      .filter((n): n is GeometryNode => n !== undefined);
  }

  getAllByType(type: GeometryNodeType): GeometryNode[] {
    const ids = this.idsByType.get(type);
    if (!ids) return [];
    return Array.from(ids)
      .map((id) => this.nodesById.get(id))
      .filter((n): n is GeometryNode => n !== undefined);
  }

  getAllNodes(): GeometryNode[] {
    return Array.from(this.nodesById.values());
  }

  size(): number {
    return this.nodesById.size;
  }

  // ---- Searching -------------------------------------------------------

  search(predicate: (node: GeometryNode) => boolean): GeometryNode[] {
    return this.getAllNodes().filter(predicate);
  }

  // ---- Traversing --------------------------------------------------------

  /**
   * Depth-first traversal starting at `rootId`, calling `visitor` for the
   * root and every descendant. Returns silently (visits nothing) if
   * `rootId` doesn't exist, rather than throwing — traversal is a read
   * operation and an unknown root is more often a caller bug to be
   * surfaced by an empty result than a fatal condition.
   */
  traverse(rootId: string, visitor: (node: GeometryNode, depth: number) => void): void {
    const root = this.nodesById.get(rootId);
    if (!root) return;

    const visit = (node: GeometryNode, depth: number) => {
      visitor(node, depth);
      for (const childId of node.childIds) {
        const child = this.nodesById.get(childId);
        if (child) visit(child, depth + 1);
      }
    };
    visit(root, 0);
  }

  // ---- Lifecycle -----------------------------------------------------------

  /** Removes every node from the repository. Intended for test isolation
   *  and for explicitly starting a new document import from a clean state. */
  clear(): void {
    this.nodesById.clear();
    this.idsByType.clear();
  }
}
