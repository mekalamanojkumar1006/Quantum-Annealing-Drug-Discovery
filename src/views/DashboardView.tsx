import React from "react";
import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  Legend
} from "recharts";
import { 
  Activity, 
  CheckCircle, 
  XCircle, 
  Award, 
  TrendingUp, 
  ChevronRight, 
  Atom, 
  Clock 
} from "lucide-react";
import GlassCard from "../components/GlassCard";
import BBBPDistributionChart from "../components/BBBPDistributionChart";
import { PredictionRecord } from "../types";

interface DashboardViewProps {
  records: PredictionRecord[];
  onSelectRecord: (record: PredictionRecord) => void;
  onNavigate: (view: "predict" | "batch" | "suggest" | "explorer") => void;
}

export default function DashboardView({ records, onSelectRecord, onNavigate }: DashboardViewProps) {
  // Compute analytics
  const totalCount = records.length;
  
  const acceptedRecords = records.filter(
    (r) => r.predictions.ensembleProb >= 0.50 && r.riskLevel !== "High"
  );
  const acceptedCount = acceptedRecords.length;
  
  const rejectedCount = totalCount - acceptedCount;

  const averageProb = totalCount > 0 
    ? parseFloat((records.reduce((sum, r) => sum + r.probability, 0) / totalCount).toFixed(3))
    : 0;

  // Pie Chart Data
  const pieData = [
    { name: "CNS Permeable (Lead)", value: acceptedCount, color: "#22C55E" },
    { name: "CNS Excluded / High Risk", value: rejectedCount, color: "#EF4444" },
  ];

  // Scatter plot data for LogP vs TPSA
  // In pharmacology, the optimal CNS window is: LogP in [1.5, 4.0] and TPSA < 70-90
  const scatterData = records.map((r) => ({
    name: r.name,
    logP: r.features.logP,
    tpsa: r.features.tpsa,
    status: r.predictions.ensembleProb >= 0.5 && r.riskLevel !== "High" ? "Lead" : "Rejected",
    record: r
  }));

  const leadsScatter = scatterData.filter(d => d.status === "Lead");
  const rejectedScatter = scatterData.filter(d => d.status === "Rejected");

  // Top recent predictions limit 4
  const recentRecords = records.slice(0, 4);

  return (
    <div className="text-left space-y-10 md:space-y-12">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">Platform Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1.5 max-w-xl leading-relaxed">
            Real-time analytics monitor for Blood-Brain Barrier transport and Quantum lead candidate libraries.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <button 
            onClick={() => onNavigate("suggest")}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/30 text-cyan-400 transition-all cursor-pointer"
            id="dash-suggest-btn"
          >
            Disease Drug Suggester
          </button>
          <button 
            onClick={() => onNavigate("predict")}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 border border-white/10 text-white transition-all cursor-pointer"
            id="dash-single-btn"
          >
            New Single Prediction
          </button>
          <button 
            onClick={() => onNavigate("batch")}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gradient-to-r from-purple-600 to-cyan-600 hover:brightness-110 text-white transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] cursor-pointer"
            id="dash-batch-btn"
          >
            Run Quantum Batch
          </button>
        </div>
      </div>

      {/* Analytics Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {/* Card 1: Total */}
        <GlassCard hoverEffect={true} className="p-6 flex flex-col justify-between border-t-2 border-t-indigo-500" id="stat-card-total">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Evaluated</span>
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Activity size={14} />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-extrabold font-display text-white tracking-tight">{totalCount}</p>
            <p className="text-[9px] text-slate-500 mt-2.5 font-mono">Database records cached</p>
          </div>
        </GlassCard>

        {/* Card 2: Accepted */}
        <GlassCard hoverEffect={true} className="p-6 flex flex-col justify-between border-t-2 border-t-emerald-500" id="stat-card-accepted">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Accepted Candidates</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <CheckCircle size={14} />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-extrabold font-display text-emerald-400 tracking-tight">{acceptedCount}</p>
            <p className="text-[9px] text-slate-500 mt-2.5 font-mono">
              {totalCount > 0 ? ((acceptedCount / totalCount) * 100).toFixed(1) : "0.0"}% Success Yield
            </p>
          </div>
        </GlassCard>

        {/* Card 3: Rejected */}
        <GlassCard hoverEffect={true} className="p-6 flex flex-col justify-between border-t-2 border-t-red-500" id="stat-card-rejected">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Excluded Assets</span>
            <div className="p-1.5 rounded-lg bg-red-500/10 text-red-400">
              <XCircle size={14} />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-extrabold font-display text-red-400 tracking-tight">{rejectedCount}</p>
            <p className="text-[9px] text-slate-500 mt-2.5 font-mono">CNS excluded or high-risk</p>
          </div>
        </GlassCard>

        {/* Card 4: Avg Prob */}
        <GlassCard hoverEffect={true} className="p-6 flex flex-col justify-between border-t-2 border-t-cyan-500" id="stat-card-avg">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Quantum Confidence</span>
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Award size={14} />
            </div>
          </div>
          <div className="mt-2">
            <p className="text-3xl font-extrabold font-display text-cyan-300 tracking-tight">{(averageProb * 100).toFixed(1)}%</p>
            <p className="text-[9px] text-slate-500 mt-2.5 font-mono">Simulated Annealing V2</p>
          </div>
        </GlassCard>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Plot 1: LogP vs TPSA Scatter Egg Plot */}
        <GlassCard className="lg:col-span-8 flex flex-col justify-between p-6" id="scatter-plot-card">
          <div className="mb-6">
            <h3 className="text-sm font-display font-semibold text-white flex items-center gap-1.5">
              <TrendingUp size={16} className="text-indigo-400" />
              <span>Biophysical CNS Transport Corridor (Egg-Plot)</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Optimal brain penetration requires moderate lipophilicity (LogP 1.5 - 4.0) and low polar surface area (TPSA &lt; 80 Å²).
            </p>
          </div>

          <div className="h-[260px] w-full">
            {totalCount > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: -15 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                  <XAxis 
                    type="number" 
                    dataKey="tpsa" 
                    name="TPSA" 
                    unit=" Å²" 
                    domain={[0, 150]}
                    stroke="rgba(255,255,255,0.4)"
                    fontSize={10}
                    label={{ value: 'Polar Surface Area (TPSA)', position: 'insideBottom', offset: -5, fill: 'rgba(255,255,255,0.4)', fontSize: 9 }}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="logP" 
                    name="LogP" 
                    domain={[-2, 6]}
                    stroke="rgba(255,255,255,0.4)"
                    fontSize={10}
                    label={{ value: 'Lipophilicity (LogP)', angle: -90, position: 'insideLeft', fill: 'rgba(255,255,255,0.4)', fontSize: 9 }}
                  />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2.5 shadow-xl font-sans text-xs">
                            <p className="font-bold text-white mb-0.5">{data.name}</p>
                            <p className="text-slate-400">TPSA: <span className="text-white font-mono">{data.tpsa} Å²</span></p>
                            <p className="text-slate-400">LogP: <span className="text-white font-mono">{data.logP}</span></p>
                            <p className="text-slate-400">Status: <span className={data.status === "Lead" ? "text-emerald-400" : "text-red-400"}>{data.status}</span></p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend verticalAlign="top" height={30} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
                  <Scatter name="CNS+ Leads (Active)" data={leadsScatter} fill="#22C55E" />
                  <Scatter name="CNS- Excluded (Inactive)" data={rejectedScatter} fill="#EF4444" />
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 italic text-xs">
                No chemical predictions computed yet.
              </div>
            )}
          </div>
        </GlassCard>

        {/* Plot 2: Permeability Ratio Pie Chart */}
        <GlassCard className="lg:col-span-4 flex flex-col justify-between p-6" id="pie-chart-card">
          <div className="mb-6">
            <h3 className="text-sm font-display font-semibold text-white flex items-center gap-1.5">
              <Atom size={16} className="text-cyan-400" />
              <span>Library Selection Yield</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Proportion of blood-brain permeability.
            </p>
          </div>

          <div className="h-[210px] w-full flex items-center justify-center relative">
            {totalCount > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData.filter(d => d.value > 0)}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Center text indicating accept yield */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-2">
                  <span className="text-2xl font-bold font-display text-white">
                    {totalCount > 0 ? Math.round((acceptedCount / totalCount) * 100) : 0}%
                  </span>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">CNS+ Yield</span>
                </div>
              </>
            ) : (
              <div className="text-slate-500 italic text-xs text-center">
                Pre-seeding database...
              </div>
            )}
          </div>

          <div className="flex justify-center gap-4 text-[10px] font-mono border-t border-slate-800/40 pt-3 mt-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="text-slate-400">CNS+ ({acceptedCount})</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
              <span className="text-slate-400">CNS- ({rejectedCount})</span>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* BBBP Distribution Chart */}
      <BBBPDistributionChart records={records} />

      {/* Recent Predictions Panel */}
      <GlassCard className="p-6" id="recent-predictions-card">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-sm font-display font-semibold text-white flex items-center gap-1.5">
              <Clock size={16} className="text-cyan-400" />
              <span>Recent Computations Log</span>
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">Review, query, and dissect the biophysical details of recently screened molecules.</p>
          </div>
          <button 
            onClick={() => onNavigate("explorer")}
            className="text-[11px] font-mono font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 shrink-0 cursor-pointer"
            id="view-all-explorer-btn"
          >
            <span>View Library</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {totalCount > 0 ? (
          <div className="overflow-x-auto -mx-6 sm:mx-0">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-mono text-[10px]">
                  <th className="py-2.5 px-6 sm:px-4">Candidate</th>
                  <th className="py-2.5 px-4 hidden md:table-cell">SMILES Formula</th>
                  <th className="py-2.5 px-4 text-center">BBB Permeability</th>
                  <th className="py-2.5 px-4 text-center">Confidence</th>
                  <th className="py-2.5 px-4 text-center">Quantum Score</th>
                  <th className="py-2.5 px-6 sm:px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 font-sans">
                {recentRecords.map((r) => {
                  const isPermeable = r.p_np === 1;
                  return (
                    <tr key={r.id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 px-6 sm:px-4">
                        <div>
                          <p className="font-semibold text-slate-200">{r.name}</p>
                          <p className="text-[10px] font-mono text-slate-500 uppercase">{r.formula}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-400 max-w-xs truncate hidden md:table-cell">
                        {r.smiles}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          isPermeable 
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                        }`}>
                          {isPermeable ? "CNS+" : "CNS-"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-300">
                        {Math.round(r.confidence * 100)}%
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-cyan-400 text-glow-cyan font-bold">
                        {r.quantumScore}
                      </td>
                      <td className="py-3 px-6 sm:px-4 text-right">
                        <button
                          onClick={() => onSelectRecord(r)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-[10px] font-mono"
                          id={`view-detail-${r.id}`}
                        >
                          Dissect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-6 text-slate-500 italic">
            No history. Launch screening above to analyze compounds.
          </div>
        )}
      </GlassCard>
    </div>
  );
}
