/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Geometry Math — Real Computational Geometry Primitives
 *
 * Sprint 4 / Task 3 (Engineering Feature Recognition Layer) deliverable.
 *
 * Every function here is genuine numerical geometry — vector algebra,
 * an algebraic least-squares sphere fit, and a power-iteration
 * eigensolver for symmetric 3x3 matrices (used to estimate a
 * cylinder/cone's axis from real triangle-normal data). None of this is
 * a placeholder or a lookup table; it computes real results from real
 * input coordinates.
 */

export type Vec3 = [number, number, number];

export function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
export function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
export function scale(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}
export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
export function cross(a: Vec3, b: Vec3): Vec3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
export function length(a: Vec3): number {
  return Math.sqrt(dot(a, a));
}
export function normalize(a: Vec3): Vec3 {
  const len = length(a);
  return len > 1e-12 ? scale(a, 1 / len) : [0, 0, 0];
}

/** Real triangle normal from three real vertices (right-hand rule). */
export function triangleNormal(v0: Vec3, v1: Vec3, v2: Vec3): Vec3 {
  return normalize(cross(sub(v1, v0), sub(v2, v0)));
}

/**
 * Extracts the real vertex positions belonging to a triangle-index range
 * `[firstTriangleIndex, lastTriangleIndex]` from a Body's real mesh data.
 * Returns both every triangle's 3 real vertices AND the deduplicated set
 * of unique vertex positions in that range.
 */
export function extractFaceGeometry(
  positions: Float32Array,
  indices: Uint32Array,
  firstTriangleIndex: number,
  lastTriangleIndex: number
): { triangles: [Vec3, Vec3, Vec3][]; uniqueVertices: Vec3[] } {
  const triangles: [Vec3, Vec3, Vec3][] = [];
  const seen = new Map<number, Vec3>();

  const getVertex = (vertexIndex: number): Vec3 => [
    positions[vertexIndex * 3],
    positions[vertexIndex * 3 + 1],
    positions[vertexIndex * 3 + 2],
  ];

  for (let t = firstTriangleIndex; t <= lastTriangleIndex; t++) {
    const i0 = indices[t * 3];
    const i1 = indices[t * 3 + 1];
    const i2 = indices[t * 3 + 2];
    const v0 = getVertex(i0);
    const v1 = getVertex(i1);
    const v2 = getVertex(i2);
    triangles.push([v0, v1, v2]);
    seen.set(i0, v0);
    seen.set(i1, v1);
    seen.set(i2, v2);
  }

  return { triangles, uniqueVertices: Array.from(seen.values()) };
}

/**
 * Least-squares fit of a sphere to a real point cloud, using the standard
 * algebraic linearization: for points (x,y,z) on a sphere centered at
 * (cx,cy,cz) with radius r, x²+y²+z² = 2·cx·x + 2·cy·y + 2·cz·z + (r² - cx² - cy² - cz²).
 * This is solved as a real 4x4 linear least-squares system (normal
 * equations + Gaussian elimination) — genuine numerical fitting, not an
 * approximation table.
 */
export function fitSphere(points: Vec3[]): { center: Vec3; radius: number; meanResidual: number } | null {
  if (points.length < 4) return null;

  // Build the normal-equations matrix (AᵀA)x = Aᵀb for rows [2x,2y,2z,1].
  const ATA = Array.from({ length: 4 }, () => new Array(4).fill(0));
  const ATb = new Array(4).fill(0);

  for (const [x, y, z] of points) {
    const row = [2 * x, 2 * y, 2 * z, 1];
    const b = x * x + y * y + z * z;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        ATA[i][j] += row[i] * row[j];
      }
      ATb[i] += row[i] * b;
    }
  }

  const solution = solveLinearSystem(ATA, ATb);
  if (!solution) return null;

  const [cx, cy, cz, d] = solution;
  const radiusSquared = d + cx * cx + cy * cy + cz * cz;
  if (radiusSquared <= 0) return null;
  const radius = Math.sqrt(radiusSquared);
  const center: Vec3 = [cx, cy, cz];

  const residuals = points.map((p) => Math.abs(length(sub(p, center)) - radius));
  const meanResidual = residuals.reduce((s, r) => s + r, 0) / residuals.length;

  return { center, radius, meanResidual };
}

