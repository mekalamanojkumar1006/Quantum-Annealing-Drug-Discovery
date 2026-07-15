import React from "react";
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  Cell
} from "recharts";
import { 
  ArrowLeft, 
  Atom, 
  Cpu, 
  Download, 
  Share2, 
  Scale, 
  Sparkles, 
  Dna,
  ShieldAlert,
  Beaker
} from "lucide-react";
import { jsPDF } from "jspdf";
import GlassCard from "../components/GlassCard";
import GaugeMeter from "../components/GaugeMeter";
import FingerprintGrid from "../components/FingerprintGrid";
import Molecule2DViewer from "../components/Molecule2DViewer";
import Molecule3DViewer from "../components/Molecule3DViewer";
import QuantumEnergyChart from "../components/QuantumEnergyChart";
import { PredictionRecord } from "../types";

interface ResultViewProps {
  record: PredictionRecord;
  onBack: () => void;
}

export default function ResultView({ record, onBack }: ResultViewProps) {
  const isPermeable = record.p_np === 1;

  // Model comparison bar data
  const modelData = [
    { name: "Random Forest", probability: Math.round(record.predictions.rfProb * 100), color: "#6366F1" },
    { name: "XGBoost", probability: Math.round(record.predictions.xgbProb * 100), color: "#8B5CF6" },
    { name: "LightGBM", probability: Math.round(record.predictions.lgbmProb * 100), color: "#06B6D4" },
    { name: "Ensemble Avg", probability: Math.round(record.predictions.ensembleProb * 100), color: "#22C55E" },
  ];

  // Quantum Trajectory data
  const energyData = record.quantumPath && record.quantumPath.length > 0
    ? record.quantumPath
    : [];

  // High-fidelity PDF generation utility using jsPDF
  const handleDownloadPDF = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    
    // Design system constants
    const primaryColor = [15, 23, 42]; // dark slate #0f172a
    const accentColor = [99, 102, 241]; // indigo #6366f1
    const successColor = [16, 185, 129]; // emerald #10b981
    const dangerColor = [239, 68, 68]; // red #ef4444
    const warningColor = [245, 158, 11]; // amber #f59e0b
    const lightGrey = [248, 250, 252]; // light slate #f8fafc
    const borderGrey = [226, 232, 240]; // slate-200
    const textDark = [51, 65, 85]; // slate-700
    const textMuted = [100, 116, 139]; // slate-500

    // Helper to draw a section title
    const drawSectionTitle = (title: string, y: number) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(title, 15, y);
      // Draw an elegant line beneath it
      doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
      doc.setLineWidth(0.4);
      doc.line(15, y + 2, 195, y + 2);
    };

    // --- PAGE 1 ---
    
    // 1. Header Banner
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 24, "F");
    
    // Title Left
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text("QUANTUM DRUG DISCOVERY SYSTEM  |  QADD LABS", 15, 10);
    
    // Subtitle
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(203, 213, 225); // slate-300
    doc.text("LEAD COMPILATION & PASSIVE TRANSPORT QUANTUM OPTIMIZATION REPORT", 15, 15);
    
    // Confidential Badge & ID
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(239, 68, 68); // light red
    doc.text("CONFIDENTIAL", 165, 10);
    
    doc.setFont("courier", "bold");
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text(`ID: ${record.id.toUpperCase()}`, 165, 15);
    
    // 2. Candidate Identity Header (Y = 32)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(record.name, 15, 36);
    
    // Status Badge
    const badgeText = isPermeable ? "BBB PERMEABLE (CNS+)" : "BBB EXCLUDED (CNS-)";
    const badgeColor = isPermeable ? successColor : dangerColor;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    const badgeWidth = doc.getTextWidth(badgeText) + 6;
    
    doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.rect(15, 41, badgeWidth, 6, "F");
    
    doc.setTextColor(255, 255, 255);
    doc.text(badgeText, 18, 45.2);
    
    // Formula and Timestamp
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`Formula: ${record.formula}`, 15, 52);
    
    doc.setFont("helvetica", "italic");
    doc.setFontSize(7.5);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    const dateStr = new Date(record.timestamp).toLocaleString();
    doc.text(`Compiled: ${dateStr}`, 145, 52);
    
    // SMILES (Y = 56)
    doc.setFont("courier", "normal");
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    const smilesText = `SMILES: ${record.smiles}`;
    const smilesLines = doc.splitTextToSize(smilesText, 180);
    doc.text(smilesLines, 15, 58);
    
    // 3. Score Metric Columns (Y = 66)
    // Box 1: BBB Transport Probability
    doc.setFillColor(lightGrey[0], lightGrey[1], lightGrey[2]);
    doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
    doc.setLineWidth(0.3);
    doc.rect(15, 68, 56, 25, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text("BBB PERMEABILITY PROBABILITY", 18, 73);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(badgeColor[0], badgeColor[1], badgeColor[2]);
    doc.text(`${(record.probability * 100).toFixed(1)}%`, 18, 83);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`ML Confidence: ${Math.round(record.confidence * 100)}%`, 18, 89);
    
    // Box 2: Quantum Minimum Energy
    doc.setFillColor(lightGrey[0], lightGrey[1], lightGrey[2]);
    doc.rect(77, 68, 56, 25, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text("QUANTUM GROUND STATE", 80, 73);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text(`E = ${record.quantumScore} eV`, 80, 83);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`Optimization Score: ${record.optimizationScore}`, 80, 89);
    
    // Box 3: Safety / Risk Level
    doc.setFillColor(lightGrey[0], lightGrey[1], lightGrey[2]);
    doc.rect(139, 68, 56, 25, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text("SAFETY PROFILE RATING", 142, 73);
    
    const riskColor = record.riskLevel === "High" ? dangerColor : record.riskLevel === "Medium" ? warningColor : successColor;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(15);
    doc.setTextColor(riskColor[0], riskColor[1], riskColor[2]);
    doc.text(record.riskLevel, 142, 83);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`Status: Active Validation`, 142, 89);
    
    // 4. Biophysical Insights Section (Y = 100)
    drawSectionTitle("BIOPHYSICAL CHEMISTRY HIGHLIGHTS", 102);
    
    // Insights Box (Y = 107 to 134)
    doc.setFillColor(243, 244, 246); // subtle light-indigo/grey tint
    doc.setDrawColor(224, 231, 255); // very light indigo border
    doc.setLineWidth(0.4);
    doc.rect(15, 107, 180, 24, "FD");
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85); // slate-700
    const insightText = record.aiExplanation || "No automated biophysical analysis provided for this chemical family.";
    const insightLines = doc.splitTextToSize(insightText, 172);
    doc.text(insightLines, 19, 112.5, { baseline: "top" });
    
    // 5. Physical Properties Table (Y = 138)
    drawSectionTitle("PHYSICAL CHARACTERIZATION & DRUG-LIKENESS", 139);
    
    // Draw table header
    const tableY = 145;
    doc.setFillColor(30, 41, 59); // slate-800
    doc.rect(15, tableY, 180, 7, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("PHYSICAL COMPLIANCE PARAMETER", 18, tableY + 4.8);
    doc.text("VALUE", 90, tableY + 4.8);
    doc.text("CNS BOUND LIMITS", 130, tableY + 4.8);
    doc.text("COMPLIANCE", 168, tableY + 4.8);
    
    // Table Rows
    const properties = [
      { name: "Molecular Weight (MW)", value: `${record.features.mw} g/mol`, bound: "< 400 g/mol", ok: record.features.mw < 400 },
      { name: "Lipophilicity (LogP)", value: String(record.features.logP), bound: "1.5 - 4.0", ok: record.features.logP >= 1.5 && record.features.logP <= 4.0 },
      { name: "Polar Surface Area (TPSA)", value: `${record.features.tpsa} A^2`, bound: "< 80 A^2", ok: record.features.tpsa < 80 },
      { name: "H-Bond Donors (HBD)", value: String(record.features.hbd), bound: "<= 1", ok: record.features.hbd <= 1 },
      { name: "H-Bond Acceptors (HBA)", value: String(record.features.hba), bound: "<= 5", ok: record.features.hba <= 5 },
      { name: "Rotatable Bonds (rotB)", value: String(record.features.rotB || 0), bound: "<= 8", ok: (record.features.rotB || 0) <= 8 }
    ];
    
    properties.forEach((prop, idx) => {
      const rowY = tableY + 7 + (idx * 11);
      
      // Zebra striping
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252); // slate-50
        doc.rect(15, rowY, 180, 11, "F");
      }
      
      // Draw row bottom border
      doc.setDrawColor(241, 245, 249); // slate-100
      doc.setLineWidth(0.3);
      doc.line(15, rowY + 11, 195, rowY + 11);
      
      // Draw values
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42); // slate-900
      doc.text(prop.name, 18, rowY + 7);
      
      doc.setFont("courier", "bold");
      doc.text(prop.value, 90, rowY + 7);
      doc.setFont("helvetica", "normal");
      doc.text(prop.bound, 130, rowY + 7);
      
      // Compliance tag
      const compText = prop.ok ? "OPTIMAL" : "LIMITING";
      const compColor = prop.ok ? successColor : warningColor;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(compColor[0], compColor[1], compColor[2]);
      doc.text(compText, 168, rowY + 7);
    });
    
    // Page 1 Footer
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text("QUANTUM DRUG DISCOVERY SYSTEM  •  TECHNICAL CANDIDATE EVALUATION", 15, 287);
    doc.text("PAGE 1 of 2", 175, 287);


    // --- PAGE 2 ---
    doc.addPage();
    
    // 1. Thin Header Banner (to match Page 1 brand)
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, 210, 14, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(255, 255, 255);
    doc.text("QUANTUM DRUG DISCOVERY SYSTEM  |  DIAGNOSTICS & CORE SIMULATIONS", 15, 9);
    doc.text(`CANDIDATE: ${record.name.toUpperCase()}`, 150, 9);
    
    // 2. Ensemble Breakdown Section (Y = 22)
    drawSectionTitle("I. MULTI-MODEL CLASSIFIER COMPARISONS (ENSEMBLE BREAKDOWN)", 22);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text("Confidence level predictions extracted from individual models within the ensemble machine learning core:", 15, 30);
    
    // Horizontal bars
    const barStartX = 55;
    const barMaxLen = 100;
    
    modelData.forEach((model, idx) => {
      const itemY = 36 + (idx * 13);
      
      // Label
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text(model.name, 15, itemY + 5.5);
      
      // Background bar
      doc.setFillColor(241, 245, 249); // light slate-100
      doc.rect(barStartX, itemY, barMaxLen, 7, "F");
      
      // Active fill bar
      const parsedColor = model.color === "#6366F1" ? accentColor : model.color === "#8B5CF6" ? [139, 92, 246] : model.color === "#06B6D4" ? [6, 182, 212] : successColor;
      const activeWidth = (model.probability / 100) * barMaxLen;
      doc.setFillColor(parsedColor[0], parsedColor[1], parsedColor[2]);
      doc.rect(barStartX, itemY, activeWidth, 7, "F");
      
      // Value text
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(`${model.probability}%`, barStartX + barMaxLen + 5, itemY + 5.2);
    });
    
    // 3. Morgan Chemical Vector / Fingerprint Matrix (Y = 98)
    drawSectionTitle("II. MORGAN CHEMICAL VECTOR (16-BIT STRUCTURAL HASH)", 98);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text("Active structural sub-groups within circular radii circular molecular representations:", 15, 106);
    
    // Draw 4x4 matrix grid of structural hashes
    const gridStartX = 15;
    const gridStartY = 112;
    const boxSize = 7;
    const boxGap = 3.5;
    
    const fp = record.features.fingerprint || [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const bitIdx = r * 4 + c;
        const bitVal = fp[bitIdx] || 0;
        const boxX = gridStartX + c * (boxSize + boxGap);
        const boxY = gridStartY + r * (boxSize + boxGap);
        
        if (bitVal === 1) {
          doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
          doc.rect(boxX, boxY, boxSize, boxSize, "F");
        } else {
          doc.setFillColor(255, 255, 255);
          doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
          doc.setLineWidth(0.4);
          doc.rect(boxX, boxY, boxSize, boxSize, "FD");
        }
      }
    }
    
    // Fingerprint parameters info panel
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("Fingerprint Parameters:", 65, 116);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text("• Radius: 2 (Morgan circular fingerprints)", 65, 122);
    doc.text("• Total Descriptor Length: 1024-bits circular projection", 65, 128);
    doc.text(`• Active bits in sampled segment: ${fp.slice(0, 16).filter(b => b === 1).length} of 16 bits`, 65, 134);
    doc.text("• Multi-attribute chemical structure mapping calculated via RDKit.", 65, 140);
    
    // 4. Quantum Annealing Descent Pathway (Y = 160)
    if (energyData.length > 0) {
      drawSectionTitle("III. QUANTUM ANNEALING HAMILTONIAN DESCENT TRAJECTORY", 158);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      doc.text("Eigenvalue Hamiltonian minimization trajectory evaluated under thermal-quantum tunneling regimes:", 15, 166);
      
      // Draw line-drawn vector graph
      const graphWidth = 115;
      const graphHeight = 42;
      const graphX = 15;
      const graphY = 173;
      
      const energies = energyData.map(d => d.energy);
      const minE = Math.min(...energies);
      const maxE = Math.max(...energies);
      const rangeE = maxE - minE === 0 ? 1 : maxE - minE;
      
      // Draw axes
      doc.setDrawColor(15, 23, 42); // dark slate
      doc.setLineWidth(0.5);
      doc.line(graphX, graphY, graphX, graphY + graphHeight); // Y-axis
      doc.line(graphX, graphY + graphHeight, graphX + graphWidth, graphY + graphHeight); // X-axis
      
      // Ticks and labels
      doc.setFont("helvetica", "normal");
      doc.setFontSize(6);
      doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
      
      doc.text(`${maxE.toFixed(1)} eV`, graphX - 10, graphY + 2);
      doc.text(`${minE.toFixed(1)} eV`, graphX - 10, graphY + graphHeight);
      
      const maxStep = energyData.length;
      doc.text("Step 1", graphX, graphY + graphHeight + 3.5);
      doc.text(`Step ${maxStep}`, graphX + graphWidth - 10, graphY + graphHeight + 3.5);
      
      // Plot connection lines
      doc.setDrawColor(accentColor[0], accentColor[1], accentColor[2]); // Purple
      doc.setLineWidth(0.8);
      
      let lastX = 0;
      let lastY = 0;
      
      energyData.forEach((pt, idx) => {
        const px = graphX + (idx / (energyData.length - 1)) * graphWidth;
        const py = graphY + graphHeight - ((pt.energy - minE) / rangeE) * graphHeight;
        
        if (idx > 0) {
          doc.line(lastX, lastY, px, py);
        }
        
        doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
        doc.circle(px, py, 0.5, "F");
        
        lastX = px;
        lastY = py;
      });
      
      // Stats card right of the graph
      doc.setFillColor(lightGrey[0], lightGrey[1], lightGrey[2]);
      doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
      doc.setLineWidth(0.3);
      doc.rect(142, 173, 53, 42, "FD");
      
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("Optimization Results:", 145, 179);
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(textDark[0], textDark[1], textDark[2]);
      doc.text(`• Total Steps: ${maxStep}`, 145, 185);
      doc.text(`• Start Energy: ${maxE.toFixed(2)} eV`, 145, 191);
      doc.text(`• Ground Energy: ${minE.toFixed(2)} eV`, 145, 197);
      doc.text(`• SQA Schedule: Geometric`, 145, 203);
      
      doc.setFont("helvetica", "bold");
      doc.setTextColor(successColor[0], successColor[1], successColor[2]);
      doc.text("MINIMIZATION COMPLETED", 145, 210);
    }
    
    // Sign-off signature fields
    const signY = 240;
    doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
    doc.setLineWidth(0.4);
    doc.line(15, signY, 80, signY);
    doc.line(130, signY, 195, signY);
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text("QUANTUM OPTIMIZATION LEAD", 15, signY + 4);
    doc.text("CHIEF CLINICAL SCIENTIST", 130, signY + 4);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.5);
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text("QADD Algorithmic Optimization Division", 15, signY + 8);
    doc.text("Biomedical Evaluation Committee", 130, signY + 8);
    
    // Page 2 Footer
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text("QUANTUM DRUG DISCOVERY SYSTEM  •  TECHNICAL CANDIDATE EVALUATION", 15, 287);
    doc.text("PAGE 2 of 2", 175, 287);
    
    // Save PDF
    const fileName = `${record.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_evaluation_report.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="space-y-8 text-left animate-fade-in print:bg-slate-950 print:text-white">
      {/* Navigation and actions bar */}
      <div className="flex justify-between items-center print:hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
          id="result-back-btn"
        >
          <ArrowLeft size={14} />
          <span>Return to Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadPDF}
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-white/10 hover:border-white/20 hover:bg-white/5 text-slate-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer"
            id="result-pdf-btn"
          >
            <Download size={13} />
            <span>Download Report (PDF)</span>
          </button>
        </div>
      </div>

      {/* Main Title segment */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Beaker size={16} className="text-indigo-400" />
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Lead Candidate Profile</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-extrabold text-white flex items-center gap-3">
            <span>{record.name}</span>
            <span className={`text-xs px-2.5 py-0.5 rounded-full font-sans font-bold ${
              isPermeable 
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_12px_rgba(34,197,94,0.15)]" 
                : "bg-red-500/10 text-red-400 border border-red-500/20"
            }`}>
              {isPermeable ? "BBB PERMEABLE (CNS+)" : "BBB EXCLUDED (CNS-)"}
            </span>
          </h1>
          <p className="text-xs font-mono text-slate-400 mt-1 truncate max-w-lg">
            SMILES: <span className="text-slate-200">{record.smiles}</span>
          </p>
        </div>
        <div className="text-left md:text-right font-mono text-[10px] text-slate-500 shrink-0">
          <p>CHEMISTRY CORE V1.0</p>
          <p className="mt-0.5">COMPILED: {new Date(record.timestamp).toLocaleString()}</p>
        </div>
      </div>

      {/* Layout Split: Left Gauge and Descriptors, Right Charts */}
      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* Left: Gauge and Lipinski Descriptors */}
        <div className="lg:col-span-4 space-y-6">
          <GlassCard>
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800/60 pb-2 mb-4">
              BBB Penetration Score
            </h3>
            <GaugeMeter probability={record.probability} />
            <div className="grid grid-cols-2 gap-3 text-center border-t border-slate-800/50 pt-4 mt-2">
              <div className="p-2 bg-slate-950/40 rounded-xl">
                <span className="text-[9px] font-mono text-slate-500 uppercase">ML Confidence</span>
                <span className="text-sm font-bold font-mono text-slate-200 block mt-0.5">
                  {Math.round(record.confidence * 100)}%
                </span>
              </div>
              <div className="p-2 bg-slate-950/40 rounded-xl">
                <span className="text-[9px] font-mono text-slate-500 uppercase">Safety Profile</span>
                <span className={`text-sm font-bold font-mono block mt-0.5 ${
                  record.riskLevel === "High" ? "text-red-400" : record.riskLevel === "Medium" ? "text-amber-400" : "text-emerald-400"
                }`}>
                  {record.riskLevel}
                </span>
              </div>
            </div>
          </GlassCard>

          {/* Estimated Toxicity/Safety Risk Constraint Card */}
          <GlassCard className={`text-left border-l-4 ${
            record.riskLevel === "High" 
              ? "border-l-red-500/50 bg-red-950/5" 
              : record.riskLevel === "Medium" 
                ? "border-l-amber-500/50 bg-amber-950/5" 
                : "border-l-emerald-500/50 bg-emerald-950/5"
          }`}>
            <div className="flex flex-col gap-1">
              <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
                Estimated Toxicity/Safety Risk Constraint
              </span>
              <span className={`text-sm font-bold font-mono ${
                record.riskLevel === "High" ? "text-red-400" : record.riskLevel === "Medium" ? "text-amber-400" : "text-emerald-400"
              }`}>
                {record.riskLevel} Risk
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed mt-2">
              Designating candidate risk profiles feeds directly into the Quantum Hamiltonian Ising biases (h_i), penalizing high risk factors to maximize candidate safety margins.
            </p>
          </GlassCard>

          {/* Molecular Features Grid */}
          <GlassCard className="text-left">
            <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 border-b border-slate-800/60 pb-2 mb-4">
              Physical Properties
            </h3>
            <div className="space-y-3.5">
              {[
                { name: "Molecular Weight", value: `${record.features.mw} g/mol`, bound: "< 400", ok: record.features.mw < 400 },
                { name: "Lipophilicity (LogP)", value: record.features.logP, bound: "1.5 - 4.0", ok: record.features.logP >= 1.5 && record.features.logP <= 4.0 },
                { name: "Polar Surface (TPSA)", value: `${record.features.tpsa} Å²`, bound: "< 80", ok: record.features.tpsa < 80 },
                { name: "H-Bond Donors (HBD)", value: record.features.hbd, bound: "<= 1", ok: record.features.hbd <= 1 },
                { name: "H-Bond Acceptors (HBA)", value: record.features.hba, bound: "<= 5", ok: record.features.hba <= 5 },
                { name: "Rotatable Bonds", value: record.features.rotB, bound: "<= 8", ok: record.features.rotB <= 8 }
              ].map((f, i) => (
                <div key={i} className="flex justify-between items-center text-xs">
                  <div>
                    <span className="text-slate-300 font-medium">{f.name}</span>
                    <span className="text-[10px] font-mono text-slate-500 block">Bound: {f.bound}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold font-mono text-slate-200">{f.value}</span>
                    <span className={`text-[9px] font-mono font-bold block ${f.ok ? "text-emerald-400" : "text-amber-400"}`}>
                      {f.ok ? "OPTIMAL" : "LIMITING"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right: ML Comparison, Fingerprint, Quantum Decay */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* AI Insights reading box */}
          <GlassCard className="border-indigo-500/10 bg-indigo-950/10 shadow-[0_0_25px_rgba(99,102,241,0.05)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-transparent blur-xl pointer-events-none" />
            <div className="flex items-center gap-2 mb-2 border-b border-indigo-500/10 pb-2">
              <Sparkles size={16} className="text-indigo-400 animate-pulse" />
              <h4 className="text-xs font-display font-semibold text-indigo-300">Biophysical Chemistry Insights</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed font-sans font-light select-text">
              {record.aiExplanation}
            </p>
          </GlassCard>

          {/* Molecular Detail Interactive Viewers */}
          <div className="grid xl:grid-cols-2 gap-6">
            <Molecule2DViewer smiles={record.smiles} moleculeName={record.name} />
            <Molecule3DViewer smiles={record.smiles} moleculeName={record.name} />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Classifier Model comparison */}
            <GlassCard>
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3 border-b border-slate-800/50 pb-2 flex items-center justify-between">
                <span>Model Comparisons</span>
                <span className="text-[9px] text-indigo-400 uppercase font-bold">Ensemble breakdown</span>
              </h3>
              <div className="h-[150px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelData} layout="vertical" margin={{ top: 5, right: 10, bottom: 5, left: -25 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.01)" />
                    <XAxis type="number" domain={[0, 100]} stroke="rgba(255,255,255,0.2)" fontSize={9} />
                    <YAxis type="category" dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={9} width={90} />
                    <RechartsTooltip formatter={(val) => [`${val}%`, "Probability"]} wrapperStyle={{ fontSize: 10 }} />
                    <Bar dataKey="probability" radius={[0, 4, 4, 0]}>
                      {modelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </GlassCard>

            {/* Chemical Vector Grid */}
            <GlassCard>
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3 border-b border-slate-800/50 pb-2 flex items-center justify-between">
                <span>Morgan Chemical Vector</span>
                <span className="text-[9px] text-cyan-400 uppercase font-bold">16-Bit Structural Hash</span>
              </h3>
              <FingerprintGrid fingerprint={record.features.fingerprint} />
            </GlassCard>
          </div>

          {/* SQA Thermal & Tunneling Descent Graph */}
          {energyData.length > 0 && (
            <QuantumEnergyChart data={energyData} finalEnergy={record.quantumScore} />
          )}

        </div>
      </div>
    </div>
  );
}
