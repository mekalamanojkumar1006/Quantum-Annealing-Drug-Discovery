# Technical Project Plan: Quantum Annealing for Drug Discovery (QADD)

## 1. Project Overview

### 1.1 Executive Summary & Problem Statement
In the classical pharmaceutical pipeline, the identification of viable drug candidates is a notorious bottleneck. Screening millions of chemical scaffolds for multi-attribute suitability—specifically blood-brain barrier permeability (BBBP), binding affinity, physical stability, and non-toxicity—leads to an exponential explosion of the search space. Traditional methods rely on high-throughput screening (HTS) and brute-force classical virtual screening, which are either prohibitively expensive or fail to evaluate complex, multi-objective trade-offs dynamically.

The **Quantum Annealing for Drug Discovery (QADD)** project addresses this bottleneck by reformulating lead compound selection as a combinatorial optimization problem. Our aim is to develop a hybrid machine learning and quantum-inspired optimization pipeline to identify, rank, and select the most diverse and high-performing blood-brain barrier (BBB) penetrating drug candidates.

### 1.2 Why Quantum Annealing?
Drug selection is fundamentally a multi-objective optimization problem with a high degree of structural correlation. If we select multiple candidates that are structurally similar (high Tanimoto similarity), we risk downstream trial failures across the entire batch if that specific scaffold family exhibits unforeseen toxicity. Therefore, we must select a subset of compounds that:
1. Maximize individual efficacy scores (predicted BBB permeability and safety profiles).
2. Minimize mutual structural similarity (to maintain library diversity and distribute clinical risk).

Mathematically, this dual objective can be modeled as a **Quadratic Unconstrained Binary Optimization (QUBO)** problem. Classical algorithms (like greedy search or genetic algorithms) struggle to traverse the rugged, high-dimensional energy landscapes of complex QUBO models without getting trapped in local minima. 

**Quantum Annealing** (and its classical analog, **Simulated Annealing/Simulated Quantum Annealing**) is uniquely suited for this use case because it utilizes quantum tunneling to pass through high energy barriers rather than climbing over them. This allows the system to find the global minimum—the optimal subset of diverse, high-performing drug candidates—with superior scaling and speed.

---

## 2. Phase-by-Phase Implementation Plan

```
┌────────────────────────────────────────────────────────────────────────┐
│ PHASE 1: Data Acquisition, Cleaning & Curation                          │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ PHASE 2: Molecular Feature Extraction & Ensemble Predictor Calibration │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ PHASE 3: QUBO Formulation & Quantum/Simulated Annealing Core Engine   │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ PHASE 4: Ranking & Score Optimization System                           │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ PHASE 5: Web Dashboard Development & Dynamic Interactive Workflow      │
└───────────────────────────────────┬────────────────────────────────────┘
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│ PHASE 6: Integration, Validation & Deployment                          │
└────────────────────────────────────────────────────────────────────────┘
```

### Phase 1: Data Acquisition, Cleaning & Curation
*   **Objectives**: Collect, clean, and standardize blood-brain barrier permeability (BBBP) and molecular property datasets.
*   **Deliverables**:
    *   Unified, standardized CSV dataset containing SMILES strings, experimentally validated BBBP labels (permeable/non-permeable), and reference molecular weights.
    *   Automated cleaning pipeline (removing invalid SMILES, salts, and neutralizing charges via RDKit).
*   **Dependencies**: Installation of chemical informatics libraries (RDKit).
*   **Success Criteria**: Zero invalid SMILES strings in the curated dataset; balanced class distribution across training and validation sets.

### Phase 2: Molecular Feature Extraction & Ensemble Predictor Calibration
*   **Objectives**: Featurize compounds and train predictive machine learning models to estimate BBBP probability, LogP, and other physical properties.
*   **Deliverables**:
    *   Feature extraction module producing 1024-bit Morgan Fingerprints, Lipinski parameters (MW, LogP, HBD, HBA), and Topological Polar Surface Area (TPSA).
    *   Calibrated Ensemble ML Classifier (combining XGBoost, LightGBM, and Random Forest) outputting a continuous probability score ($P_{BBB}$) for each molecule.
*   **Dependencies**: Standardized dataset from Phase 1.
*   **Success Criteria**: Ensemble classifier achieves a ROC-AUC score of $\ge 0.92$ on the hold-out validation set.

