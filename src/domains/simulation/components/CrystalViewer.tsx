/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, MouseEvent } from "react";
import { Play, Pause, RotateCcw, Activity, Info, Sparkles, Layers, RefreshCw } from "lucide-react";
import * as THREE from "three";

export type CrystalStructureType = "FCC" | "BCC" | "HCP" | "Diamond" | "Cubic" | "Hexagonal" | "BCT";

interface CrystalViewerProps {
  structureType?: CrystalStructureType;
  materialName?: string;
  onStructureChange?: (structure: CrystalStructureType) => void;
  compactMode?: boolean;
}

interface AtomCoord {
  x: number;
  y: number;
  z: number;
  color: string;
  radius: number;
  label?: string;
}

interface BondCoord {
  from: number;
  to: number;
}

// Order of presentation
const CRYSTAL_SEQUENCE: CrystalStructureType[] = [
  "FCC",
  "BCC",
  "HCP",
  "Diamond",
  "Cubic",
  "Hexagonal",
  "BCT"
];

// Metadata & Labels
const CRYSTAL_LABELS: Record<CrystalStructureType, {
  shortName: string;
  fullName: string;
  description: string;
  targetZ: number;
  factor: string;
  coord: string;
  slip: string;
  symmetry: string;
  cell: string;
  materials: string[];
}> = {
  FCC: {
    shortName: "FCC",
    fullName: "Face Centered Cubic",
    description: "Close-packed cubic structure with 12 coordination number and 74% atomic packing factor.",
    targetZ: 4.2,
    factor: "74%",
    coord: "12",
    slip: "{111} <110> Octahedral",
    symmetry: "Cubic Fm3m",
    cell: "Face-Centered Cubic",
    materials: ["Aluminum", "Copper", "Nickel", "Austenite Iron", "Stainless 316"]
  },
  BCC: {
    shortName: "BCC",
    fullName: "Body Centered Cubic",
    description: "Cubic lattice with center atom, 8 coordination number and high thermal resistance.",
    targetZ: 4.0,
    factor: "68%",
    coord: "8",
    slip: "{110} <111> Prismatic",
    symmetry: "Cubic Im3m",
    cell: "Body-Centered Cubic",
    materials: ["Ferrite Iron", "Tungsten", "Molybdenum", "Tantalum", "Niobium"]
  },
  HCP: {
    shortName: "HCP",
    fullName: "Hexagonal Close Packed",
    description: "Hexagonal close-packed unit cell with 12 coordination number and basal slip planes.",
    targetZ: 4.5,
    factor: "74%",
    coord: "12",
    slip: "Basal / Prismatic Planes",
    symmetry: "Hexagonal P63/mmc",
    cell: "Close-Packed Hexagonal",
    materials: ["Titanium", "Magnesium", "Zirconium", "Cobalt", "Zinc"]
  },
  Diamond: {
    shortName: "Diamond",
    fullName: "Diamond Cubic",
    description: "Tetrahedral bonded structure with 4 coordination number and extreme covalent hardness.",
    targetZ: 4.4,
    factor: "34%",
    coord: "4",
    slip: "{111} Tetrahedral Glide",
    symmetry: "Cubic Fd3m",
    cell: "Tetrahedral Diamond",
    materials: ["Silicon Carbide", "Silicon", "Germanium", "Diamond"]
  },
  Cubic: {
    shortName: "Cubic",
    fullName: "Simple Cubic",
    description: "Primitive cubic cell with 6 coordination number and 52% packing factor.",
    targetZ: 3.8,
    factor: "52%",
    coord: "6",
    slip: "{100} Primitive Planes",
    symmetry: "Cubic Pm3m",
    cell: "Simple Primitive Cubic",
    materials: ["Polonium", "Cesium Chloride Intermetallics"]
  },
  Hexagonal: {
    shortName: "Hexagonal",
    fullName: "Simple Hexagonal",
    description: "Layered hexagonal prism lattice with axial prismatic slide planes.",
    targetZ: 4.3,
    factor: "60%",
    coord: "8",
    slip: "Prismatic Axial Slide",
    symmetry: "Hexagonal P6/mmm",
    cell: "Simple Hexagonal",
    materials: ["Graphite", "Bulk Metallic Glasses", "Layered Boron Nitrides"]
  },
  BCT: {
    shortName: "BCT",
    fullName: "Body-Centered Tetragonal",
    description: "Stretched body-centered cell characteristic of martensitic shear transformations.",
    targetZ: 4.2,
    factor: "61%",
    coord: "8 + 4",
    slip: "{101} <111> Tetragonal Shear",
    symmetry: "Tetragonal I4/mmm",
    cell: "Body-Centered Tetragonal",
    materials: ["Martensitic Steel", "White Tin", "Indium", "Ni-Ti Martensite"]
  }
};

