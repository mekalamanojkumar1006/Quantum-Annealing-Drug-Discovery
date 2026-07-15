import React, { useState } from "react";
import { motion } from "motion/react";
import { User, Mail, Lock, UserPlus, ArrowLeft, AlertCircle } from "lucide-react";
import GlassCard from "../components/GlassCard";

interface RegisterViewProps {
  onRegister: (email: string) => void;
  onNavigate: (view: "landing" | "login") => void;
}

export default function RegisterView({ onRegister, onNavigate }: RegisterViewProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Please provide your full legal name for academic logging.");
      return;
    }
    if (!email || !email.includes("@")) {
      setError("Please provide a valid research/academic email address.");
      return;
    }
    if (password.length < 6) {
      setError("Your secure password must be at least 6 characters in length.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The password confirmation does not match original password.");
      return;
    }

    // Register success (simulated)
    onRegister(email);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 relative overflow-hidden">
      {/* Background Glowing Blobs */}
      <div className="absolute top-[20%] left-[25%] w-80 h-80 rounded-full bg-cyan-500/10 blur-[100px] animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[25%] w-80 h-80 rounded-full bg-purple-500/10 blur-[100px] animate-pulse-slow" style={{ animationDelay: "2s" }} />

      {/* Back to Portal link */}
      <button
        onClick={() => onNavigate("landing")}
        className="absolute top-6 left-6 flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
        id="register-back-portal"
      >
        <ArrowLeft size={14} />
        <span>Back to Portal</span>
      </button>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-display font-extrabold text-white tracking-tight">Register Terminal</h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Create your researcher credentials to join the screening laboratory.
          </p>
        </div>

        <GlassCard className="border-white/5 shadow-[0_0_40px_rgba(6,182,212,0.06)]">
          <form onSubmit={handleSubmit} className="space-y-4" id="register-form">
            {error && (
              <div className="flex items-center gap-2 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400">
                <AlertCircle size={15} className="shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400">Researcher Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Srija Choodisetti"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white"
                  id="register-name-input"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400">Academic Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  placeholder="srijachoodisetti@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white"
                  id="register-email-input"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400">Secure Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white"
                  id="register-password-input"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400">Confirm Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white"
                  id="register-confirm-input"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 mt-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 text-white font-semibold text-sm hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(6,182,212,0.2)]"
              id="register-submit-btn"
            >
              <UserPlus size={16} />
              <span>Create Access Key</span>
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500 border-t border-slate-800/60 pt-4">
            Already have an active key?{" "}
            <button
              onClick={() => onNavigate("login")}
              className="text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Sign In
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
