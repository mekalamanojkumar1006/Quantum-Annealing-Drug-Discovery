/**
 * Simulated Quantum Annealing Module
 * Formulates and solves drug candidate selection as a QUBO (Ising) Hamiltonian
 */

import { MolecularDescriptors } from "./chem";

export interface QuantumCandidate {
  id: string;
  name: string;
  smiles: string;
  probability: number;
  confidence: number;
  riskLevel: "Low" | "Medium" | "High";
  fingerprint: number[];
}

export interface QuantumOptimizationResult {
  selectedIds: string[];
  energyTrajectory: { iteration: number; temperature: number; field: number; energy: number }[];
  finalEnergy: number;
  candidateScores: Record<string, { quantumScore: number; optimizationScore: number }>;
  initialEnergy: number;
  diversityScore: number; // Tanimoto diversity of the selected candidates
  quantumProbability: number; // Simulated state occupancy probability
}

// Calculate Tanimoto Similarity between two 16-bit fingerprints
export function calculateTanimoto(fp1: number[], fp2: number[]): number {
  let intersection = 0;
  let union = 0;
  for (let i = 0; i < fp1.length; i++) {
    const bit1 = fp1[i];
    const bit2 = fp2[i];
    if (bit1 === 1 && bit2 === 1) intersection++;
    if (bit1 === 1 || bit2 === 1) union++;
  }
  return union === 0 ? 0 : intersection / union;
}

