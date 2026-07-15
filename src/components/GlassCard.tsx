import React from "react";
import { motion } from "motion/react";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  onClick?: () => void;
  id?: string;
}

export default function GlassCard({
  children,
  className = "",
  hoverEffect = false,
  onClick,
  id,
}: GlassCardProps) {
  const hasPadding = className.split(" ").some(c => c.startsWith("p-") || c.startsWith("px-") || c.startsWith("py-"));
  const baseClass = `glass-card rounded-2xl ${hasPadding ? "" : "p-6"} relative overflow-hidden transition-all duration-300`;
  const hoverClass = hoverEffect
    ? "hover:border-indigo-500/30 hover:shadow-[0_0_24px_rgba(99,102,241,0.15)] cursor-pointer"
    : "";

  return (
    <motion.div
      id={id}
      className={`${baseClass} ${hoverClass} ${className}`}
      onClick={onClick}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      whileHover={hoverEffect ? { y: -4, scale: 1.01 } : undefined}
    >
      {/* Decorative inner glow reflection */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
      {children}
    </motion.div>
  );
}