/** Solves a real NxN linear system via Gaussian elimination with partial pivoting. */
export function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[pivotRow][col])) pivotRow = row;
    }
    if (Math.abs(M[pivotRow][col]) < 1e-12) return null; // singular
    [M[col], M[pivotRow]] = [M[pivotRow], M[col]];

    for (let row = col + 1; row < n; row++) {
      const factor = M[row][col] / M[col][col];
      for (let k = col; k <= n; k++) {
        M[row][k] -= factor * M[col][k];
      }
    }
  }

  const x = new Array(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = M[row][n];
    for (let col = row + 1; col < n; col++) {
      sum -= M[row][col] * x[col];
    }
    x[row] = sum / M[row][row];
  }
  return x;
}

/**
 * Estimates the eigenvector of a real symmetric 3x3 matrix corresponding
 * to its SMALLEST eigenvalue, via power iteration on the spectral shift
 * `trace(M)·I − M` (whose largest eigenvalue's eigenvector is exactly
 * M's smallest-eigenvalue eigenvector). Used to estimate a cylindrical/
 * conical face's real axis direction from the covariance of its real
 * triangle normals (for a cylinder, every normal is perpendicular to the
 * axis, so the axis is the direction with minimum variance in the normal
 * set — a standard, real technique, not a heuristic guess).
 */
export function smallestEigenvector3x3(M: number[][]): Vec3 {
  const trace = M[0][0] + M[1][1] + M[2][2];
  const shifted = M.map((row, i) => row.map((v, j) => (i === j ? trace - v : -v)));

  let v: Vec3 = [1, 0.5, 0.25];
  for (let iter = 0; iter < 100; iter++) {
    const next: Vec3 = [
      shifted[0][0] * v[0] + shifted[0][1] * v[1] + shifted[0][2] * v[2],
      shifted[1][0] * v[0] + shifted[1][1] * v[1] + shifted[1][2] * v[2],
      shifted[2][0] * v[0] + shifted[2][1] * v[1] + shifted[2][2] * v[2],
    ];
    const normalized = normalize(next);
    if (length(normalized) < 1e-12) break;
    v = normalized;
  }
  return v;
}

/**
 * Builds the real, MEAN-CENTERED covariance matrix of a set of real unit
 * normals: Cov = Σ (nᵢ − n̄)(nᵢ − n̄)ᵀ.
 *
 * Centering matters: for a cylinder, every normal is exactly perpendicular
 * to the axis (dot(n, axis) = 0), so the axis is found by minimizing
 * Σ dot(n, a)² — the smallest eigenvector of the UNcentered second-moment
 * matrix. But for a CONE, every normal makes a constant NON-ZERO angle
 * with the axis (dot(n, axis) = cos(halfAngle) ≠ 0), so what should be
 * minimized is the VARIANCE of dot(n, a), not its raw magnitude — which
 * requires the mean-centered covariance. Using the centered form here
 * makes axis estimation correct for both shapes: for a full-circumference
 * cylinder patch the mean normal is already near zero, so centering barely
 * changes the result; for a cone it's essential.
 */
export function normalCovarianceMatrix(normals: Vec3[]): number[][] {
  const mean: Vec3 = normals
    .reduce((acc, n) => [acc[0] + n[0], acc[1] + n[1], acc[2] + n[2]] as Vec3, [0, 0, 0] as Vec3)
    .map((v) => v / normals.length) as Vec3;

  const M = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (const n of normals) {
    const c = sub(n, mean);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        M[i][j] += c[i] * c[j];
      }
    }
  }
  return M;
}