### Phase 3: QUBO Formulation & Quantum/Simulated Annealing Core Engine
*   **Objectives**: Formulate the multi-objective selection problem into a mathematical Hamiltonian and write the solvers.
*   **Deliverables**:
    *   QUBO compiler that translates a batch of candidate molecules, their ML prediction probabilities, and their pairwise Tanimoto structural similarities into a QUBO coupling matrix.
    *   Dual-solver framework: A local simulated annealing (SA) engine and a D-Wave API connector wrapper for physical quantum annealing (QA).
*   **Dependencies**: Predictive models from Phase 2; access to D-Wave Leap Ocean SDK.
*   **Success Criteria**: Mathematical formulation validated with zero energy constraint violations; SA solver matches exact brute-force solutions on small test batches ($N \le 12$).

### Phase 4: Ranking & Score Optimization System
*   **Objectives**: Post-process quantum annealing outputs to produce ranked lists of candidate drugs based on physical properties, safety parameters, and quantum-optimized structural diversity.
*   **Deliverables**:
    *   Ranking algorithm sorting candidates by a composite "Quantum Score" representing the trade-off between ML-predicted permeability and physical diversity.
    *   Lipinski rule-of-five compliance filter module.
*   **Dependencies**: Annealing core from Phase 3.
*   **Success Criteria**: Selected subset exhibits a $>35\%$ reduction in average Tanimoto similarity compared to a top-N greedy selection, while maintaining average BBBP probability $>85\%$.

### Phase 5: Web Dashboard Development & Dynamic Interactive Workflow
*   **Objectives**: Construct a modern React interface allowing pharmaceutical researchers to upload molecules, run predictions, execute simulated/quantum annealing, and analyze results.
*   **Deliverables**:
    *   Single-SMILES predictor view and Batch CSV upload/parsing component.
    *   Interactive data visualization suite: Recharts-based scatter plots (LogP vs. TPSA), confusion matrices, and loss convergence curves.
    *   Molecular structural rendering component (or clean visual schematics representing molecular graphs).
*   **Dependencies**: Compiled predictions and ranking APIs/logic.
*   **Success Criteria**: Sub-second loading and rendering times; fully responsive layout matching the "Geometric Balance" design system.

### Phase 6: Integration, Validation & Deployment
*   **Objectives**: Conduct end-to-end pipeline validation, package the full-stack application, and deploy.
*   **Deliverables**:
    *   Express back-end serving as an API proxy for the machine learning models and annealing solver, hosting Vite static assets.
    *   Docker container configuration and deployment script for Cloud Run.
*   **Dependencies**: Completion of all previous phases.
*   **Success Criteria**: 100% test coverage on core math engines; continuous integration pipelines building successfully; live production URL active and responsive.

---

## 3. Technical Architecture

The system utilizes a modular, full-stack, server-side validated architecture designed to run on containerized Cloud Run environments. Below is the block flow diagram:

```
[ Researcher Web Browser ]  <--- (HTTPS / JSON API) ---> [ Node.js/Express Server (Port 3000) ]
                                                                      │
      ┌───────────────────────────────────────────────────────────────┴──────────────────────────────┐
      ▼                                                                                              ▼
[ ML Predictor / Feature Module ]                                                      [ Optimization Core Engine ]
  ├─ SMILES Standardizer (RDKit)                                                         ├─ Simulated Annealing Solver
  ├─ Morgan Fingerprint (1024-bit)                                                       ├─ D-Wave Ocean API Connector
  └─ Ensemble Model (XGBoost/LightGBM)                                                   └─ QUBO Formulation Compiler
```

### 3.1 Data Pipeline and Feature Engineering Module
*   **Input**: SMILES representations uploaded via CSV or manually entered.
*   **Standardization**: RDKit processes SMILES into canonical SMILES.
*   **Fingerprinting**: Compounds are converted into dense binary arrays representing Morgan circular fingerprints (radius=2, 1024-bits). Pairwise Tanimoto similarity is calculated as:
    $$T(A, B) = \frac{|A \cap B|}{|A \cup B|}$$
*   **Descriptors**: Classic Lipinski descriptors are calculated on the fly: Molecular Weight (MW), LogP, Hydrogen Bond Donors (HBD), Hydrogen Bond Acceptors (HBA), and Topological Polar Surface Area (TPSA).

### 3.2 Machine Learning Classifier
*   An ensemble classifier predicts the probability of Blood-Brain Barrier Penetration ($P_{BBB} \in [0, 1]$).
*   The model runs server-side, protecting model weights and preventing browser bottlenecks when evaluating large batch uploads.

