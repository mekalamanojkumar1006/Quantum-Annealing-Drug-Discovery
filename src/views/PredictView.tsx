import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Trash2, 
  ArrowRight, 
  CornerDownRight, 
  PlayCircle, 
  Loader2,
  Check,
  Copy,
  Info,
  Upload,
  Search,
  AlertTriangle,
  FileText,
  Sliders,
  Beaker,
  HelpCircle,
  Brain,
  ChevronRight,
  Plus,
  X,
  FileSpreadsheet,
  Activity,
  Atom,
  HeartPulse,
  Database,
  RefreshCw
} from "lucide-react";
import GlassCard from "../components/GlassCard";
import Molecule2DViewer from "../components/Molecule2DViewer";
import Molecule3DViewer from "../components/Molecule3DViewer";
import { SINGLE_PRESETS } from "../data";
import { PredictionRecord } from "../types";

export interface DatasetMolecule {
  id: string;
  name: string;
  smiles: string;
  formula: string;
  mw: number;
  logP: number;
  tpsa: number;
  hbd: number;
  hba: number;
  riskLevel: "Low" | "Medium" | "High";
  p_np: number; // 1 = permeable, 0 = non-permeable
  probability: number;
  lipinskiViolations: number;
}

export const SAMPLE_DRUG_LIBRARY: DatasetMolecule[] = [
  {
    id: "sample_1",
    name: "Caffeine",
    smiles: "CN1C=NC2=C1C(=O)N(C(=O)N2C)C",
    formula: "C8H10N4O2",
    mw: 194.19,
    logP: -0.07,
    tpsa: 58.4,
    hbd: 0,
    hba: 6,
    riskLevel: "Low",
    p_np: 1,
    probability: 0.85,
    lipinskiViolations: 0
  },
  {
    id: "sample_2",
    name: "Diazepam (Valium)",
    smiles: "CN1C(=O)CN=C(C2=CC=CC=C2)C3=C1C=CC(=C3)Cl",
    formula: "C16H13ClN2O",
    mw: 284.74,
    logP: 2.82,
    tpsa: 32.7,
    hbd: 0,
    hba: 3,
    riskLevel: "Low",
    p_np: 1,
    probability: 0.94,
    lipinskiViolations: 0
  },
  {
    id: "sample_3",
    name: "Haloperidol (Haldol)",
    smiles: "OC1(CCN(CCCC(=O)C2=CC=C(F)C=C2)CC1)C3=CC=C(Cl)C=C3",
    formula: "C21H23ClFNO2",
    mw: 375.86,
    logP: 4.30,
    tpsa: 40.5,
    hbd: 1,
    hba: 4,
    riskLevel: "Medium",
    p_np: 1,
    probability: 0.88,
    lipinskiViolations: 0
  },
  {
    id: "sample_4",
    name: "Morphine",
    smiles: "CN1CCC23C4C1CC5=C3C2(C(C=C4)O)OC6=C5C=CC(=C6)O",
    formula: "C17H19NO3",
    mw: 285.34,
    logP: 0.89,
    tpsa: 52.9,
    hbd: 2,
    hba: 4,
    riskLevel: "Low",
    p_np: 1,
    probability: 0.72,
    lipinskiViolations: 0
  },
  {
    id: "sample_5",
    name: "Penicillin V (V-Cillin)",
    smiles: "CC1(C)S[C@@H]2[C@H](NC(=O)COC3=CC=CC=C3)C(=O)N2[C@H]1C(=O)O",
    formula: "C16H18N2O5S",
    mw: 350.40,
    logP: 1.80,
    tpsa: 98.4,
    hbd: 2,
    hba: 7,
    riskLevel: "Low",
    p_np: 0,
    probability: 0.28,
    lipinskiViolations: 0
  },
  {
    id: "sample_6",
    name: "Aspirin",
    smiles: "CC(=O)OC1=CC=CC=C1C(=O)O",
    formula: "C9H8O4",
    mw: 180.16,
    logP: 1.25,
    tpsa: 63.6,
    hbd: 1,
    hba: 4,
    riskLevel: "Low",
    p_np: 1,
    probability: 0.65,
    lipinskiViolations: 0
  },
  {
    id: "sample_7",
    name: "Dopamine",
    smiles: "NCC1=CC(O)=C(O)C=C1",
    formula: "C8H11NO2",
    mw: 153.18,
    logP: -0.90,
    tpsa: 66.5,
    hbd: 3,
    hba: 3,
    riskLevel: "Low",
    p_np: 0,
    probability: 0.35,
    lipinskiViolations: 0
  },
  {
    id: "sample_8",
    name: "Glucose (D-Glucose)",
    smiles: "OCC1OC(O)C(O)C(O)C1O",
    formula: "C6H12O6",
    mw: 180.16,
    logP: -3.24,
    tpsa: 110.4,
    hbd: 5,
    hba: 6,
    riskLevel: "Low",
    p_np: 0,
    probability: 0.08,
    lipinskiViolations: 0
  },
  {
    id: "sample_9",
    name: "Ibuprofen (Advil)",
    smiles: "CC(C)CC1=CC=C(C=C1)C(C)C(=O)O",
    formula: "C13H18O2",
    mw: 206.28,
    logP: 3.50,
    tpsa: 37.3,
    hbd: 1,
    hba: 2,
    riskLevel: "Low",
    p_np: 1,
    probability: 0.78,
    lipinskiViolations: 0
  },
  {
    id: "sample_10",
    name: "Atenolol (Tenormin)",
    smiles: "CC(C)NCC(O)COC1=CC=C(CC(N)=O)C=C1",
    formula: "C14H22N2O3",
    mw: 266.34,
    logP: 0.16,
    tpsa: 84.6,
    hbd: 3,
    hba: 5,
    riskLevel: "Low",
    p_np: 0,
    probability: 0.42,
    lipinskiViolations: 0
  }
];

