/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * CAD Domain — Shared Types
 *
 * Sprint 2 / Task 4 (Technical Debt Resolution) deliverable. `CadModelData`
 * was previously defined inside `CadWorkspace.tsx` and imported back into
 * it by three sibling files (`EngineeringImportValidationTab.tsx`,
 * `GeometryRecognitionWorkspace.tsx`, `GeometryValidationWorkspace.tsx`),
 * creating a circular import between `CadWorkspace.tsx` and each of them.
 *
 * This is a pure, verbatim relocation of one interface — no field was
 * added, removed, or changed. `CadWorkspace.tsx` now imports it from here
 * like every other consumer, breaking the cycle for all four files at once.
 */

export interface CadModelData {
  id: string;
  fileName: string;
  fileSize: string;
  format: string;
  units: "mm" | "in";
  creationSoftware: string;
  assignedMaterial: string;
  densityGcm3: number;
  massKg: number;
  volumeCm3: number;
  surfaceAreaCm2: number;
  boundingBoxMm: { x: number; y: number; z: number };
  bodiesCount: number;
  facesCount: number;
  edgesCount: number;
  targetApplication: string;
  designOperatingTempC: number;
  designYieldTargetMpa: number;
  designMaxStressMpa: number;
  fatigueCyclicTarget: string;
  complexityScore: string;
}
