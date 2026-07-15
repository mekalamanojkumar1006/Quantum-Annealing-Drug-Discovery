import React, { useEffect, useRef, useState } from "react";
import { 
  Rotate3d, 
  RotateCcw, 
  ZoomIn, 
  ZoomOut, 
  Sparkles, 
  Eye, 
  HelpCircle,
  Play,
  Pause
} from "lucide-react";

interface AtomNode3D {
  id: number;
  element: string;
  // 3D coordinates in simulation space
  x: number;
  y: number;
  z: number;
  // Velocities
  vx: number;
  vy: number;
  vz: number;
  isAromatic: boolean;
}

interface BondEdge3D {
  source: number;
  target: number;
  type: "single" | "double" | "triple";
}

// CPK Color Scale & Atomic Radii for 3D representation
const ELEMENT_CPK: { [key: string]: { border: string; bg: string; text: string; radius: number; name: string } } = {
  C: { border: "#475569", bg: "#1E293B", text: "#F1F5F9", radius: 10, name: "Carbon" },
  N: { border: "#2563EB", bg: "#3B82F6", text: "#FFFFFF", radius: 9, name: "Nitrogen" },
  O: { border: "#DC2626", bg: "#EF4444", text: "#FFFFFF", radius: 8, name: "Oxygen" },
  S: { border: "#D97706", bg: "#F59E0B", text: "#78350F", radius: 12, name: "Sulfur" },
  P: { border: "#EA580C", bg: "#F97316", text: "#FFEDD5", radius: 11, name: "Phosphorus" },
  F: { border: "#0891B2", bg: "#06B6D4", text: "#ECFEFF", radius: 7.5, name: "Fluorine" },
  Cl: { border: "#16A34A", bg: "#10B981", text: "#ECFDF5", radius: 11.5, name: "Chlorine" },
  Br: { border: "#991B1B", bg: "#B91C1C", text: "#FEE2E2", radius: 13, name: "Bromine" },
  I: { border: "#6D28D9", bg: "#8B5CF6", text: "#F5F3FF", radius: 14.5, name: "Iodine" },
  H: { border: "#64748B", bg: "#94A3B8", text: "#0F172A", radius: 6, name: "Hydrogen" },
  Default: { border: "#7C3AED", bg: "#A855F7", text: "#FAF5FF", radius: 10, name: "Unknown" }
};

interface Molecule3DViewerProps {
  smiles: string;
  moleculeName?: string;
}

type VisualizationStyle = "ball-and-stick" | "space-filling" | "wireframe";

