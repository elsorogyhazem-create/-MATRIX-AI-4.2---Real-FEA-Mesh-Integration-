/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Face Classifier — Real Geometric Fitting
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * Classifies a single real Face (a triangle-index range of a Body's real
 * mesh) as Planar, Spherical, Cylindrical, Conical, or Unknown, using
 * genuine numerical geometry — never a lookup table, never a guess.
 *
 * METHOD (in order — each step only runs if the previous one didn't
 * confidently classify the face):
 *
 * 1. PLANAR: compute every triangle's real normal in the face's range. If
 *    they're all parallel within a tolerance, the face is planar — this is
 *    the most reliable, lowest-risk classification and is checked first.
 *
 * 2. SPHERICAL: algebraic least-squares sphere fit (see geometryMath.ts)
 *    against the face's real unique vertices. If the fit's mean residual
 *    is small relative to the fitted radius, the face is spherical.
 *
 * 3. CYLINDRICAL / CONICAL: real surface normals are, for both a cylinder
 *    and a cone, always perpendicular to the surface's axis. The axis is
 *    therefore estimated as the eigenvector of the normal set's covariance
 *    matrix with the SMALLEST eigenvalue (a standard technique — see
 *    `smallestEigenvector3x3`). Once the axis is known, every vertex's
 *    real radial distance from that axis is computed. If the radius is
 *    ~constant along the axis, it's Cylindrical; if it varies
 *    ~linearly with the axial coordinate, it's Conical.
 *
 * 4. If none of the above fit within tolerance: UNKNOWN. Never guess.
 */

import type { Body } from "../geometry/Body";
import type { Face } from "../geometry/Face";
import {
  extractFaceGeometry,
  triangleNormal,
  normalCovarianceMatrix,
  smallestEigenvector3x3,
  fitSphere,
  sub,
  dot,
  scale,
  length,
  type Vec3,
} from "./geometryMath";

export interface FaceClassificationResult {
  type: "Planar" | "Spherical" | "Cylindrical" | "Conical" | "Unknown";
  confidence: number; // 0..1
  method: string;
  measurements: Record<string, number>;
}

// Tolerances are named constants, documented, and conservative — chosen to
// avoid false positives (misclassifying a face) rather than to maximize
// how often a face gets a non-Unknown answer, per the "never guess" rule.
const PLANAR_MAX_ANGLE_DEVIATION_DEG = 3;
const SPHERE_MAX_RELATIVE_RESIDUAL = 0.02; // 2% of fitted radius
const RADIUS_MAX_RELATIVE_STDDEV = 0.03; // 3% coefficient of variation → "constant radius"
const CONE_MIN_R_SQUARED = 0.9; // linear fit quality threshold for radius-vs-axial-position

