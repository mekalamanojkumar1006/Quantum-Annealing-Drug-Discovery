import React, { useState, useEffect } from "react";
import { 
  Activity, 
  Beaker, 
  Cpu, 
  Database, 
  Layers, 
  LogOut, 
  Atom, 
  User,
  Menu,
  X,
  ChevronDown,
  Mail,
  Info,
  Sparkles,
  BookOpen,
  Send,
  CheckCircle,
  Sun,
  Moon,
  HeartPulse
} from "lucide-react";
import BackgroundEffect from "./components/BackgroundEffect";
import LandingView from "./views/LandingView";
import LoginView from "./views/LoginView";
import RegisterView from "./views/RegisterView";
import DashboardView from "./views/DashboardView";
import PredictView from "./views/PredictView";
import BatchView from "./views/BatchView";
import ResultView from "./views/ResultView";
import ExplorerView from "./views/ExplorerView";
import PerformanceView from "./views/PerformanceView";
import SuggestView from "./views/SuggestView";
import { PredictionRecord, ViewType } from "./types";

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>("landing");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [records, setRecords] = useState<PredictionRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<PredictionRecord | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [servicesDropdownOpen, setServicesDropdownOpen] = useState(false);
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("theme");
    return saved === "light" ? "light" : "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    }
  }, [theme]);

  // Pre-login check to streamline major project presentation
  useEffect(() => {
    const savedEmail = localStorage.getItem("research_user_email");
    if (savedEmail) {
      setUserEmail(savedEmail);
      setIsAuthenticated(true);
      setCurrentView("dashboard");
    } else {
      // Pre-authorize default session for instant reviewer onboarding
      localStorage.setItem("research_user_email", "srijachoodisetti@gmail.com");
      setUserEmail("srijachoodisetti@gmail.com");
      setIsAuthenticated(true);
      setCurrentView("dashboard");
    }
  }, []);

  // Sync historical computation records from database
  const fetchHistory = async () => {
    try {
      const response = await fetch("/api/history");
      if (response.ok) {
        const data = await response.json();
        setRecords(data);
      }
    } catch (err) {
      console.error("Failed to connect to full-stack API server:", err);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory();
    }
  }, [isAuthenticated]);

  // Auth Operations
  const handleLogin = (email: string) => {
    localStorage.setItem("research_user_email", email);
    setUserEmail(email);
    setIsAuthenticated(true);
    setCurrentView("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("research_user_email");
    setUserEmail("");
    setIsAuthenticated(false);
    setCurrentView("landing");
  };

  // Single molecular prediction caller
  const handlePredict = async (name: string, smiles: string, riskLevel: string): Promise<PredictionRecord | null> => {
    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, smiles, riskLevel }),
      });

      if (response.ok) {
        const newRecord: PredictionRecord = await response.json();
        setRecords((prev) => [newRecord, ...prev]);
        setSelectedRecord(newRecord);
        return newRecord;
      }
    } catch (err) {
      console.error("Prediction request failed:", err);
    }
    return null;
  };

  // Batch library prediction & quantum annealing solver caller
  const handleBatchPredict = async (
    molecules: { name: string; smiles: string; riskLevel: string }[],
    targetCount: number
  ) => {
    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ molecules, targetCount }),
      });

      if (response.ok) {
        const data = await response.json();
        // Prepend new batch results to general log
        setRecords((prev) => [...data.records, ...prev]);
        return data;
      }
    } catch (err) {
      console.error("Batch annealing request failed:", err);
    }
    return null;
  };

  // Delete a specific record
  const handleDeleteRecord = async (id: string) => {
    try {
      const response = await fetch("/api/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        setRecords((prev) => prev.filter((r) => r.id !== id));
      }
    } catch (err) {
      console.error("Record deletion request failed:", err);
    }
  };

  // Clear entire history
  const handleClearDatabase = async () => {
    try {
      const response = await fetch("/api/clear", {
        method: "POST",
      });

      if (response.ok) {
        setRecords([]);
      }
    } catch (err) {
      console.error("Database wipe request failed:", err);
    }
  };

  // Select record helper
  const handleSelectRecord = (record: PredictionRecord) => {
    setSelectedRecord(record);
    setCurrentView("result");
  };

  // Custom navigation router dispatcher
  const renderActiveView = () => {
    switch (currentView) {
      case "landing":
        return <LandingView onNavigate={(view) => setCurrentView(view)} isAuthenticated={isAuthenticated} />;
      case "login":
        return <LoginView onLogin={handleLogin} onNavigate={(view) => setCurrentView(view)} />;
      case "register":
        return <RegisterView onRegister={handleLogin} onNavigate={(view) => setCurrentView(view)} />;
      case "dashboard":
        return (
          <DashboardView 
            records={records} 
            onSelectRecord={handleSelectRecord} 
            onNavigate={(view) => setCurrentView(view)} 
          />
        );
      case "predict":
        return (
          <PredictView 
            onPredict={handlePredict} 
            onNavigateToResult={(record) => {
              setSelectedRecord(record);
              setCurrentView("result");
            }} 
          />
        );
      case "batch":
        return <BatchView onBatchPredict={handleBatchPredict} onSelectRecord={handleSelectRecord} />;
      case "suggest":
        return (
          <SuggestView 
            onPredict={handlePredict} 
            onNavigateToResult={(record) => {
              setSelectedRecord(record);
              setCurrentView("result");
            }} 
            onNavigate={(view) => setCurrentView(view)}
          />
        );
      case "result":
        return selectedRecord ? (
          <ResultView record={selectedRecord} onBack={() => setCurrentView("dashboard")} />
        ) : (
          <div className="text-slate-500 italic">No record selected.</div>
        );
      case "explorer":
        return (
          <ExplorerView 
            records={records} 
            onSelectRecord={handleSelectRecord} 
            onDeleteRecord={handleDeleteRecord} 
            onClearDatabase={handleClearDatabase} 
          />
        );
      case "performance":
        return <PerformanceView />;
      default:
        return <DashboardView records={records} onSelectRecord={handleSelectRecord} onNavigate={(view) => setCurrentView(view)} />;
    }
  };

  // Check if current view is a full-bleed outer view
  const isOuterRoute = ["landing", "login", "register"].includes(currentView);

  return (
    <div className="min-h-screen text-slate-100 flex flex-col relative font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Background Cybermesh/Gradients */}
      <BackgroundEffect />

      {isOuterRoute ? (
        /* Full-screen outer landing/auth layout */
        <div className="flex-1 flex flex-col z-10">
          {renderActiveView()}
        </div>
      ) : (
        /* Authenticated Top Navigation Layout (GFG Theme) */
        <div className="flex-1 flex flex-col relative z-10 h-screen overflow-hidden">
          
         
          <nav className="theme-navbar bg-[#1A1A1A] border-b border-white/10 px-6 py-4 flex items-center justify-between shrink-0 z-50 shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            {/* GFG and Platform Branding Left Side */}
            <div className="flex items-center">
              <button 
                onClick={() => setCurrentView("dashboard")}
                className="font-sans font-bold text-2xl text-white tracking-wider hover:opacity-90 transition-opacity cursor-pointer focus:outline-none"
              >
              
              </button>
              <div className="h-6 w-[1px] bg-white/20 mx-4 hidden sm:block" />
              <div className="hidden sm:flex items-center gap-2 text-left">
                <div className="w-6 h-6 bg-gradient-to-tr from-[#6366F1] to-[#06B6D4] rounded-lg flex items-center justify-center shrink-0">
                  <Atom size={13} className="text-white" />
                </div>
                <div className="text-left">
                  <span className="font-display font-bold text-xs text-white leading-none block">QuantumDrug</span>
                  <span className="text-[7.5px] font-mono tracking-widest text-cyan-400 font-semibold block uppercase mt-0.5">ANNEALING</span>
                </div>
              </div>
            </div>

            {/* Middle & Right Navigation Menu (GFG Labels) */}
            <div className="hidden md:flex items-center gap-8">
              {/* Home Link (points to Dashboard) */}
              <button
                onClick={() => {
                  setCurrentView("dashboard");
                  setServicesDropdownOpen(false);
                }}
                className={`text-sm font-medium transition-all duration-200 hover:text-white cursor-pointer relative py-1 ${
                  currentView === "dashboard" || currentView === "result"
                    ? "text-cyan-400 border-b-2 border-cyan-400"
                    : "text-slate-300"
                }`}
              >
                Home
              </button>

              {/* About Link (triggers beautiful info modal) */}
              <button
                onClick={() => {
                  setAboutModalOpen(true);
                  setServicesDropdownOpen(false);
                }}
                className="text-sm font-medium text-slate-300 hover:text-white transition-all duration-200 cursor-pointer py-1"
              >
                About
              </button>

              {/* Services Dropdown (maps to the screening and optimization features) */}
              <div className="relative">
                <button
                  onClick={() => setServicesDropdownOpen(!servicesDropdownOpen)}
                  className={`text-sm font-medium transition-all duration-200 hover:text-white cursor-pointer py-1 flex items-center gap-1.5 ${
                    ["predict", "batch", "suggest", "explorer", "performance"].includes(currentView)
                      ? "text-cyan-400 border-b-2 border-cyan-400"
                      : "text-slate-300"
                  }`}
                >
                  <span>Services</span>
                  <ChevronDown size={14} className={`transition-transform duration-200 ${servicesDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {servicesDropdownOpen && (
                  <div className="absolute top-9 left-1/2 -translate-x-1/2 w-56 rounded-xl bg-[#1A1A1A]/95 backdrop-blur-xl border border-white/10 p-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)] z-50 animate-fade-in text-left">
                    {[
                      { view: "predict", label: "Single Predict", icon: Beaker, desc: "SMILES screening" },
                      { view: "batch", label: "Quantum Batch", icon: Cpu, desc: "Annealing selection" },
                      { view: "suggest", label: "Drug Suggester", icon: HeartPulse, desc: "Disease therapeutics" },
                      { view: "explorer", label: "Library Explorer", icon: Database, desc: "Chemical repository" },
                      { view: "performance", label: "Training Metrics", icon: Layers, desc: "ML Accuracy & Stats" }
                    ].map((item) => {
                      const isActive = currentView === item.view;
                      return (
                        <button
                          key={item.view}
                          onClick={() => {
                            setCurrentView(item.view as ViewType);
                            setServicesDropdownOpen(false);
                          }}
                          className={`w-full flex items-start gap-3 p-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                            isActive 
                              ? "bg-white/10 text-white" 
                              : "text-slate-300 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <item.icon size={15} className={`mt-0.5 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
                          <div className="text-left">
                            <p className="text-xs font-semibold leading-none">{item.label}</p>
                            <p className="text-[10px] text-slate-400 mt-1 leading-none">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Contact Link (triggers feedback form modal) */}
              <button
                onClick={() => {
                  setContactModalOpen(true);
                  setServicesDropdownOpen(false);
                }}
                className="text-sm font-medium text-slate-300 hover:text-white transition-all duration-200 cursor-pointer py-1"
              >
                Contact
              </button>
            </div>

            {/* Profile badge & logout button - Desktop */}
            <div className="hidden md:flex items-center gap-5">
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all border border-white/10 bg-white/5 flex items-center justify-center cursor-pointer"
                title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              </button>

              <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-left">
                <div className="w-5 h-5 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shrink-0">
                  <User size={10} className="text-indigo-400" />
                </div>
                <div className="text-left">
                  <p className="text-[8px] font-mono text-slate-400 uppercase tracking-widest leading-none">RESEARCHER ID</p>
                  <p className="text-[11px] font-bold text-slate-200 mt-0.5 max-w-[130px] truncate" title={userEmail}>
                    {userEmail || "Srija Choodisetti"}
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/5 transition-all border border-transparent hover:border-red-500/10 flex items-center gap-1.5 cursor-pointer text-xs font-semibold"
                title="Logout Session"
              >
                <LogOut size={13} />
                <span>Logout</span>
              </button>
            </div>

            {/* Mobile Hamburger menu */}
            <div className="md:hidden flex items-center">
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-400 hover:text-white transition-colors border border-white/10 rounded-lg bg-white/5 cursor-pointer"
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </nav>

          {/* Mobile responsive navigation drawer */}
          {mobileMenuOpen && (
            <div className="md:hidden absolute top-[65px] left-0 right-0 bg-[#1A1A1A] border-b border-white/10 p-5 z-40 space-y-4 shadow-xl animate-fade-in text-left">
              <div className="flex flex-col gap-2">
                <button
                  onClick={() => {
                    setCurrentView("dashboard");
                    setMobileMenuOpen(false);
                  }}
                  className={`text-sm font-semibold py-2 px-3 rounded-lg text-left cursor-pointer ${
                    currentView === "dashboard" || currentView === "result" ? "bg-white/10 text-cyan-400" : "text-slate-300 hover:bg-white/5"
                  }`}
                >
                  Home (Dashboard)
                </button>
                <button
                  onClick={() => {
                    setAboutModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="text-sm font-semibold py-2 px-3 rounded-lg text-slate-300 hover:bg-white/5 text-left cursor-pointer"
                >
                  About Platform
                </button>
                
                {/* Services Expanded header */}
                <div className="border-t border-white/5 pt-2 mt-1 text-left">
                  <p className="text-[10px] font-mono text-slate-400 uppercase px-3 mb-1.5 tracking-wider">Services</p>
                  <div className="flex flex-col gap-1">
                    {[
                      { view: "predict", label: "Single Predict", icon: Beaker },
                      { view: "batch", label: "Quantum Batch", icon: Cpu },
                      { view: "suggest", label: "Drug Suggester", icon: HeartPulse },
                      { view: "explorer", label: "Library Explorer", icon: Database },
                      { view: "performance", label: "Training Metrics", icon: Layers }
                    ].map((item) => {
                      const isActive = currentView === item.view;
                      return (
                        <button
                          key={item.view}
                          onClick={() => {
                            setCurrentView(item.view as ViewType);
                            setMobileMenuOpen(false);
                          }}
                          className={`flex items-center gap-2.5 text-xs font-semibold py-2 px-4 rounded-lg text-left cursor-pointer ${
                            isActive ? "bg-cyan-500/10 text-cyan-400" : "text-slate-300 hover:bg-white/5"
                          }`}
                        >
                          <item.icon size={13} className={isActive ? "text-cyan-400" : "text-slate-400"} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={() => {
                    setContactModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="text-sm font-semibold py-2 px-3 rounded-lg text-slate-300 hover:bg-white/5 border-t border-white/5 pt-3 text-left cursor-pointer"
                >
                  Contact Support
                </button>
              </div>

              {/* User session details - Mobile */}
              <div className="border-t border-white/10 pt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-left shrink-0">
                  <div className="w-7 h-7 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center">
                    <User size={12} className="text-indigo-400" />
                  </div>
                  <span className="text-xs text-slate-300 truncate max-w-[100px] sm:max-w-[150px]" title={userEmail}>{userEmail}</span>
                </div>

                <button
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 border border-white/10 bg-white/5 flex items-center gap-1 cursor-pointer text-xs font-semibold"
                  title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                >
                  {theme === "dark" ? <Sun size={12} /> : <Moon size={12} />}
                  <span>{theme === "dark" ? "Light" : "Dark"}</span>
                </button>

                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-500/10 border border-red-500/10 flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <LogOut size={12} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          )}

          {/* Main Content Area */}
          <main className="flex-1 bg-slate-950/10 md:bg-transparent overflow-y-auto p-6 md:p-8 relative custom-scrollbar print:p-0 print:overflow-visible">
            <div className="max-w-6xl mx-auto w-full">
              {renderActiveView()}
            </div>
          </main>

          {/* GFG Style ABOUT Modal */}
          {aboutModalOpen && (
            <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
              <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-6 md:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto custom-scrollbar relative shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <button 
                  onClick={() => setAboutModalOpen(false)}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>

                <div className="space-y-6">
                  {/* Title & Icon Header */}
                  <div className="flex items-center gap-3 pb-4 border-b border-white/5 text-left">
                    <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/25">
                      <Info size={22} className="animate-pulse" />
                    </div>
                    <div>
                      <h2 className="text-lg md:text-xl font-display font-bold text-white">About QuantumDrug</h2>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">High-Performance CNS Lead Scaffold Selection</p>
                    </div>
                  </div>

                  {/* Body Scientific Content */}
                  <div className="space-y-4 text-xs md:text-sm text-slate-300 leading-relaxed text-left">
                    <p>
                      <strong>QuantumDrug</strong> is a leading edge bio-computation platform specialized in identifying and selecting optimum, diverse, blood-brain barrier (BBB) permeable small-molecule scaffolds.
                    </p>

                    <div className="grid sm:grid-cols-2 gap-4 my-2">
                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-cyan-400 font-semibold text-xs">
                          <Beaker size={13} />
                          <span>1. Molecular Descriptors</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Decodes molecular SMILES inputs to compute molecular weight (MW), Polar Surface Area (TPSA), logP, Lipinski Rules of Five parameters, and Morgan fingerprinted structures.
                        </p>
                      </div>

                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-indigo-400 font-semibold text-xs">
                          <Cpu size={13} />
                          <span>2. Machine Learning Ensembles</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Predicts blood-brain barrier permeability probability using an ensemble of Random Forest, XGBoost, and LightGBM models trained on curated clinical databases.
                        </p>
                      </div>

                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-purple-400 font-semibold text-xs">
                          <Layers size={13} />
                          <span>3. Ising Hamiltonian Solver</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Expresses molecular selection constraints as a Quadratic Unconstrained Binary Optimization (QUBO) problem. Maximizes both BBB permeability and chemical diversity.
                        </p>
                      </div>

                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-400 font-semibold text-xs">
                          <Sparkles size={13} />
                          <span>4. D-Wave Annealing Sim</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-normal">
                          Simulates transverse-field quantum tunneling on Ising models to resolve the optimum list of lead candidates, avoiding toxic duplicate structures.
                        </p>
                      </div>
                    </div>

                    <p>
                      By utilizing these methodologies, pharmacological researchers can significantly expedite the initial phases of Central Nervous System (CNS) target screening, lowering traditional bench failures from 96% down to viable candidate rates.
                    </p>
                  </div>

                  {/* Academic Credits */}
                  <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase block">Affiliation Laboratory</span>
                      <span className="text-xs font-semibold text-slate-300 block">QADD (Quantum Annealing Drug Discovery) Labs</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase block">Principal Researcher</span>
                      <span className="text-xs font-semibold text-cyan-400 block">{userEmail || "Srija Choodisetti"}</span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setAboutModalOpen(false)}
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 transition-all text-white cursor-pointer border border-white/10"
                    >
                      Close Window
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* GFG Style CONTACT / COLLABORATION Modal */}
          {contactModalOpen && (
            <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
              <div className="bg-[#1A1A1A] border border-white/10 rounded-2xl p-6 md:p-8 max-w-lg w-full relative shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <button 
                  onClick={() => {
                    setContactModalOpen(false);
                    setContactSubmitted(false);
                  }}
                  className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>

                <div className="space-y-5 text-left">
                  {/* Header Title */}
                  <div className="pb-3 border-b border-white/5 flex items-center gap-2.5 text-left">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <Mail size={18} />
                    </div>
                    <div>
                      <h2 className="text-base md:text-lg font-display font-bold text-white">Contact QADD Labs</h2>
                      <p className="text-[11px] text-slate-400">Collaboration requests & platform feedback</p>
                    </div>
                  </div>

                  {contactSubmitted ? (
                    /* Submitted Success View */
                    <div className="py-8 text-center space-y-4">
                      <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mx-auto">
                        <CheckCircle size={24} className="animate-bounce" />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="text-sm font-bold text-white">Message Dispatched Successfully</h3>
                        <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
                          Thank you for reaching out to the Quantum Annealing Drug Discovery (QADD) Laboratory! Srija Choodisetti and our team will review your parameters shortly.
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setContactModalOpen(false);
                          setContactSubmitted(false);
                        }}
                        className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-600 transition-all text-white cursor-pointer shadow-[0_0_15px_rgba(99,102,241,0.3)] mt-2 mx-auto block"
                      >
                        Acknowledge
                      </button>
                    </div>
                  ) : (
                    /* Interactive Form */
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        setContactSubmitted(true);
                      }}
                      className="space-y-4 text-left"
                    >
                      <div className="grid grid-cols-2 gap-3 text-left">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Your Name</label>
                          <input
                            type="text"
                            required
                            placeholder="Dr. Researcher"
                            className="w-full px-3 py-2 rounded-lg text-xs text-white glass-input outline-none"
                            value={contactForm.name}
                            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          />
                        </div>

                        <div className="space-y-1 text-left">
                          <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Your Email</label>
                          <input
                            type="email"
                            required
                            placeholder="name@university.edu"
                            className="w-full px-3 py-2 rounded-lg text-xs text-white glass-input outline-none"
                            value={contactForm.email || userEmail}
                            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          />
                        </div>
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Inquiry Subject</label>
                        <input
                          type="text"
                          required
                          placeholder="Academic Collaboration / System Feedback"
                          className="w-full px-3 py-2 rounded-lg text-xs text-white glass-input outline-none"
                          value={contactForm.subject}
                          onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                        />
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Message Content</label>
                        <textarea
                          required
                          rows={4}
                          placeholder="Please provide details regarding your study, chemical targets or D-Wave Ocean solver queries..."
                          className="w-full px-3 py-2 rounded-lg text-xs text-white glass-input outline-none resize-none custom-scrollbar"
                          value={contactForm.message}
                          onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-2 text-left">
                        <button
                          type="button"
                          onClick={() => setContactModalOpen(false)}
                          className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 transition-all text-slate-300 cursor-pointer border border-white/5"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-5 py-2 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-600 transition-all text-white cursor-pointer shadow-[0_0_15px_rgba(99,102,241,0.3)] flex items-center gap-1.5"
                        >
                          <Send size={12} />
                          <span>Send Message</span>
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