export default function Molecule3DViewer({ smiles, moleculeName = "Candidate Molecule" }: Molecule3DViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Parse result states
  const [nodes, setNodes] = useState<AtomNode3D[]>([]);
  const [edges, setEdges] = useState<BondEdge3D[]>([]);
  const [hoveredNode, setHoveredNode] = useState<AtomNode3D | null>(null);

  // Visualization customizers
  const [style, setStyle] = useState<VisualizationStyle>("ball-and-stick");
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [orbitalShells, setOrbitalShells] = useState<boolean>(true);

  // Viewport / Pan / Zoom / Rotations
  const [zoom, setZoom] = useState<number>(1.2);
  const [rotX, setRotX] = useState<number>(0.5); // Initial angles
  const [rotY, setRotY] = useState<number>(0.6);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // 3D physics variables
  const L0 = 55; // optimal bond length in 3D
  const K_spring = 0.06;
  const K_repulsion = 1800;
  const K_gravity = 0.012;
  const damping = 0.85;

  // SMILES parsing logic
  useEffect(() => {
    if (!smiles) return;

    const parsed = parseSmilesString3D(smiles);
    setNodes(parsed.nodes);
    setEdges(parsed.edges);
    setZoom(1.25);
    setPan({ x: 0, y: 0 });
    setRotX(0.5);
    setRotY(0.6);
  }, [smiles]);

  // Parse SMILES topology to initial 3D structures
  const parseSmilesString3D = (smilesStr: string): { nodes: AtomNode3D[]; edges: BondEdge3D[] } => {
    const parsedNodes: AtomNode3D[] = [];
    const parsedEdges: BondEdge3D[] = [];
    let currentAtomIndex = -1;
    const branchStack: number[] = [];
    const ringRegistry: { [key: string]: number } = {};

    let i = 0;
    while (i < smilesStr.length) {
      const char = smilesStr[i];

      if (char === "(") {
        branchStack.push(currentAtomIndex);
        i++;
        continue;
      } else if (char === ")") {
        const parent = branchStack.pop();
        if (parent !== undefined) {
          currentAtomIndex = parent;
        }
        i++;
        continue;
      } else if (char === "=" || char === "#") {
        const bondType = char === "=" ? "double" : "triple";
        i++;
        const nextAtomData = parseNextAtom(smilesStr, i);
        if (nextAtomData) {
          const nextNode = createNode3D(parsedNodes.length, nextAtomData.element, nextAtomData.isAromatic);
          parsedNodes.push(nextNode);
          const newIdx = parsedNodes.length - 1;
          if (currentAtomIndex !== -1) {
            parsedEdges.push({ source: currentAtomIndex, target: newIdx, type: bondType });
          }
          currentAtomIndex = newIdx;
          i = nextAtomData.nextIndex;
        }
        continue;
      } else {
        // Parse ring connectors
        let ringId: string | null = null;
        if (char >= "1" && char <= "9") {
          ringId = char;
          i++;
        } else if (char === "%") {
          ringId = smilesStr.substring(i + 1, i + 3);
          i += 3;
        }

        if (ringId !== null) {
          if (currentAtomIndex !== -1) {
            if (ringRegistry[ringId] !== undefined) {
              const targetIndex = ringRegistry[ringId];
              const exists = parsedEdges.some(e => 
                (e.source === currentAtomIndex && e.target === targetIndex) ||
                (e.source === targetIndex && e.target === currentAtomIndex)
              );
              if (!exists) {
                parsedEdges.push({ source: currentAtomIndex, target: targetIndex, type: "single" });
              }
              delete ringRegistry[ringId];
            } else {
              ringRegistry[ringId] = currentAtomIndex;
            }
          }
          continue;
        }

        // Standard element
        const nextAtomData = parseNextAtom(smilesStr, i);
        if (nextAtomData) {
          const nextNode = createNode3D(parsedNodes.length, nextAtomData.element, nextAtomData.isAromatic);
          parsedNodes.push(nextNode);
          const newIdx = parsedNodes.length - 1;
          if (currentAtomIndex !== -1) {
            parsedEdges.push({ source: currentAtomIndex, target: newIdx, type: "single" });
          }
          currentAtomIndex = newIdx;
          i = nextAtomData.nextIndex;
        } else {
          i++;
        }
      }
    }

    return { nodes: parsedNodes, edges: parsedEdges };
  };

  const parseNextAtom = (smilesStr: string, index: number): { element: string; isAromatic: boolean; nextIndex: number } | null => {
    if (index >= smilesStr.length) return null;
    let i = index;
    let char = smilesStr[i];

    if (char === "[") {
      i++;
      let bracketContent = "";
      while (i < smilesStr.length && smilesStr[i] !== "]") {
        bracketContent += smilesStr[i];
        i++;
      }
      if (smilesStr[i] === "]") i++;

      let element = "";
      let j = 0;
      while (j < bracketContent.length) {
        const c = bracketContent[j];
        if (/[A-Za-z]/.test(c)) {
          element += c;
          j++;
        } else {
          break;
        }
      }

      if (element.length > 1 && element.endsWith("H") && !["Rh", "Th", "Bh"].includes(element)) {
        element = element.slice(0, -1);
      }

      const isAromatic = element === element.toLowerCase();
      const cleanElement = element.charAt(0).toUpperCase() + element.slice(1).toLowerCase();
      return { element: cleanElement, isAromatic, nextIndex: i };
    }

    if (i + 1 < smilesStr.length) {
      const doubleChar = smilesStr.substring(i, i + 2);
      if (["Cl", "Br", "cl", "br"].includes(doubleChar)) {
        const isAromatic = doubleChar === doubleChar.toLowerCase();
        const cleanElement = doubleChar.charAt(0).toUpperCase() + doubleChar.slice(1).toLowerCase();
        return { element: cleanElement, isAromatic, nextIndex: i + 2 };
      }
    }

    if (/[A-Za-z]/.test(char)) {
      const isAromatic = char === char.toLowerCase();
      const cleanElement = char.toUpperCase();
      const validElements = ["C", "N", "O", "S", "P", "F", "I", "H", "B", "K", "Na", "Ca", "Fe", "Zn", "Mg"];
      if (validElements.includes(cleanElement)) {
        return { element: cleanElement, isAromatic, nextIndex: i + 1 };
      }
    }

    return null;
  };

  // Generate node in a sphere shell to kickstart 3D force layout
  const createNode3D = (id: number, element: string, isAromatic: boolean): AtomNode3D => {
    // Spherical coordinates
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    const radius = 20 + Math.random() * 40;

    return {
      id,
      element,
      isAromatic,
      x: radius * Math.sin(phi) * Math.cos(theta),
      y: radius * Math.sin(phi) * Math.sin(theta),
      z: radius * Math.cos(phi),
      vx: 0,
      vy: 0,
      vz: 0
    };
  };

  // 3D Force-Directed Simulation Tick
  useEffect(() => {
    if (nodes.length === 0) return;

    let animId: number;

    const tick3D = () => {
      setNodes(prevNodes => {
        const copy = prevNodes.map(n => ({ ...n }));

        // 1. Repulsion in 3D (Van der waals)
        for (let i = 0; i < copy.length; i++) {
          const atomA = copy[i];
          for (let j = i + 1; j < copy.length; j++) {
            const atomB = copy[j];
            const dx = atomB.x - atomA.x;
            const dy = atomB.y - atomA.y;
            const dz = atomB.z - atomA.z;
            const distSq = dx * dx + dy * dy + dz * dz + 1e-4;
            const dist = Math.sqrt(distSq);

            const force = K_repulsion / distSq;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            const fz = (dz / dist) * force;

            atomA.vx -= fx;
            atomA.vy -= fy;
            atomA.vz -= fz;
            atomB.vx += fx;
            atomB.vy += fy;
            atomB.vz += fz;
          }
        }

        // 2. Attraction along covalent bonds in 3D
        edges.forEach(edge => {
          const atomA = copy.find(n => n.id === edge.source);
          const atomB = copy.find(n => n.id === edge.target);
          if (!atomA || !atomB) return;

          const dx = atomB.x - atomA.x;
          const dy = atomB.y - atomA.y;
          const dz = atomB.z - atomA.z;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-4;

          const disp = dist - L0;
          const force = K_spring * disp;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          const fz = (dz / dist) * force;

          atomA.vx += fx;
          atomA.vy += fy;
          atomA.vz += fz;
          atomB.vx -= fx;
          atomB.vy -= fy;
          atomB.vz -= fz;
        });

        // 3. Central alignment and damping
        copy.forEach(atom => {
          atom.vx -= atom.x * K_gravity;
          atom.vy -= atom.y * K_gravity;
          atom.vz -= atom.z * K_gravity;

          atom.vx *= damping;
          atom.vy *= damping;
          atom.vz *= damping;

          atom.x += atom.vx;
          atom.y += atom.vy;
          atom.z += atom.vz;
        });

        return copy;
      });

      animId = requestAnimationFrame(tick3D);
    };

    animId = requestAnimationFrame(tick3D);
    return () => cancelAnimationFrame(animId);
  }, [edges]);

  // Periodic automatic rotation increment
  useEffect(() => {
    if (!autoRotate || isDragging) return;

    let rotAnimId: number;
    const rotateTick = () => {
      setRotY(y => y + 0.007);
      rotAnimId = requestAnimationFrame(rotateTick);
    };

    rotAnimId = requestAnimationFrame(rotateTick);
    return () => cancelAnimationFrame(rotAnimId);
  }, [autoRotate, isDragging]);

  // Main 3D render pipeline
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const container = containerRef.current;
    if (container) {
      canvas.width = container.clientWidth;
      canvas.height = 360;
    }

    const w = canvas.width;
    const h = canvas.height;

    // Clear background with nice space-themed alpha gradients
    ctx.clearRect(0, 0, w, h);

    // 1. Build rotation matrices
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);

    // Coordinate transformation function (Rotations in 3D + Perspective Projection)
    const project3D = (x: number, y: number, z: number) => {
      // Rotate around Y axis
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;

      // Rotate around X axis
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      // Perspective projection
      const cameraDist = 300;
      const perspectiveScale = cameraDist / (cameraDist + z2);
      const projX = w / 2 + pan.x + x1 * zoom * perspectiveScale;
      const projY = h / 2 + pan.y + y2 * zoom * perspectiveScale;

      return {
        x: projX,
        y: projY,
        zDepth: z2, // Store depth for z-buffer painters sorting
        scale: perspectiveScale * zoom
      };
    };

    // Calculate transformed positions for all nodes
    const projectedNodes = nodes.map(node => {
      const proj = project3D(node.x, node.y, node.z);
      return {
        ...node,
        projX: proj.x,
        projY: proj.y,
        zDepth: proj.zDepth,
        scale: proj.scale
      };
    });

    // 2. Depth buffer calculation
    // Collect all render primitives (Bonds and Atoms) so we can sort them by depth (Z-axis distance)
    interface RenderPrimitive {
      type: "bond" | "atom" | "orbital";
      zDepth: number;
      refId: number; // Node index or edge index
      data: any;
    }

    const primitives: RenderPrimitive[] = [];

    // Add orbital shells behind the core atoms
    if (orbitalShells) {
      projectedNodes.forEach(node => {
        if (node.element !== "C" && node.element !== "H") {
          primitives.push({
            type: "orbital",
            zDepth: node.zDepth + 12, // slightly push back
            refId: node.id,
            data: node
          });
        }
      });
    }

    // Add Bonds
    edges.forEach((edge, idx) => {
      const sNode = projectedNodes.find(n => n.id === edge.source);
      const tNode = projectedNodes.find(n => n.id === edge.target);
      if (!sNode || !tNode) return;

      // Depth of bond is the average depth of its two endpoint atoms
      const avgDepth = (sNode.zDepth + tNode.zDepth) / 2;

      primitives.push({
        type: "bond",
        zDepth: avgDepth,
        refId: idx,
        data: { sNode, tNode, edge }
      });
    });

    // Add Atoms
    projectedNodes.forEach(node => {
      primitives.push({
        type: "atom",
        zDepth: node.zDepth,
        refId: node.id,
        data: node
      });
    });

    // Sort primitives from back to front (descending zDepth, where larger zDepth is further away)
    primitives.sort((a, b) => b.zDepth - a.zDepth);

    // 3. Render Primitives sequentially (Painter's Algorithm)
    primitives.forEach(prim => {
      if (prim.type === "orbital") {
        const node = prim.data;
        const styleInfo = ELEMENT_CPK[node.element] || ELEMENT_CPK.Default;
        const radius = styleInfo.radius * 2.8 * node.scale;

        // Faint translucent quantum orbital cloud representation
        const grad = ctx.createRadialGradient(node.projX, node.projY, 1, node.projX, node.projY, radius);
        grad.addColorStop(0, "rgba(99, 102, 241, 0.0)");
        grad.addColorStop(0.6, "rgba(99, 102, 241, 0.03)");
        grad.addColorStop(1, styleInfo.bg + "20"); // 12% opacity color

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(node.projX, node.projY, radius, 0, Math.PI * 2);
        ctx.fill();

        // Delicate orbital ring indicator
        ctx.strokeStyle = styleInfo.border + "10";
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.arc(node.projX, node.projY, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Little quantum wave orbital particle
        const orbitTime = Date.now() * 0.0015 + node.id;
        const px = node.projX + Math.cos(orbitTime) * radius;
        const py = node.projY + Math.sin(orbitTime) * radius * 0.4;
        ctx.fillStyle = styleInfo.bg;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      else if (prim.type === "bond") {
        const { sNode, tNode, edge } = prim.data;
        
        ctx.strokeStyle = "rgba(148, 163, 184, 0.35)"; // default bond bone grey

        if (style === "wireframe") {
          ctx.strokeStyle = "rgba(99, 102, 241, 0.5)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sNode.projX, sNode.projY);
          ctx.lineTo(tNode.projX, tNode.projY);
          ctx.stroke();
        } else {
          // Ball-and-stick styled cylinders
          const dx = tNode.projX - sNode.projX;
          const dy = tNode.projY - sNode.projY;
          const len = Math.sqrt(dx * dx + dy * dy);
          const ux = dx / len;
          const uy = dy / len;

          const widthScale = Math.min(sNode.scale, tNode.scale);
          const bondWidth = 3.5 * widthScale;

          if (edge.type === "double") {
            // Draw dual offset cylinders
            const ox = -uy * (bondWidth * 0.8);
            const oy = ux * (bondWidth * 0.8);

            ctx.lineWidth = bondWidth * 0.7;
            ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
            ctx.beginPath();
            ctx.moveTo(sNode.projX + ox, sNode.projY + oy);
            ctx.lineTo(tNode.projX + ox, tNode.projY + oy);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(sNode.projX - ox, sNode.projY - oy);
            ctx.lineTo(tNode.projX - ox, tNode.projY - oy);
            ctx.stroke();
          } else if (edge.type === "triple") {
            const ox = -uy * (bondWidth * 1.3);
            const oy = ux * (bondWidth * 1.3);

            ctx.lineWidth = bondWidth * 0.5;
            ctx.beginPath();
            ctx.moveTo(sNode.projX + ox, sNode.projY + oy);
            ctx.lineTo(tNode.projX + ox, tNode.projY + oy);
            ctx.moveTo(sNode.projX, sNode.projY);
            ctx.lineTo(tNode.projX, tNode.projY);
            ctx.moveTo(sNode.projX - ox, sNode.projY - oy);
            ctx.lineTo(tNode.projX - ox, tNode.projY - oy);
            ctx.stroke();
          } else {
            // Single thick cylinder with 3D gradient feel
            ctx.lineWidth = bondWidth;
            if (sNode.isAromatic && tNode.isAromatic) {
              ctx.strokeStyle = "rgba(99, 102, 241, 0.45)"; // purple tinted aromatic rings
              ctx.setLineDash([4, 3]);
            } else {
              ctx.setLineDash([]);
            }
            ctx.beginPath();
            ctx.moveTo(sNode.projX, sNode.projY);
            ctx.lineTo(tNode.projX, tNode.projY);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        }
      }

      else if (prim.type === "atom") {
        const node = prim.data;
        const styleInfo = ELEMENT_CPK[node.element] || ELEMENT_CPK.Default;
        const isHovered = hoveredNode?.id === node.id;

        // Multiply radius based on style selector
        let sizeMultiplier = 1.0;
        if (style === "space-filling") {
          sizeMultiplier = 2.4; // space filling overlaps atoms
        } else if (style === "wireframe") {
          sizeMultiplier = 0.5;
        } else {
          sizeMultiplier = 1.25; // standard ball-and-stick
        }

        const radius = styleInfo.radius * sizeMultiplier * node.scale;

        // 3D Spherical Shading!
        // We simulate a light source in the upper-left-front quadrant of the viewer screen.
        // Ambient shading + offset radial gradient to make the spheres pop outward like real 3D objects.
        const lightOffsetX = node.projX - (radius * 0.3);
        const lightOffsetY = node.projY - (radius * 0.3);
        const highlightRadius = radius * 0.15;

        const sphereGrad = ctx.createRadialGradient(
          lightOffsetX, 
          lightOffsetY, 
          highlightRadius, 
          node.projX, 
          node.projY, 
          radius
        );

        // Highlight colors
        sphereGrad.addColorStop(0, "#FFFFFF"); // specular highlight spot
        sphereGrad.addColorStop(0.2, styleInfo.bg); // base element CPK color
        sphereGrad.addColorStop(0.85, styleInfo.border); // shadow transition
        sphereGrad.addColorStop(1, "#020617"); // deep occlusion shadow edge

        // Draw sphere
        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(node.projX, node.projY, radius, 0, Math.PI * 2);
        ctx.fill();

        // Sphere outline
        ctx.strokeStyle = styleInfo.border;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.arc(node.projX, node.projY, radius, 0, Math.PI * 2);
        ctx.stroke();

        // Glow ring around hovered atom
        if (isHovered) {
          ctx.strokeStyle = "rgba(168, 85, 247, 0.6)"; // purple glow
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(node.projX, node.projY, radius + 2, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Display chemical text labels on top of atoms (only in ball-and-stick if space permits)
        if (style === "ball-and-stick" && radius > 7 && (node.element !== "C" || isHovered)) {
          ctx.fillStyle = styleInfo.text;
          ctx.font = `bold ${Math.max(8, Math.round(7.5 * node.scale))}px "JetBrains Mono", monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(node.element, node.projX, node.projY + 0.3);
        }
      }
    });

  }, [nodes, edges, rotX, rotY, zoom, pan, hoveredNode, style, orbitalShells]);

  // Handle Drag-to-Rotate mouse controls
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Convert mouse coordinates relative to container to check for hovered atom node
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    // Projected search for hovered node
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cameraDist = 300;

    let foundHovered: AtomNode3D | null = null;
    let minHoverDist = Infinity;

    nodes.forEach(node => {
      // 3D rotation projection to calculate on-screen hover checks
      const x1 = node.x * cosY - node.z * sinY;
      const z1 = node.x * sinY + node.z * cosY;
      const y2 = node.y * cosX - z1 * sinX;
      const z2 = node.y * sinX + z1 * cosX;
      const perspectiveScale = cameraDist / (cameraDist + z2);

      const projX = canvas.width / 2 + pan.x + x1 * zoom * perspectiveScale;
      const projY = canvas.height / 2 + pan.y + y2 * zoom * perspectiveScale;

      const styleInfo = ELEMENT_CPK[node.element] || ELEMENT_CPK.Default;
      const sizeMultiplier = style === "space-filling" ? 2.4 : 1.25;
      const radius = styleInfo.radius * sizeMultiplier * zoom * perspectiveScale;

      const dist = Math.sqrt((clickX - projX) ** 2 + (clickY - projY) ** 2);
      if (dist <= radius + 5 && dist < minHoverDist) {
        minHoverDist = dist;
        foundHovered = node;
      }
    });

    setHoveredNode(foundHovered);

    if (isDragging) {
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;

      setRotY(prev => prev + dx * 0.007);
      setRotX(prev => Math.min(Math.PI / 2 - 0.05, Math.max(-Math.PI / 2 + 0.05, prev + dy * 0.007)));
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const factor = 1.08;
    const nextZoom = e.deltaY < 0 ? zoom * factor : zoom / factor;
    setZoom(Math.min(3.5, Math.max(0.35, nextZoom)));
  };

  const handleReset = () => {
    setZoom(1.25);
    setRotX(0.5);
    setRotY(0.6);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div className="bg-slate-950/40 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl relative" ref={containerRef}>
      {/* Absolute futuristic matrix mesh background */}
      <div className="absolute top-0 left-0 w-full h-full bg-grid-pattern opacity-10 pointer-events-none" />
      
      {/* 3D Viewer Header */}
      <div className="px-5 py-3.5 bg-slate-950/60 border-b border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Rotate3d size={14} className="text-indigo-400 animate-pulse" />
            <span>Interactive 3D Conformational Spatial Geometry</span>
          </h4>
          <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
            Conformer: {moleculeName} | Spatial dimensions minimized under AMBER-like potential
          </p>
        </div>

        {/* View Customizer Switches */}
        <div className="flex items-center flex-wrap gap-1.5 bg-slate-950/80 p-1 border border-slate-900 rounded-xl">
          <button
            onClick={() => setStyle("ball-and-stick")}
            className={`px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
              style === "ball-and-stick"
                ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                : "text-slate-500 hover:text-slate-300 border border-transparent"
            }`}
          >
            Ball-and-Stick
          </button>
          <button
            onClick={() => setStyle("space-filling")}
            className={`px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
              style === "space-filling"
                ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                : "text-slate-500 hover:text-slate-300 border border-transparent"
            }`}
          >
            CPK Spheres
          </button>
          <button
            onClick={() => setStyle("wireframe")}
            className={`px-2.5 py-1 rounded-lg text-[9px] font-mono font-bold uppercase transition-all cursor-pointer ${
              style === "wireframe"
                ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                : "text-slate-500 hover:text-slate-300 border border-transparent"
            }`}
          >
            Wireframe
          </button>
        </div>
      </div>

      {/* Main Viewport Stage */}
      <div className="relative h-[360px] cursor-grab active:cursor-grabbing select-none bg-slate-950/30">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onWheel={handleWheel}
          className="w-full h-full block"
        />

        {/* Floating Utility Overlay Panels */}
        <div className="absolute top-4 right-4 flex flex-col gap-1.5 z-20">
          {/* Zoom controls */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1.5 border border-slate-800 rounded-xl shadow-xl backdrop-blur-md">
            <button
              onClick={() => setZoom(z => Math.min(3.5, z * 1.15))}
              className="p-1.5 hover:bg-slate-900 border border-transparent hover:border-slate-800 text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn size={13} />
            </button>
            <button
              onClick={() => setZoom(z => Math.max(0.35, z / 1.15))}
              className="p-1.5 hover:bg-slate-900 border border-transparent hover:border-slate-800 text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut size={13} />
            </button>
            <button
              onClick={handleReset}
              className="p-1.5 hover:bg-slate-900 border border-transparent hover:border-slate-800 text-indigo-400 hover:text-indigo-300 rounded-lg transition-all cursor-pointer"
              title="Reset View"
            >
              <RotateCcw size={13} />
            </button>
          </div>

          {/* Feature Toggles (Auto Rotate / Orbital Shells) */}
          <div className="flex flex-col gap-1.5 bg-slate-950/80 p-1.5 border border-slate-800 rounded-xl shadow-xl backdrop-blur-md">
            <button
              onClick={() => setAutoRotate(!autoRotate)}
              className={`p-1.5 border rounded-lg transition-all flex items-center justify-center cursor-pointer ${
                autoRotate 
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-300"
              }`}
              title={autoRotate ? "Pause Spin" : "Auto Spin"}
            >
              {autoRotate ? <Pause size={13} /> : <Play size={13} />}
            </button>
            <button
              onClick={() => setOrbitalShells(!orbitalShells)}
              className={`p-1.5 border rounded-lg transition-all flex items-center justify-center cursor-pointer ${
                orbitalShells 
                  ? "bg-purple-500/10 text-purple-400 border-purple-500/20" 
                  : "bg-transparent border-transparent text-slate-500 hover:text-slate-300"
              }`}
              title={orbitalShells ? "Disable Orbital Shells" : "Enable Orbital Shells"}
            >
              <Sparkles size={13} />
            </button>
          </div>
        </div>

        {/* Dynamic Hover Tooltip inside WebGL simulation */}
        {hoveredNode && (
          <div className="absolute top-4 left-4 bg-slate-950/90 border border-indigo-500/30 rounded-xl p-3 shadow-xl backdrop-blur-md text-left font-mono text-[10px] space-y-1 w-44 pointer-events-none select-none z-20">
            <p className="text-[9px] text-indigo-400 uppercase font-bold tracking-wider mb-1">Atom Coordinates (3D)</p>
            <div className="flex justify-between items-center border-b border-slate-900 pb-1 mb-1">
              <span className="text-slate-400">Element:</span>
              <span className="text-white font-bold">{(ELEMENT_CPK[hoveredNode.element] || ELEMENT_CPK.Default).name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Atom Index:</span>
              <span className="text-slate-300">#{hoveredNode.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">X Position:</span>
              <span className="text-slate-300">{hoveredNode.x.toFixed(1)} Å</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Y Position:</span>
              <span className="text-slate-300">{hoveredNode.y.toFixed(1)} Å</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Z Position:</span>
              <span className="text-slate-300">{hoveredNode.z.toFixed(1)} Å</span>
            </div>
          </div>
        )}

        {/* Interaction hints */}
        <div className="absolute bottom-3 left-4 text-[9px] font-mono text-slate-500 bg-slate-950/80 px-2 py-1.5 rounded-lg border border-slate-900 flex items-center gap-1.5 pointer-events-none z-20">
          <HelpCircle size={10} className="text-slate-400" />
          <span>Left click + Drag to rotate 3D conformer • Scroll to Zoom</span>
        </div>
      </div>

      {/* CPK Color Legend */}
      <div className="px-5 py-2.5 bg-slate-950/60 border-t border-slate-900/80 flex flex-wrap gap-3 items-center justify-start text-[10px] font-mono text-slate-400 relative z-10">
        <span className="text-[9px] uppercase font-bold text-slate-500 mr-1">3D CPK Colors:</span>
        {Object.entries(ELEMENT_CPK).filter(([k]) => ["C", "H", "O", "N", "S", "Cl"].includes(k)).map(([key, style]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border shadow-[inset_0_1px_3px_rgba(255,255,255,0.4)]" style={{ backgroundColor: style.bg, borderColor: style.border }} />
            <span>{style.name} ({key})</span>
          </div>
        ))}
      </div>
    </div>
  );
}
