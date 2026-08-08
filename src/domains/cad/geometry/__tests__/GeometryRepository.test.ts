/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * GeometryRepository — Tests
 *
 * Sprint 4 / Task 2 deliverable.
 */

import { describe, it, expect, beforeEach } from "vitest";
import { GeometryRepository } from "../GeometryRepository";
import { CADDocument } from "../CADDocument";
import { Assembly } from "../Assembly";
import { Part } from "../Part";
import { Body } from "../Body";

describe("GeometryRepository", () => {
  let repo: GeometryRepository;
  let doc: CADDocument;
  let assembly: Assembly;

  beforeEach(() => {
    repo = new GeometryRepository();
    doc = new CADDocument("test.step", "STEP");
    repo.addNode(doc, null);
    assembly = new Assembly("Assembly 1");
    repo.addNode(assembly, doc.id);
  });

  it("stores and retrieves a node by ID", () => {
    expect(repo.getNode(doc.id)).toBe(doc);
    expect(repo.select(assembly.id)).toBe(assembly);
  });

  it("returns undefined for an unknown ID rather than throwing", () => {
    expect(repo.getNode("does-not-exist")).toBeUndefined();
  });

  it("throws when adding a node under a nonexistent parent", () => {
    const part = new Part("Orphan Part");
    expect(() => repo.addNode(part, "nonexistent-parent-id")).toThrow();
  });

  it("throws when adding a node whose ID already exists", () => {
    expect(() => repo.addNode(doc, null)).toThrow();
  });

  it("correctly maintains parent/child relationships on both sides", () => {
    expect(repo.getParent(assembly.id)).toBe(doc);
    expect(repo.getChildren(doc.id)).toEqual([assembly]);
    expect(assembly.parentId).toBe(doc.id);
    expect(doc.childIds).toContain(assembly.id);
  });

  it("root node has a null parent", () => {
    expect(repo.getParent(doc.id)).toBeUndefined();
    expect(doc.parentId).toBeNull();
  });

  it("indexes nodes by type for fast retrieval", () => {
    const part1 = new Part("Part 1");
    const part2 = new Part("Part 2");
    repo.addNode(part1, assembly.id);
    repo.addNode(part2, assembly.id);

    const parts = repo.getAllByType("Part");
    expect(parts).toHaveLength(2);
    expect(parts).toEqual(expect.arrayContaining([part1, part2]));
    expect(repo.getAllByType("Body")).toEqual([]);
  });

  it("search() finds nodes matching an arbitrary predicate", () => {
    const part1 = new Part("Bracket");
    const part2 = new Part("Housing");
    repo.addNode(part1, assembly.id);
    repo.addNode(part2, assembly.id);

    const results = repo.search((node) => node.name === "Bracket");
    expect(results).toEqual([part1]);
  });

  it("traverse() visits every descendant in depth-first order with correct depths", () => {
    const part = new Part("Part 1");
    repo.addNode(part, assembly.id);
    const body = new Body("Body 1");
    repo.addNode(body, part.id);

    const visited: { id: string; depth: number }[] = [];
    repo.traverse(doc.id, (node, depth) => visited.push({ id: node.id, depth }));

    expect(visited.map((v) => v.id)).toEqual([doc.id, assembly.id, part.id, body.id]);
    expect(visited.map((v) => v.depth)).toEqual([0, 1, 2, 3]);
  });

  it("traverse() on an unknown root visits nothing, without throwing", () => {
    const visited: string[] = [];
    expect(() => repo.traverse("unknown", (n) => visited.push(n.id))).not.toThrow();
    expect(visited).toEqual([]);
  });

  it("removeNode() detaches the node from its parent and type index", () => {
    const part = new Part("To Remove");
    repo.addNode(part, assembly.id);
    repo.removeNode(part.id);

    expect(repo.getNode(part.id)).toBeUndefined();
    expect(repo.getChildren(assembly.id)).toEqual([]);
    expect(repo.getAllByType("Part")).toEqual([]);
  });

  it("size() reflects the total number of nodes added", () => {
    expect(repo.size()).toBe(2); // doc + assembly from beforeEach
    repo.addNode(new Part("P"), assembly.id);
    expect(repo.size()).toBe(3);
  });

  it("clear() empties the repository entirely", () => {
    repo.clear();
    expect(repo.size()).toBe(0);
    expect(repo.getNode(doc.id)).toBeUndefined();
  });

  it("every node created has a genuinely unique ID, even across many nodes", () => {
    const ids = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const part = new Part(`Part ${i}`);
      repo.addNode(part, assembly.id);
      ids.add(part.id);
    }
    expect(ids.size).toBe(500);
  });
});