### 3.3 Optimization Core Layer
The optimizer compiles selected candidates into a Quadratic Unconstrained Binary Optimization (QUBO) problem.
*   **Why Simulated Annealing (SA) / Simulated Quantum Annealing (SQA) in production?**
    As a web-deployed Proof-of-Concept, physical QPU access (D-Wave) has cold-start constraints, pricing boundaries, and API limits. SQA and SA execute directly on the server host with minimal latency, serving as highly performant quantum-inspired models, while a background adapter allows routing to an actual D-Wave quantum annealer via token configuration.

### 3.4 Ranking and Scoring Layer
The system maps the binary spin output vector $x \in \{0, 1\}^N$ returned by the annealing solver. Elements with $x_i = 1$ represent the curated candidate subset. The dashboard displays these assets ranked by their individual composite scores:
$$\text{Composite Score}_i = w_1 \cdot P_{BBB, i} + w_2 \cdot (1 - \text{Normalized Tanimoto Penalty}_i)$$

---

## 4. Data and Algorithm Details

### 4.1 Molecular Datasets
The project uses curated datasets containing experimental BBB permeability measurements.
*   **BBBP Dataset (MoleculeNet)**: Converted to canonical SMILES, containing over 2,000 clinically evaluated compounds with binary classification labels (1 for permeable, 0 for non-permeable).
*   **Synthetic Drug-Like Libraries**: Supplemental decoy libraries used to test the scale-up and optimization limits of the QUBO solver.

### 4.2 Extracted Features
For each molecule, we generate:
1.  **Chemical Structure Fingerprint**: 1024-bit binary hash.
2.  **Molecular Weight (MW)**: Crucial indicator of size ($\le 500$ Da is preferred for BBB permeation).
3.  **LogP (Partition Coefficient)**: Measures lipophilicity (optimal range: $1.0 \text{ to } 3.0$ for CNS penetration).
4.  **Topological Polar Surface Area (TPSA)**: Measures polar atom surface ($\le 90 \text{ \AA}^2$ is typical for BBB permeability).

### 4.3 QUBO Mathematical Formulation
We aim to select a subset of $k$ molecules from a pool of $N$ candidates. We define binary decision variables $x_i \in \{0, 1\}$ for each candidate molecule $i$, where:
*   $x_i = 1$ if molecule $i$ is selected.
*   $x_i = 0$ if molecule $i$ is excluded.

We formulate the cost function (Hamiltonian) to minimize:
$$H(x) = -A \sum_{i=1}^{N} P_{BBB, i} \cdot x_i + B \sum_{i=1}^{N} \sum_{j > i}^{N} T(i, j) \cdot x_i \cdot x_j + C \left( \sum_{i=1}^{N} x_i - K \right)^2$$

Where:
*   **Objective 1 (Linear Term)**: $-A \sum P_{BBB, i} \cdot x_i$ drives the selection of molecules with high individual prediction probabilities.
*   **Objective 2 (Quadratic Coupling)**: $B \sum \sum T(i, j) \cdot x_i \cdot x_j$ penalizes selecting pairs of molecules with high Tanimoto structural similarity ($T(i, j)$), ensuring chemical diversity.
*   **Constraint 3 (Penalty Term)**: $C (\sum x_i - K)^2$ enforces selecting exactly $K$ candidates from the pool.

By adjusting weights $A$, $B$, and $C$, researchers can fine-tune the optimization trade-off between raw efficacy, diversity, and cardinality.

---

## 5. Web Dashboard Specification

The user interface is designed under the **Geometric Balance** design system—offering a highly structured, visual-first workspace for scientists:

```
┌──────────────────────────────────────────────────────────────────────┐
│  [Q] QuantumDrug   [Dashboard] [Single Predict] [Batch Optimizer]    │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌──────────────────────────────┐  ┌──────────────────────────────┐  │
│  │   Candidate Selection Pool   │  │   Live Annealing Dynamics    │  │
│  │                              │  │                              │  │
│  │  [SMILES] C1=CC=C(C=C1)S...  │  │  Energy Loss Convergence     │  │
│  │  [LogP]   2.45               │  │  \                           │  │
│  │  [TPSA]   45.2               │  │   \__                        │  │
│  │                              │  │      \______                 │  │
│  │  [RUN SIMULATED ANNEALING]   │  │              \_______        │  │
│  └──────────────────────────────┘  └──────────────────────────────┘  │
│                                                                      │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │                       Optimized Results Table                  │  │
│  └────────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────┘
```

