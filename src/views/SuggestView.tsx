import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Brain, 
  HeartPulse, 
  Activity, 
  ArrowRight, 
  Search, 
  Beaker, 
  AlertCircle, 
  CheckCircle, 
  TrendingUp, 
  Compass,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Info,
  Layers,
  ShieldAlert,
  Loader2,
  Scale,
  Check,
  X,
  Cpu
} from "lucide-react";
import GlassCard from "../components/GlassCard";
import Molecule2DViewer from "../components/Molecule2DViewer";
import { PredictionRecord, ViewType } from "../types";

interface SuggestViewProps {
  onPredict: (name: string, smiles: string, riskLevel: string) => Promise<PredictionRecord | null>;
  onNavigateToResult: (record: PredictionRecord) => void;
  onNavigate?: (view: ViewType) => void;
}

interface SuggestedDrug {
  name: string;
  smiles: string;
  formula: string;
  successRate: number;
  clinicalStatus: string;
  mechanism: string;
  explanation: string;
  calculated: boolean;
  chemProps: {
    mw: number;
    tpsa: number;
    logP: number;
    hbd: number;
    hba: number;
    formula: string;
    permeable: boolean;
    probability: number;
    confidence: number;
    riskLevel: "Low" | "Medium" | "High";
  } | null;
}

const PRESET_DISEASES = [
  { id: "alzheimer", name: "Alzheimer's Disease", icon: Brain, desc: "Neurodegenerative disorder involving amyloid plaques" },
  { id: "parkinson", name: "Parkinson's Disease", icon: Activity, desc: "Dopaminergic neuron loss causing motor symptoms" },
  { id: "migraine", name: "Chronic Migraine", icon: Zap, desc: "Severe throbbing headaches with trigeminal activation" },
  { id: "depression", name: "Major Depressive Disorder", icon: Compass, desc: "Monoaminergic neurochemical imbalances" },
  { id: "glioblastoma", name: "Glioblastoma Multiforme", icon: ShieldAlert, desc: "Highly aggressive brain tumor crossing the BBB" }
];

interface DenovoMolecule {
  name: string;
  smiles: string;
  formula: string;
  targetReceptor: string;
  designRationale: string;
  calculated?: boolean;
  calculating?: boolean;
  chemProps?: {
    mw: number;
    tpsa: number;
    logP: number;
    hbd: number;
    hba: number;
    formula: string;
    permeable: boolean;
    probability: number;
    confidence: number;
    riskLevel: "Low" | "Medium" | "High";
  } | null;
}