function estimateToxicityFrontend(smiles: string): "Low" | "Medium" | "High" {
  if (!smiles) return "Low";
  const clean = smiles.toUpperCase();
  
  // Halogen counts
  const clCount = (clean.match(/CL/g) || []).length;
  const brCount = (clean.match(/BR/g) || []).length;
  const iCount = (clean.match(/I/g) || []).length;
  const fCount = (clean.match(/F/g) || []).length;
  
  const halogenCount = clCount + brCount + iCount;
  const totalHalogens = halogenCount + fCount;

  // Toxicophores / High-reactivity flags
  const hasNitro = clean.includes("N(=O)=O") || clean.includes("[N+](=O)[O-]") || clean.includes("N(=O)[O-]") || clean.includes("(=O)=O");
  const hasAzide = clean.includes("N=N=N") || clean.includes("N=[N+]=[N-]");
  const hasNitroso = clean.includes("N=O") && !hasNitro;
  const hasReactiveCarbonyl = clean.includes("C(=O)CL") || clean.includes("C(=O)F") || clean.includes("C(=O)BR");

  // Approximate weight proxy by length
  const length = clean.length;

  if (hasNitro || hasAzide || hasNitroso || hasReactiveCarbonyl || length > 45 || halogenCount >= 2 || totalHalogens >= 4) {
    return "High";
  }
  if (length > 30 || clCount >= 1 || brCount >= 1 || fCount >= 2) {
    return "Medium";
  }
  return "Low";
}

function parseFormulaFromSmiles(smiles: string): string {
  if (!smiles) return "C16H13ClN2O"; // default Diazepam
  const clean = smiles.replace(/\[|\]/g, "");
  const counts: { [key: string]: number } = { C: 0, H: 0, N: 0, O: 0, Cl: 0, F: 0, Br: 0, I: 0, S: 0, P: 0 };
  
  const matches = clean.match(/Cl|Br|[CHNOSPFI]/g) || [];
  matches.forEach(m => {
    if (m in counts) {
      counts[m]++;
    }
  });

  if (counts.C === 0) {
    counts.C = Math.max(1, Math.floor(smiles.length / 2.5));
  }
  if (counts.H === 0) {
    counts.H = Math.max(1, Math.floor(counts.C * 1.5 + (counts.N || 0) + (counts.O || 0)));
  }

  const order = ["C", "H", "N", "O", "S", "P", "F", "Cl", "Br", "I"];
  let formula = "";
  order.forEach(elem => {
    if (counts[elem] > 0) {
      formula += elem + (counts[elem] > 1 ? counts[elem] : "");
    }
  });
  return formula;
}

export function analyzeSMILES(smilesStr: string, nameInput?: string, index?: number): DatasetMolecule {
  const cleanSmiles = smilesStr.trim();
  const name = nameInput?.trim() || `Candidate_${(index || 0) + 1}`;
  const formula = parseFormulaFromSmiles(cleanSmiles);

  // 1. Molecular Weight (MW)
  const atomsCount: { [key: string]: number } = { C: 0, H: 0, N: 0, O: 0, Cl: 0, F: 0, Br: 0, I: 0, S: 0, P: 0 };
  const clean = cleanSmiles.replace(/\[|\]/g, "");
  const matches = clean.match(/Cl|Br|[CHNOSPFI]/g) || [];
  matches.forEach(m => {
    if (m in atomsCount) {
      atomsCount[m]++;
    }
  });
  if (atomsCount.C === 0) {
    atomsCount.C = Math.max(1, Math.floor(cleanSmiles.length / 2.5));
  }
  if (atomsCount.H === 0) {
    atomsCount.H = Math.max(1, Math.floor(atomsCount.C * 1.5 + (atomsCount.N || 0) + (atomsCount.O || 0)));
  }

  const weights: { [key: string]: number } = { C: 12.011, H: 1.008, N: 14.007, O: 15.999, Cl: 35.45, F: 18.998, Br: 79.904, I: 126.904, S: 32.06, P: 30.974 };
  let mw = 0;
  Object.keys(atomsCount).forEach(key => {
    mw += atomsCount[key] * weights[key];
  });
  mw = parseFloat(mw.toFixed(2));

  // 2. H-bond Acceptors (HBA)
  const hba = atomsCount.O + atomsCount.N;

  // 3. H-bond Donors (HBD)
  let hbd = 0;
  const ohMatches = (cleanSmiles.match(/OH|O\[H\]/gi) || []).length;
  const nhMatches = (cleanSmiles.match(/NH|N\[H\]/gi) || []).length;
  hbd = ohMatches + nhMatches;
  if (hbd === 0) {
    hbd = Math.min(hba, Math.max(0, Math.floor((atomsCount.O + atomsCount.N) * 0.3)));
  }

  // 4. Polar Surface Area (TPSA)
  let tpsa = (atomsCount.O * 14.03) + (atomsCount.N * 12.03) + (atomsCount.S * 10.0);
  if (tpsa === 0) {
    tpsa = 15.0; // minimum
  }
  tpsa = parseFloat(tpsa.toFixed(1));

  // 5. LogP (Lipophilicity)
  let logP = 1.3;
  logP += atomsCount.C * 0.35;
  logP -= atomsCount.O * 0.42;
  logP -= atomsCount.N * 0.38;
  logP += atomsCount.Cl * 0.85;
  logP += atomsCount.Br * 0.95;
  logP += atomsCount.F * 0.45;
  logP += atomsCount.I * 1.15;
  const ringCount = (cleanSmiles.match(/\d/g) || []).length / 2;
  logP += ringCount * 0.5;
  logP = parseFloat(logP.toFixed(2));

  // 6. Toxicity risk
  const riskLevel = estimateToxicityFrontend(cleanSmiles);

  // 7. CNS Permeability Probability (computed using logP, TPSA, MW, HBD)
  let score = 0.5; // base
  if (mw >= 150 && mw <= 450) score += 0.15;
  if (logP >= 1.5 && logP <= 4.0) score += 0.2;
  if (tpsa < 90) score += 0.25;
  if (tpsa < 60) score += 0.1;
  if (hbd <= 2) score += 0.15;
  if (hba <= 5) score += 0.1;
  if (riskLevel === "High") score -= 0.3;
  if (riskLevel === "Medium") score -= 0.1;

  const probability = parseFloat(Math.min(0.98, Math.max(0.02, score)).toFixed(2));
  const p_np = probability >= 0.55 ? 1 : 0;

  // 8. Lipinski Violations
  let violations = 0;
  if (mw > 500) violations++;
  if (logP > 5.0) violations++;
  if (hbd > 5) violations++;
  if (hba > 10) violations++;

  return {
    id: `batch_pred_${Math.random().toString(36).substring(2, 9)}`,
    name,
    smiles: cleanSmiles,
    formula,
    mw,
    logP,
    tpsa,
    hbd,
    hba,
    riskLevel,
    p_np,
    probability,
    lipinskiViolations: violations
  };
}

