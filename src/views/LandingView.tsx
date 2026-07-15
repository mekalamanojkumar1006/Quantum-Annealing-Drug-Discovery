import React from "react";
import { motion } from "motion/react";
import { 
  Zap, 
  Cpu, 
  Binary, 
  Activity, 
  Database, 
  TrendingUp, 
  ArrowRight, 
  Github, 
  Atom,
  ChevronRight,
  Sparkles
} from "lucide-react";
import GlassCard from "../components/GlassCard";

interface LandingViewProps {
  onNavigate: (view: "login" | "register" | "dashboard" | "predict") => void;
  isAuthenticated: boolean;
}

export default function LandingView({ onNavigate, isAuthenticated }: LandingViewProps) {
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col">
      {/* Decorative Blur Background Particles */}
      <div className="absolute top-[15%] left-[10%] w-[350px] h-[350px] rounded-full bg-indigo-500/10 blur-[120px] animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[10%] w-[400px] h-[400px] rounded-full bg-cyan-500/10 blur-[130px] animate-pulse-slow" style={{ animationDelay: "3s" }} />

      {/* Navigation Header */}
      <header className="relative z-10 border-b border-white/5 bg-slate-950/20 backdrop-blur-md px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-cyan-500 p-[1.5px] shadow-[0_0_15px_rgba(99,102,241,0.3)] animate-spin-slow">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                <Atom size={18} className="text-cyan-400" />
              </div>
            </div>
            <div>
              <span className="font-display font-bold text-base tracking-tight text-white block">
                QuantumDrug
              </span>
              <span className="text-[9px] font-mono tracking-widest text-slate-400 block -mt-1 uppercase">
                Annealing Platform
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => onNavigate(isAuthenticated ? "dashboard" : "login")}
              className="px-4 py-2 rounded-xl text-xs font-medium border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all text-slate-300"
              id="header-login-btn"
            >
              {isAuthenticated ? "Dashboard" : "Sign In"}
            </button>
            <button 
              onClick={() => onNavigate(isAuthenticated ? "predict" : "register")}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-[0_0_12px_rgba(99,102,241,0.3)] hover:brightness-110 active:scale-95 transition-all"
              id="header-cta-btn"
            >
              {isAuthenticated ? "Start Screening" : "Get Started"}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 relative z-10 max-w-7xl mx-auto px-6 py-12 md:py-20 grid md:grid-cols-12 gap-12 items-center">
        <div className="md:col-span-7 space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-[11px] font-mono text-indigo-300 tracking-wide">
            <Sparkles size={12} className="animate-pulse" />
            <span>Next-Gen Computational Pharmacology Platform</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold text-white leading-[1.1] tracking-tight">
            Quantum Annealing <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Drug Discovery System
            </span>
          </h1>

          <p className="text-sm md:text-base text-slate-400 leading-relaxed max-w-xl">
            A state-of-the-art computational chemistry pipeline. Predict Blood-Brain Barrier Permeability (BBBP) 
            using high-performance Machine Learning Ensembles, and harness Ising Hamiltonian Quantum Annealing 
            simulations to select optimized, high-diversity lead drug candidates.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
            <button
              onClick={() => onNavigate(isAuthenticated ? "predict" : "register")}
              className="px-6 py-3.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(99,102,241,0.6)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              id="hero-primary-btn"
            >
              <span>Launch Screening Platform</span>
              <ArrowRight size={16} />
            </button>
            <a
              href="#workflow"
              className="px-6 py-3.5 rounded-xl text-sm font-medium border border-white/10 hover:border-indigo-500/30 hover:bg-white/5 transition-all text-slate-300 flex items-center justify-center gap-2"
              id="hero-secondary-btn"
            >
              <span>Explore Chemistry Workflow</span>
            </a>
          </div>

          {/* Academic Affiliation Box */}
          <div className="pt-6 border-t border-slate-800/40 grid grid-cols-2 gap-4 max-w-md">
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-500 tracking-wider block">Project Domain</span>
              <span className="text-xs font-semibold text-slate-300 block">Quantum Bio-Informatics</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-500 tracking-wider block">Target Metric</span>
              <span className="text-xs font-semibold text-slate-300 block">Blood-Brain Barrier (BBBP)</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Visualization Panel */}
        <div className="md:col-span-5 flex justify-center">
          <GlassCard className="w-full max-w-sm aspect-square flex flex-col justify-between relative group shadow-[0_0_50px_rgba(99,102,241,0.1)]">
            {/* Overlay grid animation */}
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-cyan-500/5 opacity-40 rounded-2xl group-hover:opacity-60 transition-opacity" />

            {/* Molecule Spinning Sphere Core */}
            <div className="flex-1 flex flex-col items-center justify-center relative">
              <motion.div
                className="w-48 h-48 rounded-full border-2 border-indigo-500/10 border-dashed absolute animate-spin-slow flex items-center justify-center"
                style={{ animationDuration: "20s" }}
              />
              <motion.div
                className="w-36 h-36 rounded-full border border-cyan-500/10 border-dotted absolute animate-spin-slow flex items-center justify-center"
                style={{ animationDuration: "12s", animationDirection: "reverse" }}
              />
              
              {/* Core Floating Molecule Representation */}
              <div className="w-24 h-24 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center shadow-[0_0_30px_rgba(99,102,241,0.2)] z-10">
                <Atom size={44} className="text-cyan-400 animate-pulse" />
              </div>

              {/* Glowing mini qubits floating */}
              <div className="absolute top-12 left-12 w-3 h-3 bg-indigo-500 rounded-full animate-ping" />
              <div className="absolute bottom-12 right-12 w-2.5 h-2.5 bg-cyan-400 rounded-full animate-pulse" />
              <div className="absolute top-24 right-10 w-2 h-2 bg-purple-500 rounded-full" />
            </div>

            {/* Simulated Live Analytics Readout */}
            <div className="relative z-10 bg-slate-950/60 rounded-xl p-3 border border-white/5 font-mono text-[10px]">
              <div className="flex justify-between text-slate-400 mb-1">
                <span>SYSTEM STATUS</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  STABLE
                </span>
              </div>
              <div className="text-slate-500">
                <span>$ d-wave-ocean --solve qubo_molecular_matrix</span>
                <span className="block text-indigo-300 mt-1">Ground State Energy: -14.832 eV</span>
                <span className="block text-cyan-400">Quantum State Probability: 99.41%</span>
              </div>
            </div>
          </GlassCard>
        </div>
      </main>

      {/* Technological Pillars Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-16 border-t border-slate-900/80">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-3">
            Core Scientific Pillars
          </h2>
          <p className="text-xs md:text-sm text-slate-400">
            Fusing advanced neural learning with simulated quantum heuristics to solve the computational bottlenecks of CNS pharmacology.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <GlassCard className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/15 flex items-center justify-center border border-indigo-500/35">
              <Binary className="text-indigo-400" size={20} />
            </div>
            <h3 className="text-base font-display font-semibold text-white">1. SMILES Vectorization</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Validates and translates standard SMILES formulas into structural descriptor matrices and 16-bit Morgan Chemical Fingerprints representing organic frameworks.
            </p>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center border border-purple-500/35">
              <Cpu className="text-purple-400" size={20} />
            </div>
            <h3 className="text-base font-display font-semibold text-white">2. ML Ensemble Prediction</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Leverages an ensemble of Random Forest, XGBoost, and LightGBM models trained on the BBBP dataset to generate highly accurate blood-brain permeability probabilities.
            </p>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center border border-cyan-500/35">
              <Zap className="text-cyan-400" size={20} />
            </div>
            <h3 className="text-base font-display font-semibold text-white">3. Quantum Ising Annealing</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Models candidate libraries as a QUBO Ising Hamiltonian. Simulates transverse-field quantum tunneling to solve candidate diversity constraints, yielding non-redundant lead molecules.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* Workflow Timeline Diagram */}
      <section id="workflow" className="relative z-10 max-w-7xl mx-auto px-6 py-16 border-t border-slate-900/80">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-white mb-3">
            System Screening Workflow
          </h2>
          <p className="text-xs md:text-sm text-slate-400">
            A comprehensive pipeline resolving chemical inputs to quantum optimized lead lists.
          </p>
        </div>

        <div className="grid sm:grid-cols-5 gap-4 relative">
          {/* Connecting arrow lines for desktop */}
          <div className="hidden sm:block absolute top-[40px] left-[15%] right-[15%] h-[1px] bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 opacity-20 pointer-events-none z-0" />

          {[
            { num: "01", step: "Molecular SMILES", desc: "User uploads single SMILES or batch chemical file.", icon: Database, color: "text-indigo-400" },
            { num: "02", step: "Featurization", desc: "Extract MW, TPSA, LogP, and Morgan Fingerprints.", icon: Binary, color: "text-indigo-300" },
            { num: "03", step: "Ensemble ML", desc: "RF, XGBoost, & LightGBM predict permeability probability.", icon: Activity, color: "text-purple-400" },
            { num: "04", step: "Quantum Solving", desc: "QUBO is formed to penalize structural redundancy.", icon: Cpu, color: "text-purple-300" },
            { num: "05", step: "Optimized Leads", desc: "Platform outputs top diverse BBB-permeable drug scaffolds.", icon: Sparkles, color: "text-cyan-400" }
          ].map((w, index) => (
            <div key={index} className="relative z-10">
              <GlassCard className="h-full flex flex-col justify-between p-4 hover:border-indigo-500/20">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-mono font-bold text-slate-500">{w.num}</span>
                  <w.icon size={18} className={w.color} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-200">{w.step}</h4>
                  <p className="text-[10px] text-slate-400 leading-normal">{w.desc}</p>
                </div>
              </GlassCard>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 bg-slate-950/40 py-8 px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] text-slate-500 text-center sm:text-left">
          <div>
            <p className="text-slate-400 font-semibold font-display text-xs mb-1">
              Quantum Annealing-Based Drug Discovery System
            </p>
            <p>Quantum Annealing Drug Discovery (QADD) Laboratory © 2026</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">QADD Labs</span>
            <span className="text-slate-400">High-Performance Computing & Drug Optimization</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
