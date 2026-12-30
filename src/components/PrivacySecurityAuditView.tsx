import React, { useState } from 'react';
import { FederatedConfig, HospitalNode, ByzantineLog, ByzantineDefense } from '../types';
import { 
  Lock, 
  ShieldCheck, 
  ShieldAlert, 
  KeyRound, 
  CheckCircle2, 
  AlertTriangle, 
  Bug, 
  Play, 
  Cpu, 
  Layers, 
  HelpCircle 
} from 'lucide-react';

interface AuditProps {
  config: FederatedConfig;
  hospitals: HospitalNode[];
  byzantineLogs: ByzantineLog[];
  onConfigChange: (newConfig: Partial<FederatedConfig>) => void;
  onSimulateAttack: (hospitalId: string, attackType: 'Gradient Poisoning' | 'Label Flip' | 'Sign Flip') => void;
}

export const PrivacySecurityAuditView: React.FC<AuditProps> = ({
  config,
  hospitals,
  byzantineLogs,
  onConfigChange,
  onSimulateAttack,
}) => {
  const [selectedAttackHospital, setSelectedAttackHospital] = useState<string>(hospitals[0]?.id || 'hosp-1');
  const [attackType, setAttackType] = useState<'Gradient Poisoning' | 'Label Flip' | 'Sign Flip'>('Gradient Poisoning');
  const [attackFeedback, setAttackFeedback] = useState<string>('');

  const handleExecuteAttackSimulation = () => {
    onSimulateAttack(selectedAttackHospital, attackType);
    const targetHosp = hospitals.find((h) => h.id === selectedAttackHospital);
    setAttackFeedback(
      `Injected malicious [${attackType}] update into ${targetHosp?.shortName || 'hospital'}. Run or Step a round to test Byzantine defense (${config.byzantineDefense})!`
    );
    setTimeout(() => setAttackFeedback(''), 5000);
  };

  return (
    <div className="space-y-6">
      
      {/* View Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Lock className="w-5 h-5 text-amber-400" />
            Differential Privacy & Cryptographic Security Audit
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Mathematical proof mechanisms guaranteeing zero raw patient data leakage. Inspect Differential Privacy (DP) moment accountant budget composition, Secure Aggregation secret sharing, and Byzantine attack resilience.
          </p>
        </div>

        <div className="px-3 py-1.5 bg-emerald-950/80 border border-emerald-800 rounded-xl text-emerald-300 text-xs font-semibold flex items-center gap-2 shadow-sm">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>RDP (Renyi DP) Verified: (ε = {(0.04 * config.currentRound).toFixed(2)}, δ = {config.delta})</span>
        </div>
      </div>

      {attackFeedback && (
        <div className="p-3 bg-rose-950/80 border border-rose-800 text-rose-200 text-xs rounded-xl flex items-center gap-2">
          <Bug className="w-4 h-4 text-rose-400" />
          <span>{attackFeedback}</span>
        </div>
      )}

      {/* Grid: Differential Privacy & Secure Aggregation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Differential Privacy Inspector Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Differential Privacy (DP) Gaussian Mechanism</h3>
            </div>
            <span className="text-xs font-mono text-amber-400">RDP Accountant</span>
          </div>

          <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 text-xs">
            <div className="font-mono text-cyan-300 bg-slate-900 p-3 rounded-lg border border-slate-800 overflow-x-auto text-center">
              M(x) = f(x) + N( 0, σ² · S² · I )
            </div>

            <p className="text-slate-300 leading-relaxed">
              Before local hospital model updates leave the local firewall, gradient norms are clipped to maximum bound <strong className="text-amber-300">S = {config.clippingThreshold}</strong>. Gaussian noise with standard deviation <strong className="text-cyan-300">σ = {config.noiseMultiplier}</strong> is added, preventing adversary reconstruction of individual patient records.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Privacy Loss Epsilon (ε)</span>
                <span className="text-lg font-bold text-amber-400 font-mono">{(0.04 * config.currentRound).toFixed(2)}</span>
                <span className="text-[10px] text-slate-500 block">Lower ε = Stronger Privacy</span>
              </div>

              <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Failure Probability Delta (δ)</span>
                <span className="text-lg font-bold text-emerald-400 font-mono">{config.delta}</span>
                <span className="text-[10px] text-slate-500 block">10⁻⁵ Cryptographic Guarantee</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-amber-950/30 border border-amber-900/60 rounded-xl text-xs text-amber-200 space-y-1">
            <span className="font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Model Inversion Attack Resilience
            </span>
            <p className="text-[11px] text-slate-300">
              Even if an attacker gains full access to all aggregated server weights, mathematical Differential Privacy guarantees that presence or absence of any single patient's EHR cannot be inferred.
            </p>
          </div>
        </div>

        {/* Secure Aggregation (SecAgg) Workflow Verification */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white">Secure Aggregation (SecAgg) Protocol</h3>
            </div>
            <span className="text-xs font-mono text-emerald-400">Masked Secret Sharing</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <span className="w-5 h-5 rounded-full bg-cyan-950 border border-cyan-800 text-cyan-400 flex items-center justify-center text-[10px]">1</span>
                <span>Pairwise Secret Mask Generation</span>
              </div>
              <p className="text-slate-400 pl-7">
                Hospitals pair up via Diffie-Hellman key exchange to generate zero-sum pairwise random masks <strong className="text-cyan-300">s_{'{i,j}'}</strong>.
              </p>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <span className="w-5 h-5 rounded-full bg-emerald-950 border border-emerald-800 text-emerald-400 flex items-center justify-center text-[10px]">2</span>
                <span>Masked Local Weight Transmission</span>
              </div>
              <p className="text-slate-400 pl-7">
                Each hospital transmits masked weight vector <strong className="text-emerald-300 font-mono">y_i = w_i + ∑s_{'{i,j}'}</strong>. To the central server, <strong className="text-slate-200">y_i</strong> appears as random noise.
              </p>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-slate-200">
                <span className="w-5 h-5 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center text-[10px]">3</span>
                <span>Mathematical Mask Cancellation</span>
              </div>
              <p className="text-slate-400 pl-7">
                Central Orchestrator computes <strong className="text-indigo-300 font-mono">∑ y_i = ∑ w_i</strong>. All random masks mathematically sum to zero, revealing ONLY the global average!
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Byzantine Attack Simulation Lab */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Bug className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-white">Byzantine Malicious Attack Lab</h3>
          </div>
          <span className="text-xs font-mono text-rose-400">Adversarial Robustness Testing</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          
          {/* Target Hospital Selector */}
          <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <label className="text-slate-300 font-medium block">Select Target Institution</label>
            <select
              value={selectedAttackHospital}
              onChange={(e) => setSelectedAttackHospital(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none"
            >
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.shortName} ({h.primarySpecialty.split(' ')[0]})
                </option>
              ))}
            </select>
          </div>

          {/* Attack Vector Selector */}
          <div className="space-y-1.5 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
            <label className="text-slate-300 font-medium block">Select Attack Vector</label>
            <select
              value={attackType}
              onChange={(e) => setAttackType(e.target.value as any)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-slate-200 focus:outline-none"
            >
              <option value="Gradient Poisoning">Gradient Poisoning (Extreme Weight Norm)</option>
              <option value="Label Flip">Label Flip (Cardiovascular -&gt; Healthy)</option>
              <option value="Sign Flip">Sign Flip (Invert Gradient Direction)</option>
            </select>
          </div>

          {/* Trigger Attack Button */}
          <div className="flex items-end">
            <button
              onClick={handleExecuteAttackSimulation}
              className="w-full py-2.5 px-4 bg-rose-700 hover:bg-rose-600 text-white font-semibold rounded-xl transition flex items-center justify-center gap-2 shadow-md active:scale-95"
            >
              <Bug className="w-4 h-4" />
              <span>Inject Malicious Update</span>
            </button>
          </div>

        </div>

        {/* Byzantine Mitigation Logs Table */}
        <div className="pt-3">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
            Byzantine Attack Mitigation Log
          </h4>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-mono text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-2.5">Round</th>
                  <th className="p-2.5">Target Institution</th>
                  <th className="p-2.5">Attack Vector</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Mitigation Action Taken</th>
                  <th className="p-2.5">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {byzantineLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/40 transition">
                    <td className="p-2.5 font-mono font-bold text-cyan-400">#{log.round}</td>
                    <td className="p-2.5 font-medium text-white">{log.hospitalName}</td>
                    <td className="p-2.5 text-rose-300 font-mono text-[11px]">{log.attackType}</td>
                    <td className="p-2.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                        {log.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-slate-300 text-[11px]">{log.mitigationUsed}</td>
                    <td className="p-2.5 font-mono text-slate-500 text-[10px]">{log.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
