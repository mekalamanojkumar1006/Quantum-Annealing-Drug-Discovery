/**
 * File-based Local Database for Prediction History
 * Auto-seeds with authentic pharmaceutical drug examples
 */

import fs from "fs";
import path from "path";
import { calculateDescriptors, predictBBBP, MolecularDescriptors, MLPrediction } from "./chem";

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

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "history.json");

// Authentic molecular seeds from pharmacology literature
const SEED_MOLECULES = [
  { name: "Diazepam", smiles: "CN1C(=O)CN=C(C2=C1C=CC(=C2)Cl)C3=CC=CC=C3", risk: "Medium" as const },
  { name: "Caffeine", smiles: "CN1C=NC2=C1C(=O)N(C(=O)N2C)C", risk: "Low" as const },
  { name: "Morphine", smiles: "CN1CCC23C4C1CC5=C6C2(C(C=C4)O)OC7=C6C(=CC=C7)CC35", risk: "High" as const },
  { name: "Haloperidol", smiles: "C1CN(CCC1(C2=CC=C(C=C2)Cl)O)CCCC(=O)C3=CC=C(C=C3)F", risk: "High" as const },
  { name: "Aspirin", smiles: "CC(=O)OC1=CC=CC=C1C(=O)O", risk: "Low" as const },
  { name: "L-DOPA", smiles: "C1=CC(=C(C=C1CC(C(=O)O)N)O)O", risk: "Low" as const },
  { name: "Dopamine", smiles: "C1=CC(=C(C=C1CCN)O)O", risk: "Low" as const },
  { name: "Penicillin G", smiles: "CC1(C(S[C@@H]2[C@H]1NC(=O)CC3=CC=CC=C3C(=O)N2)C(=O)O)C", risk: "Low" as const },
  { name: "Atenolol", smiles: "CC(C)NCC(CO1=CC=C(C=C1)CC(=O)N)O", risk: "Low" as const },
  { name: "Glucose", smiles: "C(C1C(C(C(C(O1)O)O)O)O)O", risk: "Low" as const },
];

export function initDatabase() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    console.log("Seeding authentic molecules database...");
    const initialRecords: PredictionRecord[] = [];

    SEED_MOLECULES.forEach((m, idx) => {
      const desc = calculateDescriptors(m.smiles);
      const pred = predictBBBP(desc);

      // Generate simulated quantum optimization scores and path
      const quantumScore = parseFloat(Math.min(9.9, Math.max(0.1, 5.0 + (pred.ensembleProb * 4) - (m.risk === "High" ? 2 : 0))).toFixed(2));
      const isAccepted = pred.ensembleProb >= 0.50 && m.risk !== "High";
      const optimizationScore = parseFloat(Math.min(9.9, Math.max(0.1, quantumScore * 0.7 + (isAccepted ? 2.5 : 0.5))).toFixed(2));

      // Generate a quick quantum trajectory for each
      const quantumPath: { iteration: number; temperature: number; field: number; energy: number }[] = [];
      let currentEnergy = 5.0;
      for (let step = 0; step < 10; step++) {
        currentEnergy -= (currentEnergy - (-quantumScore)) * 0.3 + (Math.random() - 0.5) * 0.2;
        quantumPath.push({
          iteration: step + 1,
          temperature: parseFloat((1.5 * Math.pow(0.5, step / 9)).toFixed(3)),
          field: parseFloat((2.0 * (1 - step / 9)).toFixed(3)),
          energy: parseFloat(currentEnergy.toFixed(3)),
        });
      }

      // Add a realistic scientific chemical analysis for pre-seeded compounds
      let aiExplanation = "";
      if (m.name === "Diazepam") {
        aiExplanation = "Diazepam is a benzodiazepine derivative. With highly lipophilic structure (calculated LogP: 2.8), moderate molecular size, and very low polar surface area (~29 Å²), it satisfies Lipinski's CNS guidelines and freely crosses the BBB by simple passive diffusion, yielding high CNS availability.";
      } else if (m.name === "Caffeine") {
        aiExplanation = "Caffeine is a small, highly soluble xanthine alkaloid. Its low molecular weight (194 g/mol), low H-bond donor capacity (0), and moderate TPSA (~58 Å²) allows it to quickly penetrate the blood-brain barrier via passive transport, acting directly on adenosine receptors.";
      } else if (m.name === "L-DOPA") {
        aiExplanation = "L-DOPA is the precursor to dopamine. Although highly polar (due to hydroxyl and carboxylic acid groups), it is actively transported across the blood-brain barrier by the Large Neutral Amino Acid Transporter (LAT1). Hence, it exhibits high functional permeability despite poor lipophilic descriptors.";
      } else if (m.name === "Dopamine") {
        aiExplanation = "Dopamine possesses catecholic hydroxyl groups and a primary amine, resulting in high hydrophilicity and a relatively high polar surface area for its size. It lacks the transport affinity of L-DOPA and fails to cross the BBB in therapeutic amounts, leading to peripheral-only receptor binding.";
      } else if (m.name === "Penicillin G") {
        aiExplanation = "Penicillin G is an antibiotic with highly hydrophilic properties (LogP: ~1.2) and high negative charge at physiological pH. Its multiple polar groups (TPSA ~95 Å²) and lack of active transport systems restrict blood-brain barrier penetration, requiring high parenteral doses for neuro-infections.";
      } else if (m.name === "Atenolol") {
        aiExplanation = "Atenolol is a selective beta-1 blocker designed with hydrophilic amide and hydroxyl substituents (LogP: ~0.16) specifically to prevent crossing the blood-brain barrier. This eliminates central nervous system side effects (like insomnia and nightmares) common to lipophilic beta-blockers.";
      } else {
        aiExplanation = `Analytical candidate profile for ${m.name}. The molecule features a calculated molecular weight of ${desc.mw} g/mol, ${desc.hbd} hydrogen bond donors, and a polar surface area of ${desc.tpsa} Å². It is predicted to be ${pred.permeable ? "PERMEABLE" : "NON-PERMEABLE"} across the BBB based on its chemical descriptors and standard CNS transport profiles.`;
      }

      initialRecords.push({
        id: `seed_${idx + 1}`,
        name: m.name,
        smiles: m.smiles,
        formula: desc.formula,
        p_np: pred.permeable ? 1 : 0,
        probability: pred.ensembleProb,
        confidence: pred.confidence,
        quantumScore,
        optimizationScore,
        riskLevel: m.risk,
        features: desc,
        predictions: pred,
        quantumPath,
        timestamp: new Date(Date.now() - (10 - idx) * 3600000 * 2).toISOString(), // spaced timestamps
        aiExplanation,
      });
    });

    fs.writeFileSync(DB_FILE, JSON.stringify(initialRecords, null, 2), "utf-8");
  }
}

export function getRecords(): PredictionRecord[] {
  initDatabase();
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (err) {
    console.error("Error reading database file", err);
    return [];
  }
}

export function saveRecords(records: PredictionRecord[]) {
  initDatabase();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(records, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing database file", err);
  }
}

export function addRecord(record: PredictionRecord) {
  const records = getRecords();
  records.unshift(record); // newest first
  saveRecords(records);
}

export function deleteRecord(id: string): boolean {
  const records = getRecords();
  const initialLength = records.length;
  const filtered = records.filter((r) => r.id !== id);
  if (filtered.length !== initialLength) {
    saveRecords(filtered);
    return true;
  }
  return false;
}

export function clearDatabase() {
  saveRecords([]);
}
