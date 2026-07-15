import React, { useState } from "react";
import { Info } from "lucide-react";

interface FingerprintGridProps {
  fingerprint: number[]; // Length 16 array of 0s and 1s
}

// Map of bit indexes to structural substructure descriptors
const BIT_DESCRIPTIONS: Record<number, { title: string; desc: string }> = {
  0: { title: "Carbon Backbone (C)", desc: "Basic carbon-carbon framework present in organic skeletons." },
  1: { title: "Oxygen Heteroatoms (O)", desc: "Oxygen atoms involved in ethers, esters, or heterocyclic links." },
  2: { title: "Nitrogen Heteroatoms (N)", desc: "Nitrogen structures representing basic amines, nitriles, or rings." },
  3: { title: "Sulfur Group (S)", desc: "Sulfur containing structures, including thioethers or sulfonyl groups." },
  4: { title: "Fluorine (F) Accents", desc: "Fluorinated chains, highly valuable in modern CNS drug designs." },
  5: { title: "Chlorine (Cl) Accents", desc: "Chlorinated rings, commonly present in lipophilic sedatives." },
  6: { title: "Bromine/Iodine (Br/I)", desc: "Heavy halogens, representing hydrophobic molecular weight anchors." },
  7: { title: "Double Bonds (=)", desc: "Unsaturation indicators, representing alkenes or double bonds." },
  8: { title: "Triple Bonds (#)", desc: "Alkyne linkages, introducing high rigidity to candidate skeletons." },
  9: { title: "Carbon-Carbon Alkanes (CC)", desc: "Standard carbon chain elongation, heavily favoring lipophilicity." },
  10: { title: "Ether/Alcohol Links (CO)", desc: "Single bond oxygen junctions, affecting polar surface profiles." },
  11: { title: "Amine/Amide Links (CN)", desc: "Nitrogen-carbon single bonds, critical for protein target binding." },
  12: { title: "Carbonyl Moiety (C=O)", desc: "Carbon double bonded to oxygen, adding local polar moments." },
  13: { title: "Aromatic Unsaturation (C=C)", desc: "Aromatic system subgraphs, reinforcing pi-pi stacking capacity." },
  14: { title: "Hydroxyl Donors (-OH)", desc: "Oxygen attached to hydrogen; acts as strong H-bond donor (TPSA increase)." },
  15: { title: "Amine Donors (-NH)", desc: "Nitrogen attached to hydrogen; key hydrogen-bonding donor for binding." },
};

export default function FingerprintGrid({ fingerprint }: FingerprintGridProps) {
  const [hoveredBit, setHoveredBit] = useState<number | null>(null);

  // Fallback to empty if not 16 bits
  const bits = fingerprint && fingerprint.length === 16 ? fingerprint : new Array(16).fill(0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
        <Info size={14} className="text-indigo-400" />
        <span>Hover over bits to inspect chemical sub-features:</span>
      </div>

      <div className="grid grid-cols-4 gap-2.5 max-w-[280px] mx-auto sm:mx-0">
        {bits.map((bit, idx) => {
          const isActive = bit === 1;
          const isHovered = hoveredBit === idx;

          return (
            <div
              key={idx}
              className={`
                aspect-square rounded-xl flex flex-col items-center justify-center relative cursor-pointer
                transition-all duration-200 border text-xs font-mono
                ${
                  isActive
                    ? "bg-gradient-to-br from-indigo-500/20 to-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.15)]"
                    : "bg-slate-950/40 border-slate-800 text-slate-600 hover:border-slate-700"
                }
                ${isHovered ? "scale-105 border-indigo-500/60 z-10" : ""}
              `}
              onMouseEnter={() => setHoveredBit(idx)}
              onMouseLeave={() => setHoveredBit(null)}
              id={`fingerprint-bit-${idx}`}
            >
              <span className="text-[10px] text-slate-500 absolute top-1 left-1.5">{idx}</span>
              <span className={`text-base font-bold ${isActive ? "text-cyan-400 text-glow-cyan" : "text-slate-700"}`}>
                {bit}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bit Description Panel */}
      <div className="h-[75px] bg-slate-950/50 rounded-xl p-3 border border-slate-800/60 flex flex-col justify-center text-xs">
        {hoveredBit !== null ? (
          <div>
            <div className="flex items-center gap-1.5 font-bold font-display text-indigo-300 mb-0.5">
              <span className="px-1.5 py-0.5 bg-indigo-500/25 rounded text-[10px] font-mono text-indigo-400">
                Bit {hoveredBit}
              </span>
              <span>{BIT_DESCRIPTIONS[hoveredBit].title}</span>
              <span className="ml-auto font-mono text-[10px]">
                {bits[hoveredBit] === 1 ? (
                  <span className="text-emerald-400">Present</span>
                ) : (
                  <span className="text-slate-500">Absent</span>
                )}
              </span>
            </div>
            <p className="text-slate-400 leading-normal line-clamp-2">
              {BIT_DESCRIPTIONS[hoveredBit].desc}
            </p>
          </div>
        ) : (
          <div className="text-center text-slate-500 italic py-2">
            Hover over any fingerprint tile to decode molecular subgraph features.
          </div>
        )}
      </div>
    </div>
  );
}
