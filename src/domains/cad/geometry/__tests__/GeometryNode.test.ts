/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * GeometryNode metadata store — Tests
 *
 * Sprint 4 / Task 2 deliverable. Verifies the extensibility mechanism the
 * mission specifically requires: every node must be able to later receive
 * Material, Mass, Simulation Results, etc. WITHOUT modifying the geometry
 * classes. These tests simulate exactly that — future subsystems attaching
 * data via generic keys — using only the classes as built in this task.
 */

import { describe, it, expect } from "vitest";
import { Body } from "../Body";

describe("GeometryNode metadata extensibility", () => {
  it("allows attaching data a future subsystem needs, without any class change", () => {
    const body = new Body("Bracket Body");

    // Simulate future subsystems attaching their own data, exactly as the
    // mission requires — no Body/GeometryNode class modification needed.
    body.setMetadata("materials.assignedMaterialId", "MAT-000001");
    body.setMetadata("materials.massKg", 2.35);
    body.setMetadata("materials.densityGcm3", 4.43);
    body.setMetadata("simulation.feaMaxStressMpa", 812.4);
    body.setMetadata("ai.confidenceScore", 0.91);

    expect(body.getMetadata("materials.assignedMaterialId")).toBe("MAT-000001");
    expect(body.getMetadata<number>("materials.massKg")).toBe(2.35);
    expect(body.getMetadata<number>("simulation.feaMaxStressMpa")).toBe(812.4);
    expect(body.getMetadata<number>("ai.confidenceScore")).toBe(0.91);
  });

  it("hasMetadata correctly distinguishes set from unset keys", () => {
    const body = new Body("Body");
    expect(body.hasMetadata("materials.assignedMaterialId")).toBe(false);
    body.setMetadata("materials.assignedMaterialId", "MAT-000005");
    expect(body.hasMetadata("materials.assignedMaterialId")).toBe(true);
  });

  it("getMetadata returns undefined for a key that was never set", () => {
    const body = new Body("Body");
    expect(body.getMetadata("nonexistent.key")).toBeUndefined();
  });

  it("deleteMetadata removes a previously-set key", () => {
    const body = new Body("Body");
    body.setMetadata("simulation.feaResult", { stress: 100 });
    expect(body.deleteMetadata("simulation.feaResult")).toBe(true);
    expect(body.hasMetadata("simulation.feaResult")).toBe(false);
    expect(body.deleteMetadata("simulation.feaResult")).toBe(false);
  });

  it("getMetadataKeys enumerates every key set on a node", () => {
    const body = new Body("Body");
    body.setMetadata("a.one", 1);
    body.setMetadata("b.two", 2);
    expect(body.getMetadataKeys().sort()).toEqual(["a.one", "b.two"]);
  });

  it("metadata is independent per node instance", () => {
    const bodyA = new Body("A");
    const bodyB = new Body("B");
    bodyA.setMetadata("materials.assignedMaterialId", "MAT-A");
    expect(bodyB.hasMetadata("materials.assignedMaterialId")).toBe(false);
  });
});
