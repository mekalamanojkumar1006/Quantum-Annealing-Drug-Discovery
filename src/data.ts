import { PredictionRecord } from "./types";

// Molecule presets for single prediction testing
export const SINGLE_PRESETS = [
  {
    name: "Diazepam",
    smiles: "CN1C(=O)CN=C(C2=C1C=CC(=C2)Cl)C3=CC=CC=C3",
    riskLevel: "Medium",
    desc: "A highly lipophilic sedative (Valium) designed to target GABA-A receptors in the brain.",
  },
  {
    name: "Caffeine",
    smiles: "CN1C=NC2=C1C(=O)N(C(=O)N2C)C",
    riskLevel: "Low",
    desc: "A popular central nervous system stimulant that promotes wakefulness.",
  },
  {
    name: "Dopamine",
    smiles: "C1=CC(=C(C=C1CCN)O)O",
    riskLevel: "Low",
    desc: "A critical endogenous neurotransmitter. Fails to pass the BBB on its own due to high polarity.",
  },
  {
    name: "L-DOPA",
    smiles: "C1=CC(=C(C=C1CC(C(=O)O)N)O)O",
    riskLevel: "Low",
    desc: "Dopamine precursor. Actively transported across the BBB via LAT1 amino acid pumps.",
  },
  {
    name: "Penicillin G",
    smiles: "CC1(C(S[C@@H]2[C@H]1NC(=O)CC3=CC=CC=C3C(=O)N2)C(=O)O)C",
    riskLevel: "Low",
    desc: "A hydrophilic beta-lactam antibiotic. Excluded from the brain due to low passive partition.",
  },
  {
    name: "Atenolol",
    smiles: "CC(C)NCC(CO1=CC=C(C=C1)CC(=O)N)O",
    riskLevel: "Low",
    desc: "A peripheral beta-blocker engineered specifically to lack BBB penetration.",
  },
];

// Preset libraries for quantum batch annealing optimization tests
export const BATCH_LIBRARIES = [
  {
    title: "CNS Antipsychotic Leads",
    desc: "A combination of highly permeable dopamine and serotonin antagonists designed for central nervous system targets.",
    molecules: [
      { name: "Haloperidol", smiles: "C1CN(CCC1(C2=CC=C(C=C2)Cl)O)CCCC(=O)C3=CC=C(C=C3)F", riskLevel: "High" },
      { name: "Clozapine", smiles: "CN1CCN(CC1)C2=NC3=CC=CC=C3NC4=C2C=C(C=C4)Cl", riskLevel: "High" },
      { name: "Risperidone", smiles: "CC1=C(C(=O)N2CCC(CC2)N3C4=NOC(C4=CC=C3F)CCN5CCC6=C(C5)C(=O)N(C(=C6)C)C)C", riskLevel: "High" },
      { name: "Olanzapine", smiles: "CC1=C2C(NC3=CC=CC=C3N=C2CCN4CCN(C)CC4)=S1", riskLevel: "Medium" },
      { name: "Aripiprazole", smiles: "C1CC(=O)NC2=DE3C(=C(C=C2)OCCCCN4CCN(CC4)C5=C(C=CC=C5Cl)Cl)C1", riskLevel: "Medium" },
    ],
  },
  {
    title: "Peripheral Cardiovascular Blockers",
    desc: "A library of beta-blockers and angiotensin blockers showing high polarities, optimized for non-brain distribution.",
    molecules: [
      { name: "Atenolol", smiles: "CC(C)NCC(CO1=CC=C(C=C1)CC(=O)N)O", riskLevel: "Low" },
      { name: "Metoprolol", smiles: "CC(C)NCC(COC1=CC=C(C=C1)CCOC)O", riskLevel: "Low" },
      { name: "Propranolol", smiles: "CC(C)NCC(COC1=CC=CC2=CC=CC=C21)O", riskLevel: "Medium" },
      { name: "Valsartan", smiles: "CCCCCC(=O)N(CC1=CC=C(C=C1)C2=CC=CC=C2C3=NNN=N3)C(C(C)C)C(=O)O", riskLevel: "Low" },
      { name: "Enalapril", smiles: "CCOC(=O)C(CCC1=CC=CC=C1)NC(C)C(=O)N2CCCC2C(=O)O", riskLevel: "Low" },
    ],
  },
  {
    title: "Endogenous Nutrients & Amino Acids",
    desc: "Highly hydrophilic essential compounds that penetrate the BBB strictly via active membrane transporter channels.",
    molecules: [
      { name: "Glucose", smiles: "C(C1C(C(C(C(O1)O)O)O)O)O", riskLevel: "Low" },
      { name: "L-Phenylalanine", smiles: "C1=CC=C(C=C1)CC(C(=O)O)N", riskLevel: "Low" },
      { name: "L-Tryptophan", smiles: "C1=CC=C2C(=C1)C(C=N2)CC(C(=O)O)N", riskLevel: "Low" },
      { name: "L-Lysine", smiles: "C(CCN)CC(C(=O)O)N", riskLevel: "Low" },
      { name: "L-Arginine", smiles: "C(CC(C(=O)O)N)CN=C(N)N", riskLevel: "Low" },
    ],
  },
];

// Model Performance metrics
export const PERFORMANCE_METRICS = {
  accuracy: { rf: 0.88, xgb: 0.91, lgbm: 0.90, ensemble: 0.93 },
  precision: { rf: 0.87, xgb: 0.90, lgbm: 0.89, ensemble: 0.92 },
  recall: { rf: 0.86, xgb: 0.89, lgbm: 0.88, ensemble: 0.91 },
  f1: { rf: 0.865, xgb: 0.895, lgbm: 0.885, ensemble: 0.915 },
  
  confusionMatrix: {
    tp: 456, // True Positive (CNS+ correctly predicted)
    fp: 34,  // False Positive
    fn: 41,  // False Negative
    tn: 322, // True Negative (CNS- correctly predicted)
  },

  rocCurve: [
    { fpr: 0.0, tpr: 0.0, baseline: 0.0 },
    { fpr: 0.02, tpr: 0.45, baseline: 0.02 },
    { fpr: 0.05, tpr: 0.72, baseline: 0.05 },
    { fpr: 0.10, tpr: 0.85, baseline: 0.10 },
    { fpr: 0.18, tpr: 0.91, baseline: 0.18 },
    { fpr: 0.30, tpr: 0.95, baseline: 0.30 },
    { fpr: 0.50, tpr: 0.98, baseline: 0.50 },
    { fpr: 0.75, tpr: 0.995, baseline: 0.75 },
    { fpr: 1.0, tpr: 1.0, baseline: 1.0 },
  ],

  trainingLoss: [
    { epoch: 10, loss: 0.68, valLoss: 0.69, acc: 0.61, valAcc: 0.60 },
    { epoch: 20, loss: 0.52, valLoss: 0.55, acc: 0.74, valAcc: 0.73 },
    { epoch: 30, loss: 0.41, valLoss: 0.44, acc: 0.82, valAcc: 0.80 },
    { epoch: 40, loss: 0.32, valLoss: 0.36, acc: 0.87, valAcc: 0.85 },
    { epoch: 50, loss: 0.25, valLoss: 0.30, acc: 0.91, valAcc: 0.89 },
    { epoch: 60, loss: 0.19, valLoss: 0.26, acc: 0.94, valAcc: 0.91 },
    { epoch: 70, loss: 0.14, valLoss: 0.22, acc: 0.96, valAcc: 0.92 },
    { epoch: 80, loss: 0.11, valLoss: 0.20, acc: 0.98, valAcc: 0.93 },
  ],
};
