import React from 'react';
import { 
  ShieldCheck, 
  Activity, 
  Network, 
  Building2, 
  Stethoscope, 
  Lock, 
  Sparkles, 
  RotateCcw,
  Play,
  Pause,
  FastForward,
  Cpu
} from 'lucide-react';
import { FederatedConfig } from '../types';

interface HeaderProps {
  activeTab: 'simulator' | 'vaults' | 'predictor' | 'audit' | 'consultant';
  setActiveTab: (tab: 'simulator' | 'vaults' | 'predictor' | 'audit' | 'consultant') => void;
  config: FederatedConfig;
  onToggleRun: () => void;
  onStepRound: () => void;
  onReset: () => void;
  globalAccuracy: number;
  globalLoss: number;
  activeHospitalsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  config,
  onToggleRun,
  onStepRound,
  onReset,
  globalAccuracy,
  globalLoss,
  activeHospitalsCount,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl">
      {/* Top Banner: App Title & Security Status */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Title & Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-white font-sans">
                FedMed AI <span className="text-cyan-400 font-normal">Framework</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-cyan-950 text-cyan-300 border border-cyan-800/60 rounded-full tracking-wide">
                v2.4 SECURE
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span>Privacy-Preserving Federated Disease Prediction</span>
              <span className="text-slate-600">•</span>
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <Lock className="w-3 h-3" /> HIPAA / GDPR Zero-Data-Leak
              </span>
            </p>
          </div>
        </div>

        {/* Global FL Status Dashboard Pill */}
        <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800/80 rounded-2xl px-3.5 py-1.5 shadow-inner">
          <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Round</span>
              <span className="text-sm font-bold text-cyan-400 font-mono">
                {config.currentRound} <span className="text-xs font-normal text-slate-500">/ {config.maxRounds}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Global Val Acc</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">
                {globalAccuracy.toFixed(1)}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Connected Nodes</span>
              <span className="text-sm font-bold text-indigo-300 font-mono flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                {activeHospitalsCount}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Privacy Budget</span>
              <span className="text-sm font-bold text-amber-400 font-mono flex items-center gap-1">
                <Lock className="w-3 h-3 text-amber-400" />
                ε = {(0.04 * config.currentRound).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Controls: Step, Play, Reset */}
        <div className="flex items-center gap-2">
          <button
            onClick={onStepRound}
            disabled={config.isRunning}
            className="px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 rounded-lg border border-slate-700 transition flex items-center gap-1.5 shadow-sm active:scale-95"
            title="Execute 1 FL Training Round"
          >
            <FastForward className="w-3.5 h-3.5 text-cyan-400" />
            <span>Step Round</span>
          </button>

          <button
            onClick={onToggleRun}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg border transition flex items-center gap-1.5 shadow-md active:scale-95 ${
              config.isRunning
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 hover:bg-amber-500/30'
                : 'bg-cyan-600 text-white border-cyan-500 hover:bg-cyan-500'
            }`}
          >
            {config.isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause FL</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Auto Run</span>
              </>
            )}
          </button>

          <button
            onClick={onReset}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg border border-slate-800 transition active:scale-95"
            title="Reset Simulation"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Primary Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between border-t border-slate-800/60 overflow-x-auto no-scrollbar">
        <nav className="flex items-center space-x-1 py-1.5">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'simulator'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Network className="w-4 h-4 text-cyan-400" />
            <span>FL Topology & Simulator</span>
          </button>

          <button
            onClick={() => setActiveTab('vaults')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'vaults'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span>Hospital Data Vaults (Non-IID)</span>
          </button>

          <button
            onClick={() => setActiveTab('predictor')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'predictor'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Stethoscope className="w-4 h-4 text-indigo-400" />
            <span>Global Disease Predictor</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'audit'
                ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800/80 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Lock className="w-4 h-4 text-amber-400" />
            <span>Privacy & Security Audit</span>
          </button>

          <button
            onClick={() => setActiveTab('consultant')}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium transition flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'consultant'
                ? 'bg-gradient-to-r from-cyan-950 to-indigo-950 text-cyan-200 border border-indigo-700/60 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-300 animate-pulse" />
            <span>Gemini Clinical Assistant</span>
          </button>
        </nav>

        <div className="hidden lg:flex items-center gap-2 text-[11px] text-slate-400 font-mono py-1">
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>{config.algorithm}</span>
          <span className="text-slate-600">|</span>
          <span>DP Noise σ = {config.noiseMultiplier}</span>
        </div>
      </div>
    </header>
  );
};
