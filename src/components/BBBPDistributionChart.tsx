import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
  Cell
} from "recharts";
import { BarChart3, Info, HelpCircle, Activity, ShieldAlert } from "lucide-react";
import GlassCard from "./GlassCard";
import { PredictionRecord } from "../types";

interface BBBPDistributionChartProps {
  records: PredictionRecord[];
}

export default function BBBPDistributionChart({ records }: BBBPDistributionChartProps) {
  // Compute binned distribution data (0.0 to 1.0 in 10 bins)
  const chartData = useMemo(() => {
    const bins = Array.from({ length: 10 }, (_, i) => {
      const min = i / 10;
      const max = (i + 1) / 10;
      return {
        binIndex: i,
        rangeLabel: `${min.toFixed(1)}-${max.toFixed(1)}`,
        min,
        max,
        "CNS+ (Permeable)": 0,
        "CNS- (Non-Permeable)": 0,
        total: 0,
        names: [] as string[]
      };
    });

    records.forEach((r) => {
      // Clamping score between 0 and 0.9999 to avoid overflow index 10
      const prob = Math.max(0, Math.min(0.9999, r.probability));
      const binIndex = Math.floor(prob * 10);
      
      const isPermeable = r.p_np === 1;
      if (isPermeable) {
        bins[binIndex]["CNS+ (Permeable)"]++;
      } else {
        bins[binIndex]["CNS- (Non-Permeable)"]++;
      }
      bins[binIndex].total++;
      if (bins[binIndex].names.length < 5) {
        bins[binIndex].names.push(r.name);
      }
    });

    return bins;
  }, [records]);

  // Compute distribution metrics
  const stats = useMemo(() => {
    if (records.length === 0) {
      return { median: 0, skewness: "Symmetric", peakBin: "N/A", highConfidenceCount: 0 };
    }

    const sortedScores = [...records].map((r) => r.probability).sort((a, b) => a - b);
    const half = Math.floor(sortedScores.length / 2);
    const median = sortedScores.length % 2 !== 0 
      ? sortedScores[half] 
      : (sortedScores[half - 1] + sortedScores[half]) / 2;

    // Estimate skew
    let mean = records.reduce((sum, r) => sum + r.probability, 0) / records.length;
    let skewnessVal = "Balanced";
    if (mean > median + 0.05) {
      skewnessVal = "Right-Skewed (Low Permeability)";
    } else if (mean < median - 0.05) {
      skewnessVal = "Left-Skewed (High Permeability)";
    }

    // Peak bin identification
    let maxBin = chartData[0];
    chartData.forEach((b) => {
      if (b.total > maxBin.total) {
        maxBin = b;
      }
    });

    // High confidence predictions (score > 0.85 or < 0.15)
    const highConfidenceCount = records.filter(
      (r) => r.probability >= 0.85 || r.probability <= 0.15
    ).length;

    return {
      median: parseFloat(median.toFixed(3)),
      skewness: skewnessVal,
      peakBin: maxBin.total > 0 ? maxBin.rangeLabel : "N/A",
      highConfidenceCount
    };
  }, [records, chartData]);

  if (records.length === 0) {
    return (
      <GlassCard className="p-8 text-center" id="bbbp-distribution-empty">
        <BarChart3 className="mx-auto text-slate-600 animate-pulse mb-3" size={32} />
        <p className="text-xs font-mono text-slate-500">No screening results available to plot score distributions.</p>
      </GlassCard>
    );
  }

  // Custom tooltips to present detailed compound statistics in each bin
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-950/95 border border-indigo-500/30 rounded-xl p-3 shadow-xl backdrop-blur-md font-mono text-[10px] space-y-1.5 w-60 text-left">
          <p className="text-[9px] text-indigo-400 uppercase font-bold tracking-wider border-b border-slate-900 pb-1.5 mb-1.5">
            Probability Range: {data.rangeLabel}
          </p>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">Total Compounds:</span>
            <span className="text-white font-bold">{data.total}</span>
          </div>
          <div className="flex justify-between items-center text-emerald-400">
            <span>CNS+ Permeable:</span>
            <span>{data["CNS+ (Permeable)"]}</span>
          </div>
          <div className="flex justify-between items-center text-red-400">
            <span>CNS- Non-Permeable:</span>
            <span>{data["CNS- (Non-Permeable)"]}</span>
          </div>
          
          {data.names.length > 0 && (
            <div className="border-t border-slate-900/60 pt-1.5 mt-1.5">
              <span className="text-[8px] text-slate-500 uppercase block mb-1">Compounds in this bin:</span>
              <ul className="list-disc list-inside text-slate-300 space-y-0.5 pl-1">
                {data.names.map((name: string, i: number) => (
                  <li key={i} className="truncate max-w-full">{name}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <GlassCard className="space-y-6" id="bbbp-distribution-card">
      {/* Chart Title and Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/60 pb-4">
        <div>
          <h3 className="text-sm font-display font-semibold text-white flex items-center gap-1.5">
            <BarChart3 size={16} className="text-indigo-400" />
            <span>Blood-Brain Barrier Permeability (BBBP) Score Distribution</span>
          </h3>
          <p className="text-[10px] text-slate-400 mt-0.5">
            Statistical histogram of predicted transport probabilities across the active candidate library.
          </p>
        </div>
        
        {/* Simple Legend Indicator */}
        <div className="text-right shrink-0">
          <span className="text-[9px] font-mono text-indigo-400 uppercase font-bold block">Model Population</span>
          <span className="text-xs font-mono font-bold text-white block mt-0.5">N = {records.length} compounds</span>
        </div>
      </div>

      {/* Stats Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3 text-left">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">Median BBBP Score</span>
          <span className="text-xs font-mono font-bold text-slate-200 block mt-1">{stats.median}</span>
        </div>
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3 text-left">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">Distribution Shape</span>
          <span className="text-xs font-mono font-bold text-indigo-400 block mt-1 truncate" title={stats.skewness}>
            {stats.skewness.split(" ")[0]}
          </span>
        </div>
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3 text-left">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">Peak Density Bin</span>
          <span className="text-xs font-mono font-bold text-cyan-400 block mt-1">{stats.peakBin}</span>
        </div>
        <div className="bg-slate-950/30 border border-slate-900 rounded-xl p-3 text-left">
          <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">High Certainty Assays</span>
          <span className="text-xs font-mono font-bold text-emerald-400 block mt-1">
            {stats.highConfidenceCount} ({records.length > 0 ? Math.round((stats.highConfidenceCount / records.length) * 100) : 0}%)
          </span>
        </div>
      </div>

      {/* BarChart Container */}
      <div className="h-[230px] w-full relative">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 10, right: 10, bottom: 10, left: -25 }}
            barGap={0}
            barCategoryGap="15%"
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" />
            <XAxis
              dataKey="rangeLabel"
              stroke="rgba(255,255,255,0.3)"
              fontSize={8}
              fontFamily="monospace"
              tickLine={false}
              label={{
                value: "Predicted Probability (CNS Penetration)",
                position: "bottom",
                offset: -5,
                fill: "rgba(255,255,255,0.3)",
                fontSize: 8,
                fontFamily: "monospace"
              }}
            />
            <YAxis
              stroke="rgba(255,255,255,0.3)"
              fontSize={8}
              fontFamily="monospace"
              tickLine={false}
              allowDecimals={false}
              label={{
                value: "Compound Frequency",
                angle: -90,
                position: "insideLeft",
                offset: 10,
                fill: "rgba(255,255,255,0.3)",
                fontSize: 8,
                fontFamily: "monospace"
              }}
            />
            <RechartsTooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="top"
              height={25}
              iconSize={8}
              iconType="circle"
              wrapperStyle={{ fontSize: 9, fontFamily: "monospace" }}
            />

            {/* Stacked Bars representing BBB permeability classifications */}
            <Bar
              dataKey="CNS- (Non-Permeable)"
              stackId="a"
              fill="#EF4444"
              radius={[0, 0, 0, 0]}
              opacity={0.7}
            >
              {chartData.map((entry, index) => {
                // Smooth red-to-amber color gradient for low-permeability bins
                const opacity = 0.4 + (1 - index / 10) * 0.5;
                return (
                  <Cell
                    key={`cell-non-${index}`}
                    fill={`rgba(239, 68, 68, ${opacity})`}
                    stroke="rgba(239, 68, 68, 0.4)"
                    strokeWidth={0.5}
                  />
                );
              })}
            </Bar>
            <Bar
              dataKey="CNS+ (Permeable)"
              stackId="a"
              fill="#10B981"
              radius={[3, 3, 0, 0]}
              opacity={0.85}
            >
              {chartData.map((entry, index) => {
                // Smooth blue-to-emerald color gradient for high-permeability bins
                const opacity = 0.3 + (index / 10) * 0.6;
                return (
                  <Cell
                    key={`cell-perm-${index}`}
                    fill={`rgba(16, 185, 129, ${opacity})`}
                    stroke="rgba(16, 185, 129, 0.5)"
                    strokeWidth={0.5}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Distribution Explanations Footer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950/20 border border-slate-900/60 rounded-xl p-3.5 text-left text-[10px] font-mono text-slate-400">
        <div className="flex gap-2.5">
          <ShieldAlert size={14} className="text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-slate-300 font-bold uppercase block">Low Penetration Zone (0.0 - 0.4)</span>
            <span className="text-slate-500 leading-normal">
              Compounds with probability scores below 0.4 are statistically classified as Blood-Brain Barrier Non-Permeable (CNS-), likely due to high molecular weight or heavy polar charges.
            </span>
          </div>
        </div>

        <div className="flex gap-2.5">
          <Activity size={14} className="text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <span className="text-slate-300 font-bold uppercase block">CNS Target Penetration Zone (0.6 - 1.0)</span>
            <span className="text-slate-500 leading-normal">
              High-probability candidates above 0.6 indicate active molecular characteristics correlating with brain capillary endothelia transit. Perfect for central nervous system target indications.
            </span>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