### 5.1 Interactive Workflows
1.  **The Exploratory Phase**: The researcher enters single SMILES strings to inspect physical descriptors, Lipinski compliance, and the machine learning probability score.
2.  **The Batch & Compilation Phase**: The researcher uploads a CSV of up to hundreds of compounds. The backend standardizes and runs quick inference across all candidates.
3.  **The Optimization Phase**: The researcher configures the target candidate subset count ($K$) and similarity penalty weight ($B$), then clicks **"Run Annealing"**.
4.  **Results Curation**: The dashboard displays the optimal subset of diverse, high-performing molecules side-by-side with excluded elements. An interactive 2D LogP vs TPSA scatter plot highlights the selected set, visually showing the structural spread.

---

## 6. Resource Requirements

### 6.1 Talent and Skills
*   **Quantum Software Developer**: Formulates and optimizes the QUBO models; handles API interfaces for D-Wave Ocean / Simulated Annealing packages.
*   **Bioinformatics / ML Engineer**: Builds the RDKit pipelines, featurizes molecules, trains the XGBoost/Ensemble models, and calibrates prediction outputs.
*   **Full-Stack UI Developer**: Builds the React visual dashboard, interactive charts, and manages state machines.

### 6.2 Tech Stack & Frameworks
*   **Chemical Informatics**: `rdkit-pypi` (Python/WASM) or server-side API integration.
*   **Quantum Core**: `dwave-ocean-sdk` (for physical QPUs) or customized high-speed `SimulatedAnnealing` TypeScript / Python libraries.
*   **Machine Learning**: `scikit-learn`, `xgboost`, `lightgbm`.
*   **Web Dashboard**: React 18 with Vite, Tailwind CSS (for modern UI styling), Lucide-React (icons), and Recharts (data visualizations).

### 6.3 Infrastructure
*   **Hosting**: Cloud Run (serverless containers scaling automatically).
*   **Databases**: Firestore (for holding user run history, uploaded molecule records, and project templates).

---

## 7. Timeline and Milestones

| Milestone | Phase | Target Duration | Key Decision / Go-NoGo Checkpoint |
| :--- | :--- | :--- | :--- |
| **M1: Data Readiness** | Phase 1 | Weeks 1–2 | **Go-NoGo**: Are invalid SMILES filtered, and is there a sufficient balance of class labels to avoid bias? |
| **M2: Model Calibration** | Phase 2 | Weeks 3–4 | **Go-NoGo**: Does the ML Ensemble reach $\ge 0.90$ ROC-AUC? If not, investigate alternative hyperparameter sets. |
| **M3: Mathematical Verification** | Phase 3 | Weeks 5–6 | **Go-NoGo**: Does the simulated annealing solver match exact mathematical solutions on low-scale trial pools? |
| **M4: Core Optimization Integration**| Phase 4 | Weeks 7–8 | **Go-NoGo**: Does the selected subset maintain high BBB penetrability averages while reducing Tanimoto similarity by $\ge 30\%$? |
| **M5: Dashboard Usability** | Phase 5 | Weeks 9–10 | **Go-NoGo**: Are all visual charts correctly synchronized with the backend optimization API, running in $<2.5$ seconds? |
| **M6: Final Release & Handover** | Phase 6 | Weeks 11–12| **Go-NoGo**: Deploy container onto cloud environment, confirm end-to-end telemetry and validation passes. |

---

## 8. Risks and Mitigation

### 8.1 Technical Risks
*   **Risk**: *The Rugged Landscape Problem*. For huge batches, the optimization landscape may lead the Simulated Annealing engine to settle in poor local minima, causing inconsistent results.
    *   **Mitigation**: Implement a multi-start parallel tempering strategy where multiple annealing processes run concurrently at different initial temperatures.
*   **Risk**: *RDKit Browser Integration Constraints*. Running complex RDKit standardizations client-side inside the browser can cause significant frame-rate lag or download size issues.
    *   **Mitigation**: Process all SMILES strings and calculate Morgan Fingerprints on the backend server, keeping the frontend lightweight and focused solely on visualization.

### 8.2 Practical and Adoption Risks
*   **Risk**: *Lack of trust in "Black Box" predictions*. Researchers may be reluctant to adopt candidate molecules selected by a simulated annealing model if they don't understand why they were chosen.
    *   **Mitigation**: Include visual explanations in the dashboard, such as highlighting matching functional groups of the molecule that led to high permeability predictions and showing structural similarity clusters in the scatter plots.
*   **Risk**: *Access to physical quantum hardware*. D-Wave API queues can be slow during peak periods.
    *   **Mitigation**: Rely on highly optimized server-side Simulated Annealing by default, with an optional toggle to push runs to D-Wave QPUs when absolute verification is needed.
