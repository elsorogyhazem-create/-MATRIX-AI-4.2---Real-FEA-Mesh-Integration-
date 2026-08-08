#!/usr/bin/env python3
"""
Real Mesh Quality Extraction - uses Gmsh's own documented Python API
(gmsh.model.mesh.getElementQualities), never parses free-text console
output, never fabricates a value.

Metric used: minSICN (minimum Signed Inverse Condition Number).

Definition: for each element, SICN is the inverse of the condition
number of the Jacobian matrix of the affine map from the ideal
(equilateral) reference element to the actual element, signed.
  - 1.0  = a perfect, ideal-shaped element
  - 0.0  = a fully degenerate (zero-volume) element
  - < 0  = an inverted (invalid) element
This is Gmsh's own real, documented, standard quality measure - it is
NOT the same thing as "aspect ratio" or a raw Jacobian determinant, and
is not labeled as either.

Usage: python3 extract_quality.py <path-to-.msh-file>
Outputs a single line of JSON to stdout.
"""
import sys
import json

def main():
    if len(sys.argv) != 2:
        print(json.dumps({"status": "FAILED", "reason": "Usage: extract_quality.py <mesh.msh>"}))
        sys.exit(1)

    mesh_path = sys.argv[1]

    try:
        import gmsh
    except ImportError as e:
        print(json.dumps({"status": "NOT_AVAILABLE", "reason": f"Gmsh Python API not installed: {e}"}))
        sys.exit(0)

    try:
        gmsh.initialize()
        gmsh.option.setNumber("General.Terminal", 0)  # suppress console noise - we read structured API results only
        gmsh.open(mesh_path)

        elem_types, elem_tags, _node_tags = gmsh.model.mesh.getElements(dim=3)

        TET_TYPE = 4  # real Gmsh element-type code for a 4-node (linear) tetrahedron
        tet_tags = []
        for et, tags in zip(elem_types, elem_tags):
            if et == TET_TYPE:
                tet_tags.extend(tags.tolist())

        if len(tet_tags) == 0:
            print(json.dumps({
                "status": "NOT_AVAILABLE",
                "reason": "No real 4-node tetrahedral elements (dim=3, type=4) were found in the mesh - quality cannot be computed for a mesh with no volume elements."
            }))
            gmsh.finalize()
            sys.exit(0)

        qualities = gmsh.model.mesh.getElementQualities(tet_tags, "minSICN")
        qualities = list(qualities)

        invalid_count = sum(1 for q in qualities if q <= 0)

        result = {
            "status": "CALCULATED",
            "metric": "minSICN",
            "metricDefinition": "Minimum Signed Inverse Condition Number (Gmsh's own documented quality measure): 1.0 = ideal element, 0 = degenerate, negative = inverted/invalid.",
            "elementCount": len(qualities),
            "minimum": min(qualities),
            "maximum": max(qualities),
            "average": sum(qualities) / len(qualities),
            "invalidElements": invalid_count,
        }
        print(json.dumps(result))
        gmsh.finalize()
    except Exception as e:
        print(json.dumps({"status": "FAILED", "reason": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    main()
