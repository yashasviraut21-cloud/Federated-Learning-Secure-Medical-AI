import React, { useState } from 'react';
import { 
  HospitalNode, 
  FederatedConfig, 
  MetricPoint, 
  AggregationAlgorithm, 
  ByzantineDefense 
} from '../types';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  AreaChart, 
  Area 
} from 'recharts';
import { 
  Building2, 
  Server, 
  Sliders, 
  ShieldAlert, 
  Lock, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  ToggleLeft, 
  ToggleRight, 
  Sparkles,
  ArrowRightLeft,
  Info
} from 'lucide-react';
import { motion } from 'motion/react';

interface SimulatorProps {
  hospitals: HospitalNode[];
  config: FederatedConfig;
  metrics: MetricPoint[];
  onConfigChange: (newConfig: Partial<FederatedConfig>) => void;
  onToggleHospital: (id: string) => void;
  onToggleByzantine: (id: string) => void;
}

export const FederatedSimulatorView: React.FC<SimulatorProps> = ({
  hospitals,
  config,
  metrics,
  onConfigChange,
  onToggleHospital,
  onToggleByzantine,
}) => {
  const [showConfigPanel, setShowConfigPanel] = useState(false);

  const activeHospitals = hospitals.filter((h) => h.isConnected);
  const latestMetric = metrics[metrics.length - 1] || { globalAccuracy: 0, globalLoss: 0, epsilonSpent: 0 };

  return (
    <div className="space-y-6">
      
      {/* Top Controls & Status Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Collaborative Federated Topology & Execution Engine
            </h2>
            <span className="px-2.5 py-0.5 text-xs font-medium bg-emerald-950 text-emerald-400 border border-emerald-800 rounded-full flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Encrypted Sync Active
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Healthcare institutions train disease risk neural networks locally on private patient cohorts. Only gradient parameters masked with Differential Privacy (DP) are transmitted to the Central Orchestrator.
          </p>
        </div>

        <div className="flex items-center gap-3 self-end md:self-auto">
          <button
            onClick={() => setShowConfigPanel(!showConfigPanel)}
            className={`px-4 py-2 text-xs font-semibold rounded-xl border transition flex items-center gap-2 shadow-md ${
              showConfigPanel
                ? 'bg-cyan-600 text-white border-cyan-500'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Sliders className="w-4 h-4 text-cyan-300" />
            <span>FL Hyperparameters & Security</span>
          </button>
        </div>
      </div>

      {/* Hyperparameter Settings Panel Drawer */}
      {showConfigPanel && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="bg-slate-900 border border-cyan-900/60 rounded-2xl p-5 shadow-2xl space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-semibold text-white">Federated Optimization & Privacy Controls</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              SecAgg: {config.securityProtocol}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
            
            {/* Aggregation Algorithm */}
            <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <label className="text-slate-300 font-medium flex items-center justify-between">
                <span>Aggregation Algorithm</span>
                <Info className="w-3.5 h-3.5 text-slate-500" title="FedAvg vs FedProx (handles Non-IID variance)" />
              </label>
              <select
                value={config.algorithm}
                onChange={(e) => onConfigChange({ algorithm: e.target.value as AggregationAlgorithm })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
              >
                <option value="FedAvg">FedAvg (McMahan et al.)</option>
                <option value="FedProx">FedProx (Non-IID Regularized)</option>
                <option value="FedOpt (FedAdam)">FedOpt (FedAdam Adaptive)</option>
                <option value="FedSVD">FedSVD (Low-Rank Gradient)</option>
              </select>
              <p className="text-[10px] text-slate-500">
                {config.algorithm === 'FedProx' ? 'Adds proximal term (μ) to stabilize non-IID clinical distributions.' : 'Standard weighted averaging based on client sample sizes.'}
              </p>
            </div>

            {/* Differential Privacy Noise Multiplier (sigma) */}
            <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-slate-300 font-medium">
                <span>DP Noise Multiplier (σ)</span>
                <span className="font-mono text-cyan-400 font-bold">{config.noiseMultiplier}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="2.0"
                step="0.1"
                value={config.noiseMultiplier}
                onChange={(e) => onConfigChange({ noiseMultiplier: parseFloat(e.target.value) })}
                className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer h-1.5"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0.1 (High Acc, Low DP)</span>
                <span>2.0 (High DP)</span>
              </div>
            </div>

            {/* Gradient Clipping Threshold (S) */}
            <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-slate-300 font-medium">
                <span>Clipping Threshold (S)</span>
                <span className="font-mono text-amber-400 font-bold">{config.clippingThreshold}</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="8.0"
                step="0.5"
                value={config.clippingThreshold}
                onChange={(e) => onConfigChange({ clippingThreshold: parseFloat(e.target.value) })}
                className="w-full accent-amber-400 bg-slate-800 rounded-lg cursor-pointer h-1.5"
              />
              <p className="text-[10px] text-slate-500">
                Bounds L2 norm of local updates prior to Gaussian noise injection.
              </p>
            </div>

            {/* Byzantine Attack Defense */}
            <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
              <label className="text-slate-300 font-medium flex items-center justify-between">
                <span>Byzantine Defense</span>
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              </label>
              <select
                value={config.byzantineDefense}
                onChange={(e) => onConfigChange({ byzantineDefense: e.target.value as ByzantineDefense })}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-cyan-500 font-sans"
              >
                <option value="Trimmed Mean">Trimmed Mean (Truncate 20% Outliers)</option>
                <option value="Krum">Krum (L2 Distance Neighborhood)</option>
                <option value="Geometric Median">Geometric Median</option>
                <option value="None (Standard Avg)">None (Vulnerable to Poisoning)</option>
              </select>
              <p className="text-[10px] text-slate-500">
                Protects central model from malicious hospital updates / poisoned labels.
              </p>
            </div>

          </div>
        </motion.div>
      )}

      {/* Network Topology Graphic & Central Orchestrator */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        
        {/* Background glow effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-500/5 blur-3xl rounded-full pointer-events-none"></div>

        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
            Live Distributed Network Architecture
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            Encrypted Weights Transmission (256-bit SecAgg)
          </span>
        </div>

        {/* Central Aggregator & Radial Hospital Network Visualizer */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          
          {/* Hospital Nodes List (Left) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Participating Institutions ({activeHospitals.length}/{hospitals.length})
            </h4>
            {hospitals.map((h) => (
              <div
                key={h.id}
                className={`p-3.5 rounded-xl border transition-all ${
                  !h.isConnected
                    ? 'bg-slate-950/40 border-slate-800/60 opacity-50'
                    : h.isByzantine
                    ? 'bg-rose-950/30 border-rose-800/80'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-lg ${h.avatarColor} flex items-center justify-center font-bold text-xs shadow-md`}>
                      {h.shortName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-white flex items-center gap-1.5">
                        {h.shortName}
                        {h.isByzantine && (
                          <span className="px-1.5 py-0.2 text-[9px] font-bold bg-rose-900 text-rose-200 border border-rose-700 rounded">
                            ROGUE ATTACK
                          </span>
                        )}
                      </h5>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {h.patientCount.toLocaleString()} Patients • {h.primarySpecialty.split(' ')[0]}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Toggle Byzantine Attack Button */}
                    <button
                      onClick={() => onToggleByzantine(h.id)}
                      className={`px-2 py-1 text-[10px] font-medium rounded border transition ${
                        h.isByzantine
                          ? 'bg-rose-800 text-white border-rose-600'
                          : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-rose-300'
                      }`}
                      title="Simulate Malicious Gradient Attack"
                    >
                      {h.isByzantine ? 'Byzantine' : 'Poison?'}
                    </button>

                    {/* Connection Toggle Button */}
                    <button
                      onClick={() => onToggleHospital(h.id)}
                      className="text-slate-400 hover:text-cyan-400 transition"
                      title={h.isConnected ? 'Disconnect Node' : 'Connect Node'}
                    >
                      {h.isConnected ? (
                        <ToggleRight className="w-6 h-6 text-cyan-400" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-slate-600" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Local Training Stats Bar */}
                {h.isConnected && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono">
                    <span className="text-slate-400">
                      Local Acc: <strong className="text-emerald-400">{h.localAccuracy}%</strong>
                    </span>
                    <span className="text-slate-400">
                      ||Δw||: <strong className="text-amber-300">{h.weightDeltaNorm}</strong>
                    </span>
                    <span className="text-slate-400">
                      DP ε: <strong className="text-cyan-300">{h.privacyEpsilonSpent}</strong>
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Central Orchestrator Hub Visual (Center Column) */}
          <div className="flex flex-col items-center justify-center p-6 bg-slate-950/90 rounded-2xl border border-cyan-900/50 shadow-inner relative my-4 lg:my-0">
            
            {/* Pulsing Central Hub Ring */}
            <div className="relative w-32 h-32 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-500/40 animate-[spin_20s_linear_infinite]"></div>
              <div className="absolute inset-2 rounded-full border border-teal-500/30"></div>
              
              <div className="w-20 h-20 bg-gradient-to-tr from-cyan-600 via-teal-500 to-indigo-600 rounded-2xl flex flex-col items-center justify-center shadow-lg shadow-cyan-500/20 text-white p-2 text-center">
                <Server className="w-7 h-7 mb-1" />
                <span className="text-[10px] font-bold tracking-tight">FedAggregator</span>
              </div>
            </div>

            <div className="mt-4 text-center space-y-1">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                Central Orchestrator
              </h4>
              <p className="text-[11px] text-slate-400">
                Algorithm: <span className="text-cyan-300 font-semibold">{config.algorithm}</span>
              </p>
              <p className="text-[11px] text-slate-400">
                Defense: <span className="text-emerald-300 font-semibold">{config.byzantineDefense}</span>
              </p>
            </div>

            {/* Zero Raw Data Guarantee Badge */}
            <div className="mt-4 px-3 py-1.5 bg-emerald-950/80 border border-emerald-800/80 rounded-xl text-emerald-300 text-[10px] font-medium flex items-center gap-1.5 shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Zero Raw Patient EHRs Leave Local Nodes</span>
            </div>
          </div>

          {/* Real-time Metric Cards (Right Column) */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Current Federated Model Benchmarks
            </h4>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Global Validation Accuracy</span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-emerald-400 font-mono">
                  {latestMetric.globalAccuracy}%
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Target: 95.0%
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-1">
                <div
                  className="bg-emerald-400 h-full transition-all duration-500"
                  style={{ width: `${Math.min(100, latestMetric.globalAccuracy)}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Global Validation Loss</span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-cyan-400 font-mono">
                  {latestMetric.globalLoss}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Cross-Entropy
                </span>
              </div>
            </div>

            <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Differential Privacy Budget Spent</span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-amber-400 font-mono flex items-center gap-1">
                  <Lock className="w-4 h-4 text-amber-400" />
                  ε = {latestMetric.epsilonSpent}
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  Limit: {config.targetEpsilon}
                </span>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Convergence & Accuracy Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Global vs Local Accuracy Convergence
            </h3>
            <span className="text-xs text-slate-400 font-mono">Rounds 1 - {config.currentRound}</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="round" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis domain={[50, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Line type="monotone" dataKey="globalAccuracy" name="Global Aggregated Model Acc (%)" stroke="#10b981" strokeWidth={3} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="avgLocalAccuracy" name="Avg Local Hospital Acc (%)" stroke="#38bdf8" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Differential Privacy Budget Spent Area Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              Differential Privacy Budget (ε) Consumption
            </h3>
            <span className="text-xs text-amber-400 font-mono">δ = {config.delta}</span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="round" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="epsilonSpent" name="Cumulative Epsilon (ε)" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
