/**
 * Chemistry Utilities and Machine Learning Ensemble Simulation
 * Calculates molecular descriptors and simulates Morgan fingerprints from SMILES
 */

// Basic atom weights
const ATOM_WEIGHTS: Record<string, number> = {
  C: 12.011,
  O: 15.999,
  N: 14.007,
  S: 32.06,
  P: 30.974,
  F: 18.998,
  Cl: 35.45,
  Br: 79.904,
  I: 126.904,
  H: 1.008,
};

// Validate SMILES structure
export function validateSmiles(smiles: string): { valid: boolean; error?: string } {
  if (!smiles || smiles.trim() === "") {
    return { valid: false, error: "SMILES string cannot be empty" };
  }

  // Remove whitespace
  const s = smiles.trim();

  // Basic character checks
  const validChars = /^[A-Za-z0-9@+\-\[\]\(\)\/\\=#$%.~]+$/;
  if (!validChars.test(s)) {
    return { valid: false, error: "SMILES contains invalid characters" };
  }

  // Check matching parentheses (branches)
  let parenCount = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "(") parenCount++;
    if (s[i] === ")") {
      parenCount--;
      if (parenCount < 0) {
        return { valid: false, error: "Unmatched closing parenthesis at position " + i };
      }
    }
  }
  if (parenCount !== 0) {
    return { valid: false, error: "Unmatched opening parenthesis in SMILES branch" };
  }

  // Check matching brackets (charges / isotopes)
  let bracketCount = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "[") bracketCount++;
    if (s[i] === "]") {
      bracketCount--;
      if (bracketCount < 0) {
        return { valid: false, error: "Unmatched closing bracket at position " + i };
      }
    }
  }
  if (bracketCount !== 0) {
    return { valid: false, error: "Unmatched opening bracket in SMILES" };
  }

  // Basic check for atom elements
  const hasAtoms = /[CcOoNnSsPpFf]|Cl|Br|I/.test(s);
  if (!hasAtoms) {
    return { valid: false, error: "SMILES does not contain any valid organic atoms" };
  }

  return { valid: true };
}

// Calculate molecular descriptors from SMILES
export interface MolecularDescriptors {
  mw: number;
  tpsa: number;
  hbd: number;
  hba: number;
  logP: number;
  rotB: number;
  fingerprint: number[]; // 16-bit
  formula: string;
}