export default function SuggestView({ onPredict, onNavigateToResult, onNavigate }: SuggestViewProps) {
  const [activeTab, setActiveTab] = useState<"clinical" | "denovo">("clinical");
  const [diseaseInput, setDiseaseInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{ disease: string; drugs: SuggestedDrug[]; source: string } | null>(null);
  const [selectedDrugIndex, setSelectedDrugIndex] = useState<number>(0);
  const [pipelineRunningIndex, setPipelineRunningIndex] = useState<number | null>(null);
  const [compareIndexes, setCompareIndexes] = useState<number[]>([]);

  // De-Novo Designer State variables
  const [denovoTarget, setDenovoTarget] = useState("");
  const [denovoCount, setDenovoCount] = useState<number>(4);
  const [denovoPriorities, setDenovoPriorities] = useState({ bbb: true, safety: true, logp: true });
  const [isGeneratingDenovo, setIsGeneratingDenovo] = useState(false);
  const [denovoLoadingStep, setDenovoLoadingStep] = useState(0);
  const [denovoError, setDenovoError] = useState<string | null>(null);
  const [denovoResults, setDenovoResults] = useState<{ target: string; molecules: DenovoMolecule[]; source: string } | null>(null);
  const [selectedDenovoIndex, setSelectedDenovoIndex] = useState<number>(0);
  const [selectedDenovoIndexes, setSelectedDenovoIndexes] = useState<number[]>([]);
  const [denovoPipelineRunningIndex, setDenovoPipelineRunningIndex] = useState<number | null>(null);

  const stepIntervalRef = useRef<any>(null);
  const denovoIntervalRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current);
      }
      if (denovoIntervalRef.current) {
        clearInterval(denovoIntervalRef.current);
      }
    };
  }, []);

  const denovoLoadingSteps = [
    "Consulting De-Novo Chemical Design AI...",
    "Determining target receptor binding motifs...",
    "Assembling candidate molecular graphs...",
    "Validating chemical structures and valency...",
    "Generating canonical SMILES strings..."
  ];

  const triggerDenovoGeneration = async (targetName: string) => {
    if (!targetName.trim()) return;
    setIsGeneratingDenovo(true);
    setDenovoLoadingStep(0);
    setDenovoError(null);
    setDenovoResults(null);
    setSelectedDenovoIndexes([]);
    setSelectedDenovoIndex(0);

    denovoIntervalRef.current = setInterval(() => {
      setDenovoLoadingStep((prev) => {
        if (prev < denovoLoadingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1200);

    try {
      const response = await fetch("/api/generate-denovo-drugs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target: targetName, targetCount: denovoCount })
      });

      if (denovoIntervalRef.current) {
        clearInterval(denovoIntervalRef.current);
        denovoIntervalRef.current = null;
      }

      if (!response.ok) {
        throw new Error("Failed to generate de-novo chemical designs from backend service.");
      }

      const data = await response.json();
      setDenovoResults(data);
      if (data && Array.isArray(data.molecules)) {
        setSelectedDenovoIndexes(data.molecules.map((_, i) => i));
      }
    } catch (err: any) {
      if (denovoIntervalRef.current) {
        clearInterval(denovoIntervalRef.current);
        denovoIntervalRef.current = null;
      }
      setDenovoError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsGeneratingDenovo(false);
    }
  };

  const handleRunDenovoPipeline = async (mol: DenovoMolecule, idx: number) => {
    if (!mol.smiles) {
      alert("This candidate does not have a molecular SMILES structure.");
      return;
    }
    setDenovoPipelineRunningIndex(idx);
    try {
      const record = await onPredict(mol.name, mol.smiles, "Low");
      if (record) {
        setDenovoResults((prev) => {
          if (!prev) return null;
          const updated = [...prev.molecules];
          updated[idx] = {
            ...updated[idx],
            calculated: true,
            chemProps: {
              mw: record.features.mw,
              tpsa: record.features.tpsa,
              logP: record.features.logP,
              hbd: record.features.hbd,
              hba: record.features.hba,
              formula: record.formula,
              permeable: record.p_np === 1,
              probability: record.probability,
              confidence: record.confidence,
              riskLevel: record.riskLevel
            }
          };
          return {
            ...prev,
            molecules: updated
          };
        });
      } else {
        alert("Discovery pipeline failed to build the prediction model for this candidate.");
      }
    } catch (err) {
      console.error("Pipeline failure:", err);
      alert("An error occurred while launching the single-predict pipeline.");
    } finally {
      setDenovoPipelineRunningIndex(null);
    }
  };

  const handleToggleDenovoSelect = (idx: number) => {
    setSelectedDenovoIndexes((prev) => {
      if (prev.includes(idx)) {
        return prev.filter((i) => i !== idx);
      }
      return [...prev, idx];
    });
  };

  const handleSendSelectedToBatch = () => {
    if (!denovoResults || selectedDenovoIndexes.length === 0) {
      alert("Please select at least one generated de-novo candidate to send.");
      return;
    }
    const selected = denovoResults.molecules.filter((_, idx) => selectedDenovoIndexes.includes(idx));
    let csv = "name,smiles,riskLevel\n";
    selected.forEach((m) => {
      const risk = m.chemProps?.riskLevel || "Low";
      csv += `${m.name},${m.smiles},${risk}\n`;
    });

    localStorage.setItem("quantum_batch_csv_text", csv);
    if (onNavigate) {
      onNavigate("batch");
    } else {
      alert("Navigation dispatcher not configured in App root context.");
    }
  };

  const handleToggleCompare = (idx: number) => {
    setCompareIndexes((prev) => {
      if (prev.includes(idx)) {
        return prev.filter((i) => i !== idx);
      }
      if (prev.length >= 2) {
        return [prev[1], idx];
      }
      return [...prev, idx];
    });
  };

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

  const loadingSteps = [
    "Consulting Neuro-Therapeutics AI model...",
    "Mining pharmacological candidate SMILES structures...",
    "Running full-stack Molecular Descriptors pipeline...",
    "Evaluating Blood-Brain Barrier (BBB) Permeability coefficients...",
    "Generating success rate ranking index..."
  ];

  const triggerSearch = async (diseaseName: string) => {
    if (!diseaseName.trim()) return;
    setIsLoading(true);
    setLoadingStep(0);
    setError(null);
    setResults(null);

    // Simulate stepping through chemical pipeline logs
    stepIntervalRef.current = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1200);

    try {
      const response = await fetch("/api/suggest-drugs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disease: diseaseName })
      });

      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current);
        stepIntervalRef.current = null;
      }

      if (!response.ok) {
        throw new Error("Failed to retrieve pharmacological recommendations from full-stack service.");
      }

      const data = await response.json();
      setResults(data);
      setSelectedDrugIndex(0);
    } catch (err: any) {
      if (stepIntervalRef.current) {
        clearInterval(stepIntervalRef.current);
        stepIntervalRef.current = null;
      }
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunPipeline = async (drug: SuggestedDrug, idx: number) => {
    if (!drug.smiles || drug.smiles === "N/A") {
      alert("This candidate does not have a molecular SMILES structure defined for automatic pipeline ingestion.");
      return;
    }
    setPipelineRunningIndex(idx);
    try {
      const risk = drug.chemProps?.riskLevel || "Low";
      const record = await onPredict(drug.name, drug.smiles, risk);
      if (record) {
        onNavigateToResult(record);
      } else {
        alert("Discovery pipeline failed to build the prediction model for this candidate.");
      }
    } catch (err) {
      console.error("Pipeline failure:", err);
      alert("An error occurred while launching the single-predict pipeline.");
    } finally {
      setPipelineRunningIndex(null);
    }
  };

  const currentDrug = results?.drugs[selectedDrugIndex];

  return (
    <div className="space-y-8 text-left" id="suggest-view-container">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-white flex items-center gap-2">
          <HeartPulse className="text-cyan-400" size={24} />
          <span>Disease-to-Drug Therapeutics Generator</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Input any neurological, metabolic, or systemic disease to suggest high-efficacy drug candidate molecules.
          Ranked from highest rate of clinical success to lowest, complete with active BBB permeability estimates.
        </p>
      </div>

      {/* Workspace Tabs */}
      <div className="flex border-b border-white/10 gap-6">
        <button
          onClick={() => setActiveTab("clinical")}
          className={`pb-3 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
            activeTab === "clinical" 
              ? "border-cyan-400 text-cyan-400" 
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          Clinical Library Database
        </button>
        <button
          onClick={() => setActiveTab("denovo")}
          className={`pb-3 text-sm font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
            activeTab === "denovo" 
              ? "border-cyan-400 text-cyan-400" 
              : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          AI De-Novo Molecule Designer
        </button>
      </div>

      {activeTab === "clinical" ? (
        <>
          {/* Main Form Box */}
          <GlassCard className="p-6 space-y-6" id="suggester-input-card">
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                Enter Target Disease / Pathological Condition
              </label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input
                    type="text"
                    placeholder="e.g. Parkinson's Disease, Glioblastoma, Huntington's, Migraine..."
                    value={diseaseInput}
                    onChange={(e) => setDiseaseInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && triggerSearch(diseaseInput)}
                    className="w-full glass-input rounded-xl py-3 pl-12 pr-4 text-sm text-white"
                    id="disease-search-input"
                    disabled={isLoading}
                  />
                </div>
                <button
                  onClick={() => triggerSearch(diseaseInput)}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-[0_4px_20px_rgba(99,102,241,0.3)] flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  id="disease-suggest-btn"
                  disabled={isLoading || !diseaseInput.trim()}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="animate-spin" size={14} />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Suggest Drugs</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Preset suggestions */}
            {!isLoading && (
              <div className="space-y-3">
                <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  Quick-Select Clinical Reference Presets
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
                  {PRESET_DISEASES.map((preset) => {
                    const Icon = preset.icon;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => {
                          setDiseaseInput(preset.name);
                          triggerSearch(preset.name);
                        }}
                        className="p-3 rounded-xl bg-slate-900/30 hover:bg-white/5 border border-white/5 hover:border-white/10 transition-all text-left flex flex-col gap-1.5 cursor-pointer group"
                        id={`preset-${preset.id}`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <div className="p-1.5 rounded-lg bg-white/5 text-slate-400 group-hover:text-cyan-400 group-hover:bg-cyan-500/10 transition-colors">
                            <Icon size={14} />
                          </div>
                          <ArrowUpRight size={12} className="text-slate-600 group-hover:text-cyan-400 transition-colors" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-200 leading-none">{preset.name}</p>
                          <p className="text-[9px] text-slate-500 leading-normal mt-1">{preset.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </GlassCard>

          {/* Loading State logs panel */}
          {isLoading && (
            <GlassCard className="p-8 text-center flex flex-col items-center justify-center space-y-6 animate-pulse" id="suggester-loading-card">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-cyan-500/10 border-t-cyan-400 animate-spin" />
                <Beaker className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-400 animate-bounce" size={20} />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-sm font-semibold text-slate-200">RATIONAL DRUG DESIGN PIPELINE ENERGIZED</h3>
                <p className="text-xs font-mono text-cyan-400">{loadingSteps[loadingStep]}</p>
                
                {/* ProgressBar */}
                <div className="w-full bg-slate-950/60 rounded-full h-1.5 border border-white/5 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full transition-all duration-1000 ease-out" 
                    style={{ width: `${((loadingStep + 1) / loadingSteps.length) * 100}%` }}
                  />
                </div>
              </div>
              <div className="text-[10px] font-mono text-slate-500 border-t border-white/5 pt-4 w-full">
                ESTIMATED COMPLETION: TIME OUTBOUND &lt; 3.0s
              </div>
            </GlassCard>
          )}

          {/* Error state */}
          {error && (
            <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 text-xs flex items-start gap-3" id="suggester-error-box">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Pipeline Execution Terminated</p>
                <p className="mt-1 text-slate-400">{error}</p>
              </div>
            </div>
          )}

          {/* Results grid panel */}
          {results && (
            <div className="grid lg:grid-cols-12 gap-8" id="suggester-results-grid">
              {/* Left Cards List (Ranked candidates) */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-sm font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp size={14} className="text-indigo-400" />
                    <span>Ranked Pharmacological Suggestions ({results.drugs.length})</span>
                  </h2>
                  {/* Compare selection status */}
                  <div className="text-xs font-mono text-slate-400 bg-slate-900/40 px-2.5 py-1 rounded-lg border border-white/5 flex items-center gap-2">
                    <span>Compare: <strong className="text-cyan-400">{compareIndexes.length}/2</strong></span>
                    {compareIndexes.length > 0 && (
                      <button 
                        onClick={() => setCompareIndexes([])}
                        className="text-slate-500 hover:text-red-400 font-bold transition-colors ml-1 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-3.5">
                  {results.drugs.map((drug, index) => {
                    const isSelected = selectedDrugIndex === index;
                    const successRatePct = Math.round(drug.successRate * 100);

                    let badgeColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                    if (drug.successRate < 0.75 && drug.successRate >= 0.55) {
                      badgeColor = "text-amber-400 bg-amber-500/10 border-amber-500/20";
                    } else if (drug.successRate < 0.55) {
                      badgeColor = "text-orange-400 bg-orange-500/10 border-orange-500/20";
                    }

                    return (
                      <div
                        key={index}
                        onClick={() => setSelectedDrugIndex(index)}
                        className={`p-4 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between gap-4 group ${
                          isSelected
                            ? "bg-slate-900/80 dark:bg-slate-900/90 border-cyan-500/50 shadow-[0_4px_25px_rgba(6,182,212,0.15)]"
                            : "bg-slate-900/20 dark:bg-slate-950/40 border-white/5 hover:border-white/10 hover:bg-slate-900/40"
                        }`}
                        id={`drug-card-${index}`}
                      >
                        <div className="flex items-start gap-3 flex-1">
                          {/* Compare Checkbox */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCompare(index);
                            }}
                            className="mt-3 flex items-center justify-center shrink-0 cursor-pointer"
                            title="Select for side-by-side comparison"
                            id={`compare-checkbox-${index}`}
                          >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                              compareIndexes.includes(index)
                                ? "bg-cyan-500/20 border-cyan-400 text-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                                : "border-white/10 hover:border-white/30 text-transparent bg-slate-950/40"
                            }`}>
                              <Check size={12} className={compareIndexes.includes(index) ? "opacity-100" : "opacity-0"} />
                            </div>
                          </button>

                          {/* Success circle metric */}
                          <div className="relative shrink-0 flex items-center justify-center">
                            <div className="w-12 h-12 rounded-full border-2 border-white/5 flex flex-col items-center justify-center text-center bg-slate-950/20">
                              <span className="text-[10px] font-mono text-slate-500 leading-none">RANK</span>
                              <span className="text-base font-bold text-white mt-0.5 leading-none">{index + 1}</span>
                            </div>
                          </div>

                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display font-bold text-sm text-slate-200">{drug.name}</h3>
                              <span className="text-[9px] font-mono text-slate-500">{drug.formula}</span>
                              <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border uppercase font-medium ${badgeColor}`}>
                                {successRatePct}% Success Rate
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-1">{drug.mechanism}</p>
                            
                            <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500 pt-1">
                              <span className="flex items-center gap-1">
                                <ShieldCheck size={11} className="text-cyan-500" />
                                {drug.clinicalStatus}
                              </span>
                              <span>•</span>
                              <span>SMILES: {drug.smiles && drug.smiles !== "N/A" ? `${drug.smiles.slice(0, 15)}...` : "N/A"}</span>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex flex-col gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRunPipeline(drug, index);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-wider uppercase transition-all flex items-center gap-1 cursor-pointer ${
                              pipelineRunningIndex === index
                                ? "bg-cyan-500/10 border border-cyan-500/20 text-cyan-400"
                                : "bg-indigo-600 text-white hover:bg-indigo-500"
                            }`}
                            disabled={pipelineRunningIndex !== null || !drug.smiles || drug.smiles === "N/A"}
                            id={`run-pipeline-${index}`}
                          >
                            {pipelineRunningIndex === index ? (
                              <>
                                <Loader2 className="animate-spin" size={10} />
                                <span>Solving...</span>
                              </>
                            ) : (
                              <>
                                <Beaker size={11} />
                                <span>Run Pipeline</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Molecule & Properties Inspector Panel */}
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-sm font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Beaker size={14} className="text-cyan-400" />
                  <span>Molecular Structure &amp; Analysis</span>
                </h2>

                {currentDrug ? (
                  <GlassCard className="p-6 space-y-6" id="suggester-inspector-card">
                    {/* Visualizer Frame */}
                    <div>
                      <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2">
                        Simulated Force-Directed 2D Structure
                      </p>
                      <div className="h-60 rounded-xl bg-slate-950/60 border border-white/10 relative overflow-hidden flex items-center justify-center">
                        {currentDrug.smiles && currentDrug.smiles !== "N/A" ? (
                          <Molecule2DViewer smiles={currentDrug.smiles} moleculeName={currentDrug.name} />
                        ) : (
                          <div className="text-center p-6 space-y-2">
                            <AlertCircle className="mx-auto text-slate-600" size={32} />
                            <p className="text-xs text-slate-400">Structure Viewer Unavailable</p>
                            <p className="text-[10px] text-slate-600">This candidate does not have a low-molecular weight SMILES string configured.</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Drug Details */}
                    <div className="space-y-4">
                      <div className="border-b border-white/5 pb-3">
                        <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block">SELECTED CANDIDATE</span>
                        <h3 className="font-display font-bold text-xl text-white mt-1">{currentDrug.name}</h3>
                      </div>

                      {/* Active BBB & Computed properties */}
                      {currentDrug.calculated && currentDrug.chemProps ? (
                        <div className="space-y-3 bg-slate-900/40 p-4 rounded-xl border border-white/5">
                          <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest leading-none">PRE-CALCULATED ML SCREENING INDICATORS</p>
                          
                          <div className="flex items-center justify-between pt-1.5">
                            <span className="text-xs text-slate-300">Blood-Brain Barrier (BBB) Permeability:</span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                              currentDrug.chemProps.permeable 
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                : "bg-red-500/10 text-red-400 border border-red-500/20"
                            }`}>
                              {currentDrug.chemProps.permeable ? "Permeable" : "Non-Permeable"}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-300">ML Ensemble BBB Score:</span>
                            <span className="text-xs font-mono font-bold text-cyan-400">{Math.round(currentDrug.chemProps.probability * 100)}%</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-xs text-slate-300">Toxicity Risk Factor:</span>
                            <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                              currentDrug.chemProps.riskLevel === "Low"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : currentDrug.chemProps.riskLevel === "Medium"
                                ? "bg-amber-500/10 text-amber-400"
                                : "bg-red-500/10 text-red-400"
                            }`}>
                              {currentDrug.chemProps.riskLevel} Risk
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-3 mt-1 text-center">
                            <div className="p-1 bg-slate-950/20 rounded">
                              <p className="text-[8px] font-mono text-slate-500 leading-none">MW</p>
                              <p className="text-xs font-bold text-slate-300 mt-1">{currentDrug.chemProps.mw}</p>
                            </div>
                            <div className="p-1 bg-slate-950/20 rounded">
                              <p className="text-[8px] font-mono text-slate-500 leading-none">TPSA</p>
                              <p className="text-xs font-bold text-slate-300 mt-1">{currentDrug.chemProps.tpsa}</p>
                            </div>
                            <div className="p-1 bg-slate-950/20 rounded">
                              <p className="text-[8px] font-mono text-slate-500 leading-none">LOGP</p>
                              <p className="text-xs font-bold text-slate-300 mt-1">{currentDrug.chemProps.logP}</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 bg-slate-900/20 rounded-xl border border-white/5 text-center text-slate-500 text-xs">
                          Properties calculations unavailable for macromolecular agents.
                        </div>
                      )}

                      {/* Scientific Mechanism / Explanation */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                          <Info size={13} className="text-indigo-400" />
                          <span>Biochemical Pathway &amp; Action</span>
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/30 p-3.5 rounded-xl border border-white/5">
                          {currentDrug.explanation}
                        </p>
                      </div>
                    </div>
                  </GlassCard>
                ) : (
                  <div className="p-8 text-center bg-slate-900/10 border border-white/5 rounded-2xl text-slate-500 text-xs italic">
                    Select a pharmacological drug candidate card to inspect molecular geometry and cellular details.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Side-by-Side Comparison Section */}
          {results && compareIndexes.length > 0 && (
            <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300" id="suggester-comparison-section">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
                <div>
                  <h2 className="text-lg font-display font-bold text-white flex items-center gap-2">
                    <Scale className="text-cyan-400" size={20} />
                    <span>Side-by-Side Therapeutics Comparison</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {compareIndexes.length === 1 
                      ? "Select one more therapeutic candidate from the list above to view descriptor differences."
                      : "Review side-by-side differences, delta biophysical parameters, and AI-predicted permeabilities."}
                  </p>
                </div>
                {compareIndexes.length > 0 && (
                  <button
                    onClick={() => setCompareIndexes([])}
                    className="px-3 py-1.5 rounded-lg border border-red-500/20 hover:border-red-500/40 text-red-400 hover:bg-red-500/5 text-xs font-mono transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
                  >
                    <X size={12} />
                    <span>Clear Selection</span>
                  </button>
                )}
              </div>

              {compareIndexes.length === 1 ? (
                <div className="p-8 rounded-2xl border border-dashed border-white/10 bg-slate-950/20 text-center text-slate-500 text-xs">
                  <span className="text-cyan-400 font-semibold block mb-1">One candidate selected: {results.drugs[compareIndexes[0]].name}</span>
                  Select another drug candidate card using the checkbox to enable the full comparative dashboard.
                </div>
              ) : (
                (() => {
                  const drugA = results.drugs[compareIndexes[0]];
                  const drugB = results.drugs[compareIndexes[1]];
                  if (!drugA || !drugB) return null;

                  return (
                    <div className="grid lg:grid-cols-12 gap-8 items-start">
                      {/* Structure Viewers */}
                      <div className="lg:col-span-4 space-y-4">
                        <GlassCard className="p-4 space-y-4">
                          <div>
                            <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block">CANDIDATE A STRUCTURE</span>
                            <h4 className="font-display font-bold text-sm text-slate-200 mt-0.5">{drugA.name}</h4>
                          </div>
                          <div className="h-44 rounded-lg bg-slate-950/40 border border-white/5 overflow-hidden flex items-center justify-center">
                            {drugA.smiles && drugA.smiles !== "N/A" ? (
                              <Molecule2DViewer smiles={drugA.smiles} moleculeName={drugA.name} />
                            ) : (
                              <span className="text-slate-600 text-xs font-mono">Structure N/A</span>
                            )}
                          </div>
                        </GlassCard>

                        <GlassCard className="p-4 space-y-4">
                          <div>
                            <span className="text-[9px] font-mono text-purple-400 uppercase tracking-widest block">CANDIDATE B STRUCTURE</span>
                            <h4 className="font-display font-bold text-sm text-slate-200 mt-0.5">{drugB.name}</h4>
                          </div>
                          <div className="h-44 rounded-lg bg-slate-950/40 border border-white/5 overflow-hidden flex items-center justify-center">
                            {drugB.smiles && drugB.smiles !== "N/A" ? (
                              <Molecule2DViewer smiles={drugB.smiles} moleculeName={drugB.name} />
                            ) : (
                              <span className="text-slate-600 text-xs font-mono">Structure N/A</span>
                            )}
                          </div>
                        </GlassCard>
                      </div>

                      {/* Properties Grid Table */}
                      <div className="lg:col-span-8">
                        <GlassCard className="overflow-hidden border border-white/10" id="comparison-table-card">
                          {/* Table Headers */}
                          <div className="grid grid-cols-12 bg-slate-900/60 p-4 border-b border-white/10 text-center font-semibold text-slate-300 text-[10px] font-mono uppercase tracking-wider">
                            <div className="col-span-3 text-left px-4">Candidate A ({drugA.name})</div>
                            <div className="col-span-4">Chemical Parameter</div>
                            <div className="col-span-3 text-right px-4">Candidate B ({drugB.name})</div>
                            <div className="col-span-2">Delta</div>
                          </div>

                          <div className="divide-y divide-white/5">
                            {/* Clinical Status */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 px-4 font-semibold text-slate-200">
                                {drugA.clinicalStatus}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Development Stage</div>
                              <div className="col-span-3 text-right px-4 font-semibold text-slate-200">
                                {drugB.clinicalStatus}
                              </div>
                              <div className="col-span-2 text-center">
                                {renderStringMatch(drugA.clinicalStatus, drugB.clinicalStatus)}
                              </div>
                            </div>

                            {/* Chemical Formula */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 font-mono font-bold text-slate-200 px-4 truncate" title={drugA.formula}>
                                {drugA.formula || "—"}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Chemical Formula</div>
                              <div className="col-span-3 font-mono font-bold text-slate-200 text-right px-4 truncate" title={drugB.formula}>
                                {drugB.formula || "—"}
                              </div>
                              <div className="col-span-2 text-center">
                                {renderStringMatch(drugA.formula, drugB.formula)}
                              </div>
                            </div>

                            {/* BBB Permeability */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 px-4">
                                {drugA.chemProps ? (
                                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                                    drugA.chemProps.permeable 
                                      ? "bg-emerald-500/10 text-emerald-400" 
                                      : "bg-red-500/10 text-red-400"
                                  }`}>
                                    {drugA.chemProps.permeable ? "Permeable" : "Non-Permeable"}
                                  </span>
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">BBB Permeability Prediction</div>
                              <div className="col-span-3 text-right px-4">
                                {drugB.chemProps ? (
                                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                                    drugB.chemProps.permeable 
                                      ? "bg-emerald-500/10 text-emerald-400" 
                                      : "bg-red-500/10 text-red-400"
                                  }`}>
                                    {drugB.chemProps.permeable ? "Permeable" : "Non-Permeable"}
                                  </span>
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                              <div className="col-span-2 text-center">
                                {drugA.chemProps && drugB.chemProps ? (
                                  renderStringMatch(
                                    drugA.chemProps.permeable ? "Yes" : "No",
                                    drugB.chemProps.permeable ? "Yes" : "No"
                                  )
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                            </div>

                            {/* BBB Probability */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 font-mono font-bold text-slate-200 px-4">
                                {drugA.chemProps ? `${Math.round(drugA.chemProps.probability * 100)}%` : "—"}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">ML Ensemble BBB Score</div>
                              <div className="col-span-3 font-mono font-bold text-slate-200 text-right px-4">
                                {drugB.chemProps ? `${Math.round(drugB.chemProps.probability * 100)}%` : "—"}
                              </div>
                              <div className="col-span-2 text-center">
                                {drugA.chemProps && drugB.chemProps ? (
                                  renderDelta(drugA.chemProps.probability, drugB.chemProps.probability, true)
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                            </div>

                            {/* Toxicity Risk */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 px-4">
                                {drugA.chemProps ? (
                                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                                    drugA.chemProps.riskLevel === "Low"
                                      ? "bg-emerald-500/10 text-emerald-400"
                                      : drugA.chemProps.riskLevel === "Medium"
                                      ? "bg-amber-500/10 text-amber-400"
                                      : "bg-red-500/10 text-red-400"
                                  }`}>
                                    {drugA.chemProps.riskLevel} Risk
                                  </span>
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Toxicity Risk Level</div>
                              <div className="col-span-3 text-right px-4">
                                {drugB.chemProps ? (
                                  <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                                    drugB.chemProps.riskLevel === "Low"
                                      ? "bg-emerald-500/10 text-emerald-400"
                                      : drugB.chemProps.riskLevel === "Medium"
                                      ? "bg-amber-500/10 text-amber-400"
                                      : "bg-red-500/10 text-red-400"
                                  }`}>
                                    {drugB.chemProps.riskLevel} Risk
                                  </span>
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                              <div className="col-span-2 text-center">
                                {drugA.chemProps && drugB.chemProps ? (
                                  renderStringMatch(drugA.chemProps.riskLevel, drugB.chemProps.riskLevel)
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                            </div>

                            {/* Molecular Weight */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 font-mono font-bold text-slate-200 px-4">
                                {drugA.chemProps ? `${drugA.chemProps.mw.toFixed(2)} Da` : "—"}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Molecular Weight</div>
                              <div className="col-span-3 font-mono font-bold text-slate-200 text-right px-4">
                                {drugB.chemProps ? `${drugB.chemProps.mw.toFixed(2)} Da` : "—"}
                              </div>
                              <div className="col-span-2 text-center">
                                {drugA.chemProps && drugB.chemProps ? (
                                  renderDelta(drugA.chemProps.mw, drugB.chemProps.mw, false, 2)
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                            </div>

                            {/* TPSA */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 font-mono font-bold text-slate-200 px-4">
                                {drugA.chemProps ? `${drugA.chemProps.tpsa.toFixed(1)} Å²` : "—"}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Topological Polar Surface Area</div>
                              <div className="col-span-3 font-mono font-bold text-slate-200 text-right px-4">
                                {drugB.chemProps ? `${drugB.chemProps.tpsa.toFixed(1)} Å²` : "—"}
                              </div>
                              <div className="col-span-2 text-center">
                                {drugA.chemProps && drugB.chemProps ? (
                                  renderDelta(drugA.chemProps.tpsa, drugB.chemProps.tpsa, false, 1)
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                            </div>

                            {/* LogP */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 font-mono font-bold text-slate-200 px-4">
                                {drugA.chemProps ? drugA.chemProps.logP.toFixed(2) : "—"}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">Lipophilicity (logP)</div>
                              <div className="col-span-3 font-mono font-bold text-slate-200 text-right px-4">
                                {drugB.chemProps ? drugB.chemProps.logP.toFixed(2) : "—"}
                              </div>
                              <div className="col-span-2 text-center">
                                {drugA.chemProps && drugB.chemProps ? (
                                  renderDelta(drugA.chemProps.logP, drugB.chemProps.logP, false, 2)
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                            </div>

                            {/* H-Bond Donors */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 font-mono font-bold text-slate-200 px-4">
                                {drugA.chemProps ? drugA.chemProps.hbd : "—"}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">H-Bond Donors</div>
                              <div className="col-span-3 font-mono font-bold text-slate-200 text-right px-4">
                                {drugB.chemProps ? drugB.chemProps.hbd : "—"}
                              </div>
                              <div className="col-span-2 text-center">
                                {drugA.chemProps && drugB.chemProps ? (
                                  renderDelta(drugA.chemProps.hbd, drugB.chemProps.hbd, false, 0)
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                            </div>

                            {/* H-Bond Acceptors */}
                            <div className="grid grid-cols-12 p-3.5 items-center text-xs">
                              <div className="col-span-3 font-mono font-bold text-slate-200 px-4">
                                {drugA.chemProps ? drugA.chemProps.hba : "—"}
                              </div>
                              <div className="col-span-4 text-center text-slate-400 font-semibold font-display">H-Bond Acceptors</div>
                              <div className="col-span-3 font-mono font-bold text-slate-200 text-right px-4">
                                {drugB.chemProps ? drugB.chemProps.hba : "—"}
                              </div>
                              <div className="col-span-2 text-center">
                                {drugA.chemProps && drugB.chemProps ? (
                                  renderDelta(drugA.chemProps.hba, drugB.chemProps.hba, false, 0)
                                ) : (
                                  <span className="text-slate-500 font-mono">—</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </GlassCard>
                      </div>
                    </div>
                  );
                })()
              )}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Main Input Controls Card */}
          <GlassCard className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-400 block">
                  Target Disease Profile or Receptor Target
                </label>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input
                      type="text"
                      placeholder="e.g. Parkinson's disease, Acetylcholinesterase inhibitor, EGFR kinase..."
                      value={denovoTarget}
                      onChange={(e) => setDenovoTarget(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && triggerDenovoGeneration(denovoTarget)}
                      className="w-full glass-input rounded-xl py-3 pl-12 pr-4 text-sm text-white"
                      disabled={isGeneratingDenovo}
                    />
                  </div>
                  <button
                    onClick={() => triggerDenovoGeneration(denovoTarget)}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-semibold tracking-wider uppercase transition-all shadow-[0_4px_20px_rgba(99,102,241,0.3)] flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isGeneratingDenovo || !denovoTarget.trim()}
                  >
                    {isGeneratingDenovo ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        <span>Designing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        <span>Generate De-Novo</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Advanced Optimization Config Panel */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-slate-900/20 p-4 rounded-xl border border-white/5">
                <div className="md:col-span-4 space-y-1">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest block font-bold">Optimization Mode</span>
                  <span className="text-[11px] text-slate-400">Instruct generative agent to satisfy chemical bounds</span>
                </div>
                
                <div className="md:col-span-5 flex flex-wrap gap-4">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={denovoPriorities.bbb}
                      onChange={(e) => setDenovoPriorities({ ...denovoPriorities, bbb: e.target.checked })}
                      className="rounded border-white/10 bg-slate-950 text-cyan-500 focus:ring-0"
                    />
                    <span>Max BBB Transport</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={denovoPriorities.safety}
                      onChange={(e) => setDenovoPriorities({ ...denovoPriorities, safety: e.target.checked })}
                      className="rounded border-white/10 bg-slate-950 text-cyan-500 focus:ring-0"
                    />
                    <span>Low Toxicity Risk</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={denovoPriorities.logp}
                      onChange={(e) => setDenovoPriorities({ ...denovoPriorities, logp: e.target.checked })}
                      className="rounded border-white/10 bg-slate-950 text-cyan-500 focus:ring-0"
                    />
                    <span>CNS Lipophilicity</span>
                  </label>
                </div>

                <div className="md:col-span-3 flex items-center justify-end gap-2 text-xs text-slate-300">
                  <span>Count:</span>
                  <select
                    value={denovoCount}
                    onChange={(e) => setDenovoCount(Number(e.target.value))}
                    className="glass-input rounded-lg py-1.5 px-2 text-slate-200 text-xs focus:ring-0 focus:border-cyan-500/50"
                  >
                    <option value={2}>2 Molecules</option>
                    <option value={3}>3 Molecules</option>
                    <option value={4}>4 Molecules</option>
                    <option value={5}>5 Molecules</option>
                  </select>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Loading Workspace Panel */}
          {isGeneratingDenovo && (
            <GlassCard className="p-8 text-center flex flex-col items-center justify-center space-y-6 animate-pulse">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-cyan-500/10 border-t-cyan-400 animate-spin" />
                <Brain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-400 animate-bounce" size={20} />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-sm font-semibold text-slate-200">DE-NOVO SMALL MOLECULE CONSTRUCT ENGAGED</h3>
                <p className="text-xs font-mono text-cyan-400">{denovoLoadingSteps[denovoLoadingStep]}</p>
                <div className="w-full bg-slate-950/60 rounded-full h-1.5 border border-white/5 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full transition-all duration-1000 ease-out" 
                    style={{ width: `${((denovoLoadingStep + 1) / denovoLoadingSteps.length) * 100}%` }}
                  />
                </div>
              </div>
            </GlassCard>
          )}

          {/* Error panel */}
          {denovoError && (
            <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 text-xs flex items-start gap-3">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Generative Agent Failed</p>
                <p className="mt-1 text-slate-400">{denovoError}</p>
              </div>
            </div>
          )}

          {/* Generated Results workspace */}
          {denovoResults && (
            <div className="grid lg:grid-cols-12 gap-8">
              {/* Left Candidate List */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-sm font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp size={14} className="text-indigo-400" />
                    <span>Designed De-Novo Small Molecules ({denovoResults.molecules.length})</span>
                  </h2>
                  
                  {/* CSV Push Controller */}
                  {selectedDenovoIndexes.length > 0 && (
                    <button
                      onClick={handleSendSelectedToBatch}
                      className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-500 hover:from-emerald-500 hover:to-cyan-400 text-white text-xs font-bold font-sans tracking-wide uppercase transition-all shadow-[0_2px_10px_rgba(16,185,129,0.2)] flex items-center gap-1.5 cursor-pointer"
                    >
                      <Cpu size={12} />
                      <span>Send {selectedDenovoIndexes.length} to Batch Optimizer</span>
                    </button>
                  )}
                </div>

                <div className="space-y-3.5">
                  {denovoResults.molecules.map((mol, index) => {
                    const isSelected = selectedDenovoIndex === index;
                    const isChecked = selectedDenovoIndexes.includes(index);

                    return (
                      <div
                        key={index}
                        onClick={() => setSelectedDenovoIndex(index)}
                        className={`p-4 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between gap-4 group ${
                          isSelected
                            ? "bg-slate-900/80 dark:bg-slate-900/90 border-cyan-500/50 shadow-[0_4px_25px_rgba(6,182,212,0.15)]"
                            : "bg-slate-900/20 dark:bg-slate-950/40 border-white/5 hover:border-white/10 hover:bg-slate-900/40"
                        }`}
                      >
                        <div className="flex items-start gap-3 flex-1">
                          {/* Selection Checkbox */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleDenovoSelect(index);
                            }}
                            className="mt-3 flex items-center justify-center shrink-0 cursor-pointer"
                            title="Select for batch quantum annealing optimizer"
                          >
                            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                              isChecked
                                ? "bg-cyan-500/20 border-cyan-400 text-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                                : "border-white/10 hover:border-white/30 text-transparent bg-slate-950/40"
                            }`}>
                              <Check size={12} className={isChecked ? "opacity-100" : "opacity-0"} />
                            </div>
                          </button>

                          {/* Info area */}
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-display font-bold text-sm text-slate-200">{mol.name}</h3>
                              <span className="text-[9px] font-mono text-slate-500">{mol.formula}</span>
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded border border-cyan-500/20 bg-cyan-500/5 text-cyan-400 uppercase font-medium">
                                De-Novo Candidate
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 line-clamp-1">{mol.targetReceptor}</p>
                            
                            <div className="flex items-center gap-3 text-[10px] font-mono text-slate-500 pt-1">
                              <span className="flex items-center gap-1">
                                <ShieldCheck size={11} className="text-emerald-400" />
                                Feasible Synthetically
                              </span>
                              <span>•</span>
                              <span className="truncate max-w-[200px]" title={mol.smiles}>SMILES: {mol.smiles}</span>
                            </div>
                          </div>
                        </div>

                        {/* Run Predict button */}
                        <div className="shrink-0 flex flex-col gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRunDenovoPipeline(mol, index);
                            }}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-semibold tracking-wider uppercase transition-all flex items-center gap-1 cursor-pointer ${
                              mol.calculated
                                ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                                : denovoPipelineRunningIndex === index
                                ? "bg-cyan-500/10 border border-cyan-500/20 text-cyan-400"
                                : "bg-indigo-600 text-white hover:bg-indigo-500"
                            }`}
                            disabled={denovoPipelineRunningIndex !== null}
                          >
                            {denovoPipelineRunningIndex === index ? (
                              <>
                                <Loader2 className="animate-spin" size={10} />
                                <span>Solving...</span>
                              </>
                            ) : mol.calculated ? (
                              <>
                                <Check size={11} />
                                <span>Predicted</span>
                              </>
                            ) : (
                              <>
                                <Beaker size={11} />
                                <span>Predict BBB</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Molecule & Properties Inspector Panel */}
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-sm font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Beaker size={14} className="text-cyan-400" />
                  <span>Molecular Structure &amp; Analysis</span>
                </h2>

                {(() => {
                  const currentDenovo = denovoResults.molecules[selectedDenovoIndex];
                  if (!currentDenovo) return null;

                  return (
                    <GlassCard className="p-6 space-y-6">
                      {/* Structure Frame */}
                      <div>
                        <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mb-2">
                          Simulated Force-Directed 2D Structure
                        </p>
                        <div className="h-60 rounded-xl bg-slate-950/60 border border-white/10 relative overflow-hidden flex items-center justify-center">
                          {currentDenovo.smiles ? (
                            <Molecule2DViewer smiles={currentDenovo.smiles} moleculeName={currentDenovo.name} />
                          ) : (
                            <div className="text-center p-6 text-slate-600">
                              No Structure Available
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Detail attributes */}
                      <div className="space-y-4">
                        <div className="border-b border-white/5 pb-3">
                          <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest block">DE-NOVO DESIGN METADATA</span>
                          <h3 className="font-display font-bold text-xl text-white mt-1">{currentDenovo.name}</h3>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">Target: {currentDenovo.targetReceptor}</p>
                        </div>

                        {/* Calculated props, if ran through prediction */}
                        {currentDenovo.calculated && currentDenovo.chemProps ? (
                          <div className="space-y-3 bg-slate-900/40 p-4 rounded-xl border border-white/5">
                            <p className="text-[9px] font-mono text-slate-400 uppercase tracking-widest leading-none">REAL-TIME BIOPHYSICAL PROPERTIES</p>
                            
                            <div className="flex items-center justify-between pt-1.5">
                              <span className="text-xs text-slate-300">Blood-Brain Barrier Passive:</span>
                              <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                                currentDenovo.chemProps.permeable 
                                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                  : "bg-red-500/10 text-red-400 border border-red-500/20"
                              }`}>
                                {currentDenovo.chemProps.permeable ? "Permeable" : "Non-Permeable"}
                              </span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-300">ML Ensemble BBB Probability:</span>
                              <span className="text-xs font-mono font-bold text-cyan-400">{Math.round(currentDenovo.chemProps.probability * 100)}%</span>
                            </div>

                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-300">Toxicity Assessment:</span>
                              <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                                currentDenovo.chemProps.riskLevel === "Low"
                                  ? "bg-emerald-500/10 text-emerald-400"
                                  : currentDenovo.chemProps.riskLevel === "Medium"
                                  ? "bg-amber-500/10 text-amber-400"
                                  : "bg-red-500/10 text-red-400"
                              }`}>
                                {currentDenovo.chemProps.riskLevel} Risk
                              </span>
                            </div>

                            <div className="grid grid-cols-3 gap-2 border-t border-white/5 pt-3 mt-1 text-center">
                              <div className="p-1 bg-slate-950/20 rounded">
                                <p className="text-[8px] font-mono text-slate-500 leading-none">MW</p>
                                <p className="text-xs font-bold text-slate-300 mt-1">{currentDenovo.chemProps.mw}</p>
                              </div>
                              <div className="p-1 bg-slate-950/20 rounded">
                                <p className="text-[8px] font-mono text-slate-500 leading-none">TPSA</p>
                                <p className="text-xs font-bold text-slate-300 mt-1">{currentDenovo.chemProps.tpsa}</p>
                              </div>
                              <div className="p-1 bg-slate-950/20 rounded">
                                <p className="text-[8px] font-mono text-slate-500 leading-none">LOGP</p>
                                <p className="text-xs font-bold text-slate-300 mt-1">{currentDenovo.chemProps.logP}</p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="p-4 bg-slate-900/10 rounded-xl border border-dashed border-white/5 text-center text-slate-400 text-xs">
                            <p className="font-semibold text-slate-300">Predictor Pending</p>
                            <p className="mt-1 text-[10px] text-slate-500">Click the 'Predict BBB' button on the left to calculate physical properties and run the ML BBB Permeability Ensemble.</p>
                          </div>
                        )}

                        {/* Rationale explanation */}
                        <div className="space-y-2">
                          <h4 className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                            <Info size={13} className="text-indigo-400" />
                            <span>AI Design Rationale</span>
                          </h4>
                          <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/30 p-3.5 rounded-xl border border-white/5">
                            {currentDenovo.designRationale}
                          </p>
                        </div>
                      </div>
                    </GlassCard>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
