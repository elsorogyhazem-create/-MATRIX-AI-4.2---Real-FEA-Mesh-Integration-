/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Engineering Geometry Model — Public Interface
 *
 * Sprint 4 / Task 2 (CAD Geometry Kernel) deliverable.
 */

export { GeometryNode } from "./GeometryNode";
export { CADDocument } from "./CADDocument";
export { Assembly } from "./Assembly";
export { Part } from "./Part";
export { Body } from "./Body";
export { Face } from "./Face";
export { Edge } from "./Edge";
export { Vertex } from "./Vertex";
export { GeometryRepository } from "./GeometryRepository";
export type { GeometryNodeType, GeometryReference } from "./geometryTypes";
export { generateNodeId } from "./geometryTypes";
export { buildGeometryDocumentFromStepImport } from "./stepToGeometryModel";