// Simulated Quantum Annealing Solver
export function optimizeCandidates(
  candidates: QuantumCandidate[],
  targetCount: number = 3
): QuantumOptimizationResult {
  const N = candidates.length;
  if (N === 0) {
    return {
      selectedIds: [],
      energyTrajectory: [],
      finalEnergy: 0,
      candidateScores: {},
      initialEnergy: 0,
      diversityScore: 0,
      quantumProbability: 1.0,
    };
  }

  // Define weights for QUBO formulation
  const W_PERMEABILITY = 2.0;  // Favor high BBBP permeability probability
  const W_CONFIDENCE = 1.0;    // Favor high ML prediction confidence
  const W_RISK = 1.5;          // Penalize high risk (Toxicity/CNS risk simulation)
  const W_SIMILARITY = 2.5;    // Penalty for selecting highly similar drugs (enforces diversity)
  const W_CONSTRAINT = 4.0;    // Penalty for deviating from targetCount selection size

  // 1. Construct Linear Biases (h_i)
  // High positive bias means bad candidate (Ising minimizing energy)
  const h: number[] = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    const c = candidates[i];
    let riskPenalty = 0;
    if (c.riskLevel === "High") riskPenalty = 1.0;
    else if (c.riskLevel === "Medium") riskPenalty = 0.4;

    // Linear bias term: minimize energy, so we want low risk and high permeability
    h[i] = -W_PERMEABILITY * c.probability - W_CONFIDENCE * c.confidence + W_RISK * riskPenalty;
  }

  // 2. Construct Quadratic Couplings (J_ij)
  const J: number[][] = Array.from({ length: N }, () => new Array(N).fill(0));
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      const tanimoto = calculateTanimoto(candidates[i].fingerprint, candidates[j].fingerprint);
      // High structural similarity leads to high penalty J_ij
      J[i][j] = W_SIMILARITY * tanimoto;
    }
  }

  // 3. Inject Selection Size Constraint Penalty: P * (sum(x_i) - targetCount)^2
  // (sum_i x_i - K)^2 = sum_i x_i^2 + 2 sum_{i<j} x_i x_j - 2 K sum_i x_i
  // Since x_i in {0,1}, x_i^2 = x_i.
  // Bias adjustment: h_i += P * (1 - 2*K)
  // Coupling adjustment: J_ij += P * 2
  for (let i = 0; i < N; i++) {
    h[i] += W_CONSTRAINT * (1 - 2 * targetCount);
  }
  for (let i = 0; i < N; i++) {
    for (let j = i + 1; j < N; j++) {
      J[i][j] += W_CONSTRAINT * 2;
    }
  }

  // Hamiltonian Evaluation Function
  const calculateEnergy = (state: number[]): number => {
    let energy = 0;
    for (let i = 0; i < N; i++) {
      if (state[i] === 1) {
        energy += h[i];
      }
    }
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        if (state[i] === 1 && state[j] === 1) {
          energy += J[i][j];
        }
      }
    }
    return energy;
  };

  // Simulated Quantum Annealing Settings
  const numSteps = 40;
  const sweepsPerStep = 20;
  const T_start = 1.5;
  const T_end = 0.01;
  const B_start = 2.0; // Transverse magnetic field (Quantum Tunneling factor)
  const B_end = 0.001;

  // Initialize state (random binary vector or empty)
  let currentState: number[] = new Array(N).fill(0).map(() => (Math.random() > 0.5 ? 1 : 0));
  let currentEnergy = calculateEnergy(currentState);

  let bestState = [...currentState];
  let bestEnergy = currentEnergy;
  const initialEnergy = currentEnergy;

  const trajectory: { iteration: number; temperature: number; field: number; energy: number }[] = [];

  // Annealing Schedule loop
  for (let step = 0; step < numSteps; step++) {
    // Linear / Exponential Annealing Schedules
    const progress = step / (numSteps - 1 || 1);
    const T = T_start * Math.pow(T_end / T_start, progress);
    const B = B_start * (1 - progress); // Linearly reduce transverse field (quantum tunneling probability)

    for (let sweep = 0; sweep < sweepsPerStep; sweep++) {
      for (let i = 0; i < N; i++) {
        // Propose spin flip (0 -> 1 or 1 -> 0)
        const proposedState = [...currentState];
        proposedState[i] = proposedState[i] === 1 ? 0 : 1;
        const proposedEnergy = calculateEnergy(proposedState);
        const dE = proposedEnergy - currentEnergy;

        // In Simulated Quantum Annealing, transition is guided by both thermal temperature (T)
        // and quantum fluctuations (B) modeling the transverse tunneling field.
        // Effective fluctuation parameter is a combination of Thermal and Quantum factors:
        const fluctuation = Math.max(T, B * 0.8);

        if (dE < 0 || Math.random() < Math.exp(-dE / fluctuation)) {
          currentState = proposedState;
          currentEnergy = proposedEnergy;

          if (currentEnergy < bestEnergy) {
            bestState = [...currentState];
            bestEnergy = currentEnergy;
          }
        }
      }
    }

    trajectory.push({
      iteration: step + 1,
      temperature: parseFloat(T.toFixed(4)),
      field: parseFloat(B.toFixed(4)),
      energy: parseFloat(currentEnergy.toFixed(3)),
    });
  }

  // Extract selected IDs
  const selectedIds: string[] = [];
  for (let i = 0; i < N; i++) {
    if (bestState[i] === 1) {
      selectedIds.push(candidates[i].id);
    }
  }

  // Fallback: if annealing selected nothing, select the single best candidate
  if (selectedIds.length === 0 && N > 0) {
    let bestSingleIndex = 0;
    let minBias = h[0];
    for (let i = 1; i < N; i++) {
      if (h[i] < minBias) {
        minBias = h[i];
        bestSingleIndex = i;
      }
    }
    selectedIds.push(candidates[bestSingleIndex].id);
    bestState[bestSingleIndex] = 1;
    bestEnergy = calculateEnergy(bestState);
  }

  // Calculate individual candidate scores for ranking
  const candidateScores: Record<string, { quantumScore: number; optimizationScore: number }> = {};
  for (let i = 0; i < N; i++) {
    const c = candidates[i];
    // Quantum Score represents the relative raw fitness (lower bias = better quantum score)
    const normalizedBias = -h[i]; // invert so higher is better
    const quantumScore = parseFloat(Math.min(9.9, Math.max(0.1, 5.0 + normalizedBias)).toFixed(2));

    // Optimization score incorporates whether they were selected in the ground state
    const isSelected = bestState[i] === 1;
    const optimizationScore = parseFloat(
      Math.min(9.9, Math.max(0.1, quantumScore * 0.7 + (isSelected ? 2.5 : 0.5))).toFixed(2)
    );

    candidateScores[c.id] = { quantumScore, optimizationScore };
  }

  // Calculate diversity score among selected candidates
  let diversitySum = 0;
  let comparisonCount = 0;
  for (let i = 0; i < selectedIds.length; i++) {
    for (let j = i + 1; j < selectedIds.length; j++) {
      const idxA = candidates.findIndex((c) => c.id === selectedIds[i]);
      const idxB = candidates.findIndex((c) => c.id === selectedIds[j]);
      if (idxA !== -1 && idxB !== -1) {
        const sim = calculateTanimoto(candidates[idxA].fingerprint, candidates[idxB].fingerprint);
        // Diversity is 1 - similarity
        diversitySum += 1 - sim;
        comparisonCount++;
      }
    }
  }
  const diversityScore = comparisonCount === 0 ? 1.0 : parseFloat((diversitySum / comparisonCount).toFixed(3));

  // Simulated Quantum Probability of the ground state (using Boltzmann distribution on final state energies)
  const z = Math.exp(-bestEnergy / 0.5); // Partition function approximation
  const quantumProbability = parseFloat(Math.min(0.999, Math.max(0.35, z / (z + Math.exp(-initialEnergy / 0.5)))).toFixed(3));

  return {
    selectedIds,
    energyTrajectory: trajectory,
    finalEnergy: parseFloat(bestEnergy.toFixed(3)),
    candidateScores,
    initialEnergy: parseFloat(initialEnergy.toFixed(3)),
    diversityScore,
    quantumProbability,
  };
}
