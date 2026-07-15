/**
 * Unified TypeScript Type Declarations for the Drug Discovery System
 */

export interface MolecularDescriptors {
  mw: number;
  tpsa: number;
  hbd: number;
  hba: number;
  logP: number;
  rotB: number;
  fingerprint: number[];
  formula: string;
}

export interface MLPrediction {
  rfProb: number;
  xgbProb: number;
  lgbmProb: number;
  ensembleProb: number;
  permeable: boolean;
  confidence: number;
}

export interface PredictionRecord {
  id: string;
  name: string;
  smiles: string;
  formula: string;
  p_np: number; // 1 = permeable, 0 = non-permeable
  probability: number;
  confidence: number;
  quantumScore: number;
  optimizationScore: number;
  riskLevel: "Low" | "Medium" | "High";
  features: MolecularDescriptors;
  predictions: MLPrediction;
  quantumPath: { iteration: number; temperature: number; field: number; energy: number }[];
  timestamp: string;
  aiExplanation?: string;
}

export interface QuantumResultSummary {
  selectedIds: string[];
  energyTrajectory: { iteration: number; temperature: number; field: number; energy: number }[];
  finalEnergy: number;
  initialEnergy: number;
  diversityScore: number;
  quantumProbability: number;
}

export type ViewType =
  | "landing"
  | "login"
  | "register"
  | "dashboard"
  | "predict"
  | "batch"
  | "suggest"
  | "result"
  | "explorer"
  | "performance";
