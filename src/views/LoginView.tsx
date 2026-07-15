import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail, Lock, LogIn, ArrowLeft, AlertCircle } from "lucide-react";
import GlassCard from "../components/GlassCard";

interface LoginViewProps {
  onLogin: (email: string) => void;
  onNavigate: (view: "landing" | "register" | "dashboard") => void;
}

export default function LoginView({ onLogin, onNavigate }: LoginViewProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !email.includes("@")) {
      setError("Please enter a valid academic or professional email address.");
      return;
    }
    if (!password || password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    // Success login
    onLogin(email);
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 relative overflow-hidden">
      {/* Background Glowing Blobs */}
      <div className="absolute top-[20%] left-[20%] w-80 h-80 rounded-full bg-indigo-500/10 blur-[100px] animate-pulse-slow" />
      <div className="absolute bottom-[20%] right-[20%] w-80 h-80 rounded-full bg-purple-500/10 blur-[100px] animate-pulse-slow" style={{ animationDelay: "2.5s" }} />

      {/* Back to home anchor */}
      <button
        onClick={() => onNavigate("landing")}
        className="absolute top-6 left-6 flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors"
        id="login-back-home"
      >
        <ArrowLeft size={14} />
        <span>Back to Portal</span>
      </button>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-display font-extrabold text-white tracking-tight">Welcome Back</h2>
          <p className="text-xs text-slate-400 mt-1.5">
            Log in to access the Quantum Drug Discovery Dashboard.
          </p>
        </div>

        <GlassCard className="border-white/5 shadow-[0_0_40px_rgba(99,102,241,0.08)]">
          <form onSubmit={handleSubmit} className="space-y-5" id="login-form">
            {error && (
              <div className="flex items-center gap-2 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 animate-shake">
                <AlertCircle size={15} className="shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-400">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  placeholder="srijachoodisetti@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white"
                  id="login-email-input"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <div className="flex justify-between items-center">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-400">Password</label>
                <a href="#forgot" className="text-[10px] font-mono text-indigo-400 hover:text-indigo-300">
                  Forgot?
                </a>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full glass-input rounded-xl py-3 pl-11 pr-4 text-sm text-white"
                  id="login-password-input"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-white/10 bg-slate-900 text-indigo-500 focus:ring-0 focus:ring-offset-0"
                />
                <span>Remember Session</span>
              </label>
              <span className="text-slate-500 font-mono">B.TechCSE-2026</span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 text-white font-semibold text-sm hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-[0_4px_15px_rgba(99,102,241,0.25)]"
              id="login-submit-btn"
            >
              <LogIn size={16} />
              <span>Sign In to Terminal</span>
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500 border-t border-slate-800/60 pt-4">
            New research assistant?{" "}
            <button
              onClick={() => onNavigate("register")}
              className="text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              Create Account
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
