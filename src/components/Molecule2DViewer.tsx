import React, { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, ZoomIn, ZoomOut, Maximize2, HelpCircle } from "lucide-react";

interface AtomNode {
  id: number;
  element: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  isAromatic: boolean;
}

interface BondEdge {
  source: number;
  target: number;
  type: "single" | "double" | "triple";
}

// Element styling definitions for dark slate cosmic theme
const ELEMENT_COLORS: { [key: string]: { border: string; bg: string; text: string; name: string } } = {
  C: { border: "#64748B", bg: "#1E293B", text: "#F1F5F9", name: "Carbon" },
  N: { border: "#3B82F6", bg: "#1D4ED8", text: "#FFFFFF", name: "Nitrogen" },
  O: { border: "#EF4444", bg: "#991B1B", text: "#FFFFFF", name: "Oxygen" },
  S: { border: "#F59E0B", bg: "#78350F", text: "#FEF3C7", name: "Sulfur" },
  P: { border: "#F97316", bg: "#9A3412", text: "#FFEDD5", name: "Phosphorus" },
  F: { border: "#06B6D4", bg: "#155E75", text: "#ECFEFF", name: "Fluorine" },
  Cl: { border: "#10B981", bg: "#065F46", text: "#ECFDF5", name: "Chlorine" },
  Br: { border: "#B91C1C", bg: "#7F1D1D", text: "#FEE2E2", name: "Bromine" },
  I: { border: "#8B5CF6", bg: "#5B21B6", text: "#F5F3FF", name: "Iodine" },
  H: { border: "#94A3B8", bg: "#334155", text: "#F8FAFC", name: "Hydrogen" },
  Default: { border: "#A855F7", bg: "#6B21A8", text: "#FAF5FF", name: "Unknown Element" }
};

interface Molecule2DViewerProps {
  smiles: string;
  moleculeName?: string;
}