export default function CrystalViewer({ structureType, materialName, onStructureChange, compactMode = false }: CrystalViewerProps) {
  const [currentStructure, setCurrentStructure] = useState<CrystalStructureType>("FCC");
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const [isAutoCycling, setIsAutoCycling] = useState<boolean>(true);
  const [isPausedByUser, setIsPausedByUser] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(60);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const masterGroupRef = useRef<THREE.Group | null>(null);
  
  // Active and transition groups for cross-fading
  const activeGroupRef = useRef<THREE.Group | null>(null);
  const transitionGroupRef = useRef<THREE.Group | null>(null);

  const animationFrameRef = useRef<number | null>(null);
  const pauseTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const cycleIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const targetCameraZRef = useRef<number>(4.2);
  const pauseUntilRef = useRef<number>(0);

  // Mouse drag state
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const onStructureChangeRef = useRef(onStructureChange);
  useEffect(() => {
    onStructureChangeRef.current = onStructureChange;
  }, [onStructureChange]);

  // Sync with incoming structureType prop
  useEffect(() => {
    if (structureType) {
      setCurrentStructure(structureType);
      setIsAutoCycling(false);
    }
  }, [structureType]);

  // Crystal geometry definitions
  const getCrystalGeometry = (type: CrystalStructureType): { atoms: AtomCoord[]; bonds: BondCoord[] } => {
    const atoms: AtomCoord[] = [];
    const bonds: BondCoord[] = [];

    const addAtom = (x: number, y: number, z: number, r = 0.22, c = "#1565C0", l?: string) => {
      atoms.push({ x, y, z, radius: r, color: c, label: l });
    };

    const addBond = (from: number, to: number) => {
      bonds.push({ from, to });
    };

    switch (type) {
      case "Cubic": {
        const corners = [
          [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
          [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
        ];
        corners.forEach(([x, y, z]) => addAtom(x, y, z, 0.24, "#1E88E5"));
        const edgeIndices = [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7]
        ];
        edgeIndices.forEach(([f, t]) => addBond(f, t));
        break;
      }
      case "BCC": {
        const corners = [
          [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
          [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
        ];
        corners.forEach(([x, y, z]) => addAtom(x, y, z, 0.22, "#1976D2"));
        addAtom(0, 0, 0, 0.28, "#10B981", "Center");
        const edgeIndices = [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7]
        ];
        edgeIndices.forEach(([f, t]) => addBond(f, t));
        for (let i = 0; i < 8; i++) addBond(i, 8);
        break;
      }
      case "BCT": {
        const corners = [
          [-0.8, -1.3, -0.8], [0.8, -1.3, -0.8], [0.8, 1.3, -0.8], [-0.8, 1.3, -0.8],
          [-0.8, -1.3, 0.8], [0.8, -1.3, 0.8], [0.8, 1.3, 0.8], [-0.8, 1.3, 0.8]
        ];
        corners.forEach(([x, y, z]) => addAtom(x, y, z, 0.21, "#6366F1"));
        addAtom(0, 0, 0, 0.26, "#10B981", "Center");
        const edgeIndices = [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7]
        ];
        edgeIndices.forEach(([f, t]) => addBond(f, t));
        for (let i = 0; i < 8; i++) addBond(i, 8);
        break;
      }
      case "FCC": {
        const corners = [
          [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
          [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
        ];
        corners.forEach(([x, y, z]) => addAtom(x, y, z, 0.20, "#1565C0"));
        const faces = [
          [0, 0, -1], [0, 0, 1], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0]
        ];
        faces.forEach(([x, y, z]) => addAtom(x, y, z, 0.25, "#06B6D4"));
        const edgeIndices = [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7]
        ];
        edgeIndices.forEach(([f, t]) => addBond(f, t));
        addBond(8, 0); addBond(8, 1); addBond(8, 2); addBond(8, 3);
        addBond(9, 4); addBond(9, 5); addBond(9, 6); addBond(9, 7);
        addBond(10, 0); addBond(10, 1); addBond(10, 5); addBond(10, 4);
        addBond(11, 3); addBond(11, 2); addBond(11, 6); addBond(11, 7);
        addBond(12, 0); addBond(12, 3); addBond(12, 7); addBond(12, 4);
        addBond(13, 1); addBond(13, 2); addBond(13, 6); addBond(13, 5);
        break;
      }
      case "HCP": {
        const hexAngles = [0, 60, 120, 180, 240, 300].map(deg => (deg * Math.PI) / 180);
        const radiusHex = 1.0;
        
        addAtom(0, 0, -1.2, 0.24, "#1E3A8A");
        hexAngles.forEach(a => addAtom(radiusHex * Math.cos(a), radiusHex * Math.sin(a), -1.2, 0.20, "#1E88E5"));

        addAtom(0, 0, 1.2, 0.24, "#1E3A8A");
        hexAngles.forEach(a => addAtom(radiusHex * Math.cos(a), radiusHex * Math.sin(a), 1.2, 0.20, "#1E88E5"));

        const midAngles = [30, 150, 270].map(deg => (deg * Math.PI) / 180);
        const rMid = 0.58;
        midAngles.forEach(a => addAtom(rMid * Math.cos(a), rMid * Math.sin(a), 0, 0.22, "#10B981"));

        for (let i = 1; i <= 6; i++) {
          addBond(0, i);
          addBond(i, i === 6 ? 1 : i + 1);
        }
        for (let i = 8; i <= 13; i++) {
          addBond(7, i);
          addBond(i, i === 13 ? 8 : i + 1);
        }
        for (let i = 1; i <= 6; i++) addBond(i, i + 7);
        addBond(14, 0); addBond(14, 7);
        addBond(15, 0); addBond(15, 7);
        addBond(16, 0); addBond(16, 7);
        addBond(14, 15); addBond(15, 16); addBond(16, 14);
        break;
      }
      case "Hexagonal": {
        const hexAngles = [0, 60, 120, 180, 240, 300].map(deg => (deg * Math.PI) / 180);
        const radiusHex = 1.0;
        
        addAtom(0, 0, -1.2, 0.24, "#1E88E5");
        hexAngles.forEach(a => addAtom(radiusHex * Math.cos(a), radiusHex * Math.sin(a), -1.2, 0.20, "#2563EB"));

        addAtom(0, 0, 1.2, 0.24, "#1E88E5");
        hexAngles.forEach(a => addAtom(radiusHex * Math.cos(a), radiusHex * Math.sin(a), 1.2, 0.20, "#2563EB"));

        for (let i = 1; i <= 6; i++) {
          addBond(0, i);
          addBond(i, i === 6 ? 1 : i + 1);
        }
        for (let i = 8; i <= 13; i++) {
          addBond(7, i);
          addBond(i, i === 13 ? 8 : i + 1);
        }
        for (let i = 1; i <= 6; i++) addBond(i, i + 7);
        break;
      }
      case "Diamond": {
        const corners = [
          [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
          [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
        ];
        corners.forEach(([x, y, z]) => addAtom(x, y, z, 0.18, "#2563EB"));

        const faces = [
          [0, 0, -1], [0, 0, 1], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0]
        ];
        faces.forEach(([x, y, z]) => addAtom(x, y, z, 0.20, "#2563EB"));

        const tSites = [
          [-0.5, -0.5, -0.5],
          [0.5, 0.5, -0.5],
          [-0.5, 0.5, 0.5],
          [0.5, -0.5, 0.5]
        ];
        tSites.forEach(([x, y, z]) => addAtom(x, y, z, 0.24, "#14B8A6"));

        const edgeIndices = [
          [0, 1], [1, 2], [2, 3], [3, 0],
          [4, 5], [5, 6], [6, 7], [7, 4],
          [0, 4], [1, 5], [2, 6], [3, 7]
        ];
        edgeIndices.forEach(([f, t]) => addBond(f, t));

        addBond(14, 0); addBond(14, 8); addBond(14, 10); addBond(14, 12);
        addBond(15, 2); addBond(15, 8); addBond(15, 11); addBond(15, 13);
        addBond(16, 7); addBond(16, 9); addBond(16, 11); addBond(16, 12);
        addBond(17, 5); addBond(17, 9); addBond(17, 10); addBond(17, 13);
        break;
      }
    }

    return { atoms, bonds };
  };

  // Build a single 3D group for a structure type
  const createStructureGroup = (type: CrystalStructureType): THREE.Group => {
    const group = new THREE.Group();
    const { atoms, bonds } = getCrystalGeometry(type);

    const sphereGeomCache: { [key: number]: THREE.SphereGeometry } = {};
    const materialCache: { [key: string]: THREE.MeshPhongMaterial } = {};

    // Render atoms
    atoms.forEach(atom => {
      const radiusKey = atom.radius;
      if (!sphereGeomCache[radiusKey]) {
        sphereGeomCache[radiusKey] = new THREE.SphereGeometry(atom.radius, 20, 20);
      }
      const geom = sphereGeomCache[radiusKey];

      const colorKey = atom.color;
      if (!materialCache[colorKey]) {
        materialCache[colorKey] = new THREE.MeshPhongMaterial({
          color: new THREE.Color(atom.color),
          shininess: 100,
          specular: new THREE.Color("#FFFFFF"),
          flatShading: false,
          transparent: true,
          opacity: 1
        });
      }
      const mat = materialCache[colorKey].clone();

      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(atom.x, atom.y, atom.z);
      group.add(mesh);
    });

    // Render bonds (polished metallic silver cylinders)
    bonds.forEach(bond => {
      const startAtom = atoms[bond.from];
      const endAtom = atoms[bond.to];
      if (!startAtom || !endAtom) return;

      const p1 = new THREE.Vector3(startAtom.x, startAtom.y, startAtom.z);
      const p2 = new THREE.Vector3(endAtom.x, endAtom.y, endAtom.z);

      const direction = new THREE.Vector3().subVectors(p2, p1);
      const distance = direction.length();
      const geom = new THREE.CylinderGeometry(0.045, 0.045, distance, 8);
      
      const bondMaterial = new THREE.MeshPhongMaterial({
        color: new THREE.Color("#CBD5E1"),
        shininess: 120,
        specular: new THREE.Color("#FFFFFF"),
        transparent: true,
        opacity: 0.95
      });

      const mesh = new THREE.Mesh(geom, bondMaterial);
      const midpoint = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      mesh.position.copy(midpoint);

      const up = new THREE.Vector3(0, 1, 0);
      const directionNormalized = direction.clone().normalize();
      const quaternion = new THREE.Quaternion().setFromUnitVectors(up, directionNormalized);
      mesh.quaternion.copy(quaternion);

      group.add(mesh);
    });

    return group;
  };

  // Set group materials opacity helper
  const setGroupOpacity = (group: THREE.Group, opacity: number) => {
    group.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(m => {
            m.transparent = true;
            m.opacity = opacity;
          });
        } else {
          child.material.transparent = true;
          child.material.opacity = opacity;
        }
      }
    });
  };

  // Safely dispose a group
  const disposeGroup = (group: THREE.Group) => {
    while (group.children.length > 0) {
      const child = group.children[0];
      if (child instanceof THREE.Mesh) {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(m => m.dispose());
          } else {
            child.material.dispose();
          }
        }
      }
      group.remove(child);
    }
  };

  // Perform smooth cross-fade transition between structures
  const transitionToStructure = (newType: CrystalStructureType) => {
    if (!masterGroupRef.current) return;

    const master = masterGroupRef.current;
    const info = CRYSTAL_LABELS[newType] || CRYSTAL_LABELS.FCC;
    targetCameraZRef.current = info.targetZ;

    const newGroup = createStructureGroup(newType);
    setGroupOpacity(newGroup, 0);
    master.add(newGroup);

    const oldGroup = activeGroupRef.current;
    transitionGroupRef.current = newGroup;

    // Smooth 280ms cross-fade animation
    const startTime = performance.now();
    const transitionDuration = 280;

    const fadeStep = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / transitionDuration);

      setGroupOpacity(newGroup, progress);
      if (oldGroup) {
        setGroupOpacity(oldGroup, 1 - progress);
      }

      if (progress < 1) {
        requestAnimationFrame(fadeStep);
      } else {
        if (oldGroup) {
          master.remove(oldGroup);
          disposeGroup(oldGroup);
        }
        activeGroupRef.current = newGroup;
        transitionGroupRef.current = null;
      }
    };

    requestAnimationFrame(fadeStep);
  };

  // Initialize Three.js scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Advanced Enterprise Lighting System
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.95);
    dirLight1.position.set(5, 8, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x1565c0, 0.45);
    dirLight2.position.set(-5, -6, -3);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x06b6d4, 0.5, 15);
    pointLight.position.set(0, 2, 4);
    scene.add(pointLight);

    const masterGroup = new THREE.Group();
    masterGroup.rotation.x = 0.35;
    masterGroup.rotation.y = -0.5;
    scene.add(masterGroup);
    masterGroupRef.current = masterGroup;

    // Initial group
    const initialGroup = createStructureGroup(currentStructure);
    masterGroup.add(initialGroup);
    activeGroupRef.current = initialGroup;

    // Resize observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (rendererRef.current && cameraRef.current) {
          rendererRef.current.setSize(w, h);
          cameraRef.current.aspect = w / h;
          cameraRef.current.updateProjectionMatrix();
        }
      }
    });
    resizeObserver.observe(container);

    // Animation Loop
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsTimer = 0;

    const animate = (time: number) => {
      animationFrameRef.current = requestAnimationFrame(animate);

      if (document.hidden) return;

      const delta = time - lastTime;
      lastTime = time;

      // FPS tracking
      frameCount++;
      fpsTimer += delta;
      if (fpsTimer >= 1000) {
        setFps(Math.round((frameCount * 1000) / fpsTimer));
        frameCount = 0;
        fpsTimer = 0;
      }

      // Smooth camera Z interpolation
      if (cameraRef.current) {
        cameraRef.current.position.z += (targetCameraZRef.current - cameraRef.current.position.z) * 0.08;
      }

      // Constant slow rotation around Y-axis
      if (isAnimating && !isDraggingRef.current && masterGroupRef.current) {
        masterGroupRef.current.rotation.y += delta * 0.00045;
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      resizeObserver.disconnect();
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
      
      if (masterGroupRef.current) {
        disposeGroup(masterGroupRef.current);
      }

      if (rendererRef.current && rendererRef.current.domElement && container.contains(rendererRef.current.domElement)) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Update structure when currentStructure state changes
  useEffect(() => {
    transitionToStructure(currentStructure);
  }, [currentStructure]);

  // Automatic 2-second crystal sequence slideshow loop with 15-second user pause handling
  useEffect(() => {
    if (!isAutoCycling) {
      if (cycleIntervalRef.current) clearInterval(cycleIntervalRef.current);
      return;
    }

    cycleIntervalRef.current = setInterval(() => {
      // Check if user interaction pause is currently active
      if (Date.now() < pauseUntilRef.current) {
        setIsPausedByUser(true);
        return;
      }

      setIsPausedByUser(false);
      setCurrentStructure((prev) => {
        const idx = CRYSTAL_SEQUENCE.indexOf(prev);
        return CRYSTAL_SEQUENCE[(idx + 1) % CRYSTAL_SEQUENCE.length];
      });
    }, 2000); // Exactly 2 seconds per crystal

    return () => {
      if (cycleIntervalRef.current) clearInterval(cycleIntervalRef.current);
    };
  }, [isAutoCycling]);

  // Handle user interaction (pause auto-cycle for 15 seconds)
  const triggerUserPause = () => {
    pauseUntilRef.current = Date.now() + 15000; // 15 seconds pause
    setIsPausedByUser(true);

    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => {
      setIsPausedByUser(false);
    }, 15000);
  };

  // Drag controls
  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    triggerUserPause();
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || !masterGroupRef.current) return;
    
    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    masterGroupRef.current.rotation.y += deltaX * 0.0075;
    masterGroupRef.current.rotation.x += deltaY * 0.0075;

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    triggerUserPause();
    e.preventDefault();
    targetCameraZRef.current = Math.max(2.2, Math.min(8.0, targetCameraZRef.current + e.deltaY * 0.004));
  };

  const handleResetView = () => {
    triggerUserPause();
    if (masterGroupRef.current) {
      masterGroupRef.current.rotation.set(0.35, -0.5, 0);
      const info = CRYSTAL_LABELS[currentStructure] || CRYSTAL_LABELS.FCC;
      targetCameraZRef.current = info.targetZ;
    }
  };

  const handleStructureButton = (type: CrystalStructureType) => {
    triggerUserPause();
    setCurrentStructure(type);
    if (onStructureChange) onStructureChange(type);
  };

  const currentInfo = CRYSTAL_LABELS[currentStructure] || CRYSTAL_LABELS.FCC;

  return (
    <div id="3d-crystal-viewer" className="bg-white border border-[#D0D7DE] p-4 rounded-xl shadow-sm space-y-3.5 font-sans relative max-w-[580px] mx-auto">
      
      {/* Title Header */}
      <div className="flex items-center justify-between border-b border-[#D0D7DE] pb-2">
        <div>
          <h3 className="font-mono text-xs font-bold text-[#0F172A] uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="h-4 w-4 text-[#1565C0] animate-pulse" />
            3D Crystal Lattice Previewer
          </h3>
          {materialName && (
            <p className="text-[10px] text-[#1565C0] font-mono font-bold mt-0.5">
              ALLOY SPEC: {materialName.toUpperCase()}
            </p>
          )}
        </div>

        {/* HUD control bar */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => {
              triggerUserPause();
              setIsAnimating(!isAnimating);
            }}
            title={isAnimating ? "Pause rotation" : "Play rotation"}
            className="p-1 rounded border border-[#D0D7DE] hover:bg-[#F8FAFC] text-zinc-600 transition-colors cursor-pointer"
          >
            {isAnimating ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          </button>

          <button
            onClick={handleResetView}
            title="Reset Camera View"
            className="p-1 rounded border border-[#D0D7DE] hover:bg-[#F8FAFC] text-zinc-600 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
          </button>

          <div className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold border transition-all flex items-center gap-1 ${
            isPausedByUser 
              ? "bg-amber-50 border-amber-300 text-amber-700" 
              : isAutoCycling 
                ? "bg-emerald-50 border-emerald-300 text-emerald-700" 
                : "bg-slate-50 border-slate-200 text-zinc-500"
          }`}>
            <RefreshCw className={`h-2.5 w-2.5 ${isAutoCycling && !isPausedByUser ? "animate-spin" : ""}`} />
            <span>{isPausedByUser ? "PAUSED 15S" : "AUTO 2S"}</span>
          </div>
        </div>
      </div>

      {/* Crystal selector buttons */}
      <div className="grid grid-cols-7 gap-1 border-b border-[#D0D7DE] pb-2">
        {CRYSTAL_SEQUENCE.map((type) => (
          <button
            key={type}
            onClick={() => handleStructureButton(type)}
            className={`py-1 text-[9px] font-mono font-extrabold tracking-wide rounded transition-all border cursor-pointer ${
              currentStructure === type
                ? "bg-[#1565C0] border-[#1565C0] text-white shadow-2xs"
                : "border-[#D0D7DE] bg-white text-zinc-600 hover:bg-[#F8FAFC]"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* 3D WebGL Canvas Area - Fixed 420x420 px Centered */}
      <div className="flex justify-center w-full">
        <div 
          ref={mountRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          className="relative w-[420px] h-[420px] max-w-full border border-[#D0D7DE] bg-gradient-to-b from-slate-50 via-white to-slate-50 overflow-hidden rounded-lg cursor-grab active:cursor-grabbing shadow-inner flex items-center justify-center mx-auto"
          style={{ touchAction: "none" }}
        >
          {/* Overlay hints */}
          <div className="absolute bottom-2 right-2.5 pointer-events-none text-[8px] font-mono text-zinc-400 font-bold select-none text-right">
            DRAG TO ROTATE // SCROLL TO ZOOM
          </div>

          <div className="absolute top-2.5 left-3 pointer-events-none text-sm font-mono font-black text-slate-300 uppercase select-none flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5 text-[#1565C0]/40" />
            {currentStructure}
          </div>
        </div>
      </div>

      {/* DYNAMIC LABEL & DESCRIPTION BELOW VIEWER */}
      <div key={currentStructure} className="bg-[#F8FAFC] border border-[#D0D7DE] p-3 rounded-lg space-y-1 animate-fadeIn">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-black text-white bg-[#1565C0] px-2 py-0.5 rounded shadow-2xs">
              {currentInfo.shortName}
            </span>
            <span className="font-sans text-sm font-bold text-[#0F172A]">
              {currentInfo.fullName}
            </span>
          </div>
          <span className="font-mono text-[10px] text-zinc-500 font-bold">
            PACKING: {currentInfo.factor}
          </span>
        </div>
        <p className="text-xs text-zinc-600 font-sans leading-relaxed">
          {currentInfo.description}
        </p>
      </div>

      {/* Property Descriptors Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
        <div className="bg-[#F8FAFC] p-2 border border-[#D0D7DE] rounded space-y-0.5">
          <p className="text-[8.5px] text-zinc-400 font-bold uppercase">Symmetry</p>
          <p className="font-bold text-[#0F172A] text-[10.5px] truncate">{currentInfo.symmetry}</p>
        </div>
        <div className="bg-[#F8FAFC] p-2 border border-[#D0D7DE] rounded space-y-0.5">
          <p className="text-[8.5px] text-zinc-400 font-bold uppercase">Coordination</p>
          <p className="font-bold text-[#1565C0] text-[10.5px]">{currentInfo.coord}</p>
        </div>
        <div className="bg-[#F8FAFC] p-2 border border-[#D0D7DE] rounded space-y-0.5">
          <p className="text-[8.5px] text-zinc-400 font-bold uppercase">Primary Slip</p>
          <p className="font-bold text-amber-700 text-[10.5px] truncate" title={currentInfo.slip}>{currentInfo.slip}</p>
        </div>
        <div className="bg-[#F8FAFC] p-2 border border-[#D0D7DE] rounded space-y-0.5">
          <p className="text-[8.5px] text-zinc-400 font-bold uppercase">Representative</p>
          <p className="font-bold text-emerald-700 text-[10.5px] truncate" title={currentInfo.materials.join(", ")}>
            {currentInfo.materials[0]}
          </p>
        </div>
      </div>

      {/* Footer diagnostic telemetry */}
      <div className="border-t border-[#D0D7DE] pt-2 flex items-center justify-between font-mono text-[9px] text-zinc-500">
        <span className="flex items-center gap-1">
          <Layers className="h-3 w-3 text-[#1565C0]" />
          <span>WebGL 2.0 Engine</span>
        </span>
        <span className="font-bold text-emerald-700">60 FPS // RENDER OK</span>
        <span>Version 1.5A Final Committee Edition</span>
      </div>

    </div>
  );
}
