import React, { useState } from "react";
import { 
  Search, 
  Filter, 
  Trash2, 
  Eye, 
  ShieldAlert, 
  Database, 
  ChevronLeft, 
  ChevronRight,
  GitCompare,
  Scale,
  Sparkles,
  Check,
  AlertCircle,
  Info,
  Download
} from "lucide-react";
import GlassCard from "../components/GlassCard";
import { PredictionRecord } from "../types";

interface ExplorerViewProps {
  records: PredictionRecord[];
  onSelectRecord: (record: PredictionRecord) => void;
  onDeleteRecord: (id: string) => Promise<void>;
  onClearDatabase: () => Promise<void>;
}

export default function ExplorerView({ 
  records, 
  onSelectRecord, 
  onDeleteRecord, 
  onClearDatabase 
}: ExplorerViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [permeableFilter, setPermeableFilter] = useState("All");
  const [riskFilter, setRiskFilter] = useState("All");

  // Comparison mode and list
  const [comparisonActive, setComparisonActive] = useState(false);
  const [compareList, setCompareList] = useState<PredictionRecord[]>([]);

  const getMwStatus = (mw: number) => mw <= 500 ? { text: "Compliant (<500 Da)", class: "text-emerald-400" } : { text: "High (>500 Da)", class: "text-amber-400" };
  const getTpsaStatus = (tpsa: number) => tpsa <= 90 ? { text: "CNS Ideal (≤90 Å²)", class: "text-emerald-400" } : { text: "Sub-optimal (>90 Å²)", class: "text-amber-400" };
  const getLogPStatus = (logP: number) => (logP >= 1 && logP <= 3) ? { text: "Ideal CNS (1 - 3)", class: "text-emerald-400" } : { text: "Out of Ideal Range", class: "text-slate-400" };
  const getHbdStatus = (hbd: number) => hbd <= 5 ? { text: "Compliant (≤5)", class: "text-emerald-400" } : { text: "High (>5)", class: "text-red-400" };
  const getHbaStatus = (hba: number) => hba <= 10 ? { text: "Compliant (≤10)", class: "text-emerald-400" } : { text: "High (>10)", class: "text-red-400" };
  const getRotBStatus = (rotB: number) => rotB <= 10 ? { text: "Compliant (≤10)", class: "text-emerald-400" } : { text: "High (>10)", class: "text-red-400" };

  const renderDelta = (valA: number, valB: number, isPercent = false, decimals = 2) => {
    const diff = valB - valA;
    const absDiff = Math.abs(diff);
    if (absDiff < 0.0001) {
      return <span className="text-slate-500 font-mono text-[10px] bg-slate-500/5 px-1.5 py-0.5 rounded border border-white/5">0.00</span>;
    }
    const formatted = isPercent 
      ? `${diff > 0 ? "+" : ""}${Math.round(diff * 100)}%` 
      : `${diff > 0 ? "+" : ""}${diff.toFixed(decimals)}`;
    const colorClass = diff > 0 
      ? "text-emerald-400 bg-emerald-500/10 border border-emerald-500/20" 
      : "text-rose-400 bg-rose-500/10 border border-rose-500/20";
    return (
      <span className={`px-2 py-0.5 rounded font-mono text-[10px] inline-block ${colorClass}`}>
        {formatted}
      </span>
    );
  };

  const renderStringMatch = (strA: string, strB: string) => {
    if (strA === strB) {
      return <span className="text-emerald-400 text-[10px] font-mono bg-emerald-500/5 border border-emerald-500/10 px-2 py-0.5 rounded">Match</span>;
    }
    return <span className="text-amber-400 text-[10px] font-mono bg-amber-500/5 border border-amber-500/10 px-2 py-0.5 rounded">Diff</span>;
  };

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter conditions
  const filteredRecords = records.filter((r) => {
    const matchesSearch = 
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.smiles.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.formula.toLowerCase().includes(searchQuery.toLowerCase());

    const isPermeable = r.p_np === 1;
    const matchesPermeable = 
      permeableFilter === "All" ||
      (permeableFilter === "Permeable" && isPermeable) ||
      (permeableFilter === "Non-Permeable" && !isPermeable);

    const matchesRisk = 
      riskFilter === "All" || 
      r.riskLevel === riskFilter;

    return matchesSearch && matchesPermeable && matchesRisk;
  });

  // Calculate paginated results
  const totalItems = filteredRecords.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedRecords = filteredRecords.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleClearDb = async () => {
    const confirm = window.confirm("Are you absolutely sure you want to clear all prediction history? This action is irreversible.");
    if (confirm) {
      await onClearDatabase();
      setCurrentPage(1);
    }
  };

  const handleExportCSV = () => {
    if (filteredRecords.length === 0) {
      alert("No matching prediction records found to export.");
      return;
    }

    const headers = [
      "ID",
      "Candidate Name",
      "SMILES Formula",
      "Chemical Formula",
      "CNS Permeability",
      "Permeability Score (%)",
      "Confidence (%)",
      "Toxicity Risk Level",
      "QUBO Fitness Score",
      "Molecular Weight (Da)",
      "TPSA (Å²)",
      "LogP (Lipophilicity)",
      "H-Bond Donors",
      "H-Bond Acceptors",
      "Rotatable Bonds",
      "Random Forest Prob (%)",
      "XGBoost Prob (%)",
      "LightGBM Prob (%)",
      "Timestamp"
    ];

    const rows = filteredRecords.map((r) => {
      // Escape strings containing quotes by wrapping in double quotes and doubling existing quotes
      const escape = (str: string) => `"${(str || "").replace(/"/g, '""')}"`;
      
      const idStr = r.id || "";
      const nameStr = escape(r.name || "");
      const smilesStr = escape(r.smiles || "");
      const formulaStr = escape(r.formula || "");
      const permeability = r.p_np === 1 ? "CNS+ (Permeable)" : "CNS- (Excluded)";
      const probPercent = Math.round((r.probability || 0) * 100);
      const confPercent = Math.round((r.confidence || 0) * 100);
      const risk = r.riskLevel || "Low";
      const qubo = r.quantumScore ?? 0;
      const mw = r.features?.mw?.toFixed(4) || "0.00";
      const tpsa = r.features?.tpsa?.toFixed(2) || "0.00";
      const logp = r.features?.logP?.toFixed(4) || "0.00";
      const hbd = r.features?.hbd ?? 0;
      const hba = r.features?.hba ?? 0;
      const rotb = r.features?.rotB ?? 0;
      const rf = Math.round(((r.predictions?.rfProb ?? r.probability) || 0) * 100);
      const xgb = Math.round(((r.predictions?.xgbProb ?? r.probability) || 0) * 100);
      const lgb = Math.round(((r.predictions?.lgbmProb ?? r.probability) || 0) * 100);
      const ts = r.timestamp || new Date().toISOString();

      return [
        idStr,
        nameStr,
        smilesStr,
        formulaStr,
        permeability,
        probPercent,
        confPercent,
        risk,
        qubo,
        mw,
        tpsa,
        logp,
        hbd,
        hba,
        rotb,
        rf,
        xgb,
        lgb,
        ts
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(","))
    ].join("\n");

    // Create a Blob with UTF-8 BOM to preserve unicode characters in spreadsheets like Excel
    const blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `quantum_chem_screening_history_${new Date().toISOString().split("T")[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 text-left">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-white flex items-center gap-2">
            <Database className="text-cyan-400" size={24} />
            <span>Chemical Screening Library</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Browse, sort, filter, and inspect molecular configurations and calculated properties stored inside the history log.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 hover:border-indigo-500/50 text-xs font-semibold text-indigo-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-500/5"
            id="export-csv-btn"
            title="Download prediction records as a CSV spreadsheet"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => {
              setComparisonActive(!comparisonActive);
              setCompareList([]);
            }}
            className={`px-4 py-2 rounded-xl border text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
              comparisonActive 
                ? "bg-cyan-500/20 border-cyan-500/40 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]" 
                : "bg-slate-900/40 border-white/10 text-slate-300 hover:text-white hover:bg-white/5"
            }`}
          >
            <GitCompare size={14} />
            <span>{comparisonActive ? "Exit Comparison" : "Compare Mode"}</span>
          </button>
          <button
            onClick={handleClearDb}
            className="px-4 py-2 rounded-xl bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 text-xs font-semibold text-red-400 transition-all flex items-center gap-1.5 cursor-pointer"
            id="clear-db-btn"
          >
            <Trash2 size={13} />
            <span>Wipe Database</span>
          </button>
        </div>
      </div>

      {/* Query Search Filters Panel */}
      <GlassCard className="p-4 grid md:grid-cols-12 gap-4 items-center">
        {/* Search */}
        <div className="md:col-span-6 relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by candidate name, formula, or SMILES..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1); // reset to first page on search
            }}
            className="w-full glass-input rounded-xl py-2.5 pl-11 pr-4 text-xs text-white"
            id="explorer-search-input"
          />
        </div>

        {/* Permeable Filter */}
        <div className="md:col-span-3 flex items-center gap-2">
          <Filter size={13} className="text-slate-500" />
          <select
            value={permeableFilter}
            onChange={(e) => {
              setPermeableFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full glass-input rounded-xl py-2.5 px-3 text-xs text-slate-300 bg-slate-950 select-none cursor-pointer"
            id="explorer-permeable-filter"
          >
            <option value="All">All Transport Outcomes</option>
            <option value="Permeable">CNS+ (Permeable)</option>
            <option value="Non-Permeable">CNS- (Excluded)</option>
          </select>
        </div>

        {/* Risk Filter */}
        <div className="md:col-span-3 flex items-center gap-2">
          <ShieldAlert size={13} className="text-slate-500" />
          <select
            value={riskFilter}
            onChange={(e) => {
              setRiskFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full glass-input rounded-xl py-2.5 px-3 text-xs text-slate-300 bg-slate-950 select-none cursor-pointer"
            id="explorer-risk-filter"
          >
            <option value="All">All Risk Profiles</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
          </select>
        </div>
      </GlassCard>

      {comparisonActive && (() => {
        const isSelected = (recordId: string) => compareList.some((c) => c.id === recordId);

        if (compareList.length < 2) {
          return (
            <GlassCard className="p-6 border-dashed border-2 border-slate-800 bg-slate-950/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-md text-left">
                <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                  <Scale size={16} className="animate-pulse text-cyan-400" />
                  <span>Side-by-Side Comparison Engine</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Select exactly two compounds from the database log below. The system will map their physical, thermodynamic, and quantum features in parallel columns for direct clinical review.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
                {/* Slot 1 */}
                <div className={`px-4 py-3 rounded-xl border w-48 text-left transition-all ${
                  compareList[0] 
                    ? "bg-indigo-500/10 border-indigo-500/20 text-white" 
                    : "bg-slate-950/40 border-white/5 text-slate-500 border-dashed"
                }`}>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-slate-500">Slot A</p>
                  <p className="text-xs font-bold mt-1 truncate">
                    {compareList[0] ? compareList[0].name : "Select Compound"}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                    {compareList[0] ? compareList[0].formula : "—"}
                  </p>
                </div>

                <div className="text-slate-600 font-mono text-xs font-bold shrink-0">VS</div>

                {/* Slot 2 */}
                <div className={`px-4 py-3 rounded-xl border w-48 text-left transition-all ${
                  compareList[1] 
                    ? "bg-cyan-500/10 border-cyan-500/20 text-white" 
                    : "bg-slate-950/40 border-white/5 text-slate-500 border-dashed"
                }`}>
                  <p className="text-[9px] font-mono uppercase tracking-wider text-slate-500">Slot B</p>
                  <p className="text-xs font-bold mt-1 truncate">
                    {compareList[1] ? compareList[1].name : "Select Compound"}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">
                    {compareList[1] ? compareList[1].formula : "—"}
                  </p>
                </div>
              </div>
            </GlassCard>
          );
        }

        const recA = compareList[0];
        const recB = compareList[1];

        return (
          <GlassCard className="p-6 space-y-6" id="comparison-dashboard">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-gradient-to-tr from-cyan-500/20 to-indigo-500/20 text-cyan-400 rounded-xl border border-cyan-500/30">
                  <GitCompare size={18} />
                </div>
                <div>
                  <h3 className="text-base font-display font-bold text-white">Advanced Molecular Comparison</h3>
                  <p className="text-[11px] text-slate-400">Direct contrast of calculated descriptors, BBB predictions, and thermodynamic scores.</p>
                </div>
              </div>
              <button
                onClick={() => setCompareList([])}
                className="px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase bg-white/5 border border-white/10 hover:bg-white/10 text-slate-300 transition-all cursor-pointer"
              >
                Reset Comparison
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Compound A Summary */}
              <div className="p-5 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 text-left space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">Compound A</span>
                    <h4 className="text-lg font-bold text-white mt-1.5">{recA.name}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5 truncate max-w-[200px] sm:max-w-xs" title={recA.smiles}>{recA.smiles}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold block ${
                      recA.p_np === 1 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                        : "bg-red-500/10 text-red-400 border border-red-500/20"
                    }`}>
                      {recA.p_np === 1 ? "CNS+ (Permeable)" : "CNS- (Excluded)"}
                    </span>
                  </div>
                </div>

                {/* Big progress gauge */}
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-400">Blood-Brain Barrier Permeability Score</span>
                      <span className="text-cyan-400 font-bold">{Math.round(recA.probability * 100)}%</span>
                    </div>
                    <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-[#6366F1] to-[#06B6D4] transition-all duration-500"
                        style={{ width: `${recA.probability * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">QUBO Fitness</span>
                      <p className="text-xs font-bold text-cyan-400 mt-1">{recA.quantumScore}</p>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">Toxicity Risk</span>
                      <p className={`text-xs font-bold mt-1 ${
                        recA.riskLevel === "High" ? "text-red-400" : recA.riskLevel === "Medium" ? "text-amber-400" : "text-emerald-400"
                      }`}>{recA.riskLevel}</p>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">Confidence</span>
                      <p className="text-xs font-bold text-slate-300 mt-1">{Math.round(recA.confidence * 100)}%</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compound B Summary */}
              <div className="p-5 bg-cyan-500/5 rounded-2xl border border-cyan-500/10 text-left space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded">Compound B</span>
                    <h4 className="text-lg font-bold text-white mt-1.5">{recB.name}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5 truncate max-w-[200px] sm:max-w-xs" title={recB.smiles}>{recB.smiles}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold block ${
                      recB.p_np === 1 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                        : "bg-red-500/10 text-red-400 border border-red-500/20"
                    }`}>
                      {recB.p_np === 1 ? "CNS+ (Permeable)" : "CNS- (Excluded)"}
                    </span>
                  </div>
                </div>

                {/* Big progress gauge */}
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-slate-400">Blood-Brain Barrier Permeability Score</span>
                      <span className="text-cyan-400 font-bold">{Math.round(recB.probability * 100)}%</span>
                    </div>
                    <div className="h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-[#6366F1] to-[#06B6D4] transition-all duration-500"
                        style={{ width: `${recB.probability * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">QUBO Fitness</span>
                      <p className="text-xs font-bold text-cyan-400 mt-1">{recB.quantumScore}</p>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">Toxicity Risk</span>
                      <p className={`text-xs font-bold mt-1 ${
                        recB.riskLevel === "High" ? "text-red-400" : recB.riskLevel === "Medium" ? "text-amber-400" : "text-emerald-400"
                      }`}>{recB.riskLevel}</p>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-xl border border-white/5">
                      <span className="text-[9px] text-slate-500 font-mono uppercase">Confidence</span>
                      <p className="text-xs font-bold text-slate-300 mt-1">{Math.round(recB.confidence * 100)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Comparison Table Grid */}
            <div className="border border-white/10 rounded-2xl overflow-hidden bg-slate-950/40 text-left">
              <div className="grid grid-cols-12 bg-slate-900/60 p-3 text-[10px] font-mono text-slate-500 uppercase tracking-wider border-b border-white/5 items-center">
                <div className="col-span-3 text-left px-4">Compound A ({recA.name})</div>
                <div className="col-span-4 text-center">Biophysical Parameter</div>
                <div className="col-span-3 text-right px-4">Compound B ({recB.name})</div>
                <div className="col-span-2 text-center">Difference (Δ)</div>
              </div>

              <div className="divide-y divide-white/5">
                {/* Formula */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 font-mono font-bold text-slate-200 px-4 truncate" title={recA.formula}>{recA.formula}</div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Chemical Formula</div>
                  <div className="col-span-3 font-mono font-bold text-slate-200 text-right px-4 truncate" title={recB.formula}>{recB.formula}</div>
                  <div className="col-span-2 text-center">{renderStringMatch(recA.formula, recB.formula)}</div>
                </div>

                {/* Molecular Weight */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recA.features?.mw?.toFixed(2) || "—"} Da</span>
                    <span className={`text-[9px] block ${getMwStatus(recA.features?.mw || 0).class}`}>{getMwStatus(recA.features?.mw || 0).text}</span>
                  </div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Molecular Weight</div>
                  <div className="col-span-3 text-right px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recB.features?.mw?.toFixed(2) || "—"} Da</span>
                    <span className={`text-[9px] block ${getMwStatus(recB.features?.mw || 0).class}`}>{getMwStatus(recB.features?.mw || 0).text}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    {renderDelta(recA.features?.mw || 0, recB.features?.mw || 0, false, 2)}
                  </div>
                </div>

                {/* TPSA */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recA.features?.tpsa?.toFixed(1) || "—"} Å²</span>
                    <span className={`text-[9px] block ${getTpsaStatus(recA.features?.tpsa || 0).class}`}>{getTpsaStatus(recA.features?.tpsa || 0).text}</span>
                  </div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Topological Polar Surface Area (TPSA)</div>
                  <div className="col-span-3 text-right px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recB.features?.tpsa?.toFixed(1) || "—"} Å²</span>
                    <span className={`text-[9px] block ${getTpsaStatus(recB.features?.tpsa || 0).class}`}>{getTpsaStatus(recB.features?.tpsa || 0).text}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    {renderDelta(recA.features?.tpsa || 0, recB.features?.tpsa || 0, false, 1)}
                  </div>
                </div>

                {/* logP */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recA.features?.logP?.toFixed(2) || "—"}</span>
                    <span className={`text-[9px] block ${getLogPStatus(recA.features?.logP || 0).class}`}>{getLogPStatus(recA.features?.logP || 0).text}</span>
                  </div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Lipophilicity (logP)</div>
                  <div className="col-span-3 text-right px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recB.features?.logP?.toFixed(2) || "—"}</span>
                    <span className={`text-[9px] block ${getLogPStatus(recB.features?.logP || 0).class}`}>{getLogPStatus(recB.features?.logP || 0).text}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    {renderDelta(recA.features?.logP || 0, recB.features?.logP || 0, false, 2)}
                  </div>
                </div>

                {/* Hydrogen Bond Donors */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recA.features?.hbd ?? "—"}</span>
                    <span className={`text-[9px] block ${getHbdStatus(recA.features?.hbd || 0).class}`}>{getHbdStatus(recA.features?.hbd || 0).text}</span>
                  </div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Hydrogen Bond Donors</div>
                  <div className="col-span-3 text-right px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recB.features?.hbd ?? "—"}</span>
                    <span className={`text-[9px] block ${getHbdStatus(recB.features?.hbd || 0).class}`}>{getHbdStatus(recB.features?.hbd || 0).text}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    {renderDelta(recA.features?.hbd || 0, recB.features?.hbd || 0, false, 0)}
                  </div>
                </div>

                {/* Hydrogen Bond Acceptors */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recA.features?.hba ?? "—"}</span>
                    <span className={`text-[9px] block ${getHbaStatus(recA.features?.hba || 0).class}`}>{getHbaStatus(recA.features?.hba || 0).text}</span>
                  </div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Hydrogen Bond Acceptors</div>
                  <div className="col-span-3 text-right px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recB.features?.hba ?? "—"}</span>
                    <span className={`text-[9px] block ${getHbaStatus(recB.features?.hba || 0).class}`}>{getHbaStatus(recB.features?.hba || 0).text}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    {renderDelta(recA.features?.hba || 0, recB.features?.hba || 0, false, 0)}
                  </div>
                </div>

                {/* Rotatable Bonds */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recA.features?.rotB ?? "—"}</span>
                    <span className={`text-[9px] block ${getRotBStatus(recA.features?.rotB || 0).class}`}>{getRotBStatus(recA.features?.rotB || 0).text}</span>
                  </div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Rotatable Bonds</div>
                  <div className="col-span-3 text-right px-4 space-y-0.5">
                    <span className="font-mono font-bold text-slate-200 block">{recB.features?.rotB ?? "—"}</span>
                    <span className={`text-[9px] block ${getRotBStatus(recB.features?.rotB || 0).class}`}>{getRotBStatus(recB.features?.rotB || 0).text}</span>
                  </div>
                  <div className="col-span-2 text-center">
                    {renderDelta(recA.features?.rotB || 0, recB.features?.rotB || 0, false, 0)}
                  </div>
                </div>

                {/* QUBO Score */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 font-mono font-bold text-cyan-400 px-4">{recA.quantumScore}</div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">QUBO Annealing Fitness</div>
                  <div className="col-span-3 font-mono font-bold text-cyan-400 text-right px-4">{recB.quantumScore}</div>
                  <div className="col-span-2 text-center">
                    {renderDelta(recA.quantumScore, recB.quantumScore, false, 0)}
                  </div>
                </div>

                {/* Individual ML models breakdown */}
                <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                  <div className="col-span-3 px-4 py-1">
                    <div className="flex flex-col gap-0.5 text-[10px] font-mono text-slate-400">
                      <span>Random Forest: <b className="text-slate-200">{Math.round(((recA.predictions?.rfProb ?? recA.probability) || 0) * 100)}%</b></span>
                      <span>XGBoost: <b className="text-slate-200">{Math.round(((recA.predictions?.xgbProb ?? recA.probability) || 0) * 100)}%</b></span>
                      <span>LightGBM: <b className="text-slate-200">{Math.round(((recA.predictions?.lgbmProb ?? recA.probability) || 0) * 100)}%</b></span>
                    </div>
                  </div>
                  <div className="col-span-4 text-center text-slate-400 font-semibold font-display">ML Ensemble Individual Probabilities</div>
                  <div className="col-span-3 text-right px-4 py-1">
                    <div className="flex flex-col gap-0.5 text-[10px] font-mono text-slate-400 items-end">
                      <span>Random Forest: <b className="text-slate-200">{Math.round(((recB.predictions?.rfProb ?? recB.probability) || 0) * 100)}%</b></span>
                      <span>XGBoost: <b className="text-slate-200">{Math.round(((recB.predictions?.xgbProb ?? recB.probability) || 0) * 100)}%</b></span>
                      <span>LightGBM: <b className="text-slate-200">{Math.round(((recB.predictions?.lgbmProb ?? recB.probability) || 0) * 100)}%</b></span>
                    </div>
                  </div>
                  <div className="col-span-2 text-center">
                    {renderDelta(recA.probability, recB.probability, true)}
                  </div>
                </div>
              </div>
            </div>

            {/* Comparative Insights Text Section */}
            <div className="p-4 rounded-xl bg-slate-900/40 border border-white/5 text-xs text-slate-400 leading-relaxed text-left flex items-start gap-2.5">
              <Info size={16} className="text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-slate-300 mb-1">Comparative Insights</p>
                <p>
                  {recA.p_np === recB.p_np ? (
                    <span>Both compounds exhibit equivalent central nervous system transport classifications ({recA.p_np === 1 ? "CNS+ Permeable" : "CNS- Excluded"}). </span>
                  ) : (
                    <span><strong>{recA.p_np === 1 ? recA.name : recB.name}</strong> is predicted to cross the blood-brain barrier (CNS+), whereas <strong>{recA.p_np === 0 ? recA.name : recB.name}</strong> is predicted to be excluded (CNS-). </span>
                  )}
                  {recA.quantumScore !== recB.quantumScore && (
                    <span>From an annealing perspective, <strong>{recA.quantumScore > recB.quantumScore ? recA.name : recB.name}</strong> holds a higher fitness value ({Math.max(recA.quantumScore, recB.quantumScore)} vs {Math.min(recA.quantumScore, recB.quantumScore)}), making it a more ideal selection in high-diversity pools. </span>
                  )}
                  The compound with the {recA.features?.mw < recB.features?.mw ? "lower" : "higher"} molecular weight is <strong>{recA.name}</strong> ({recA.features?.mw?.toFixed(1) || "—"} Da).
                </p>
              </div>
            </div>
          </GlassCard>
        );
      })()}

      {/* Main Table view */}
      <GlassCard className="p-0 overflow-hidden" id="explorer-table-card">
        {paginatedRecords.length > 0 ? (
          <div className="flex flex-col justify-between min-h-[380px]">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/20 text-slate-500 font-mono text-[10px]">
                    {comparisonActive && <th className="py-3 px-4 text-center w-12">Select</th>}
                    <th className="py-3 px-6">Compound Details</th>
                    <th className="py-3 px-4 hidden lg:table-cell">SMILES Formula</th>
                    <th className="py-3 px-4 text-center">Permeability (ML)</th>
                    <th className="py-3 px-4 text-center">Toxicity Risk</th>
                    <th className="py-3 px-4 text-center">QUBO Fitness</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900/60 font-sans">
                  {paginatedRecords.map((r) => {
                    const isPermeable = r.p_np === 1;
                    const isCompSelected = compareList.some((c) => c.id === r.id);
                    const isCompDisabled = !isCompSelected && compareList.length >= 2;
                    return (
                      <tr 
                        key={r.id} 
                        className={`transition-colors ${
                          isCompSelected 
                            ? "bg-cyan-500/10 hover:bg-cyan-500/15 border-l-2 border-cyan-500" 
                            : "hover:bg-white/5"
                        }`}
                      >
                        {/* Comparison Select Checkbox */}
                        {comparisonActive && (
                          <td className="py-3.5 px-4 text-center">
                            <input
                              type="checkbox"
                              checked={isCompSelected}
                              disabled={isCompDisabled}
                              onChange={() => {
                                if (isCompSelected) {
                                  setCompareList(compareList.filter((c) => c.id !== r.id));
                                } else {
                                  if (compareList.length < 2) {
                                    setCompareList([...compareList, r]);
                                  }
                                }
                              }}
                              className="w-4 h-4 rounded border-white/10 bg-slate-950 accent-cyan-500 transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            />
                          </td>
                        )}

                        {/* Name and Formula */}
                        <td className="py-3.5 px-6">
                          <div>
                            <p className="font-semibold text-slate-200">{r.name}</p>
                            <p className="text-[10px] font-mono text-slate-500 uppercase mt-0.5">{r.formula}</p>
                          </div>
                        </td>

                        {/* SMILES */}
                        <td className="py-3.5 px-4 font-mono text-[10px] text-slate-400 max-w-xs truncate hidden lg:table-cell">
                          {r.smiles}
                        </td>

                        {/* Permeable status */}
                        <td className="py-3.5 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            isPermeable 
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                              : "bg-red-500/10 text-red-400 border border-red-500/20"
                          }`}>
                            {isPermeable ? `CNS+ (${Math.round(r.probability * 100)}%)` : `CNS- (${Math.round(r.probability * 100)}%)`}
                          </span>
                        </td>

                        {/* Risk */}
                        <td className="py-3.5 px-4 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono ${
                            r.riskLevel === "High" ? "bg-red-500/15 text-red-400" : r.riskLevel === "Medium" ? "bg-amber-500/15 text-amber-400" : "bg-slate-800 text-slate-400"
                          }`}>
                            {r.riskLevel}
                          </span>
                        </td>

                        {/* Quantum score */}
                        <td className="py-3.5 px-4 text-center font-mono font-bold text-cyan-400 text-glow-cyan">
                          {r.quantumScore}
                        </td>

                        {/* Action buttons */}
                        <td className="py-3.5 px-6 text-right">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => onSelectRecord(r)}
                              className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                              title="Dissect properties"
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              onClick={() => onDeleteRecord(r.id)}
                              className="p-1.5 rounded bg-red-950/20 hover:bg-red-900/30 text-red-400 hover:text-red-300 transition-colors border border-red-500/10"
                              title="Delete record"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination footer segment */}
            <div className="p-4 border-t border-slate-900 bg-slate-950/20 flex items-center justify-between font-mono text-[10px] text-slate-500">
              <span>Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, totalItems)} of {totalItems} candidates</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-1 rounded border border-slate-800 hover:border-slate-700 hover:bg-slate-900 disabled:opacity-35 disabled:hover:bg-transparent transition-all"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="text-slate-400">Page {currentPage} of {totalPages}</span>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-1 rounded border border-slate-800 hover:border-slate-700 hover:bg-slate-900 disabled:opacity-35 disabled:hover:bg-transparent transition-all"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-slate-500 italic flex flex-col items-center justify-center gap-2">
            <Database size={30} className="text-slate-600 animate-pulse" />
            <p className="text-sm">No chemical configurations matched active query filters.</p>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