export function calculateDescriptors(smiles: string): MolecularDescriptors {
  const clean = smiles.replace(/\[[^\]]+\]/g, (match) => {
    // Simplify brackets to just the atom inside for counting
    const atom = match.match(/[A-Z][a-z]?/);
    return atom ? atom[0] : "";
  });

  // Count atoms
  const counts: Record<string, number> = {};
  
  // Regex to find atoms: Cl, Br, and then single letters
  const atomRegex = /Cl|Br|[A-Z][a-z]?/g;
  let match;
  while ((match = atomRegex.exec(clean)) !== null) {
    const atom = match[0];
    counts[atom] = (counts[atom] || 0) + 1;
  }

  // If no carbon is found, add some to make it organic (organic SMILES assumption fallback)
  if (!counts["C"]) counts["C"] = Math.max(2, smiles.length / 5);

  // Estimate Hydrogens: C valence 4, N 3, O 2, halogens 1, single bonds
  // Let's count bonds
  const doubleBonds = (smiles.match(/=/g) || []).length;
  const tripleBonds = (smiles.match(/#/g) || []).length;
  const rings = (smiles.match(/[1-9]/g) || []).length / 2; // Each digit represents a ring closure, counted twice

  // Basic valence hydrogen estimation
  const cCount = counts["C"] || 0;
  const oCount = counts["O"] || 0;
  const nCount = counts["N"] || 0;
  const sCount = counts["S"] || 0;
  const fCount = counts["F"] || 0;
  const clCount = counts["Cl"] || 0;
  const brCount = counts["Br"] || 0;
  const iCount = counts["I"] || 0;

  // Hydrogens estimation based on aromaticity and unsaturation
  let hCount = cCount * 4 + nCount * 3 + oCount * 2 + sCount * 2 - doubleBonds * 2 - tripleBonds * 4 - rings * 2 - fCount - clCount - brCount - iCount;
  hCount = Math.max(1, Math.round(hCount));
  counts["H"] = hCount;

  // Molecular Weight calculation
  let mw = 0;
  for (const [atom, count] of Object.entries(counts)) {
    const weight = ATOM_WEIGHTS[atom] || 12.0; // fallback to C
    mw += weight * count;
  }
  mw = parseFloat(mw.toFixed(3));

  // TPSA estimation (Total Polar Surface Area)
  // Standard contributions:
  // - O in hydroxyl (-OH): ~20.2 Å²
  // - O in carbonyl (=O): ~17.1 Å²
  // - O in ether (-O-): ~9.2 Å²
  // - N in primary amine (-NH2): ~26.0 Å²
  // - N in secondary amine (-NH-): ~12.0 Å²
  // - N in tertiary amine (>N-): ~3.2 Å²
  // - N in amide: ~29.0 Å²
  // We can estimate based on atom counts:
  let tpsa = 0;
  // Let's check for O-H bonds (hydroxyl) and N-H bonds
  const ohCount = (smiles.match(/OH/gi) || []).length;
  const nhCount = (smiles.match(/NH/gi) || []).length;
  const carbonyls = doubleBonds; // proxy

  tpsa += ohCount * 20.23 + (oCount - ohCount) * 9.23;
  tpsa += nhCount * 15.0 + (nCount - nhCount) * 3.24;
  tpsa += sCount * 25.3; // Polar sulfur estimate
  tpsa = parseFloat(tpsa.toFixed(2));

  // Hydrogen Bond Donors (HBD) - NH, OH, SH
  const hbd = ohCount + nhCount + (smiles.match(/SH/gi) || []).length;

  // Hydrogen Bond Acceptors (HBA) - N and O atoms
  const hba = nCount + oCount;

  // LogP estimation (partition coefficient)
  // Carbon (+0.50), Halogens (+0.60), Aromatics (+0.30), O/N/Polar (-0.45)
  let logP = cCount * 0.45 + (fCount + clCount + brCount) * 0.55 - (oCount + nCount) * 0.50 - rings * 0.15;
  // Ensure plausible range
  logP = parseFloat(Math.min(6.5, Math.max(-2.5, logP)).toFixed(2));

  // Rotatable Bonds (rotB)
  // Roughly, any single bond between non-ring heavy atoms, excluding terminal bonds
  let rotB = Math.max(0, Math.floor((cCount + oCount + nCount) / 3) - rings);
  // Cap it reasonably
  rotB = Math.min(12, rotB);

  // Generate a 16-bit Simulated Morgan Fingerprint
  // Hash parts of SMILES to indices 0..15
  const fingerprint = new Array(16).fill(0);
  const subStrings = [
    "C", "O", "N", "S", "F", "Cl", "Br", "=", "#", "CC", "CO", "CN", "C=O", "C=C", "OH", "NH"
  ];
  subStrings.forEach((sub, index) => {
    if (smiles.includes(sub)) {
      fingerprint[index] = 1;
    }
  });
  // Add some pseudo-randomness based on SMILES string hash to make it unique per molecule
  let hash = 0;
  for (let i = 0; i < smiles.length; i++) {
    hash = (hash << 5) - hash + smiles.charCodeAt(i);
    hash |= 0;
  }
  const uniqueBit1 = Math.abs(hash % 16);
  const uniqueBit2 = Math.abs((hash >> 4) % 16);
  fingerprint[uniqueBit1] = 1;
  fingerprint[uniqueBit2] = 1;

  // Chemical Formula reconstruction
  let formula = "";
  if (cCount > 0) formula += `C${cCount}`;
  if (hCount > 0) formula += `H${hCount}`;
  if (nCount > 0) formula += `N${nCount}`;
  if (oCount > 0) formula += `O${oCount}`;
  if (sCount > 0) formula += `S${sCount}`;
  if (fCount > 0) formula += `F${fCount}`;
  if (clCount > 0) formula += `Cl${clCount}`;
  if (brCount > 0) formula += `Br${brCount}`;
  if (iCount > 0) formula += `I${iCount}`;

  return { mw, tpsa, hbd, hba, logP, rotB, fingerprint, formula };
}

// Machine Learning Models prediction simulation
export interface MLPrediction {
  rfProb: number;
  xgbProb: number;
  lgbmProb: number;
  ensembleProb: number;
  permeable: boolean;
  confidence: number;
}

export function predictBBBP(desc: MolecularDescriptors): MLPrediction {
  // Blood-Brain Barrier Permeability criteria (Lipinski-like for CNS drugs):
  // CNS drugs generally require:
  // - Moderate lipophilicity: LogP between 1.5 and 4.0 (Optimal: ~2.5)
  // - Low polar surface area: TPSA < 70 Å² (Acceptable: < 90 Å²)
  // - Low molecular weight: MW < 400
  // - Low hydrogen bond donors: HBD <= 1 (Acceptable: <= 3)
  // - Low hydrogen bond acceptors: HBA <= 5

  // Let's define distance scores (0 is perfect, larger is worse)
  const logPDist = Math.abs(desc.logP - 2.5);
  const tpsaDist = Math.max(0, desc.tpsa - 70) / 70;
  const mwDist = Math.max(0, desc.mw - 350) / 350;
  const hbdDist = Math.max(0, desc.hbd - 1) / 2;
  const hbaDist = Math.max(0, desc.hba - 5) / 5;

  // 1. Random Forest Simulated Classifier
  // Base probability that decays with Lipinski violations
  let rfScore = 0.85 - (0.15 * logPDist + 0.25 * tpsaDist + 0.15 * mwDist + 0.15 * hbdDist + 0.10 * hbaDist);
  rfScore = Math.max(0.02, Math.min(0.98, rfScore));

  // 2. XGBoost Simulated Classifier (More non-linear, high weight on TPSA and logP)
  let xgbScore = 0.88;
  if (desc.tpsa > 85) xgbScore -= 0.45;
  if (desc.logP < 1.0 || desc.logP > 4.5) xgbScore -= 0.35;
  if (desc.mw > 450) xgbScore -= 0.15;
  if (desc.hbd > 2) xgbScore -= 0.15;
  xgbScore = Math.max(0.01, Math.min(0.99, xgbScore));

  // 3. LightGBM Simulated Classifier (Fast leaf-wise splits, weights interactions)
  let lgbmScore = 0.82;
  // High logP AND low TPSA is strongly permeable
  if (desc.logP > 2.0 && desc.tpsa < 60) {
    lgbmScore += 0.12;
  } else {
    lgbmScore -= 0.25 * tpsaDist;
  }
  if (desc.mw > 400 && desc.rotB > 8) {
    lgbmScore -= 0.20; // high weight and flexibility reduces CNS entry
  }
  lgbmScore = Math.max(0.03, Math.min(0.97, lgbmScore));

  // Ensemble Probability is the average of the three models
  const ensembleProb = parseFloat(((rfScore + xgbScore + lgbmScore) / 3).toFixed(3));
  const permeable = ensembleProb >= 0.50;

  // Confidence is how close the models are to agreement and how clear the probability is
  // High confidence if all models agree on permeability (>0.5 or <0.5) and are far from 0.5
  const rfPermeable = rfScore >= 0.5;
  const xgbPermeable = xgbScore >= 0.5;
  const lgbmPermeable = lgbmScore >= 0.5;

  const agreeCount = (rfPermeable ? 1 : 0) + (xgbPermeable ? 1 : 0) + (lgbmPermeable ? 1 : 0);
  const consensusLevel = agreeCount === 3 || agreeCount === 0 ? 0.85 : 0.55;
  const distanceFactor = Math.abs(ensembleProb - 0.5) * 2; // 0 to 1
  
  const confidence = parseFloat(Math.min(0.99, Math.max(0.40, consensusLevel * 0.6 + distanceFactor * 0.4)).toFixed(3));

  return {
    rfProb: parseFloat(rfScore.toFixed(3)),
    xgbProb: parseFloat(xgbScore.toFixed(3)),
    lgbmProb: parseFloat(lgbmScore.toFixed(3)),
    ensembleProb,
    permeable,
    confidence,
  };
}

export function estimateToxicityRisk(smiles: string, mw: number, logP: number): "Low" | "Medium" | "High" {
  if (!smiles) return "Low";
  
  const clean = smiles.toUpperCase();
  
  // Halogen counts
  const clCount = (clean.match(/CL/g) || []).length;
  const brCount = (clean.match(/BR/g) || []).length;
  const iCount = (clean.match(/I/g) || []).length;
  const fCount = (clean.match(/F/g) || []).length;
  
  const halogenCount = clCount + brCount + iCount;
  const totalHalogens = halogenCount + fCount;

  // Toxicophores / High-reactivity flags:
  // - Nitro group [N+](=O)[O-] or N(=O)=O or N(=O)O
  const hasNitro = clean.includes("N(=O)=O") || clean.includes("[N+](=O)[O-]") || clean.includes("N(=O)[O-]") || clean.includes("(=O)=O");
  // - Azide group N=N=N
  const hasAzide = clean.includes("N=N=N") || clean.includes("N=[N+]=[N-]");
  // - Nitrosamine or Nitroso N=O
  const hasNitroso = clean.includes("N=O") && !hasNitro;
  // - High risk reactive functional structures
  const hasReactiveCarbonyl = clean.includes("C(=O)CL") || clean.includes("C(=O)F") || clean.includes("C(=O)BR");

  // Criteria for High Risk:
  if (
    hasNitro || 
    hasAzide || 
    hasNitroso ||
    hasReactiveCarbonyl ||
    mw > 450 || 
    logP > 5.0 || 
    logP < -1.5 || 
    halogenCount >= 2 || 
    totalHalogens >= 4
  ) {
    return "High";
  }

  // Criteria for Medium Risk:
  if (
    mw > 350 || 
    logP > 3.2 || 
    logP < -0.5 || 
    clCount >= 1 || 
    brCount >= 1 || 
    fCount >= 2
  ) {
    return "Medium";
  }

  return "Low";
}

