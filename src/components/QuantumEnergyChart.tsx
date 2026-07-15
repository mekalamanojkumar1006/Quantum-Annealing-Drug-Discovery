import React, { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ReferenceLine,
  Legend
} from "recharts";
import { Cpu, Zap, TrendingDown, Thermometer, Radio } from "lucide-react";
import GlassCard from "./GlassCard";

interface QuantumPathPoint {
  iteration: number;
  temperature: number;
  field: number;
  energy: number;
}

interface QuantumEnergyChartProps {
  data: QuantumPathPoint[];
  finalEnergy: number;
}

export default function QuantumEnergyChart({ data, finalEnergy }: QuantumEnergyChartProps) {
  const [activeMetric, setActiveMetric] = useState<"both" | "energy" | "schedule">("both");

  // Calculate high-fidelity stats for display cards
  const stats = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        initialEnergy: 0,
        finalEnergy: 0,
        energyDrop: 0,
        totalSteps: 0,
        averageField: 0,
        startTemp: 0
      };
    }

    const initialEnergy = data[0].energy;
    const lastEnergy = data[data.length - 1].energy;
    const energyDrop = initialEnergy - lastEnergy;
    const totalSteps = data.length;
    const sumField = data.reduce((sum, pt) => sum + pt.field, 0);
    const startTemp = data[0].temperature;

    return {
      initialEnergy: parseFloat(initialEnergy.toFixed(4)),
      finalEnergy: parseFloat(lastEnergy.toFixed(4)),
      energyDrop: parseFloat(energyDrop.toFixed(4)),
      totalSteps,
      averageField: parseFloat((sumField / totalSteps).toFixed(3)),
      startTemp: parseFloat(startTemp.toFixed(3))
    };
  }, [data]);

  if (!data || data.length === 0) {
    return (
      <GlassCard className="p-6 text-center">
        <Cpu className="mx-auto text-slate-500 animate-pulse mb-3" size={28} />
        <p className="text-xs font-mono text-slate-400">No quantum path data available for this candidate.</p>
      </GlassCard>
    );
  }

  // Custom tooltips to present quantum variables professionally
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const stepData = payload[0].payload as QuantumPathPoint;
      return (
        <div className="bg-slate-950/95 border border-indigo-500/30 rounded-xl p-3 shadow-xl backdrop-blur-md font-mono text-[10px] space-y-1.5 w-56 text-left">
          <p className="text-[9px] text-purple-400 uppercase font-bold tracking-wider border-b border-slate-900 pb-1.5 mb-1.5">
            Annealing Cycle #{label}
          </p>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Hamiltonian (E):</span>
            <span className="text-white font-bold">{stepData.energy.toFixed(4)} eV</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Tunneling Field (Γ):</span>
            <span className="text-cyan-400 font-bold">{stepData.field.toFixed(3)} T</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Thermal Temp (T):</span>
            <span className="text-amber-400 font-bold">{stepData.temperature.toFixed(3)} K</span>
          </div>
          <div className="border-t border-slate-900 pt-1.5 mt-1 text-[8px] text-slate-500 text-center">
            Quantum Monte Carlo Integration State
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <GlassCard className="space-y-6">
      {/* Chart Header block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-4">
        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Cpu size={14} className="text-purple-400 animate-spin-slow" />
            <span>Quantum Annealing descent pathway</span>
          </h3>
          <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
            Hamiltonian convergence profile analyzed via Transverse Ising Field optimization
          </p>
        </div>

        {/* Metric Toggle Filters */}
        <div className="flex items-center gap-1 bg-slate-950/60 border border-slate-800/80 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveMetric("both")}
            className={`px-3 py-1 rounded-lg text-[9px] font-mono font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeMetric === "both"
                ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20"
                : "text-slate-500 hover:text-slate-300 border border-transparent"
            }`}
          >
            Dual View
          </button>
          <button
            onClick={() => setActiveMetric("energy")}
            className={`px-3 py-1 rounded-lg text-[9px] font-mono font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeMetric === "energy"
                ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                : "text-slate-500 hover:text-slate-300 border border-transparent"
            }`}
          >
            Energy Only
          </button>
          <button
            onClick={() => setActiveMetric("schedule")}
            className={`px-3 py-1 rounded-lg text-[9px] font-mono font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              activeMetric === "schedule"
                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                : "text-slate-500 hover:text-slate-300 border border-transparent"
            }`}
          >
            Schedules
          </button>
        </div>
      </div>

      {/* Main Stats Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3 text-left">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">Initial Energy</span>
          <span className="text-xs font-mono font-bold text-slate-300 block mt-1">{stats.initialEnergy} eV</span>
        </div>
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3 text-left">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">Ground Energy</span>
          <span className="text-xs font-mono font-bold text-purple-400 block mt-1">{stats.finalEnergy} eV</span>
        </div>
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3 text-left">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">Optimization Gain</span>
          <span className="text-xs font-mono font-bold text-emerald-400 block mt-1 flex items-center gap-1">
            <TrendingDown size={11} />
            <span>-{stats.energyDrop} eV</span>
          </span>
        </div>
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3 text-left">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">Descent Cycles</span>
          <span className="text-xs font-mono font-bold text-cyan-400 block mt-1">{stats.totalSteps} steps</span>
        </div>
      </div>

      {/* Recharts Render Area */}
      <div className="h-[230px] w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 15, bottom: 5, left: -20 }}>
            <defs>
              {/* Sleek metallic gradients for fill graphs */}
              <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="fieldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.1} />
                <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
            
            <XAxis
              dataKey="iteration"
              stroke="rgba(255,255,255,0.2)"
              fontSize={8}
              fontFamily="monospace"
              tickLine={false}
              label={{ value: "Annealing Iteration Steps", position: "bottom", offset: -3, fill: "rgba(255,255,255,0.3)", fontSize: 8, fontFamily: "monospace" }}
            />

            {/* Left Y-Axis for Ising Hamiltonian Energy */}
            <YAxis
              yAxisId="left"
              stroke="rgba(139, 92, 246, 0.4)"
              fontSize={8}
              fontFamily="monospace"
              tickLine={false}
              domain={["auto", "auto"]}
              label={{ value: "Ising Energy (eV)", angle: -90, position: "insideLeft", offset: 10, fill: "rgba(139, 92, 246, 0.5)", fontSize: 8, fontFamily: "monospace" }}
            />

            {/* Right Y-Axis for Annealing Schedules (field & temp) */}
            <YAxis
              yAxisId="right"
              orientation="right"
              stroke="rgba(6, 182, 212, 0.4)"
              fontSize={8}
              fontFamily="monospace"
              tickLine={false}
              domain={[0, "auto"]}
              label={{ value: "Field (T) / Temp (K)", angle: 90, position: "insideRight", offset: 10, fill: "rgba(6, 182, 212, 0.5)", fontSize: 8, fontFamily: "monospace" }}
            />

            <RechartsTooltip content={<CustomTooltip />} />

            {/* Final state target reference threshold */}
            <ReferenceLine
              yAxisId="left"
              y={finalEnergy}
              stroke="rgba(16, 185, 129, 0.3)"
              strokeDasharray="4 4"
              label={{
                value: `Converged Target: ${finalEnergy} eV`,
                fill: "rgba(16, 185, 129, 0.7)",
                fontSize: 8,
                fontFamily: "monospace",
                position: "top"
              }}
            />

            {/* Energy Plot */}
            {(activeMetric === "both" || activeMetric === "energy") && (
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="energy"
                name="Hamiltonian Energy (eV)"
                stroke="#8B5CF6"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#energyGrad)"
                activeDot={{ r: 5, stroke: "#a78bfa", strokeWidth: 1 }}
              />
            )}

            {/* Transverse Tunneling Field Schedule */}
            {(activeMetric === "both" || activeMetric === "schedule") && (
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="field"
                name="Transverse Field (Γ)"
                stroke="#06B6D4"
                strokeWidth={1.5}
                fillOpacity={1}
                fill="url(#fieldGrad)"
                activeDot={{ r: 4 }}
              />
            )}

            {/* Heat Schedule */}
            {(activeMetric === "both" || activeMetric === "schedule") && (
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="temperature"
                name="Thermal Temp (T)"
                stroke="#F59E0B"
                strokeWidth={1.2}
                strokeDasharray="3 3"
                fillOpacity={1}
                fill="url(#tempGrad)"
                activeDot={{ r: 3 }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Contextual schedule explanations footer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/20 border border-slate-900/60 rounded-xl p-3.5 text-left text-[10px] font-mono text-slate-400">
        <div className="flex gap-2.5">
          <Radio size={14} className="text-cyan-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-slate-300 font-bold uppercase block">Coherent Tunneling Dynamics</span>
            <span className="text-slate-500 leading-normal">
              The transverse field (Γ) starts high to allow wide structural state search, then decays geometrically, forcing the spin configuration into the classical ground state.
            </span>
          </div>
        </div>

        <div className="flex gap-2.5">
          <Thermometer size={14} className="text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-slate-300 font-bold uppercase block">Thermal Fluctuations Schedule</span>
            <span className="text-slate-500 leading-normal">
              Sub-Kelvin simulation cooling schedule (T) works in tandem with quantum tunneling to escape high energy boundaries and avoid trap states.
            </span>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