export default function Molecule2DViewer({ smiles, moleculeName = "Candidate Molecule" }: Molecule2DViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Parse result states
  const [nodes, setNodes] = useState<AtomNode[]>([]);
  const [edges, setEdges] = useState<BondEdge[]>([]);
  const [hoveredNode, setHoveredNode] = useState<AtomNode | null>(null);

  // Interaction / Pan / Zoom states
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activeDragNodeId, setActiveDragNodeId] = useState<number | null>(null);

  // Force-directed constants
  const L0 = 42; // optimal bond length
  const K_spring = 0.08;
  const K_repulsion = 1500;
  const K_gravity = 0.01;
  const damping = 0.82;

  // SMILES parsing logic
  useEffect(() => {
    if (!smiles) return;

    const parsed = parseSmilesString(smiles);
    setNodes(parsed.nodes);
    setEdges(parsed.edges);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [smiles]);

  // SMILES parser engine
  const parseSmilesString = (smilesStr: string): { nodes: AtomNode[]; edges: BondEdge[] } => {
    const parsedNodes: AtomNode[] = [];
    const parsedEdges: BondEdge[] = [];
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
          const nextNode = createNode(parsedNodes.length, nextAtomData.element, nextAtomData.isAromatic);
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
        // Check ring numbers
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

        // Parse standard element
        const nextAtomData = parseNextAtom(smilesStr, i);
        if (nextAtomData) {
          const nextNode = createNode(parsedNodes.length, nextAtomData.element, nextAtomData.isAromatic);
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

    // Bracketed atoms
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

    // Two letter elements
    if (i + 1 < smilesStr.length) {
      const doubleChar = smilesStr.substring(i, i + 2);
      if (["Cl", "Br", "cl", "br"].includes(doubleChar)) {
        const isAromatic = doubleChar === doubleChar.toLowerCase();
        const cleanElement = doubleChar.charAt(0).toUpperCase() + doubleChar.slice(1).toLowerCase();
        return { element: cleanElement, isAromatic, nextIndex: i + 2 };
      }
    }

    // Single letter elements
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

  const createNode = (id: number, element: string, isAromatic: boolean): AtomNode => {
    const angle = Math.random() * Math.PI * 2;
    const radius = 10 + Math.random() * 30;
    return {
      id,
      element,
      isAromatic,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      vx: 0,
      vy: 0
    };
  };

  // Force simulation loop
  useEffect(() => {
    if (nodes.length === 0) return;

    let animId: number;

    const tick = () => {
      setNodes(prevNodes => {
        // Create working copy of nodes
        const nodesCopy = prevNodes.map(n => ({ ...n }));

        // 1. Repulsive forces (Coulomb repulsion)
        for (let i = 0; i < nodesCopy.length; i++) {
          const nodeA = nodesCopy[i];
          for (let j = i + 1; j < nodesCopy.length; j++) {
            const nodeB = nodesCopy[j];
            const dx = nodeB.x - nodeA.x;
            const dy = nodeB.y - nodeA.y;
            const distSq = dx * dx + dy * dy + 1e-4;
            const dist = Math.sqrt(distSq);

            // Stronger repulsion if nodes are too close
            const force = K_repulsion / distSq;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            nodeA.vx -= fx;
            nodeA.vy -= fy;
            nodeB.vx += fx;
            nodeB.vy += fy;
          }
        }

        // 2. Attractive forces along spring bonds
        edges.forEach(edge => {
          const nodeA = nodesCopy.find(n => n.id === edge.source);
          const nodeB = nodesCopy.find(n => n.id === edge.target);
          if (!nodeA || !nodeB) return;

          const dx = nodeB.x - nodeA.x;
          const dy = nodeB.y - nodeA.y;
          const dist = Math.sqrt(dx * dx + dy * dy) + 1e-4;

          const disp = dist - L0;
          const force = K_spring * disp;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          nodeA.vx += fx;
          nodeA.vy += fy;
          nodeB.vx -= fx;
          nodeB.vy -= fy;
        });

        // 3. Central gravity pulling nodes towards center origin
        nodesCopy.forEach(node => {
          node.vx -= node.x * K_gravity;
          node.vy -= node.y * K_gravity;

          // Apply damping (friction)
          node.vx *= damping;
          node.vy *= damping;

          // Update position if not actively dragged
          if (node.id !== activeDragNodeId) {
            node.x += node.vx;
            node.y += node.vy;
          }
        });

        return nodesCopy;
      });

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [edges, activeDragNodeId]);

  // Canvas painting
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle parent sizing
    const container = containerRef.current;
    if (container) {
      canvas.width = container.clientWidth;
      canvas.height = 340;
    }

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Apply translation to center coordinates of canvas
    ctx.save();
    ctx.translate(width / 2 + pan.x, height / 2 + pan.y);
    ctx.scale(zoom, zoom);

    // 1. Draw Bonds (Edges)
    edges.forEach(edge => {
      const sourceNode = nodes.find(n => n.id === edge.source);
      const targetNode = nodes.find(n => n.id === edge.target);
      if (!sourceNode || !targetNode) return;

      const styleSource = ELEMENT_COLORS[sourceNode.element] || ELEMENT_COLORS.Default;
      const styleTarget = ELEMENT_COLORS[targetNode.element] || ELEMENT_COLORS.Default;

      const dx = targetNode.x - sourceNode.x;
      const dy = targetNode.y - sourceNode.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      const ux = dx / len;
      const uy = dy / len;

      ctx.strokeStyle = "rgba(100, 116, 139, 0.45)"; // default bond color

      if (edge.type === "double") {
        // Draw double lines
        const ox = -uy * 2.5;
        const oy = ux * 2.5;

        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(sourceNode.x + ox, sourceNode.y + oy);
        ctx.lineTo(targetNode.x + ox, targetNode.y + oy);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(sourceNode.x - ox, sourceNode.y - oy);
        ctx.lineTo(targetNode.x - ox, targetNode.y - oy);
        ctx.stroke();
      } else if (edge.type === "triple") {
        // Draw triple lines
        const ox = -uy * 3.5;
        const oy = ux * 3.5;

        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sourceNode.x + ox, sourceNode.y + oy);
        ctx.lineTo(targetNode.x + ox, targetNode.y + oy);
        ctx.moveTo(sourceNode.x, sourceNode.y);
        ctx.lineTo(targetNode.x, targetNode.y);
        ctx.moveTo(sourceNode.x - ox, sourceNode.y - oy);
        ctx.lineTo(targetNode.x - ox, targetNode.y - oy);
        ctx.stroke();
      } else {
        // Single bond or aromatic ring bond
        ctx.lineWidth = 2.2;
        if (sourceNode.isAromatic && targetNode.isAromatic) {
          ctx.strokeStyle = "rgba(99, 102, 241, 0.5)"; // indigo tinted aromatic bond
          ctx.setLineDash([3, 2]);
        } else {
          ctx.setLineDash([]);
        }
        ctx.beginPath();
        ctx.moveTo(sourceNode.x, sourceNode.y);
        ctx.lineTo(targetNode.x, targetNode.y);
        ctx.stroke();
        ctx.setLineDash([]); // Reset
      }
    });

    // 2. Draw Atoms (Nodes)
    nodes.forEach(node => {
      const style = ELEMENT_COLORS[node.element] || ELEMENT_COLORS.Default;
      const isHovered = hoveredNode?.id === node.id;
      const radius = isHovered ? 12 : 9.5;

      // Pulse circle outline for active hover
      if (isHovered) {
        ctx.strokeStyle = "rgba(99, 102, 241, 0.5)";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw element colored background circle
      ctx.fillStyle = style.bg;
      ctx.strokeStyle = style.border;
      ctx.lineWidth = 1.8;

      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Small element label inside (hide C to look cleaner like official chemical structures unless hovered)
      if (node.element !== "C" || isHovered) {
        ctx.fillStyle = style.text;
        ctx.font = `bold ${isHovered ? "10px" : "9px"} "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(node.element, node.x, node.y + 0.3);
      } else {
        // Draw carbon vertex dot
        ctx.fillStyle = style.border;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    ctx.restore();
  }, [nodes, edges, zoom, pan, hoveredNode]);

  // Reset viewport layout
  const handleResetLayout = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    // Soft shake nodes to trigger re-stabilization
    setNodes(prev => prev.map(n => ({
      ...n,
      x: n.x + (Math.random() - 0.5) * 15,
      y: n.y + (Math.random() - 0.5) * 15,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 5
    })));
  };

  // Coordinate converter: Screen coordinate -> Canvas Simulation space coordinate
  const screenToSimSpace = (clientX: number, clientY: number): { x: number; y: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const screenX = clientX - rect.left;
    const screenY = clientY - rect.top;

    // Inverse translation applied in ctx.translate and ctx.scale
    const simX = (screenX - canvas.width / 2 - pan.x) / zoom;
    const simY = (screenY - canvas.height / 2 - pan.y) / zoom;

    return { x: simX, y: simY };
  };

  // Mouse handlers for dragging background or nodes
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const simPos = screenToSimSpace(e.clientX, e.clientY);

    // Check if clicked near an atom node
    const clickedNode = nodes.find(node => {
      const dist = Math.sqrt((node.x - simPos.x) ** 2 + (node.y - simPos.y) ** 2);
      return dist <= 14;
    });

    if (clickedNode) {
      setActiveDragNodeId(clickedNode.id);
    } else {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const simPos = screenToSimSpace(e.clientX, e.clientY);

    if (activeDragNodeId !== null) {
      // Lock node position to simulation mouse coordinates
      setNodes(prev => prev.map(node => {
        if (node.id === activeDragNodeId) {
          return { ...node, x: simPos.x, y: simPos.y, vx: 0, vy: 0 };
        }
        return node;
      }));
    } else if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }

    // Set hovered node
    const nearbyNode = nodes.find(node => {
      const dist = Math.sqrt((node.x - simPos.x) ** 2 + (node.y - simPos.y) ** 2);
      return dist <= 14;
    });
    setHoveredNode(nearbyNode || null);
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
    setActiveDragNodeId(null);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const scaleFactor = 1.05;
    const nextZoom = e.deltaY < 0 ? zoom * scaleFactor : zoom / scaleFactor;
    setZoom(Math.min(3, Math.max(0.4, nextZoom)));
  };

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl relative" ref={containerRef}>
      {/* Background visual hex accents */}
      <div className="absolute top-0 left-0 w-full h-full bg-grid-pattern opacity-10 pointer-events-none" />
      
      {/* Header Info Banner */}
      <div className="px-5 py-3.5 bg-slate-950/40 border-b border-slate-800/60 flex items-center justify-between relative z-10">
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <Maximize2 size={13} className="text-indigo-400" />
            <span>Interactive 2D Molecular Topology</span>
          </h4>
          <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
            Atom count: {nodes.length} | Ring connectors mapped: {edges.length - nodes.length + 1 > 0 ? edges.length - nodes.length + 1 : 0}
          </p>
        </div>
        
        {/* Interaction controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoom(prev => Math.min(3, prev * 1.15))}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn size={13} />
          </button>
          <button
            onClick={() => setZoom(prev => Math.max(0.4, prev / 1.15))}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut size={13} />
          </button>
          <button
            onClick={handleResetLayout}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition-all cursor-pointer flex items-center gap-1 text-[10px] font-semibold"
            title="Re-anneal (Reset Physics)"
          >
            <RotateCcw size={12} />
            <span className="font-mono">RE-ANNEAL</span>
          </button>
        </div>
      </div>

      {/* Main Canvas view area */}
      <div className="relative h-[340px] cursor-grab active:cursor-grabbing select-none bg-slate-950/20">
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onWheel={handleWheel}
          className="w-full h-full block"
        />

        {/* Floating helper hints */}
        {nodes.length > 0 && (
          <div className="absolute bottom-3 left-4 text-[9px] font-mono text-slate-500 bg-slate-950/80 px-2 py-1.5 rounded-lg border border-slate-900 flex items-center gap-1.5 pointer-events-none">
            <HelpCircle size={10} className="text-slate-400" />
            <span>Drag atoms to rotate • Pinch/Scroll to zoom • Double click resets</span>
          </div>
        )}

        {/* Detailed atom tooltip panel */}
        {hoveredNode && (
          <div className="absolute top-4 left-4 bg-slate-950/90 border border-indigo-500/20 rounded-xl p-3 shadow-xl backdrop-blur-md text-left font-mono text-[10px] space-y-1 select-none pointer-events-none z-20 w-44">
            <p className="text-[9px] text-indigo-400 uppercase font-bold tracking-wider mb-1">Atom Diagnostics</p>
            <div className="flex justify-between items-center border-b border-slate-900 pb-1 mb-1">
              <span className="text-slate-400">Element:</span>
              <span className="text-white font-bold">{(ELEMENT_COLORS[hoveredNode.element] || ELEMENT_COLORS.Default).name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Node ID:</span>
              <span className="text-slate-300">#{hoveredNode.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Coords:</span>
              <span className="text-slate-300">{Math.round(hoveredNode.x)}, {Math.round(hoveredNode.y)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Valence:</span>
              <span className="text-slate-300">
                {edges.filter(e => e.source === hoveredNode.id || e.target === hoveredNode.id).length} bonds
              </span>
            </div>
          </div>
        )}

        {/* Fallback empty view */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-slate-950/30">
            <Maximize2 className="text-slate-600 animate-pulse mb-3" size={24} />
            <p className="text-xs font-mono text-slate-400">Awaiting molecular SMILES configuration...</p>
            <p className="text-[10px] text-slate-600 mt-1">{smiles}</p>
          </div>
        )}
      </div>

      {/* Element Legend footer */}
      <div className="px-5 py-2.5 bg-slate-950/60 border-t border-slate-900/80 flex flex-wrap gap-3 items-center justify-start text-[10px] font-mono text-slate-400">
        <span className="text-[9px] uppercase font-bold text-slate-500 mr-1">Legend:</span>
        {Object.entries(ELEMENT_COLORS).filter(([k]) => ["C", "N", "O", "S", "Cl", "F"].includes(k)).map(([key, style]) => (
          <div key={key} className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full border" style={{ backgroundColor: style.bg, borderColor: style.border }} />
            <span>{style.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
