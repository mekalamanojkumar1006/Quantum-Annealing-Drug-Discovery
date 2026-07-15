import React from "react";
import { motion } from "motion/react";

interface GaugeMeterProps {
  probability: number; // 0 to 1
  label?: string;
  size?: number;
}

export default function GaugeMeter({ probability, label = "Permeability", size = 200 }: GaugeMeterProps) {
  const percentage = Math.round(probability * 100);
  
  // Semicircle parameters
  const radius = 70;
  const strokeWidth = 12;
  const center = 100;
  const circumference = Math.PI * radius; // Half-circle circumference
  const strokeDashoffset = circumference - probability * circumference;

  // Needle rotation degrees (from -90 to +90)
  const needleRotation = -90 + probability * 180;

  // Determine label colors and classifications
  let statusText = "Non-Permeable (CNS-)";
  let statusColor = "text-red-400";
  
  if (probability >= 0.70) {
    statusText = "Highly Permeable (CNS+)";
    statusColor = "text-emerald-400";
  } else if (probability >= 0.50) {
    statusText = "Permeable (CNS+)";
    statusColor = "text-teal-400";
  } else if (probability >= 0.35) {
    statusText = "Low Permeability (Borderline)";
    statusColor = "text-amber-400";
  }

  return (
    <div className="flex flex-col items-center justify-center p-2">
      <div className="relative w-full max-w-[210px] aspect-[200/120] mx-auto">
        <svg
          viewBox="0 0 200 120"
          className="w-full h-full overflow-visible"
          id="bbbp-gauge-svg"
        >
          <defs>
            <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EF4444" /> {/* Red */}
              <stop offset="50%" stopColor="#F59E0B" /> {/* Amber */}
              <stop offset="100%" stopColor="#22C55E" /> {/* Green */}
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Background Arc */}
          <path
            d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius} ${center}`}
            fill="none"
            stroke="rgba(255, 255, 255, 0.08)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Active Progress Arc */}
          <motion.path
            d={`M ${center - radius} ${center} A ${radius} ${radius} 0 0 1 ${center + radius} ${center}`}
            fill="none"
            stroke="url(#gaugeGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />

          {/* Core Center Hub - Minimalist accent */}
          <circle cx={center} cy={center} r="4" fill="#f8fafc" opacity="0.3" />
          <circle cx={center} cy={center} r="7" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />

          {/* Semicircle center percentage (Integrated directly in SVG to prevent scaling alignment shift) */}
          <text
            x={center}
            y={center - 14}
            textAnchor="middle"
            fill="#ffffff"
            fontSize="32"
            fontWeight="bold"
            letterSpacing="-0.5"
            className="font-display select-none"
          >
            {percentage}%
          </text>
          
          {/* Sub-label inside the arc */}
          <text
            x={center}
            y={center + 6}
            textAnchor="middle"
            fill="rgba(255, 255, 255, 0.45)"
            fontSize="7.5"
            fontWeight="600"
            letterSpacing="2"
            className="font-mono uppercase select-none tracking-[0.25em]"
          >
            {label}
          </text>

          {/* Animated Needle - Premium floating pointer that does not cross or overlap center text */}
          <g
            style={{
              transform: `rotate(${needleRotation}deg)`,
              transformOrigin: `${center}px ${center}px`,
              transition: "transform 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            {/* Elegant floating tapered indicator sweeping near the outer arc (radius 70) */}
            <path
              d={`M ${center - 2} ${center - 46} L ${center} ${center - radius - 5} L ${center + 2} ${center - 46} Z`}
              fill="#f8fafc"
              filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.5))"
            />
          </g>

          {/* Gauge Ticks / Indicators */}
          <text x={center - radius - 15} y={center + 12} fill="rgba(255,255,255,0.4)" fontSize="8" textAnchor="middle" fontFamily="sans-serif">0.0</text>
          <text x={center} y={center - radius - 12} fill="rgba(255,255,255,0.4)" fontSize="8" textAnchor="middle" fontFamily="sans-serif">0.5</text>
          <text x={center + radius + 15} y={center + 12} fill="rgba(255,255,255,0.4)" fontSize="8" textAnchor="middle" fontFamily="sans-serif">1.0</text>
        </svg>
      </div>

      {/* Numerical status tag */}
      <div className="mt-4 text-center">
        <p className={`text-sm font-semibold font-sans tracking-wide ${statusColor} text-glow-cyan`}>
          {statusText}
        </p>
      </div>
    </div>
  );
}