export interface PredictViewProps {
  onPredict: (name: string, smiles: string, riskLevel: string) => Promise<PredictionRecord | null>;
  onNavigateToResult: (record: PredictionRecord) => void;
}

export default function PredictView({ onPredict, onNavigateToResult }: PredictViewProps) {
  const [name, setName] = useState("");
  const [smiles, setSmiles] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Dataset Batch Screening States - Persisted in localStorage
  const [uploadedMolecules, setUploadedMolecules] = useState<DatasetMolecule[]>(() => {
    try {
      const saved = localStorage.getItem("single_predict_uploaded_molecules");
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Error loading uploaded molecules from localStorage", e);
      return [];
    }
  });
  const [selectedMolecule, setSelectedMolecule] = useState<DatasetMolecule | null>(() => {
    try {
      const saved = localStorage.getItem("single_predict_selected_molecule");
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error("Error loading selected molecule from localStorage", e);
      return null;
    }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"3d" | "2d">("3d");
  const [cleaningSummary, setCleaningSummary] = useState<{
    total: number;
    valid: number;
    invalid: number;
  } | null>(() => {
    try {
      const saved = localStorage.getItem("single_predict_cleaning_summary");
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      console.error("Error loading cleaning summary from localStorage", e);
      return null;
    }
  });
  const [isDragOver, setIsDragOver] = useState(false);

  // --- Backend Saved Datasets State ---
  const [backendDatasets, setBackendDatasets] = useState<any[]>([]);
  const [isLoadingDatasets, setIsLoadingDatasets] = useState(false);

  const fetchBackendDatasets = async () => {
    setIsLoadingDatasets(true);
    try {
      const res = await fetch("/api/datasets");
      if (res.ok) {
        const data = await res.json();
        setBackendDatasets(data);
      }
    } catch (e) {
      console.error("Failed to load backend datasets", e);
    } finally {
      setIsLoadingDatasets(false);
    }
  };

  useEffect(() => {
    fetchBackendDatasets();
  }, []);

  const saveDatasetToBackend = async (filename: string, content: string, count: number) => {
    try {
      const res = await fetch("/api/save-dataset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: filename.replace(/\.[^/.]+$/, ""),
          filename,
          content,
          count
        })
      });
      if (res.ok) {
        fetchBackendDatasets(); // refresh list
      }
    } catch (e) {
      console.error("Failed to save dataset on backend database", e);
    }
  };

  const handleDeleteSavedDataset = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this dataset from the backend?")) {
      return;
    }
    try {
      const res = await fetch(`/api/datasets/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchBackendDatasets(); // refresh list
      }
    } catch (e) {
      console.error("Failed to delete dataset", e);
    }
  };

  const handleLoadSavedDataset = (dataset: any) => {
    // Process content text
    const text = dataset.content;
    let parsedMolecules: DatasetMolecule[] = [];
    let invalidCount = 0;

    // Detect format
    const trimmed = text.trim();
    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        const obj = JSON.parse(trimmed);
        const list = Array.isArray(obj) ? obj : (obj.compounds || obj.molecules || obj.data || []);
        if (Array.isArray(list)) {
          list.forEach((item: any, idx: number) => {
            const smilesVal = item.smiles || item.structure || item.SMILES || item.formula_smiles || "";
            const nameVal = item.name || item.compound || item.title || item.id || `JSON_Compound_${idx + 1}`;
            if (smilesVal && smilesVal.length >= 2) {
              parsedMolecules.push(analyzeSMILES(smilesVal, nameVal, idx));
            } else {
              invalidCount++;
            }
          });
        }
      } catch (err) {
        // Fallback to raw text process
        const lines = trimmed.split(/\r?\n/);
        lines.forEach((line: string, idx: number) => {
          const val = line.trim();
          if (!val) return;
          if (val.length >= 3 && /[CNOcnoFClBrI]/.test(val)) {
            parsedMolecules.push(analyzeSMILES(val, `Compound_${idx + 1}`, idx));
          } else {
            invalidCount++;
          }
        });
      }
    } else {
      const lines = trimmed.split(/\r?\n/);
      if (lines.length > 0) {
        const isTab = trimmed.includes("\t") && !trimmed.includes(",");
        const delimiter = isTab ? "\t" : ",";
        const firstLine = lines[0];
        const fields = firstLine.split(delimiter);
        
        const hasHeaders = fields.some((f: string) => {
          const lower = f.toLowerCase().trim();
          return lower.includes("smile") || lower.includes("name") || lower.includes("structure") || lower.includes("compound") || lower.includes("id");
        });

        if (hasHeaders) {
          const headers = fields.map((f: string) => f.toLowerCase().trim().replace(/^"|"$/g, ""));
          const smilesIdx = headers.findIndex((h: string) => h.includes("smile") || h.includes("structure") || h.includes("smiles"));
          const nameIdx = headers.findIndex((h: string) => h.includes("name") || h.includes("title") || h.includes("compound") || h.includes("id") || h.includes("label"));

          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            const values = line.split(delimiter).map((v: string) => v.trim().replace(/^"|"$/g, ""));
            const smilesVal = smilesIdx !== -1 ? values[smilesIdx] : values.find((v: string) => v.length > 3 && /[CNOcno=()\[\]#\d]+/.test(v));
            const nameVal = nameIdx !== -1 ? values[nameIdx] : `Compound_Row_${i}`;

            if (smilesVal && smilesVal.length >= 2 && /[CNOcnoFClBrI]/.test(smilesVal)) {
              parsedMolecules.push(analyzeSMILES(smilesVal, nameVal, i - 1));
            } else {
              invalidCount++;
            }
          }
        } else {
          lines.forEach((line: string, idx: number) => {
            const trimmedLine = line.trim();
            if (!trimmedLine) return;
            const parts = trimmedLine.split(delimiter).map((p: string) => p.trim().replace(/^"|"$/g, ""));
            const smilesVal = parts[0];
            const nameVal = parts[1] || `Compound_${idx + 1}`;

            if (smilesVal && smilesVal.length >= 2 && /[CNOcnoFClBrI]/.test(smilesVal)) {
              parsedMolecules.push(analyzeSMILES(smilesVal, nameVal, idx));
            } else {
              invalidCount++;
            }
          });
        }
      }
    }

    if (parsedMolecules.length === 0) {
      setErrorMessage("No valid molecular structures detected in the saved dataset.");
      return;
    }
    setUploadedMolecules(parsedMolecules);
    setSelectedMolecule(parsedMolecules[0]);
    setCleaningSummary({
      total: parsedMolecules.length + invalidCount,
      valid: parsedMolecules.length,
      invalid: invalidCount
    });
    setErrorMessage("");
  };

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("single_predict_uploaded_molecules", JSON.stringify(uploadedMolecules));
    } catch (e) {
      console.error("Failed to save uploaded molecules to localStorage", e);
    }
  }, [uploadedMolecules]);

  useEffect(() => {
    try {
      if (selectedMolecule) {
        localStorage.setItem("single_predict_selected_molecule", JSON.stringify(selectedMolecule));
      } else {
        localStorage.removeItem("single_predict_selected_molecule");
      }
    } catch (e) {
      console.error("Failed to save selected molecule to localStorage", e);
    }
  }, [selectedMolecule]);

  useEffect(() => {
    try {
      if (cleaningSummary) {
        localStorage.setItem("single_predict_cleaning_summary", JSON.stringify(cleaningSummary));
      } else {
        localStorage.removeItem("single_predict_cleaning_summary");
      }
    } catch (e) {
      console.error("Failed to save cleaning summary to localStorage", e);
    }
  }, [cleaningSummary]);

  const getEstimatedRisk = () => {
    const preset = SINGLE_PRESETS.find(p => p.smiles === smiles.trim());
    if (preset) return preset.riskLevel as "Low" | "Medium" | "High";
    return estimateToxicityFrontend(smiles);
  };

  const handlePresetSelect = (p: typeof SINGLE_PRESETS[0]) => {
    setName(p.name);
    setSmiles(p.smiles);
    setErrorMessage("");
  };

  const handleClear = () => {
    setName("");
    setSmiles("");
    setErrorMessage("");
  };

  const handleSubmit = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    setErrorMessage("");

    if (!smiles.trim()) {
      setErrorMessage("Please enter or paste a SMILES chemical formula.");
      return;
    }

    setIsLoading(true);
    const calculatedRisk = getEstimatedRisk();
    try {
      const result = await onPredict(name.trim(), smiles.trim(), calculatedRisk);
      if (result) {
        onNavigateToResult(result);
      } else {
        setErrorMessage("SMILES structure evaluation failed. Verify syntax accuracy (e.g. valid elements, balanced branches).");
      }
    } catch (err) {
      setErrorMessage("An unexpected error occurred during prediction.");
    } finally {
      setIsLoading(false);
    }
  };

  // Drag and Drop event handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileProcessing(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileProcessing(file);
    }
  };

  const handleFileProcessing = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      let parsedMolecules: DatasetMolecule[] = [];
      let invalidCount = 0;

      // Detect format
      const trimmed = text.trim();
      if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        // Try JSON
        try {
          const obj = JSON.parse(trimmed);
          const list = Array.isArray(obj) ? obj : (obj.compounds || obj.molecules || obj.data || []);
          if (Array.isArray(list)) {
            list.forEach((item: any, idx: number) => {
              const smilesVal = item.smiles || item.structure || item.SMILES || item.formula_smiles || "";
              const nameVal = item.name || item.compound || item.title || item.id || `JSON_Compound_${idx + 1}`;
              if (smilesVal && smilesVal.length >= 2) {
                parsedMolecules.push(analyzeSMILES(smilesVal, nameVal, idx));
              } else {
                invalidCount++;
              }
            });
          }
        } catch (err) {
          processRawText(trimmed);
          return;
        }
      } else {
        // Try CSV or Tab-delimited
        const lines = trimmed.split(/\r?\n/);
        if (lines.length > 0) {
          const isTab = trimmed.includes("\t") && !trimmed.includes(",");
          const delimiter = isTab ? "\t" : ",";
          const firstLine = lines[0];
          const fields = firstLine.split(delimiter);
          
          // Check if there are headers
          const hasHeaders = fields.some(f => {
            const lower = f.toLowerCase().trim();
            return lower.includes("smile") || lower.includes("name") || lower.includes("structure") || lower.includes("compound") || lower.includes("id");
          });

          if (hasHeaders) {
            const headers = fields.map(f => f.toLowerCase().trim().replace(/^"|"$/g, ""));
            const smilesIdx = headers.findIndex(h => h.includes("smile") || h.includes("structure") || h.includes("smiles"));
            const nameIdx = headers.findIndex(h => h.includes("name") || h.includes("title") || h.includes("compound") || h.includes("id") || h.includes("label"));

            for (let i = 1; i < lines.length; i++) {
              const line = lines[i].trim();
              if (!line) continue;
              const values = line.split(delimiter).map(v => v.trim().replace(/^"|"$/g, ""));
              const smilesVal = smilesIdx !== -1 ? values[smilesIdx] : values.find(v => v.length > 3 && /[CNOcno=()\[\]#\d]+/.test(v));
              const nameVal = nameIdx !== -1 ? values[nameIdx] : `Compound_Row_${i}`;

              if (smilesVal && smilesVal.length >= 2 && /[CNOcnoFClBrI]/.test(smilesVal)) {
                parsedMolecules.push(analyzeSMILES(smilesVal, nameVal, i - 1));
              } else {
                invalidCount++;
              }
            }
          } else {
            lines.forEach((line, idx) => {
              const trimmedLine = line.trim();
              if (!trimmedLine) return;
              const parts = trimmedLine.split(delimiter).map(p => p.trim().replace(/^"|"$/g, ""));
              const smilesVal = parts[0];
              const nameVal = parts[1] || `Compound_${idx + 1}`;

              if (smilesVal && smilesVal.length >= 2 && /[CNOcnoFClBrI]/.test(smilesVal)) {
                parsedMolecules.push(analyzeSMILES(smilesVal, nameVal, idx));
              } else {
                invalidCount++;
              }
            });
          }
        }
      }

      finalizeParsedData(parsedMolecules, invalidCount);
      saveDatasetToBackend(file.name, text, parsedMolecules.length);
    };
    reader.readAsText(file);
  };

  const processRawText = (trimmed: string) => {
    const lines = trimmed.split(/\r?\n/);
    const parsedMolecules: DatasetMolecule[] = [];
    let invalidCount = 0;
    lines.forEach((line, idx) => {
      const val = line.trim();
      if (!val) return;
      if (val.length >= 3 && /[CNOcnoFClBrI]/.test(val)) {
        parsedMolecules.push(analyzeSMILES(val, `Compound_${idx + 1}`, idx));
      } else {
        invalidCount++;
      }
    });
    finalizeParsedData(parsedMolecules, invalidCount);
    saveDatasetToBackend(`pasted_list_${new Date().toLocaleDateString().replace(/\//g, "-")}.csv`, trimmed, parsedMolecules.length);
  };

  const finalizeParsedData = (parsedMolecules: DatasetMolecule[], invalidCount: number) => {
    if (parsedMolecules.length === 0) {
      setErrorMessage("No valid molecular structures detected in the file. Please provide a CSV or text list of SMILES compounds.");
      return;
    }
    setUploadedMolecules(parsedMolecules);
    setSelectedMolecule(parsedMolecules[0]);
    setCleaningSummary({
      total: parsedMolecules.length + invalidCount,
      valid: parsedMolecules.length,
      invalid: invalidCount
    });
    setErrorMessage("");
  };

  const handleLoadSampleLibrary = () => {
    setUploadedMolecules(SAMPLE_DRUG_LIBRARY);
    setSelectedMolecule(SAMPLE_DRUG_LIBRARY[0]);
    setCleaningSummary({
      total: SAMPLE_DRUG_LIBRARY.length,
      valid: SAMPLE_DRUG_LIBRARY.length,
      invalid: 0
    });
    setErrorMessage("");
  };

  const handleResetLibrary = () => {
    setUploadedMolecules([]);
    setSelectedMolecule(null);
    setCleaningSummary(null);
    setSearchQuery("");
    setErrorMessage("");
  };

  const filteredMolecules = uploadedMolecules.filter(m => 
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    m.smiles.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 text-left max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-white">BBBP Screening Laboratory</h1>
        <p className="text-xs text-slate-400 mt-1">
          Perform high-throughput molecular screening. Input any Simplified Molecular Input Line Entry System (SMILES) chemical formulas to estimate Blood-Brain Barrier permeability.
        </p>
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-stretch">
        {/* Input Card Form */}
        <div className="md:col-span-8">
          <GlassCard id="predict-card-form" className="h-full">
            <div className="space-y-5">
              
              {errorMessage && (
                <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                  {errorMessage}
                </div>
              )}

              {/* Candidate Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Candidate Molecule Name (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Lead-CNS-Scaffold-9"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 px-4 text-sm text-white"
                  id="predict-name-input"
                  disabled={isLoading}
                />
              </div>

              {/* SMILES Formula Input */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-400">SMILES Representation Formula</label>
                  <span className="text-[9px] font-mono text-slate-500 uppercase">organic-only, validated</span>
                </div>
                <textarea
                  placeholder="e.g. CN1C(=O)CN=C(C2=C1C=CC(=C2)Cl)C3=CC=CC=C3"
                  value={smiles}
                  onChange={(e) => setSmiles(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 px-4 text-sm text-white font-mono h-24 resize-none"
                  id="predict-smiles-input"
                  disabled={isLoading}
                />
              </div>

              {/* Actions Button */}
              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800/40">
                <button
                  type="button"
                  onClick={handleClear}
                  className="px-4 py-2.5 rounded-xl border border-white/5 hover:border-white/10 text-xs font-mono text-slate-400 hover:text-slate-300 transition-all flex items-center gap-1.5"
                  id="predict-clear-btn"
                  disabled={isLoading}
                >
                  <Trash2 size={13} />
                  <span>Clear Input</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:brightness-110 active:scale-95 text-white text-xs font-semibold shadow-[0_0_15px_rgba(99,102,241,0.25)] transition-all flex items-center gap-1.5"
                  id="predict-submit-btn"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Computing ML Descriptors...</span>
                    </>
                  ) : (
                    <>
                      <PlayCircle size={13} />
                      <span>Compute Prediction</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Reference Panel */}
        <div className="md:col-span-4">
          <GlassCard className="p-4 h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 mb-3 border-b border-slate-800/60 pb-2">
                <Sparkles size={15} className="text-cyan-400" />
                <h4 className="text-xs font-display font-semibold text-slate-200">Chemical Reference Seeds</h4>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed mb-4">
                Click any established therapeutic compound to auto-populate the screening calculator with authentic structures from pharmacology literature.
              </p>

              <div className="space-y-2">
                {SINGLE_PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => handlePresetSelect(p)}
                    className="w-full p-2 rounded-lg bg-slate-900/60 border border-white/5 hover:border-indigo-500/20 text-left text-[11px] group transition-all flex items-start gap-1 cursor-pointer"
                  >
                    <CornerDownRight size={12} className="text-slate-500 group-hover:text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-slate-300 group-hover:text-white transition-colors">{p.name}</p>
                      <p className="text-[9px] font-mono text-slate-500 group-hover:text-slate-400 mt-0.5 truncate max-w-[180px]">{p.smiles}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 p-2.5 bg-indigo-950/10 border border-indigo-500/10 rounded-lg text-[9px] text-slate-400 font-mono leading-normal">
              <span className="text-indigo-300 font-bold block mb-0.5">ML FEATURIZATION NOTE:</span>
              Once submitted, the SMILES is vectorized into a 16-bit descriptor matrix mapping molecular structures.
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Dataset High-Throughput Batch Screener */}
      <GlassCard className="p-6 space-y-6" id="dataset-batch-screener">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="p-1.5 bg-indigo-500/10 rounded-lg border border-indigo-500/20 text-indigo-400">
                <FileSpreadsheet size={16} />
              </div>
              <h3 className="text-sm font-display font-semibold text-white">Dataset High-Throughput Batch Screener</h3>
              {uploadedMolecules.length > 0 && (
                <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  💾 Auto-saved to browser storage
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Upload multi-molecule compound lists (SMILES) to automatically clean, characterize, and predict CNS blood-brain barrier permeability.
            </p>
          </div>

          <div className="flex gap-2">
            {uploadedMolecules.length > 0 && (
              <>
                {backendDatasets.length > 0 && (
                  <button
                    onClick={handleResetLibrary}
                    className="px-3 py-1.5 rounded-lg border border-cyan-500/20 hover:border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/5 text-xs font-mono transition-all cursor-pointer flex items-center gap-1"
                    title="Switch or view other backend database files"
                  >
                    <Database size={12} />
                    <span>Saved DB ({backendDatasets.length})</span>
                  </button>
                )}
                <button
                  onClick={handleResetLibrary}
                  className="px-3 py-1.5 rounded-lg border border-red-500/20 hover:border-red-500/40 text-red-400 hover:bg-red-500/5 text-xs font-mono transition-all cursor-pointer flex items-center gap-1"
                >
                  <X size={12} />
                  <span>Reset Library</span>
                </button>
              </>
            )}
            <button
              onClick={handleLoadSampleLibrary}
              className="px-3 py-1.5 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-indigo-300 hover:text-white text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 shadow-[0_0_10px_rgba(99,102,241,0.1)]"
            >
              <Beaker size={13} />
              <span>Load Sample Drug Library</span>
            </button>
          </div>
        </div>

        {/* Upload State or Grid State */}
        {uploadedMolecules.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`lg:col-span-7 border-2 border-dashed rounded-2xl p-12 text-center transition-all flex flex-col items-center justify-center ${
                isDragOver
                  ? "border-indigo-500 bg-indigo-500/10 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.15)] animate-pulse"
                  : "border-white/10 bg-slate-950/20 hover:border-white/20 text-slate-400"
              }`}
            >
              <input
                type="file"
                id="dataset-file-upload"
                accept=".csv,.tsv,.json,.txt"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label
                htmlFor="dataset-file-upload"
                className="cursor-pointer flex flex-col items-center justify-center space-y-4"
              >
                <div className="p-4 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 text-indigo-400">
                  <Upload size={32} className="text-indigo-400 shrink-0" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-white">Drag & drop your molecular dataset here</p>
                  <p className="text-xs text-slate-400 text-center max-w-md mx-auto">
                    Supports <code className="text-indigo-400 font-mono text-[10px]">.csv</code> (must have "smiles" column),{" "}
                    <code className="text-indigo-400 font-mono text-[10px]">.json</code>, or plain <code className="text-indigo-400 font-mono text-[10px]">.txt</code> line-separated lists.
                  </p>
                </div>
                <span className="inline-flex px-4 py-2 bg-slate-900 border border-white/5 hover:border-white/10 hover:bg-slate-850 rounded-xl text-xs font-semibold text-slate-200 transition-all">
                  Browse Files
                </span>
              </label>
            </div>

            {/* Saved Datasets Backend Panel */}
            <div className="lg:col-span-5 bg-slate-950/40 border border-white/5 rounded-2xl p-5 flex flex-col justify-between min-h-[300px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <span className="text-xs font-display font-semibold text-slate-200 flex items-center gap-1.5">
                    <Database size={14} className="text-cyan-400" />
                    Backend Database Records ({backendDatasets.length})
                  </span>
                  <span className="text-[9px] font-mono uppercase bg-cyan-500/10 border border-cyan-500/20 px-1.5 py-0.5 rounded text-cyan-400 animate-pulse">
                    Relational Storage
                  </span>
                </div>

                {isLoadingDatasets ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-2">
                    <RefreshCw size={18} className="animate-spin text-cyan-400" />
                    <span className="text-[10px] text-slate-500 font-mono">Querying database records...</span>
                  </div>
                ) : backendDatasets.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 space-y-1.5">
                    <p className="text-xs italic">No datasets currently saved in the backend database.</p>
                    <p className="text-[10px] text-slate-600 max-w-xs mx-auto">
                      Any CSV or list uploaded using the drop zone on the left will be saved automatically to our secure backend database storage.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[220px] overflow-y-auto custom-scrollbar pr-1">
                    {backendDatasets.map((ds) => (
                      <div
                        key={ds.id}
                        onClick={() => handleLoadSavedDataset(ds)}
                        className="w-full p-2.5 rounded-xl bg-slate-900/60 border border-white/5 hover:border-cyan-500/25 hover:bg-slate-900/80 transition-all duration-150 flex items-center justify-between group cursor-pointer text-left"
                      >
                        <div className="space-y-1 overflow-hidden mr-2">
                          <div className="flex items-center gap-1.5">
                            <FileSpreadsheet size={13} className="text-cyan-400 shrink-0" />
                            <span className="text-xs font-semibold text-slate-300 group-hover:text-white transition-colors truncate max-w-[160px]">
                              {ds.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[9px] text-slate-500 font-mono">
                            <span>{ds.moleculeCount} molecules</span>
                            <span>•</span>
                            <span>{new Date(ds.timestamp).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => handleDeleteSavedDataset(ds.id, e)}
                          className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all shrink-0 cursor-pointer"
                          title="Delete from Database"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-2.5 bg-cyan-950/10 border border-cyan-500/10 rounded-xl text-[9px] text-slate-400 font-mono leading-relaxed mt-4">
                <span className="text-cyan-400 font-bold block mb-0.5">MYSQL/SQL COMPATIBLE BACKEND:</span>
                Files are written and index-queried on the server. Your datasets are persisted safely across sessions.
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Cleaning Alert Summary Banner */}
            {cleaningSummary && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <Check className="text-emerald-400 shrink-0" size={16} />
                  <div>
                    <span className="text-slate-200 font-semibold">Automatic Dataset Clean-up Completed:</span>
                    <span className="text-slate-400 ml-1">
                      Detected {cleaningSummary.total} entries, successfully featurized {cleaningSummary.valid} compounds.
                    </span>
                  </div>
                </div>
                {cleaningSummary.invalid > 0 && (
                  <div className="flex items-center gap-1 text-amber-400 font-mono text-[10px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/15 self-start sm:self-auto">
                    <AlertTriangle size={11} />
                    <span>Ignored {cleaningSummary.invalid} invalid/empty rows</span>
                  </div>
                )}
              </div>
            )}

            {/* Split Panel Workplace */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Left Column: Compound Library Explorer */}
              <div className="md:col-span-5 flex flex-col space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">
                    Compound Library ({filteredMolecules.length} found)
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Select a compound to visualize
                  </span>
                </div>

                {/* Search Filter Bar */}
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by compound name or SMILES..."
                    className="w-full bg-slate-950/40 border border-white/5 focus:border-indigo-500/40 focus:outline-none rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Scrollable Molecule List */}
                <div className="max-h-[480px] overflow-y-auto pr-1 space-y-2 scrollbar-thin scrollbar-thumb-white/5">
                  {filteredMolecules.length === 0 ? (
                    <div className="text-center py-12 border border-white/5 bg-slate-900/10 rounded-xl text-xs text-slate-500 font-mono">
                      No matching compounds in this library.
                    </div>
                  ) : (
                    filteredMolecules.map((mol) => {
                      const isSelected = selectedMolecule?.id === mol.id;
                      const permeable = mol.p_np === 1;

                      return (
                        <button
                          key={mol.id}
                          onClick={() => setSelectedMolecule(mol)}
                          className={`w-full p-3 rounded-xl text-left transition-all flex items-center justify-between border cursor-pointer ${
                            isSelected
                              ? "bg-indigo-500/10 border-indigo-500/30 shadow-[0_0_12px_rgba(99,102,241,0.1)]"
                              : "bg-slate-950/30 border-white/5 hover:border-white/10 hover:bg-slate-950/50"
                          }`}
                        >
                          <div className="space-y-1 truncate pr-2">
                            <div className="flex items-center gap-1.5">
                              <span className={`font-semibold text-xs ${isSelected ? "text-white" : "text-slate-300"}`}>
                                {mol.name}
                              </span>
                              <span className="text-[9px] font-mono text-slate-500">
                                {mol.formula}
                              </span>
                            </div>
                            <p className="text-[10px] font-mono text-slate-500 truncate">
                              {mol.smiles}
                            </p>
                          </div>

                          <div className="shrink-0 flex items-center gap-2">
                            <span
                              className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${
                                permeable
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                              }`}
                            >
                              {permeable ? "CNS+" : "CNS-"}
                            </span>
                            <ChevronRight
                              size={14}
                              className={`transition-transform ${
                                isSelected ? "text-indigo-400 translate-x-0.5" : "text-slate-600"
                              }`}
                            />
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Column: Visualization & Safety Profile */}
              <div className="md:col-span-7 space-y-4">
                {selectedMolecule ? (
                  <div className="space-y-4">
                    {/* Compound Title Header */}
                    <div className="p-4 bg-slate-950/40 rounded-2xl border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-display font-bold text-white truncate max-w-[200px] sm:max-w-[300px]">
                            {selectedMolecule.name}
                          </h4>
                          <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 bg-slate-900 border border-white/5 rounded-md shrink-0">
                            {selectedMolecule.formula}
                          </span>
                        </div>
                        <p className="text-[10px] font-mono text-slate-400 truncate max-w-full" title={selectedMolecule.smiles}>
                          SMILES: <span className="text-indigo-400 break-all select-all">{selectedMolecule.smiles}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 self-stretch sm:self-auto shrink-0">
                        <span className="text-[10px] font-mono text-slate-400 uppercase hidden sm:inline">Visualizer:</span>
                        <div className="bg-slate-900 p-1 rounded-lg border border-white/5 flex gap-1 w-full sm:w-auto shrink-0">
                          <button
                            onClick={() => setActiveTab("3d")}
                            className={`flex-1 sm:flex-initial px-3 py-1.5 text-[10px] font-bold rounded transition-colors cursor-pointer whitespace-nowrap ${
                              activeTab === "3d" ? "bg-indigo-500 text-white" : "text-slate-500 hover:text-slate-300"
                            }`}
                          >
                            3D Spatial
                          </button>
                          <button
                            onClick={() => setActiveTab("2d")}
                            className={`flex-1 sm:flex-initial px-3 py-1.5 text-[10px] font-bold rounded transition-colors cursor-pointer whitespace-nowrap ${
                              activeTab === "2d" ? "bg-indigo-500 text-white" : "text-slate-500 hover:text-slate-300"
                            }`}
                          >
                            2D Topology
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Active Molecule View Area */}
                    <div className="w-full flex flex-col items-center justify-center">
                      {activeTab === "3d" ? (
                        <div className="w-full h-full flex flex-col items-center justify-center">
                          <Molecule3DViewer smiles={selectedMolecule.smiles} />
                        </div>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center">
                          <Molecule2DViewer smiles={selectedMolecule.smiles} />
                        </div>
                      )}
                    </div>

                    {/* Safety Profile Card Sub-grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                      {/* Left: Chemical Descriptors */}
                      <div className="sm:col-span-7 bg-slate-950/40 border border-white/5 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
                          <Sliders size={13} className="text-cyan-400" />
                          <h5 className="text-xs font-display font-semibold text-slate-200">Chemical Descriptors</h5>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-2.5 bg-slate-900/50 rounded-xl border border-white/5">
                            <span className="text-[9px] font-mono text-slate-500 uppercase block">Mol Weight</span>
                            <span className="text-xs font-mono font-bold text-slate-200">{selectedMolecule.mw}</span>
                            <span className="text-[8px] text-slate-500 ml-1">g/mol</span>
                          </div>
                          <div className="p-2.5 bg-slate-900/50 rounded-xl border border-white/5">
                            <span className="text-[9px] font-mono text-slate-500 uppercase block">Lipophilicity (LogP)</span>
                            <span className="text-xs font-mono font-bold text-slate-200">{selectedMolecule.logP}</span>
                          </div>
                          <div className="p-2.5 bg-slate-900/50 rounded-xl border border-white/5">
                            <span className="text-[9px] font-mono text-slate-500 uppercase block">Polar Surface (TPSA)</span>
                            <span className="text-xs font-mono font-bold text-slate-200">{selectedMolecule.tpsa}</span>
                            <span className="text-[8px] text-slate-500 ml-1">Å²</span>
                          </div>
                          <div className="p-2.5 bg-slate-900/50 rounded-xl border border-white/5">
                            <span className="text-[9px] font-mono text-slate-500 uppercase block">H-Bond Don/Acc</span>
                            <span className="text-xs font-mono font-bold text-slate-200">
                              {selectedMolecule.hbd} <span className="text-slate-500">/</span> {selectedMolecule.hba}
                            </span>
                          </div>
                        </div>

                        {/* Lipinski Rule Validation */}
                        <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5 text-[10px]">
                          <div className="flex items-center justify-between font-mono font-semibold text-slate-300 border-b border-white/5 pb-1.5 mb-2">
                            <span>Lipinski Rule of 5:</span>
                            {selectedMolecule.lipinskiViolations === 0 ? (
                              <span className="text-emerald-400">Pass (0 Violations)</span>
                            ) : (
                              <span className="text-amber-400">Failed ({selectedMolecule.lipinskiViolations} Violations)</span>
                            )}
                          </div>
                          <ul className="grid grid-cols-2 gap-1 text-[9px] text-slate-400 font-mono">
                            <li className="flex items-center gap-1">
                              {selectedMolecule.mw <= 500 ? (
                                <Check size={10} className="text-emerald-400" />
                              ) : (
                                <X size={10} className="text-red-400" />
                              )}
                              <span>MW ≤ 500 Da</span>
                            </li>
                            <li className="flex items-center gap-1">
                              {selectedMolecule.logP <= 5.0 ? (
                                <Check size={10} className="text-emerald-400" />
                              ) : (
                                <X size={10} className="text-red-400" />
                              )}
                              <span>LogP ≤ 5.0</span>
                            </li>
                            <li className="flex items-center gap-1">
                              {selectedMolecule.hbd <= 5 ? (
                                <Check size={10} className="text-emerald-400" />
                              ) : (
                                <X size={10} className="text-red-400" />
                              )}
                              <span>Donors ≤ 5</span>
                            </li>
                            <li className="flex items-center gap-1">
                              {selectedMolecule.hba <= 10 ? (
                                <Check size={10} className="text-emerald-400" />
                              ) : (
                                <X size={10} className="text-red-400" />
                              )}
                              <span>Acceptors ≤ 10</span>
                            </li>
                          </ul>
                        </div>
                      </div>

                      {/* Right: Security, Toxicity & BBBP Profile */}
                      <div className="sm:col-span-5 bg-slate-950/40 border border-white/5 rounded-2xl p-4 space-y-3 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5 border-b border-white/5 pb-2">
                          <Activity size={13} className="text-indigo-400" />
                          <h5 className="text-xs font-display font-semibold text-slate-200">Safety & CNS Profile</h5>
                        </div>

                        {/* Beautiful Circular Confidence SVG Gauge */}
                        <div className="flex flex-col items-center justify-center py-2 space-y-2">
                          <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider">BBB Permeability</span>
                          <div className="relative w-24 h-24 flex items-center justify-center">
                            <svg className="absolute w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                              <circle
                                cx="50"
                                cy="50"
                                r="40"
                                className="stroke-slate-800/60"
                                strokeWidth="6"
                                fill="transparent"
                              />
                              <circle
                                cx="50"
                                cy="50"
                                r="40"
                                className={`${selectedMolecule.p_np === 1 ? "stroke-emerald-500" : "stroke-amber-500"} transition-all duration-500`}
                                strokeWidth="6"
                                fill="transparent"
                                strokeDasharray="251.2"
                                strokeDashoffset={251.2 - (251.2 * selectedMolecule.probability)}
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="text-center z-10">
                              <span className={`text-lg font-display font-bold block leading-none ${
                                selectedMolecule.p_np === 1 ? "text-emerald-400" : "text-amber-400"
                              }`}>
                                {Math.round(selectedMolecule.probability * 100)}%
                              </span>
                              <span className="text-[8px] font-mono uppercase tracking-wider text-slate-400 block mt-0.5">
                                CONFIDENCE
                              </span>
                            </div>
                          </div>

                          <div className="text-center">
                            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border inline-block ${
                              selectedMolecule.p_np === 1 
                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                                : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                            }`}>
                              {selectedMolecule.p_np === 1 ? "CNS+ (Permeable)" : "CNS- (Poor)"}
                            </span>
                          </div>
                        </div>

                        {/* Toxicity Risk badge */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[10px] p-2 bg-slate-900/60 rounded-xl border border-white/5">
                            <span className="font-mono text-slate-400">Toxicity Risk:</span>
                            <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold ${
                              selectedMolecule.riskLevel === "Low"
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/10"
                                : selectedMolecule.riskLevel === "Medium"
                                ? "bg-amber-500/15 text-amber-400 border border-amber-500/10"
                                : "bg-red-500/15 text-red-400 border border-red-500/10"
                            }`}>
                              {selectedMolecule.riskLevel}
                            </span>
                          </div>

                          <p className="text-[9px] text-slate-500 leading-normal bg-slate-900/20 p-2 rounded-lg border border-white/5">
                            {selectedMolecule.p_np === 1
                              ? "Favorable passive diffusion candidate: low polar surface area and moderate lipophilicity suggest ready blood-brain barrier crossing."
                              : "Unfavorable passive diffusion candidate: elevated polar surface area or suboptimal logP indicates active expulsion or membrane rejection."
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex items-center justify-center border border-dashed border-white/5 bg-slate-950/20 rounded-2xl p-12 text-slate-500 font-mono text-xs">
                    Please select a compound from the list to display visualizations and descriptors.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
