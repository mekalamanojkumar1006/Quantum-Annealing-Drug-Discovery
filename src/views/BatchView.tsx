import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Trash2, 
  Upload, 
  Dna, 
  CheckCircle, 
  Settings, 
  ChevronRight, 
  Download, 
  RefreshCw,
  Cpu,
  Info
} from "lucide-react";
import GlassCard from "../components/GlassCard";
import { BATCH_LIBRARIES } from "../data";
import { PredictionRecord, QuantumResultSummary } from "../types";

function QubitLattice({ isProcessing, results, quantumSummary }: { isProcessing: boolean; results: any[]; quantumSummary: any }) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isProcessing) return;
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 120);
    return () => clearInterval(interval);
  }, [isProcessing]);

  return (
    <div className="bg-slate-950/60 rounded-xl p-3 border border-white/5 flex flex-col items-center justify-center space-y-2.5">
      <div className="flex justify-between items-center w-full">
        <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Ising Hamiltonian Lattice</span>
        <span className="text-[9px] font-mono text-cyan-400 animate-pulse flex items-center gap-1">
          {isProcessing ? (
            <>
              <span className="inline-block w-1 h-1 rounded-full bg-cyan-400 animate-ping" />
              <span>COHERENCE COOLING</span>
            </>
          ) : results.length > 0 ? (
            <span className="text-emerald-400">STABILIZED STATE</span>
          ) : (
            <span className="text-slate-500">SYSTEM IDLE</span>
          )}
        </span>
      </div>
      
      <div className="grid grid-cols-8 gap-1 w-full">
        {Array.from({ length: 16 }).map((_, i) => {
          const hasMolecules = results && results.length > 0;
          const molecule = hasMolecules ? results[i % results.length] : null;
          const isLead = molecule && quantumSummary?.selectedIds.includes(molecule.id);
          
          let displayChar = "↑";
          let colorClass = "";
          let glowStyle = {};

          if (isProcessing) {
            const isUp = ((tick + i * 7) % 3) === 0 || ((tick + i * 3) % 5) === 0;
            displayChar = isUp ? "↑" : "↓";
            colorClass = isUp
              ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
              : "bg-purple-500/10 border-purple-500/30 text-purple-400";
          } else if (hasMolecules) {
            if (isLead) {
              displayChar = "↑";
              colorClass = "bg-emerald-500/15 border-emerald-500/40 text-emerald-400 font-bold";
              glowStyle = { boxShadow: "0 0 8px rgba(16, 185, 129, 0.25)" };
            } else {
              displayChar = "↓";
              colorClass = "bg-slate-950 border-white/5 text-slate-600";
            }
          } else {
            displayChar = i % 2 === 0 ? "↑" : "↓";
            colorClass = "bg-slate-900/40 border-white/5 text-slate-500";
          }

          return (
            <div 
              key={i} 
              className={`py-1 rounded-md border flex flex-col items-center justify-center text-[10px] font-mono font-bold transition-all duration-150 ${colorClass}`}
              style={glowStyle}
              title={molecule ? `Qubit #${i+1}: ${molecule.name}` : `Qubit #${i+1}`}
            >
              <span className="leading-none text-[9px]">{displayChar}</span>
              <span className="text-[5px] text-slate-600 font-sans leading-none mt-0.5">q{i}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface BatchViewProps {
  onBatchPredict: (
    molecules: { name: string; smiles: string; riskLevel: string }[],
    targetCount: number
  ) => Promise<{ records: PredictionRecord[]; quantumResult: QuantumResultSummary } | null>;
  onSelectRecord: (record: PredictionRecord) => void;
}

export default function BatchView({ onBatchPredict, onSelectRecord }: BatchViewProps) {
  const [csvText, setCsvText] = useState(() => {
    return localStorage.getItem("quantum_batch_csv_text") || "";
  });
  const [targetCount, setTargetCount] = useState(3);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  
  // Simulated Quantum Annealing Step Logging State
  const [quantumLogs, setQuantumLogs] = useState<string[]>([]);
  const [quantumProgress, setQuantumProgress] = useState(0);

  // Output results - Persisted in localStorage
  const [results, setResults] = useState<PredictionRecord[]>(() => {
    try {
      const saved = localStorage.getItem("quantum_batch_results");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error loading batch results from localStorage", e);
      return [];
    }
  });
  const [quantumSummary, setQuantumSummary] = useState<QuantumResultSummary | null>(() => {
    try {
      const saved = localStorage.getItem("quantum_batch_summary");
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error("Error loading quantum summary from localStorage", e);
      return null;
    }
  });

  // Sync state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("quantum_batch_csv_text", csvText);
    } catch (e) {
      console.error("Error saving csvText to localStorage", e);
    }
  }, [csvText]);

  useEffect(() => {
    try {
      localStorage.setItem("quantum_batch_results", JSON.stringify(results));
    } catch (e) {
      console.error("Error saving batch results to localStorage", e);
    }
  }, [results]);

  useEffect(() => {
    try {
      if (quantumSummary) {
        localStorage.setItem("quantum_batch_summary", JSON.stringify(quantumSummary));
      } else {
        localStorage.removeItem("quantum_batch_summary");
      }
    } catch (e) {
      console.error("Error saving quantum summary to localStorage", e);
    }
  }, [quantumSummary]);

  // Load a preset chemical library
  const handleLoadLibrary = (lib: typeof BATCH_LIBRARIES[0]) => {
    setErrorMessage("");
    // Convert to mock CSV format
    let csv = "name,smiles,riskLevel\n";
    lib.molecules.forEach((m) => {
      csv += `${m.name},${m.smiles},${m.riskLevel}\n`;
    });
    setCsvText(csv);
  };

  const handleClear = () => {
    setCsvText("");
    setResults([]);
    setQuantumSummary(null);
    setErrorMessage("");
    setQuantumLogs([]);
    setQuantumProgress(0);
  };

  const parseCsvMolecules = (text: string) => {
    const lines = text.split("\n");
    const molecules: { name: string; smiles: string; riskLevel: string }[] = [];

    let hasHeaders = false;
    lines.forEach((line, idx) => {
      const cleanLine = line.trim();
      if (!cleanLine) return;

      // Skip common CSV headers
      if (idx === 0 && (cleanLine.toLowerCase().includes("smiles") || cleanLine.toLowerCase().includes("name"))) {
        hasHeaders = true;
        return;
      }

      const parts = cleanLine.split(",");
      if (parts.length >= 2) {
        // Assume format: Name, SMILES, RiskLevel (or Name, SMILES)
        const name = parts[0].replace(/['"]/g, "").trim();
        const smiles = parts[1].replace(/['"]/g, "").trim();
        let riskLevel = "Low";
        if (parts[2]) {
          const rawRisk = parts[2].replace(/['"]/g, "").trim().toLowerCase();
          if (rawRisk.includes("high")) riskLevel = "High";
          else if (rawRisk.includes("med")) riskLevel = "Medium";
        }

        molecules.push({ name, smiles, riskLevel });
      } else if (parts.length === 1 && parts[0].includes("=")) {
        // Just raw SMILES on line
        molecules.push({ 
          name: "Mol_" + Math.random().toString(36).substring(2, 6).toUpperCase(), 
          smiles: parts[0].trim(), 
          riskLevel: "Low" 
        });
      }
    });

    return molecules;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setResults([]);
    setQuantumSummary(null);

    const parsedMols = parseCsvMolecules(csvText);
    if (parsedMols.length === 0) {
      setErrorMessage("No valid molecular entries found in the CSV text. Standard columns: name, smiles, riskLevel.");
      return;
    }

    setIsProcessing(true);
    setQuantumProgress(0);
    setQuantumLogs([]);

    // Run simulated quantum cooling cycle logs
    const logs = [
      "Initializing Qubits (Mapping binary selection state vector x)...",
      "Assigning linear Hamiltonian biases (h_i) based on BBBP & Risk probability...",
      "Formulating structural similarity couplings (J_ij) via pairwise Tanimoto matrices...",
      "Injecting selection size constraint penalty to enforce selection bounds...",
      "Cooling system via Simulated Quantum Annealing (decaying thermal & transverse tunneling fields)...",
      "System cooling complete. Extracting lowest energy eigenstate..."
    ];

    for (let i = 0; i < logs.length; i++) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      setQuantumLogs((prev) => [...prev, `[LOG] ${logs[i]}`]);
      setQuantumProgress(((i + 1) / logs.length) * 100);
    }

    try {
      const response = await onBatchPredict(parsedMols, targetCount);
      if (response) {
        setResults(response.records);
        setQuantumSummary(response.quantumResult);
        setQuantumLogs((prev) => [
          ...prev, 
          `[SUCCESS] Lowest eigenvalue energy found: ${response.quantumResult.finalEnergy} eV. Quantum State Occupancy: ${(response.quantumResult.quantumProbability * 100).toFixed(1)}%`
        ]);
      } else {
        setErrorMessage("Batch evaluation failed. Ensure the SMILES formulas are chemically valid.");
      }
    } catch (err) {
      setErrorMessage("An unexpected error occurred during batch annealing.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Convert results back to CSV download
  const downloadCsv = () => {
    if (results.length === 0) return;
    let csv = "Candidate,SMILES,Formula,PermeabilityProbability,QuantumScore,OptimizationScore,SelectedAsLead\n";
    results.forEach((r) => {
      const isLead = quantumSummary?.selectedIds.includes(r.id) ? "YES" : "NO";
      csv += `${r.name},${r.smiles},${r.formula},${r.probability},${r.quantumScore},${r.optimizationScore},${isLead}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `quantum_drug_screening_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 text-left max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-white">Quantum Library Annealing</h1>
        <p className="text-xs text-slate-400 mt-1">
          Model molecular configurations as an Ising Hamiltonian. Settle high-throughput candidate libraries into their global thermodynamic ground states to maximize screening efficiency and diversities.
        </p>
      </div>

      {/* Preset Chemical Library quick selectors */}
      <div className="grid md:grid-cols-3 gap-4">
        {BATCH_LIBRARIES.map((lib, idx) => (
          <div key={idx}>
            <GlassCard
              onClick={() => handleLoadLibrary(lib)}
              className="p-4 text-left hover:border-indigo-500/20 cursor-pointer group h-full"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Dna size={15} className="text-cyan-400 group-hover:animate-pulse" />
                <h4 className="text-xs font-semibold text-slate-200 group-hover:text-white transition-colors">{lib.title}</h4>
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">{lib.desc}</p>
            </GlassCard>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-stretch">
        {/* CSV Text block Input */}
        <div className="md:col-span-8">
          <GlassCard className="h-full">
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {errorMessage && (
                <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                  {errorMessage}
                </div>
              )}

              {/* Upload Input Area */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Chemical Library Matrix (CSV Text)</label>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">headers: name,smiles,riskLevel</span>
                </div>
                <textarea
                  placeholder="name,smiles,riskLevel&#10;Mol_A,CN1C(=O)CN=C(C2=C1C=CC(=C2)Cl)C3=CC=CC=C3,Medium&#10;Mol_B,CN1C=NC2=C1C(=O)N(C(=O)N2C)C,Low"
                  value={csvText}
                  onChange={(e) => setCsvText(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 px-4 text-xs text-white font-mono h-40 resize-none leading-relaxed"
                  disabled={isProcessing}
                  id="batch-csv-input"
                />
              </div>

              {/* Target Selected Candidates Count */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Target Candidate Lead Selection Size (K)</label>
                  <span className="font-mono text-cyan-400 font-bold">{targetCount} lead molecules</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="5"
                  value={targetCount}
                  onChange={(e) => setTargetCount(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  disabled={isProcessing}
                />
                <div className="flex justify-between text-[9px] font-mono text-slate-500">
                  <span>K=2 (Concentrated Scaffolds)</span>
                  <span>K=5 (Broad Diversity Spectrum)</span>
                </div>
              </div>

              {/* Submit / Cooling controller */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800/40">
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-4 py-2.5 rounded-xl border border-white/5 hover:border-white/10 text-xs font-mono text-slate-400 hover:text-slate-300 transition-all flex items-center gap-1.5"
                  disabled={isProcessing}
                  id="batch-clear-btn"
                >
                  <Trash2 size={13} />
                  <span>Reset Lab</span>
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:brightness-110 active:scale-95 text-white text-xs font-semibold shadow-[0_0_15px_rgba(139,92,246,0.25)] transition-all flex items-center gap-1.5"
                  disabled={isProcessing}
                  id="batch-run-btn"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw size={13} className="animate-spin" />
                      <span>Annealing...</span>
                    </>
                  ) : (
                    <>
                      <Cpu size={13} />
                      <span>Solve Ising QUBO</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </GlassCard>
        </div>

        {/* Console / Monitoring panel */}
        <div className="md:col-span-4 h-full">
          <GlassCard className="h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-1.5 border-b border-slate-800/60 pb-2">
                <Settings size={15} className={`text-purple-400 ${isProcessing ? "animate-spin" : "animate-spin-slow"}`} />
                <h4 className="text-xs font-display font-semibold text-slate-200">Quantum Solver Monitor</h4>
              </div>

              {isProcessing || quantumLogs.length > 0 ? (
                <div className="space-y-3.5">
                  {/* Progress cooling bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[9px] font-mono text-slate-400">
                      <span className="flex items-center gap-1">
                        {isProcessing && <RefreshCw size={10} className="animate-spin text-cyan-400" />}
                        <span>Hamiltonian Cooling Progress</span>
                      </span>
                      <span className="font-bold text-cyan-400">{Math.round(quantumProgress)}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/5 relative">
                      <div 
                        className="bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400 h-full transition-all duration-300" 
                        style={{ width: `${quantumProgress}%` }}
                      />
                      {isProcessing && (
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
                      )}
                    </div>
                  </div>

                  {/* Qubit Lattice Visualization */}
                  <QubitLattice 
                    isProcessing={isProcessing} 
                    results={results} 
                    quantumSummary={quantumSummary} 
                  />

                  {/* Log Console Output */}
                  <div className="bg-slate-950 rounded-xl p-3 border border-white/5 font-mono text-[9px] leading-relaxed text-slate-400 h-32 overflow-y-auto custom-scrollbar space-y-1.5 text-left">
                    {quantumLogs.map((log, index) => (
                      <p key={index} className={log.includes("SUCCESS") ? "text-cyan-400 font-bold" : log.includes("LOG") ? "text-slate-400" : "text-white"}>
                        {log}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Qubit Lattice Visualization (Idle State) */}
                  <QubitLattice 
                    isProcessing={false} 
                    results={[]} 
                    quantumSummary={null} 
                  />
                  <div className="text-center py-6 text-slate-500 italic text-xs border border-white/5 border-dashed rounded-xl">
                    Awaiting Ising solver initialization. Select a preset above or input custom CSV.
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 p-2.5 bg-purple-950/15 border border-purple-500/10 rounded-lg text-[9px] text-slate-400 font-mono leading-normal text-left">
              <span className="text-purple-300 font-bold block mb-0.5">D-WAVE QUBO PENALTY MODEL:</span>
              Couplings J_ij = W * Tanimoto ensure selected scaffolds differ structurally, preventing you from choosing multiple similar drugs.
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Batch Results Segment */}
      {results.length > 0 && quantumSummary && (
        <GlassCard className="text-left animate-fade-in" id="batch-results-panel">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-display font-semibold text-white flex items-center gap-1.5">
                <CheckCircle size={16} className="text-emerald-400" />
                <span>Simulated Quantum Ground State Extracted</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                The global minimum energy state selected {quantumSummary.selectedIds.length} lead drug configurations out of {results.length} total qubits.
              </p>
            </div>
            <button
              onClick={downloadCsv}
              className="px-3.5 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 self-stretch sm:self-auto justify-center"
              id="download-batch-csv"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
          </div>

          {/* Annealing Metrics Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-950/50 rounded-xl p-3 border border-white/5">
              <span className="text-[9px] font-mono text-slate-500 block uppercase">Final Eigen-Energy</span>
              <span className="text-sm font-bold font-mono text-indigo-400 block mt-0.5">{quantumSummary.finalEnergy} eV</span>
            </div>
            <div className="bg-slate-950/50 rounded-xl p-3 border border-white/5">
              <span className="text-[9px] font-mono text-slate-500 block uppercase">Initial Random Energy</span>
              <span className="text-sm font-bold font-mono text-slate-400 block mt-0.5">{quantumSummary.initialEnergy} eV</span>
            </div>
            <div className="bg-slate-950/50 rounded-xl p-3 border border-white/5">
              <span className="text-[9px] font-mono text-slate-500 block uppercase">State Occupancy Prob</span>
              <span className="text-sm font-bold font-mono text-cyan-400 block mt-0.5">{(quantumSummary.quantumProbability * 100).toFixed(1)}%</span>
            </div>
            <div className="bg-slate-950/50 rounded-xl p-3 border border-white/5">
              <span className="text-[9px] font-mono text-slate-500 block uppercase">Selected Diversity (1-Sim)</span>
              <span className="text-sm font-bold font-mono text-emerald-400 block mt-0.5">{Math.round(quantumSummary.diversityScore * 100)}%</span>
            </div>
          </div>

          {/* Results candidates table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 font-mono text-[10px]">
                  <th className="py-2.5 px-4">Molecular Scaffold</th>
                  <th className="py-2.5 px-4 text-center">Permeability (ML)</th>
                  <th className="py-2.5 px-4 text-center">Risk Level</th>
                  <th className="py-2.5 px-4 text-center">Tanimoto Vector</th>
                  <th className="py-2.5 px-4 text-center">QUBO Fitness</th>
                  <th className="py-2.5 px-4 text-center">Quantum Selected</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 font-sans">
                {results.map((r) => {
                  const isSelected = quantumSummary.selectedIds.includes(r.id);
                  return (
                    <tr 
                      key={r.id} 
                      className={`
                        transition-all duration-200
                        ${isSelected ? "bg-emerald-500/5 hover:bg-emerald-500/10 border-l-2 border-emerald-500" : "hover:bg-white/5"}
                      `}
                    >
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-semibold text-slate-200">{r.name}</p>
                          <p className="text-[9px] font-mono text-slate-500 truncate max-w-[200px]">{r.smiles}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-semibold text-slate-300">
                        {(r.probability * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono ${
                          r.riskLevel === "High" ? "bg-red-500/10 text-red-400" : r.riskLevel === "Medium" ? "bg-amber-500/10 text-amber-400" : "bg-slate-800 text-slate-400"
                        }`}>
                          {r.riskLevel}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-500 text-[10px]">
                        [{r.features.fingerprint.slice(0, 8).join("")}...]
                      </td>
                      <td className="py-3 px-4 text-center font-mono font-bold text-indigo-400">
                        {r.quantumScore}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                          isSelected ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" : "bg-slate-950 text-slate-600"
                        }`}>
                          {isSelected ? "ACCEPTED (lead)" : "EXCLUDED"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onSelectRecord(r)}
                          className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors text-[10px] font-mono"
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
        </GlassCard>
      )}
    </div>
  );
}