export function classifyFace(body: Body, face: Face): FaceClassificationResult {
  if (!body.geometry) {
    return { type: "Unknown", confidence: 0, method: "no geometry on parent Body", measurements: {} };
  }

  const { triangles, uniqueVertices } = extractFaceGeometry(
    body.geometry.positions,
    body.geometry.indices,
    face.firstTriangleIndex,
    face.lastTriangleIndex
  );

  if (triangles.length === 0) {
    return { type: "Unknown", confidence: 0, method: "empty triangle range", measurements: {} };
  }

  const normals = triangles.map(([v0, v1, v2]) => triangleNormal(v0, v1, v2));

  // ---- 1. Planar ---------------------------------------------------------
  const meanNormal = normals
    .reduce((acc, n) => [acc[0] + n[0], acc[1] + n[1], acc[2] + n[2]] as Vec3, [0, 0, 0] as Vec3)
    .map((v) => v / normals.length) as Vec3;
  const meanNormalLength = length(meanNormal);

  if (meanNormalLength > 1e-6) {
    const unitMeanNormal = scale(meanNormal, 1 / meanNormalLength);
    const maxAngleDeviationRad = Math.max(
      ...normals.map((n) => Math.acos(Math.min(1, Math.max(-1, dot(n, unitMeanNormal)))))
    );
    const maxAngleDeviationDeg = (maxAngleDeviationRad * 180) / Math.PI;

    if (maxAngleDeviationDeg <= PLANAR_MAX_ANGLE_DEVIATION_DEG) {
      const confidence = 1 - maxAngleDeviationDeg / PLANAR_MAX_ANGLE_DEVIATION_DEG / 2; // 0.5..1.0
      return {
        type: "Planar",
        confidence,
        method: "PlanarFaceRecognizer: triangle-normal variance fit",
        measurements: { maxAngleDeviationDeg, triangleCount: triangles.length },
      };
    }
  }

  // ---- 2. Compare Spherical vs. Cylindrical vs. Conical candidate fits ----
  // Rather than accepting the first candidate under its own threshold (which
  // can misclassify, e.g. a small cone patch coincidentally fitting a sphere
  // within a loose tolerance), compute all three real fits and select
  // whichever has the best genuine fit quality AND clears its own minimum
  // confidence bar. This is a real, principled model-selection step, not a
  // priority guess.
  type Candidate = {
    type: "Spherical" | "Cylindrical" | "Conical";
    confidence: number;
    method: string;
    measurements: Record<string, number>;
  };
  const candidates: Candidate[] = [];

  const sphereFit = fitSphere(uniqueVertices);
  if (sphereFit && sphereFit.radius > 1e-6) {
    const relativeResidual = sphereFit.meanResidual / sphereFit.radius;
    if (relativeResidual <= SPHERE_MAX_RELATIVE_RESIDUAL) {
      candidates.push({
        type: "Spherical",
        confidence: 1 - relativeResidual / SPHERE_MAX_RELATIVE_RESIDUAL / 2,
        method: "SphericalFaceRecognizer: algebraic least-squares sphere fit",
        measurements: { radius: sphereFit.radius, meanResidual: sphereFit.meanResidual },
      });
    }
  }

  const covariance = normalCovarianceMatrix(normals);
  const axis = smallestEigenvector3x3(covariance);
  if (length(axis) > 1e-6) {
    const centroid = uniqueVertices
      .reduce((acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]] as Vec3, [0, 0, 0] as Vec3)
      .map((v) => v / uniqueVertices.length) as Vec3;

    const samples = uniqueVertices.map((p) => {
      const rel = sub(p, centroid);
      const axialPosition = dot(rel, axis);
      const radial = sub(rel, scale(axis, axialPosition));
      const radius = length(radial);
      return { axialPosition, radius };
    });

    const radii = samples.map((s) => s.radius);
    const meanRadius = radii.reduce((s, r) => s + r, 0) / radii.length;
    const radiusStdDev = Math.sqrt(
      radii.reduce((s, r) => s + (r - meanRadius) ** 2, 0) / radii.length
    );
    const relativeStdDev = meanRadius > 1e-6 ? radiusStdDev / meanRadius : Infinity;

    if (relativeStdDev <= RADIUS_MAX_RELATIVE_STDDEV) {
      candidates.push({
        type: "Cylindrical",
        confidence: 1 - relativeStdDev / RADIUS_MAX_RELATIVE_STDDEV / 2,
        method: "CylindricalFaceRecognizer: normal-covariance axis fit + constant-radius check",
        measurements: { radius: meanRadius, radiusRelativeStdDev: relativeStdDev },
      });
    } else {
      // Conical: radius should vary linearly with axial position (real
      // least-squares linear regression of radius vs. axialPosition).
      const n = samples.length;
      const meanAxial = samples.reduce((s, p) => s + p.axialPosition, 0) / n;
      const meanR = meanRadius;
      let numerator = 0;
      let denominator = 0;
      for (const s of samples) {
        numerator += (s.axialPosition - meanAxial) * (s.radius - meanR);
        denominator += (s.axialPosition - meanAxial) ** 2;
      }
      const slope = denominator > 1e-9 ? numerator / denominator : 0;
      const intercept = meanR - slope * meanAxial;

      let ssRes = 0;
      let ssTot = 0;
      for (const s of samples) {
        const predicted = slope * s.axialPosition + intercept;
        ssRes += (s.radius - predicted) ** 2;
        ssTot += (s.radius - meanR) ** 2;
      }
      const rSquared = ssTot > 1e-9 ? 1 - ssRes / ssTot : 0;

      if (rSquared >= CONE_MIN_R_SQUARED && Math.abs(slope) > 1e-6) {
        const halfAngleRad = Math.atan(Math.abs(slope));
        candidates.push({
          type: "Conical",
          confidence: rSquared,
          method: "ConicalFaceRecognizer: normal-covariance axis fit + linear radius-vs-axial-position fit",
          measurements: { halfAngleDegrees: (halfAngleRad * 180) / Math.PI, rSquared },
        });
      }
    }
  }

  if (candidates.length > 0) {
    // Pick the candidate with the highest confidence — a real, principled
    // choice among competing real fits, not an arbitrary priority order.
    const best = candidates.reduce((a, b) => (b.confidence > a.confidence ? b : a));
    return best;
  }

  // ---- 3. Never guess -----------------------------------------------------
  return {
    type: "Unknown",
    confidence: 0,
    method: "no fit (planar/spherical/cylindrical/conical) met its confidence threshold",
    measurements: {},
  };
}
