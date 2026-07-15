import React from "react";

export default function BackgroundEffect() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0 theme-bg">
      {/* Dark space base */}
      <div className="absolute inset-0 bg-bg-dark" id="bg-base" />

      {/* Floating Gradient Orbs */}
      <div className="absolute w-[500px] h-[500px] -top-20 -left-20 bg-[#6366F1] rounded-full blur-[140px] opacity-20 animate-pulse-slow" />
      <div className="absolute w-[400px] h-[400px] -bottom-20 -right-20 bg-[#06B6D4] rounded-full blur-[140px] opacity-20 animate-pulse-slow" style={{ animationDelay: "3s" }} />
      <div className="absolute top-[45%] left-[45%] w-[450px] h-[450px] rounded-full bg-[#8B5CF6] blur-[150px] opacity-[0.12] animate-pulse-slow" style={{ animationDelay: "6s" }} />

      {/* Interactive Cyber-Mesh Lines Grid */}
      <div 
        className="absolute inset-0 opacity-[0.03]" 
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: "60px 60px",
        }}
      />

      {/* Subtle Floating Chemical Molecule Blobs */}
      <div className="absolute top-[20%] right-[15%] opacity-15 animate-float">
        <svg width="120" height="120" viewBox="0 0 100 100" fill="none" stroke="currentColor" className="text-cyan-400" strokeWidth="1.5">
          <circle cx="50" cy="20" r="8" fill="rgba(6, 182, 212, 0.2)" />
          <line x1="50" y1="28" x2="25" y2="45" />
          <line x1="50" y1="28" x2="75" y2="45" />
          <circle cx="25" cy="45" r="6" fill="rgba(6, 182, 212, 0.1)" />
          <circle cx="75" cy="45" r="6" fill="rgba(6, 182, 212, 0.1)" />
          <line x1="25" y1="51" x2="25" y2="75" />
          <circle cx="25" cy="75" r="8" fill="rgba(6, 182, 212, 0.2)" />
          <line x1="75" y1="51" x2="50" y2="68" />
          <circle cx="50" cy="68" r="5" />
        </svg>
      </div>

      <div className="absolute bottom-[25%] left-[10%] opacity-10 animate-float-delayed">
        <svg width="150" height="150" viewBox="0 0 100 100" fill="none" stroke="currentColor" className="text-purple-400" strokeWidth="1">
          <polygon points="50,10 85,30 85,70 50,90 15,70 15,30" strokeDasharray="3 3" />
          <circle cx="50" cy="10" r="4" fill="currentColor" />
          <circle cx="85" cy="30" r="4" fill="currentColor" />
          <circle cx="85" cy="70" r="4" fill="currentColor" />
          <circle cx="50" cy="90" r="4" fill="currentColor" />
          <circle cx="15" cy="70" r="4" fill="currentColor" />
          <circle cx="15" cy="30" r="4" fill="currentColor" />
          <line x1="50" y1="10" x2="50" y2="50" />
          <line x1="85" y1="30" x2="50" y2="50" />
          <line x1="15" y1="70" x2="50" y2="50" />
          <circle cx="50" cy="50" r="6" fill="rgba(139, 92, 246, 0.3)" />
        </svg>
      </div>
    </div>
  );
}
