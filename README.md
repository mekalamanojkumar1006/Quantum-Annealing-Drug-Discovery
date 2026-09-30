# Quantum Annealing for Drug Discovery (QADD)
### A Hybrid Machine Learning and Quantum-Inspired Optimization Platform


PUBLIC LINK :- https://quantum-annealing-drug-discovery.onrender.com
TEAM M.MANOJ KUMAR,CH.S.C.S.S.SRIJA
COLLAGE CENTURION UNIVERSITY 

Quantum Annealing for Drug Discovery (QADD) is a cutting-edge hybrid platform designed to accelerate drug candidate identification, verify blood-brain barrier (BBB) permeability, and optimize candidate selections using quantum-inspired Quadratic Unconstrained Binary Optimization (QUBO) algorithms.

This repository serves as a B.Tech final-year project showcase, integrating advanced machine learning classifiers (Random Forest, XGBoost, LightGBM) with state-of-the-art physics-inspired annealing to solve the challenging high-dimensional optimization problems of early-stage pharmaceutical discovery.

---

## 🚀 Key Capabilities & Features

*   **BBB Permeability Prediction:** Utilizing ML ensembles to classify and predict whether potential therapeutics can safely cross the blood-brain barrier (BBB) to target neurological diseases.
*   **Biophysical Feature Extraction:** Rapid calculation of critical descriptors like Molecular Weight (MW), Topological Polar Surface Area (TPSA), Lipophilicity ($\log P$), and Hydrogen Bond Donors/Acceptors.
*   **QUBO Candidate Optimization:** Formulation of molecular candidates as binary decision variables, optimizing both individual fitness scores and overall chemical diversity.
*   **Simulated Quantum Annealing:** Finding global minima for candidate configurations using quantum-inspired algorithms, guaranteeing high-diversity drug pipelines.
*   **Dual-Interactive Dashboards:** Clear visualizations of screening results, scatter plots ($\log P$ vs. TPSA), fitness curves, side-by-side molecular comparisons, and batch generation interfaces.

---

## 📂 Project Structure

```text
├── backend/            # Python Flask backend and ML/RDKit pipeline
├── data/               # Persistent storage (e.g. history.json, fallback datasets)
├── server/             # TypeScript backend helper modules (uploads, fallback db)
├── src/                # Front-end React codebases
│   ├── components/     # Reusable glassmorphic UI elements and viewers
│   └── views/          # Platform dashboards (Explorer, Suggest, Predict, Batch)
├── assets/             # Static assets, diagrams, and medical illustration assets
├── server.ts           # Main Express server serving as a secure API Gateway
├── metadata.json       # Applet metadata configuration
├── package.json        # Node.js dependencies and scripts
└── README.md           # Project documentation and guide
```

---

## 🛠️ Installation & Setup

### Prerequisites
*   **Node.js** (v18 or higher)
*   **Python** (v3.8 or higher)
*   **pip** (Python package manager)

### Step 1: Install Node.js Dependencies
Install all required UI and orchestration packages:
```bash
npm install
```

### Step 2: Install Python Dependencies
Install the required machine learning, biophysical calculation, and optimization libraries:
```bash
pip install -r requirements.txt
```
*Or install individual packages manually:*
```bash
pip install flask rdkit scikit-learn numpy
```

---

## 💻 Running the Application

### Development Mode (Full Stack)

To run the application in a local development environment, start both the Node.js API Gateway and the Python flask server:

#### Terminal 1: Start the Node.js Express Gateway (with Vite Middleware)
```bash
npm run dev
```
This runs the primary gateway on [http://localhost:3000](http://localhost:3000) with hot-module loading.

#### Terminal 2: Start the Python Flask Server
```bash
cd backend
python app.py
```
This runs the analytical ML pipeline and Simulated Annealing engine on [http://localhost:5000](http://localhost:5000).

---

### Production Build & Run

#### Compile the complete static package:
```bash
npm run build
```

#### Start the production server:
```bash
npm start
```
This runs the production bundle served on [http://localhost:3000](http://localhost:3000).

---

## ⚙️ Environment Variables

Create a `.env` file in the root directory to match your port configuration:
```env
VITE_API_URL=http://localhost:3000
PYTHON_FLASK_PORT=5000
```

---

## 📊 B.Tech Final-Year Project Presentation Outline (9-Slide Structure)

This platform includes a structured final review presentation layout designed with an AI & Healthcare theme utilizing high-end Glassmorphic components. Below is the blueprint of the slides implemented:

### 🎬 Slide 1: Title
*   **Title:** Quantum Annealing for Drug Discovery (QADD): A Hybrid Machine Learning and Quantum-Inspired Optimization Platform
*   **Details:** Presentation structure highlighting Team Members, Project Guide, Department, and Academic Year.
*   **Visual Background:** Abstract molecular lattices and quantum state diagrams.

### 🧠 Slide 2: Introduction & Problem Statement
*   **Focus:** Exploring the clinical bottleneck of CNS drugs crossing the Blood-Brain Barrier (BBB).
*   **Problem:** Traditional discovery pipelines take 10–12 years and cost billions, with low clinical success rates.
*   **Solution:** Introduction of Machine Learning and QUBO optimization for fast discovery and safety screening.

### 🎯 Slide 3: Aim & Objectives
*   **Aim:** Develop a hybrid ML & Quantum-Inspired system to screen BBB-permeable ligands and optimize the diversity of the candidate pool.
*   **Objectives:**
    1. Verify Blood-Brain Barrier Permeability.
    2. Extract physical and molecular features on-the-fly.
    3. Formulate a Quadratic Unconstrained Binary Optimization (QUBO) matrix.
    4. Run simulated quantum annealing to avoid candidate redundancy.

### 📐 Slide 4: System Architecture
*   **Flowchart:**
    $$\text{SMILES Dataset Input} \longrightarrow \text{Feature Extraction (RDKit)} \longrightarrow \text{ML Ensemble Prediction} \longrightarrow \text{QUBO Matrix Formulation} \longrightarrow \text{Simulated Quantum Annealing} \longrightarrow \text{Optimized Drug Candidates} \longrightarrow \text{Interactive Dashboards}$$

### 💻 Slide 5: Technologies Used
*   **Frontend:** React.js, Tailwind CSS, Lucide Icons, Recharts & Plotly.
*   **Backend:** TypeScript Node/Express Gateway, Python Flask, RDKit, NumPy.
*   **Machine Learning:** Scikit-Learn (Random Forest), XGBoost, LightGBM Ensembles.
*   **Quantum-Inspired Optimization:** Custom Simulated Annealing solvers and QUBO formulations.

### 🔄 Slide 6: Working Process
*   **Timeline:**
    1. **Data Ingest:** Secure CSV upload or manual SMILES string query.
    2. **Profiling:** Extraction of Mw, TPSA, logP, HBD, and HBA.
    3. **Ensemble Assessment:** Run multi-model probability checks for BBB.
    4. **Optimization:** Calculate covariance and form fitness functions.
    5. **Annealing Simulation:** Perform thermal cooling cycles.
    6. **Selection:** Showcase highest-scoring, lowest-correlation lead candidates.

### 📈 Slide 7: Results & Advantages
*   **Results:** Live evaluation of candidates, difference analysis charts, scatter distributions, and convergence curves.
*   **Advantages:** Order-of-magnitude reductions in compound screening costs, elimination of manual filtering errors, and optimized pipeline chemical diversity.

### 🔮 Slide 8: Applications & Future Scope
*   **Applications:** Fast-track therapy generation for Alzheimer's, Parkinson's, and therapeutic modeling for neurodegenerative diseases.
*   **Future Scope:** Direct integration with D-Wave physical hardware, generative deep-learning (GANs/Diffusion) for de-novo molecules, and Explainable AI (XAI) feature importance reporting.

### 🏁 Slide 9: Conclusion
*   **Takeaway:** Combining Machine Learning classification with Quantum-inspired optimization represents a viable, high-performance hybrid workflow that minimizes early-stage pharmaceutical discovery timelines.
*   **Ending:** Thank You & Q&A.

---

## 🎨 System Design & Aesthetics

The interface is built to represent the intersection of physics and medicine:
*   **Cosmic Tech Theme:** Rich deep-indigo and space-slate background layouts.
*   **Glassmorphic UI:** Smooth translucent card overlays with fine borders and neon-teal glowing elements.
*   **Responsive Control:** Desktop-first density adjustments with fluid layouts and high-performance canvas visualizers.
