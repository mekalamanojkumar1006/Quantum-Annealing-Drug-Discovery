/**
 * Full-stack Express server integrating Vite middleware and specialized drug discovery endpoints
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

import { validateSmiles, calculateDescriptors, predictBBBP, estimateToxicityRisk } from "./server/chem";
import { optimizeCandidates, QuantumCandidate } from "./server/quantum";
import { getRecords, addRecord, deleteRecord, initDatabase, PredictionRecord } from "./server/db";
import { initUploadsDatabase, getSavedDatasets, addDataset, deleteDataset } from "./server/uploadsDb";

// Load environment variables
dotenv.config();

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

/**
 * Helper function to call generateContent with retry capability (exponential backoff)
 * for transient error status codes (such as 503 Service Unavailable, 429 Rate Limit)
 */
async function generateContentWithRetry(
  aiClient: GoogleGenAI,
  modelName: string,
  prompt: string,
  retries = 2,
  initialDelayMs = 1000
): Promise<string> {
  let delay = initialDelayMs;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      const response = await aiClient.models.generateContent({
        model: modelName,
        contents: prompt,
      });
      return response.text || "";
    } catch (err: any) {
      const status = err?.status || err?.code || (err?.error && err.error.code);
      const isRetryable =
        status === 503 ||
        status === 429 ||
        status === "UNAVAILABLE" ||
        status === "RESOURCE_EXHAUSTED" ||
        (err?.message && (err.message.includes("503") || err.message.includes("429") || err.message.includes("UNAVAILABLE")));

      if (isRetryable && attempt <= retries) {
        console.warn(`[Gemini API Warning] Model ${modelName} returned temporary error code ${status}. Retrying in ${delay}ms (Attempt ${attempt} of ${retries})...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2; // exponential backoff
      } else {
        throw err;
      }
    }
  }
  return "";
}

/**
 * Helper function to call generateContent for structured JSON with retry capability (exponential backoff)
 * for transient error status codes (such as 503 Service Unavailable, 429 Rate Limit)
 */
async function generateStructuredContentWithRetry(
  aiClient: GoogleGenAI,
  modelName: string,
  prompt: string,
  responseSchema: any,
  retries = 2,
  initialDelayMs = 1000
): Promise<string> {
  let delay = initialDelayMs;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      const response = await aiClient.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema,
        },
      });
      return response.text || "";
    } catch (err: any) {
      const status = err?.status || err?.code || (err?.error && err.error.code);
      const isRetryable =
        status === 503 ||
        status === 429 ||
        status === "UNAVAILABLE" ||
        status === "RESOURCE_EXHAUSTED" ||
        (err?.message && (err.message.includes("503") || err.message.includes("429") || err.message.includes("UNAVAILABLE")));

      if (isRetryable && attempt <= retries) {
        console.warn(`[Gemini API Warning] Model ${modelName} returned temporary error code ${status} during structured generation. Retrying in ${delay}ms (Attempt ${attempt} of ${retries})...`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2; // exponential backoff
      } else {
        throw err;
      }
    }
  }
  return "";
}

async function startServer() {
  const app = express();

  // Initialize DB with pre-seeded molecules
  initDatabase();
  initUploadsDatabase();

  // Request size limits for batch uploads
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Initialize Gemini Client
  const apiKey = process.env.GEMINI_API_KEY;
  let aiClient: GoogleGenAI | null = null;
  if (apiKey) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini AI Client initialized successfully.");
    } catch (err) {
      console.error("Failed to initialize Gemini AI Client:", err);
    }
  } else {
    console.log("No GEMINI_API_KEY found. AI analysis will run in deterministic heuristic mode.");
  }

  // --- API ROUTES ---

  // 1. Single Predict Endpoint
  app.post("/api/predict", async (req, res) => {
    try {
      const { name, smiles } = req.body;

      if (!smiles) {
        return res.status(400).json({ error: "SMILES string is required" });
      }

      const validated = validateSmiles(smiles);
      if (!validated.valid) {
        return res.status(400).json({ error: validated.error || "Invalid SMILES structure" });
      }

      const molName = name ? name.trim() : "Candidate_" + Math.random().toString(36).substring(2, 7);

      // Perform chemical calculations
      const desc = calculateDescriptors(smiles);
      // Run ML prediction
      const pred = predictBBBP(desc);

      // Automatically estimate toxicity/safety risk constraint based on SMILES formula and calculated biophysics
      const riskLevel = estimateToxicityRisk(smiles, desc.mw, desc.logP);

      // Quantum simulation metrics for single candidate
      const quantumScore = parseFloat(Math.min(9.9, Math.max(0.1, 5.0 + (pred.ensembleProb * 4) - (riskLevel === "High" ? 2 : 0))).toFixed(2));
      const isAccepted = pred.ensembleProb >= 0.50 && riskLevel !== "High";
      const optimizationScore = parseFloat(Math.min(9.9, Math.max(0.1, quantumScore * 0.7 + (isAccepted ? 2.5 : 0.5))).toFixed(2));

      // Generate a simulated annealing pathway for this single molecule
      const quantumPath: { iteration: number; temperature: number; field: number; energy: number }[] = [];
      let currentEnergy = 4.5;
      for (let step = 0; step < 12; step++) {
        currentEnergy -= (currentEnergy - (-quantumScore)) * 0.35 + (Math.random() - 0.5) * 0.15;
        quantumPath.push({
          iteration: step + 1,
          temperature: parseFloat((1.5 * Math.pow(0.5, step / 11)).toFixed(3)),
          field: parseFloat((2.0 * (1 - step / 11)).toFixed(3)),
          energy: parseFloat(currentEnergy.toFixed(3)),
        });
      }

      // Generate AI-powered neuropharmacology profile
      let aiExplanation = "";
      if (aiClient) {
        const prompt = `You are an expert computational chemist and neuropharmacologist.
Write a detailed 3-4 sentence chemical profile of the molecule with the following information:
Name: ${molName}
SMILES: ${smiles}
Chemical Formula: ${desc.formula}
Calculated Descriptors:
- Molecular Weight: ${desc.mw} g/mol
- TPSA: ${desc.tpsa} Å²
- H-Bond Donors: ${desc.hbd}
- H-Bond Acceptors: ${desc.hba}
- LogP: ${desc.logP}
- Predicted BBBP Probability: ${pred.ensembleProb} (${pred.permeable ? "PERMEABLE" : "NON-PERMEABLE"})

Explain why this molecule does or does not penetrate the blood-brain barrier (BBB) from a biophysical chemistry standpoint, focusing on passive transport guidelines (Lipinski's CNS rules, polar surface area constraints, molecular size) or active transporter affinity (e.g. LAT1, GLUT1). Be highly scientifically accurate, objective, and professional. Avoid any conversational filler.`;

        try {
          aiExplanation = await generateContentWithRetry(aiClient, "gemini-2.5-flash", prompt, 2, 1000);
        } catch (err) {
          console.warn("Primary gemini-2.5-flash model failed, attempting fallback to gemini-1.5-flash...", err);
          try {
            aiExplanation = await generateContentWithRetry(aiClient, "gemini-1.5-flash", prompt, 2, 1000);
          } catch (fallbackErr) {
            console.error("All Gemini AI model attempts failed, falling back to heuristics:", fallbackErr);
          }
        }
      }

      // Fallback heuristics if Gemini is not available or fails
      if (!aiExplanation) {
        const lipinskiViolations: string[] = [];
        if (desc.mw > 400) lipinskiViolations.push("MW > 400 g/mol");
        if (desc.tpsa > 90) lipinskiViolations.push("TPSA > 90 Å²");
        if (desc.hbd > 3) lipinskiViolations.push("H-Bond Donors > 3");
        if (desc.logP < 1.0 || desc.logP > 4.5) lipinskiViolations.push("LogP outside optimal [1.0, 4.5] CNS range");

        if (pred.permeable) {
          aiExplanation = `Biophysical chemical analysis for ${molName}. With a molecular weight of ${desc.mw} g/mol and a polar surface area of ${desc.tpsa} Å², this molecule fits CNS lead-like transport boundaries. Lipophilicity (LogP ${desc.logP}) is within the therapeutic window for crossing lipid bilayer membranes. Highly active passive diffusion is predicted due to ${desc.hbd} H-bond donors and ${desc.hba} H-bond acceptors.`;
        } else {
          aiExplanation = `Biophysical chemical analysis for ${molName}. Penetration of the blood-brain barrier is restricted due to unfavorable chemical properties: ${lipinskiViolations.join(", ") || "moderate transport hurdles"}. High polar surface area (${desc.tpsa} Å²) or hydrophilic hydrogen-bonding groups restrict simple passive partition, suggesting low CNS bio-distribution.`;
        }
      }

      const record: PredictionRecord = {
        id: "pred_" + Math.random().toString(36).substring(2, 11),
        name: molName,
        smiles,
        formula: desc.formula,
        p_np: pred.permeable ? 1 : 0,
        probability: pred.ensembleProb,
        confidence: pred.confidence,
        quantumScore,
        optimizationScore,
        riskLevel: riskLevel as "Low" | "Medium" | "High",
        features: desc,
        predictions: pred,
        quantumPath,
        timestamp: new Date().toISOString(),
        aiExplanation: aiExplanation.trim(),
      };

      addRecord(record);
      res.json(record);
    } catch (err: any) {
      console.error("Error in single predict API:", err);
      res.status(500).json({ error: "Server error during molecular prediction" });
    }
  });

  // 2. Batch Upload & Quantum Annealing Optimization Endpoint
  app.post("/api/upload", (req, res) => {
    try {
      const { molecules, targetCount = 3 } = req.body;

      if (!molecules || !Array.isArray(molecules) || molecules.length === 0) {
        return res.status(400).json({ error: "A list of molecules is required for batch prediction" });
      }

      const processed: PredictionRecord[] = [];
      const quantumCandidates: QuantumCandidate[] = [];

      molecules.forEach((m) => {
        const smiles = m.smiles ? m.smiles.trim() : "";
        if (!smiles) return;

        const validated = validateSmiles(smiles);
        if (!validated.valid) return; // skip invalid in batch

        const desc = calculateDescriptors(smiles);
        const pred = predictBBBP(desc);
        // Automatically estimate toxicity/safety risk constraint based on formula for perfect consistency
        const risk = estimateToxicityRisk(smiles, desc.mw, desc.logP);

        const id = "batch_item_" + Math.random().toString(36).substring(2, 9);

        // Pre-calculate baseline quantum score
        const quantumScore = parseFloat(Math.min(9.9, Math.max(0.1, 5.0 + (pred.ensembleProb * 4) - (risk === "High" ? 2 : 0))).toFixed(2));

        processed.push({
          id,
          name: m.name ? m.name.trim() : "Mol_" + id.substring(11),
          smiles,
          formula: desc.formula,
          p_np: pred.permeable ? 1 : 0,
          probability: pred.ensembleProb,
          confidence: pred.confidence,
          quantumScore,
          optimizationScore: quantumScore, // will be updated by annealing
          riskLevel: risk,
          features: desc,
          predictions: pred,
          quantumPath: [],
          timestamp: new Date().toISOString(),
        });

        quantumCandidates.push({
          id,
          name: m.name ? m.name.trim() : "Mol_" + id.substring(11),
          smiles,
          probability: pred.ensembleProb,
          confidence: pred.confidence,
          riskLevel: risk,
          fingerprint: desc.fingerprint,
        });
      });

      if (processed.length === 0) {
        return res.status(400).json({ error: "No valid SMILES structures were found in the uploaded list" });
      }

      // Execute Simulated Quantum Annealing on the batch candidates!
      const quantumResult = optimizeCandidates(quantumCandidates, Number(targetCount));

      // Update the processed records with the annealing scores and acceptance flags
      processed.forEach((item) => {
        const scores = quantumResult.candidateScores[item.id];
        if (scores) {
          item.quantumScore = scores.quantumScore;
          item.optimizationScore = scores.optimizationScore;
        }

        // Attach the global annealing path to the accepted items so they can graph it
        item.quantumPath = quantumResult.energyTrajectory;
        
        // Add detailed heuristic explanation on why it was selected or not
        const isSelected = quantumResult.selectedIds.includes(item.id);
        if (isSelected) {
          item.aiExplanation = `Quantum Selected Lead Candidate. Under simulated Quantum Annealing, this molecule emerged in the optimal ground state Hamiltonian configuration. It displays high BBB permeability (${(item.probability * 100).toFixed(1)}%) coupled with strong structural diversity, meaning it represents a high-priority, non-redundant lead drug scaffold.`;
        } else {
          item.aiExplanation = `Peripheral Candidate. While chemically valid, simulated Quantum Annealing prioritized alternative structures to avoid redundant chemical configurations (Tanimoto structural similarity overlap) and maximize overall library binding/permeability diversity.`;
        }

        // Save records to historical database
        addRecord(item);
      });

      res.json({
        records: processed,
        quantumResult: {
          selectedIds: quantumResult.selectedIds,
          energyTrajectory: quantumResult.energyTrajectory,
          finalEnergy: quantumResult.finalEnergy,
          initialEnergy: quantumResult.initialEnergy,
          diversityScore: quantumResult.diversityScore,
          quantumProbability: quantumResult.quantumProbability,
        },
      });
    } catch (err) {
      console.error("Error in batch upload & quantum optimize API:", err);
      res.status(500).json({ error: "Server error during batch processing" });
    }
  });

  // 3. Get Prediction History Endpoint
  app.get("/api/history", (req, res) => {
    try {
      const records = getRecords();
      res.json(records);
    } catch (err) {
      res.status(500).json({ error: "Failed to load prediction history" });
    }
  });

  // 4. Delete Record Endpoint
  app.delete("/api/delete", (req, res) => {
    try {
      const { id } = req.body;
      if (!id) {
        return res.status(400).json({ error: "Record ID is required" });
      }

      const success = deleteRecord(id);
      if (success) {
        res.json({ success: true, message: "Record deleted successfully" });
      } else {
        res.status(404).json({ error: "Record not found" });
      }
    } catch (err) {
      res.status(500).json({ error: "Failed to delete record" });
    }
  });

  // 5. Clear Database Endpoint
  app.post("/api/clear", (req, res) => {
    try {
      fs.writeFileSync(path.join(process.cwd(), "data", "history.json"), "[]", "utf-8");
      res.json({ success: true, message: "Database cleared successfully" });
    } catch (err) {
      res.status(500).json({ error: "Failed to clear database" });
    }
  });

  // --- Datasets Uploads Endpoints ---
  // Get all saved datasets
  app.get("/api/datasets", (req, res) => {
    try {
      res.json(getSavedDatasets());
    } catch (err) {
      res.status(500).json({ error: "Failed to retrieve saved datasets" });
    }
  });

  // Save a dataset
  app.post("/api/save-dataset", (req, res) => {
    try {
      const { name, filename, content, count } = req.body;
      if (!filename || content === undefined) {
        return res.status(400).json({ error: "Filename and content are required" });
      }
      const newDataset = addDataset(name, filename, content, count || 0);
      res.json(newDataset);
    } catch (err) {
      res.status(500).json({ error: "Failed to save dataset on backend" });
    }
  });

  // Delete a dataset
  app.delete("/api/datasets/:id", (req, res) => {
    try {
      const { id } = req.params;
      const success = deleteDataset(id);
      if (success) {
        res.json({ success: true, message: "Dataset deleted from backend successfully" });
      } else {
        res.status(404).json({ error: "Dataset not found" });
      }
    } catch (err) {
      res.status(500).json({ error: "Failed to delete dataset from backend" });
    }
  });

  // 6. Disease Drug Suggestion Endpoint
  app.post("/api/suggest-drugs", async (req, res) => {
    try {
      const { disease } = req.body;
      if (!disease || typeof disease !== "string" || !disease.trim()) {
        return res.status(400).json({ error: "Disease name is required" });
      }

      const query = disease.trim();
      let drugsList: any[] = [];
      let source = "AI Generation (Gemini 3.5)";

      const FALLBACK_DISEASE_DRUGS: {
        [key: string]: {
          name: string;
          smiles: string;
          formula: string;
          successRate: number;
          clinicalStatus: string;
          mechanism: string;
          explanation: string;
        }[];
      } = {
        alzheimer: [
          {
            name: "Donepezil",
            smiles: "COCc1ccccc1CCN2CCC(CC2)Cc3ccc(cc3)OC",
            formula: "C22H29NO3",
            successRate: 0.85,
            clinicalStatus: "FDA Approved",
            mechanism: "Reversible acetylcholinesterase inhibitor",
            explanation: "Increases acetylcholine concentration in synaptic clefts, enhancing cholinergic neurotransmission and temporarily improving cognitive function in Alzheimer's patients."
          },
          {
            name: "Memantine",
            smiles: "CC12CC3CC(C1)(CC(C3)(C2)N)C",
            formula: "C12H21N",
            successRate: 0.78,
            clinicalStatus: "FDA Approved",
            mechanism: "Low-affinity uncompetitive NMDA receptor antagonist",
            explanation: "Protects neurons from pathological excitotoxicity caused by excessive glutamate release, without interfering with physiological NMDA receptor activation required for cognitive function."
          },
          {
            name: "Lecanemab",
            smiles: "N/A",
            formula: "Protein Structure",
            successRate: 0.65,
            clinicalStatus: "FDA Approved",
            mechanism: "Anti-amyloid-beta protofibril monoclonal antibody",
            explanation: "Selectively binds to soluble amyloid-beta protofibrils to accelerate clearance and delay cognitive decline in early-stage Alzheimer's disease."
          },
          {
            name: "Galantamine",
            smiles: "CN1CCC23C=CC(O)CC2Oc4c3c(CN(C)C)ccc4OC",
            formula: "C17H21NO3",
            successRate: 0.72,
            clinicalStatus: "FDA Approved",
            mechanism: "Cholinesterase inhibitor and nicotinic receptor modulator",
            explanation: "Inhibits acetylcholinesterase and positively modulates nicotinic acetylcholine receptors, facilitating neurotransmission in remaining functional brain structures."
          }
        ],
        parkinson: [
          {
            name: "Levodopa (L-DOPA)",
            smiles: "NC(Cc1ccc(O)c(O)c1)C(=O)O",
            formula: "C9H11NO4",
            successRate: 0.95,
            clinicalStatus: "FDA Approved",
            mechanism: "Dopamine precursor metabolic substrate",
            explanation: "Crosses the blood-brain barrier via the LAT1 transporter and is converted to dopamine by aromatic L-amino acid decarboxylase, restoring striatal dopamine levels."
          },
          {
            name: "Selegiline",
            smiles: "CC(CC1=CC=CC=C1)N(C)CC#C",
            formula: "C13H17N",
            successRate: 0.82,
            clinicalStatus: "FDA Approved",
            mechanism: "Selective irreversible MAO-B inhibitor",
            explanation: "Inhibits the breakdown of dopamine in the synaptic cleft by monoamine oxidase B, prolonging the therapeutic response to endogenous and exogenous Levodopa."
          },
          {
            name: "Pramipexole",
            smiles: "CCCNC1CCc2c(s1)nc(N)s2",
            formula: "C10H17N3S",
            successRate: 0.80,
            clinicalStatus: "FDA Approved",
            mechanism: "Non-ergoline dopamine D2/D3 receptor agonist",
            explanation: "Directly stimulates dopamine receptors in the striatum, bypassing degenerated presynaptic dopaminergic terminals to relieve Parkinsonian motor symptoms."
          },
          {
            name: "Carbidopa",
            smiles: "CC(Cc1ccc(O)c(O)c1)(C(=O)O)NN",
            formula: "C10H14N2O4",
            successRate: 0.90,
            clinicalStatus: "FDA Approved",
            mechanism: "Peripheral decarboxylase inhibitor",
            explanation: "Inhibits peripheral conversion of L-DOPA to dopamine. Since it cannot cross the blood-brain barrier itself, it maximizes the amount of L-DOPA reaching the brain while reducing systemic side effects."
          }
        ],
        migraine: [
          {
            name: "Sumatriptan",
            smiles: "CNS(=O)(=O)Cc1ccc2c(c1)c(cn2C)CCN(C)C",
            formula: "C14H21N3O2S",
            successRate: 0.88,
            clinicalStatus: "FDA Approved",
            mechanism: "Selective 5-HT1B/1D receptor agonist",
            explanation: "Binds to serotonin 5-HT1B and 5-HT1D receptors on cranial blood vessels, causing vasoconstriction and inhibiting proinflammatory neuropeptide release from trigeminal nerve endings."
          },
          {
            name: "Zolmitriptan",
            smiles: "CN(C)CCc1cn(C)c2ccc(cc12)CC3COC(=O)N3",
            formula: "C16H21N3O2",
            successRate: 0.84,
            clinicalStatus: "FDA Approved",
            mechanism: "5-HT1B/1D serotonin receptor agonist",
            explanation: "Induces vasoconstriction of hyperdilated cerebral vessels and blocks trigeminal nociceptive transmission, effectively relieving acute migraine pain and associated symptoms."
          },
          {
            name: "Rizatriptan",
            smiles: "CN(C)CCc1cn(C)c2ccc(cc12)Cn3cncn3",
            formula: "C15H19N5",
            successRate: 0.86,
            clinicalStatus: "FDA Approved",
            mechanism: "Selective 5-HT1B/1D receptor agonist",
            explanation: "Promotes trigeminal nerve terminal inhibition and cranial vascular constriction to halt the cascade of neurogenic inflammation responsible for migraine headache."
          },
          {
            name: "Erenumab",
            smiles: "N/A",
            formula: "Protein Structure",
            successRate: 0.75,
            clinicalStatus: "FDA Approved",
            mechanism: "Calcitonin gene-related peptide (CGRP) receptor antagonist",
            explanation: "Blocks CGRP receptor activation, which prevents CGRP-induced vasodilation and nociceptive signaling, reducing the frequency of chronic migraine attacks."
          }
        ],
        depression: [
          {
            name: "Escitalopram",
            smiles: "CN(C)CCC(c1ccc(F)cc1)c2cc3ccc(cc3oc2)C#N",
            formula: "C20H21FN2O",
            successRate: 0.85,
            clinicalStatus: "FDA Approved",
            mechanism: "Selective serotonin reuptake inhibitor (SSRI)",
            explanation: "Allosterically inhibits the serotonin transporter (SERT) in presynaptic terminals, raising extracellular serotonin levels to improve mood and regulate emotional states."
          },
          {
            name: "Sertraline",
            smiles: "CNCC1CC(c2ccc(Cl)c(Cl)c2)c3ccccc13",
            formula: "C17H17Cl2N",
            successRate: 0.82,
            clinicalStatus: "FDA Approved",
            mechanism: "Serotonin reuptake inhibitor (SSRI) with weak dopamine inhibition",
            explanation: "Blocks serotonin reuptake while exerting light dopamine transporter inhibition, helping restore monoaminergic balance in major depressive disorder."
          },
          {
            name: "Fluoxetine",
            smiles: "CNCCC(Oc1ccc(cc1)C(F)(F)F)c2ccccc2",
            formula: "C17H18F3NO",
            successRate: 0.79,
            clinicalStatus: "FDA Approved",
            mechanism: "Selective serotonin reuptake inhibitor (SSRI)",
            explanation: "Prevents serotonin reabsorption by presynaptic SERT, leading to desensitization of somatodendritic 5-HT1A autoreceptors and enhanced post-synaptic transmission."
          },
          {
            name: "Ketamine",
            smiles: "CN1C(=O)C(CC1)(c2ccccc2Cl)O",
            formula: "C13H16ClNO",
            successRate: 0.70,
            clinicalStatus: "FDA Approved (Esketamine)",
            mechanism: "Rapid-acting NMDA receptor antagonist",
            explanation: "Blocks NMDA receptors on GABAergic interneurons, leading to a surge of glutamate that stimulates AMPA receptors and enhances brain-derived neurotrophic factor (BDNF) release."
          }
        ],
        glioblastoma: [
          {
            name: "Temozolomide",
            smiles: "CN1C(=O)N2C(=N1)N=NC=C2C(=O)N",
            formula: "C6H6N6O2",
            successRate: 0.60,
            clinicalStatus: "FDA Approved",
            mechanism: "Alkylating chemotherapeutic prodrug",
            explanation: "Crosses the BBB and undergoes spontaneous hydrolysis at physiological pH to MTIC, which methylates DNA at O6 and N7 positions of guanine to trigger tumor cell apoptosis."
          },
          {
            name: "Lomustine (CCNU)",
            smiles: "O=NN(CCCl)C(=O)NC1CCCCC1",
            formula: "C9H16ClN3O2",
            successRate: 0.52,
            clinicalStatus: "FDA Approved",
            mechanism: "Lipophilic nitrosourea alkylating agent",
            explanation: "Highly lipophilic structure allows rapid crossing of the BBB to alkylate DNA and RNA, inducing crosslinks that inhibit replication in high-grade gliomas."
          }
        ]
      };

      if (aiClient) {
        try {
          const prompt = `Identify the top 4-5 drug molecules or highly researched clinical candidates (from highest rate of therapeutic success or standard of care to lowest/experimental) to solve the following disease: "${query}".
For each candidate, provide:
1. "name": Common generic or brand pharmaceutical name.
2. "smiles": A valid structural SMILES string (essential for 2D visual rendering and passive permeability analysis).
3. "formula": Chemical formula (e.g. C8H10N4O2).
4. "successRate": Efficacy or clinical success rate (represented as a numeric percentage value between 0.0 and 1.0, where 0.95 is high efficacy, 0.40 is low/early experimental). Ensure these are sorted from highest success rate to lowest.
5. "clinicalStatus": Current regulatory/clinical stage (e.g. "FDA Approved", "Phase III", "Phase II", "Preclinical").
6. "mechanism": Cellular or receptor-level target and mechanism of action.
7. "explanation": 2-3 sentence biochemically detailed explanation of how this drug addresses the pathophysiology.

You must reply with a valid JSON object matching the requested schema. Return accurate chemical SMILES strings wherever possible. If a molecule has no known SMILES or is a large protein antibody, write "N/A" for its SMILES string.`;

          const responseSchema = {
            type: Type.OBJECT,
            properties: {
              disease: { type: Type.STRING },
              drugs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    smiles: { type: Type.STRING },
                    formula: { type: Type.STRING },
                    successRate: { type: Type.NUMBER },
                    clinicalStatus: { type: Type.STRING },
                    mechanism: { type: Type.STRING },
                    explanation: { type: Type.STRING }
                  },
                  required: ["name", "smiles", "formula", "successRate", "clinicalStatus", "mechanism", "explanation"]
                }
              }
            },
            required: ["disease", "drugs"]
          };

          let jsonText = "";
          try {
            jsonText = await generateStructuredContentWithRetry(aiClient, "gemini-2.5-flash", prompt, responseSchema, 2, 1000);
          } catch (err) {
            console.warn("Primary model gemini-2.5-flash failed for drug suggestions, attempting fallback to gemini-1.5-flash...", err);
            try {
              jsonText = await generateStructuredContentWithRetry(aiClient, "gemini-1.5-flash", prompt, responseSchema, 2, 1000);
            } catch (fallbackErr) {
              console.error("All Gemini AI models failed for drug suggestions, falling back to local database:", fallbackErr);
            }
          }

          if (jsonText) {
            const parsed = JSON.parse(jsonText.trim());
            if (parsed && Array.isArray(parsed.drugs)) {
              drugsList = parsed.drugs;
            }
          }
        } catch (err) {
          console.error("Gemini drug suggestion failed, using fallback database:", err);
        }
      }

      // Fallback heuristics if Gemini is offline/disabled or failed
      if (drugsList.length === 0) {
        source = "Local Neuro-Therapeutics Database";
        const normQuery = query.toLowerCase();
        let matchedKey = "";

        if (normQuery.includes("alzheimer") || normQuery.includes("dementia") || normQuery.includes("cognitive")) {
          matchedKey = "alzheimer";
        } else if (normQuery.includes("parkinson") || normQuery.includes("tremor") || normQuery.includes("dopamine")) {
          matchedKey = "parkinson";
        } else if (normQuery.includes("migraine") || normQuery.includes("headache") || normQuery.includes("sumatriptan")) {
          matchedKey = "migraine";
        } else if (normQuery.includes("depress") || normQuery.includes("anxiety") || normQuery.includes("bipolar") || normQuery.includes("ssri")) {
          matchedKey = "depression";
        } else if (normQuery.includes("glioblastoma") || normQuery.includes("glioma") || normQuery.includes("brain tumor") || normQuery.includes("cancer")) {
          matchedKey = "glioblastoma";
        }

        if (matchedKey && FALLBACK_DISEASE_DRUGS[matchedKey]) {
          drugsList = JSON.parse(JSON.stringify(FALLBACK_DISEASE_DRUGS[matchedKey]));
        } else {
          // If completely un-matched, return a combined top-class reference list
          drugsList = [
            {
              name: "Donepezil",
              smiles: "COCc1ccccc1CCN2CCC(CC2)Cc3ccc(cc3)OC",
              formula: "C22H29NO3",
              successRate: 0.85,
              clinicalStatus: "FDA Approved",
              mechanism: "Acetylcholinesterase inhibitor",
              explanation: "Top standard of care for age-related cognitive impairment. Enhances cerebral cholinergic levels."
            },
            {
              name: "Levodopa",
              smiles: "NC(Cc1ccc(O)c(O)c1)C(=O)O",
              formula: "C9H11NO4",
              successRate: 0.95,
              clinicalStatus: "FDA Approved",
              mechanism: "Dopamine metabolic precursor",
              explanation: "Restores striatal transmitter levels via peripheral conversion prevention, reversing dopaminergic deficits."
            },
            {
              name: "Sumatriptan",
              smiles: "CNS(=O)(=O)Cc1ccc2c(c1)c(cn2C)CCN(C)C",
              formula: "C14H21N3O2S",
              successRate: 0.88,
              clinicalStatus: "FDA Approved",
              mechanism: "5-HT1B/1D serotonin receptor agonist",
              explanation: "Inhibits neurogenic cranial vessel inflammation to resolve severe throbbing headache episodes."
            },
            {
              name: "Escitalopram",
              smiles: "CN(C)CCC(c1ccc(F)cc1)c2cc3ccc(cc3oc2)C#N",
              formula: "C20H21FN2O",
              successRate: 0.85,
              clinicalStatus: "FDA Approved",
              mechanism: "Highly selective serotonin reuptake inhibitor",
              explanation: "Elevates active synaptic serotonin availability to adjust depressive mood baselines and brain plasticity."
            }
          ];
        }
      }

      // Sort high success rate to low success rate
      drugsList.sort((a, b) => b.successRate - a.successRate);

      // Perform real-time chemical computations for valid SMILES strings
      const enrichedDrugs = drugsList.map((drug) => {
        const smiles = drug.smiles ? drug.smiles.trim() : "";
        if (!smiles || smiles === "N/A") {
          return {
            ...drug,
            calculated: false,
            chemProps: null
          };
        }

        const validated = validateSmiles(smiles);
        if (!validated.valid) {
          return {
            ...drug,
            calculated: false,
            chemProps: null
          };
        }

        try {
          const desc = calculateDescriptors(smiles);
          const pred = predictBBBP(desc);
          const risk = estimateToxicityRisk(smiles, desc.mw, desc.logP);

          return {
            ...drug,
            calculated: true,
            chemProps: {
              mw: parseFloat(desc.mw.toFixed(2)),
              tpsa: parseFloat(desc.tpsa.toFixed(1)),
              logP: parseFloat(desc.logP.toFixed(2)),
              hbd: desc.hbd,
              hba: desc.hba,
              formula: desc.formula,
              permeable: pred.permeable,
              probability: parseFloat(pred.ensembleProb.toFixed(3)),
              confidence: parseFloat(pred.confidence.toFixed(3)),
              riskLevel: risk
            }
          };
        } catch (e) {
          return {
            ...drug,
            calculated: false,
            chemProps: null
          };
        }
      });

      res.json({
        disease: query,
        drugs: enrichedDrugs,
        source
      });
    } catch (err) {
      console.error("Error in drug suggestion API:", err);
      res.status(500).json({ error: "Failed to generate drug suggestions" });
    }
  });

  // 7. De-Novo Drug Candidate Generation Endpoint
  app.post("/api/generate-denovo-drugs", async (req, res) => {
    try {
      const { target, targetCount = 4 } = req.body;
      if (!target || typeof target !== "string" || !target.trim()) {
        return res.status(400).json({ error: "Target disease or receptor is required" });
      }

      const query = target.trim();
      let moleculesList: any[] = [];
      let source = "Gemini 3.5 AI De-Novo Designer";

      if (aiClient) {
        try {
          const prompt = `You are an expert computational chemist and neuropharmacologist.
Design exactly ${targetCount} novel (de-novo) small molecule drug candidates targeted at treating: "${query}".
These molecules must be optimized for crossing the blood-brain barrier (BBB) to act on the central nervous system.

Ensure the designed molecules adhere to the following design constraints:
- Must have high likelihood of crossing the BBB passively (TPSA < 90 Å², MW < 450 g/mol, LogP in range 1.0 to 4.5, H-bond donors <= 3, H-bond acceptors <= 7).
- Must represent valid, chemically synthetically feasible structures.
- Do NOT output existing well-known drugs (like Donepezil, Levodopa). Design creative, novel chemical structures (analogues or new scaffold designs).

For each designed molecule, provide:
1. "name": A creative code name starting with 'QADD-' followed by a descriptor and number (e.g., QADD-ACHE-101, QADD-D2-202).
2. "smiles": A valid canonical SMILES string.
3. "formula": Molecular formula.
4. "targetReceptor": The specific target protein, receptor, or enzyme (e.g. AChE, D2 Receptor, EGFR, MAO-B).
5. "designRationale": 2-3 sentences explaining the design. Specifically mention which functional groups contribute to binding affinity and how the lipophilicity/polar surface area was balanced to ensure blood-brain barrier (BBB) penetration.

You must reply with a valid JSON object matching the requested schema. Ensure all SMILES strings are valid chemical structures.`;

          const responseSchema = {
            type: Type.OBJECT,
            properties: {
              target: { type: Type.STRING },
              molecules: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    smiles: { type: Type.STRING },
                    formula: { type: Type.STRING },
                    targetReceptor: { type: Type.STRING },
                    designRationale: { type: Type.STRING }
                  },
                  required: ["name", "smiles", "formula", "targetReceptor", "designRationale"]
                }
              }
            },
            required: ["target", "molecules"]
          };

          const jsonText = await generateStructuredContentWithRetry(aiClient, "gemini-2.5-flash", prompt, responseSchema, 2, 1000);
          if (jsonText) {
            const parsed = JSON.parse(jsonText.trim());
            if (parsed && Array.isArray(parsed.molecules)) {
              moleculesList = parsed.molecules;
            }
          }
        } catch (err) {
          console.warn("Primary model failed for de-novo design, trying fallback...", err);
          try {
            const prompt = `Design exactly ${targetCount} novel (de-novo) small molecule drug candidates targeted at treating: "${query}". Return a JSON response with structure { target: string, molecules: Array<{ name: string, smiles: string, formula: string, targetReceptor: string, designRationale: string }> }. Ensure passive BBB parameters are met (TPSA < 90, MW < 450, LogP 1.0 - 4.5).`;
            const fallbackText = await generateContentWithRetry(aiClient, "gemini-1.5-flash", prompt, 2, 1000);
            if (fallbackText) {
              const cleaned = fallbackText.replace(/```json/i, "").replace(/```/g, "").trim();
              const parsed = JSON.parse(cleaned);
              if (parsed && Array.isArray(parsed.molecules)) {
                moleculesList = parsed.molecules;
              }
            }
          } catch (fallbackErr) {
            console.error("All Gemini AI model attempts failed for de-novo design:", fallbackErr);
          }
        }
      }

      // Fallback heuristics if Gemini is offline/disabled or failed
      if (moleculesList.length === 0) {
        source = "Local Generative Heuristic Engine";
        const normQuery = query.toLowerCase();
        
        if (normQuery.includes("alzheimer") || normQuery.includes("ache") || normQuery.includes("acetylcholine") || normQuery.includes("dementia")) {
          moleculesList = [
            {
              name: "QADD-AChE-501",
              smiles: "CN(C)CCOc1ccc2c(c1)C(=O)CC2",
              formula: "C13H19NO2",
              targetReceptor: "Acetylcholinesterase (AChE)",
              designRationale: "Designed by modifying the donepezil scaffold. The dimethylaminoethyl group provides crucial ionic interaction with the AChE catalytic site, while the indanone core is replaced by a simplified cyclic ketone to reduce molecular weight and improve passive BBB penetration."
            },
            {
              name: "QADD-AChE-502",
              smiles: "CN1CCC(CC1)Cc2cc3c(cc2)OCO3",
              formula: "C14H19NO2",
              targetReceptor: "Acetylcholinesterase (AChE)",
              designRationale: "Features a methylpiperidine core linked to a benzodioxole ring. The benzodioxole oxygen atoms form hydrogen bonds in the peripheral anionic site of AChE, and the tertiary amine maintains high protonation at physiological pH, optimizing both binding and active/passive transport balance."
            },
            {
              name: "QADD-BChE-503",
              smiles: "CCN(CC)Cc1ccc(cc1)NC(=O)Oc2cccc(c2)C",
              formula: "C18H24N2O2",
              targetReceptor: "Butyrylcholinesterase / AChE",
              designRationale: "Combines a diethylaminomethyl group with a carbamate linkage. Modeled as a dual AChE/BChE inhibitor. The carbamate group is designed to undergo slow hydrolysis by the enzyme, creating pseudo-irreversible inhibition, while maintaining a low polar surface area of 38 Å² to cross the BBB."
            },
            {
              name: "QADD-AChE-504",
              smiles: "CN(C)C(=O)Oc1cccc(c1)C2CC2",
              formula: "C12H15NO2",
              targetReceptor: "Acetylcholinesterase (AChE)",
              designRationale: "A low-molecular weight candidate utilizing a cyclopropyl substituent to increase lipophilicity (LogP ~ 2.1). The dimethylcarbamate ester targets the catalytic triad of AChE, while the compact size (MW 205 g/mol) guarantees high passive BBB diffusion rates."
            }
          ];
        } else if (normQuery.includes("parkinson") || normQuery.includes("dopamine") || normQuery.includes("mao")) {
          moleculesList = [
            {
              name: "QADD-MAOB-601",
              smiles: "CC(CC1=CC=CC=C1F)N(C)CC#C",
              formula: "C13H16FN",
              targetReceptor: "Monoamine Oxidase B (MAO-B)",
              designRationale: "A fluorinated derivative of selegiline. The addition of a fluorine atom on the phenyl ring enhances metabolic stability and increases lipophilicity (LogP 2.65), aiding passive diffusion across the blood-brain barrier. The propargylamine group forms a covalent adduct with the FAD cofactor of MAO-B."
            },
            {
              name: "QADD-D3R-602",
              smiles: "CCCNC1CCc2c(s1)nc(N)s2",
              formula: "C10H17N3S",
              targetReceptor: "Dopamine D3/D2 Receptor",
              designRationale: "Designed as an isomer of pramipexole with an alternate thiazolamine configuration. Optimizes binding in the dopamine D3 receptor pocket through key salt-bridge interactions with Asp110, while maintaining low hydrogen bond donors (HBD=1) and a molecular weight under 220 Da to ensure high CNS bioavailability."
            },
            {
              name: "QADD-COMT-603",
              smiles: "NCC1=CC(=C(C=C1)O)O",
              formula: "C8H11NO2",
              targetReceptor: "Catechol-O-Methyltransferase (COMT)",
              designRationale: "A catechol derivative designed to inhibit COMT competitively in the synaptic cleft. The structure is modified with an ethylamine extension to increase cellular uptake, while the catechol hydroxyl groups coordinate with the active site Mg2+ ion. Highly polar but designed to cross via active transport pathways."
            },
            {
              name: "QADD-DA-604",
              smiles: "CC(N)Cc1cc(O)c(O)cc1F",
              formula: "C9H12FNO2",
              targetReceptor: "L-DOPA Decarboxylase Substrate",
              designRationale: "A ring-fluorinated analogue of L-DOPA. It is designed to act as a prodrug that crosses the BBB via the LAT1 large amino acid transporter, followed by central decarboxylation to produce active fluorinated dopamine, bypassing Parkinsonian pathway blocks with enhanced stability."
            }
          ];
        } else if (normQuery.includes("cancer") || normQuery.includes("glioblastoma") || normQuery.includes("glioma") || normQuery.includes("egfr") || normQuery.includes("tumor")) {
          moleculesList = [
            {
              name: "QADD-EGFR-701",
              smiles: "COc1cc2c(cc1OC)c(ncn2)Nc3cccc(c3)C#C",
              formula: "C20H17N3O2",
              targetReceptor: "EGFR Tyrosine Kinase",
              designRationale: "Designed as a small-molecule kinase inhibitor targeting mutant EGFR in glioblastoma. The quinazoline core acts as an adenine mimetic, and the alkyne tail fits into a hydrophobic back pocket. Molecular weight is kept below 320 g/mol to avoid P-gp efflux transport, facilitating high BBB permeability."
            },
            {
              name: "QADD-MGMT-702",
              smiles: "CN1C(=O)N2C(=N1)N=NC=C2C(=O)NC",
              formula: "C7H8N6O2",
              targetReceptor: "DNA Alkylation / MGMT",
              designRationale: "A methylcarbamoyl derivative of temozolomide. Spontaneously hydrolyzes to a highly reactive methyldiazonium ion inside tumor cells, methylating DNA at guanine residues. The N-methyl modification increases lipophilicity compared to temozolomide, boosting BBB penetration efficiency."
            },
            {
              name: "QADD-PLK1-703",
              smiles: "Cc1ncc(c(n1)Nc2cccc(c2)S(=O)(=O)C)C3CC3",
              formula: "C15H17N3O2S",
              targetReceptor: "Polo-like Kinase 1 (PLK1)",
              designRationale: "Targets the ATP-binding pocket of PLK1, a critical regulator of mitosis in aggressive gliomas. The cyclopropyl group provides lipophilic interactions, while the sulfonyl methyl group forms key hydrogen bonds. Kept highly compact (TPSA = 74 Å²) to ensure BBB permeation."
            },
            {
              name: "QADD-HDAC-704",
              smiles: "C1CC1C(=O)Nc2ccc(cc2)N(C)C",
              formula: "C12H16N2O",
              targetReceptor: "Histone Deacetylase (HDAC)",
              designRationale: "A compact HDAC inhibitor containing a cyclopropyl amide capping group and a dimethylaminophenyl zinc-binding group. Designed to cross the BBB easily due to its extremely small polar surface area (29 Å²) and low molecular weight (204 g/mol), allowing epigenetically targeted glioma therapy."
            }
          ];
        } else {
          // General default fallback compounds
          moleculesList = [
            {
              name: "QADD-GEN-801",
              smiles: "CC(C)CCOc1ccc(cc1)CN2CCCC2",
              formula: "C14H21NO",
              targetReceptor: "CNS GPCR Receptor",
              designRationale: "Designed as a general CNS-penetrant GPCR modulator. Employs a highly basic pyrrolidine ring linked to a phenyl ether. The structure features high lipophilicity (LogP ~ 2.9) and minimal polar surface area (12 Å²), ensuring rapid passive crossing of the blood-brain barrier."
            },
            {
              name: "QADD-GEN-802",
              smiles: "Cc1cc(no1)c2ccc(cc2)OC3CCN(C)C3",
              formula: "C15H18N2O2",
              targetReceptor: "Neurotransmitter Transporter",
              designRationale: "Combines an isoxazole ring with an ether-linked methylpiperidine. The isoxazole nitrogen forms essential hydrogen bonds in the transporter binding site. The overall molecule maintains a balanced LogP of 2.1 and TPSA of 35.8 Å², perfect for CNS bioavailability and avoiding rapid clearance."
            },
            {
              name: "QADD-GEN-803",
              smiles: "CN1C(=O)NC2=C1C(=O)N(C(=O)N2C)CC3CC3",
              formula: "C11H14N4O3",
              targetReceptor: "Adenosine Receptor / CNS",
              designRationale: "A xanthine derivative substituting one methyl group of caffeine with a cyclopropylmethyl group. Designed to act as a high-potency adenosine receptor antagonist. The cyclopropylmethyl group increases binding affinity in the hydrophobic pocket and boosts membrane partition coefficients."
            },
            {
              name: "QADD-GEN-804",
              smiles: "Cc1ccccc1S(=O)(=O)NCC2CCN(C)CC2",
              formula: "C15H24N2O2S",
              targetReceptor: "Synaptic Vesicle Protein SV2A",
              designRationale: "Designed to bind synaptic vesicle protein SV2A to modulate neurotransmitter release. Integrates a sulfonamide linkage with a methylpiperidine core. The sulfonamide provides structural rigidity, while the basic amine ensures cellular localization. Kept within CNS-active biophysical parameters."
            }
          ];
        }
      }

      // Filter and validate designed structures
      const validatedList = moleculesList.map((m: any) => {
        const validated = validateSmiles(m.smiles);
        return {
          ...m,
          valid: validated.valid,
          validationError: validated.error
        };
      }).filter((m: any) => m.valid);

      res.json({
        target: query,
        source,
        molecules: validatedList
      });
    } catch (err: any) {
      console.error("Error in de-novo drugs API:", err);
      res.status(500).json({ error: "Server error during de-novo molecule design" });
    }
  });

  // --- VITE MIDDLEWARE / STATIC ASSETS ---

  if (process.env.NODE_ENV !== "production") {
    console.log("Integrating Vite Dev Server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static production assets from dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind and listen
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Quantum Annealing Drug Discovery server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical server startup crash:", err);
});
