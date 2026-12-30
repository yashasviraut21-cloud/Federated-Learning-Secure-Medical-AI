import React, { useState, useEffect } from 'react';
import { 
  HospitalNode, 
  FederatedConfig, 
  MetricPoint, 
  ByzantineLog, 
  PatientRecord 
} from './types';
import { 
  INITIAL_HOSPITALS, 
  INITIAL_CONFIG, 
  INITIAL_METRICS, 
  INITIAL_BYZANTINE_LOGS 
} from './data/mockData';
import { stepFederatedRound } from './utils/federatedEngine';
import { Header } from './components/Header';
import { FederatedSimulatorView } from './components/FederatedSimulatorView';
import { HospitalVaultsView } from './components/HospitalVaultsView';
import { DiseasePredictorView } from './components/DiseasePredictorView';
import { PrivacySecurityAuditView } from './components/PrivacySecurityAuditView';
import { GeminiAiConsultant } from './components/GeminiAiConsultant';

export default function App() {
  const [hospitals, setHospitals] = useState<HospitalNode[]>(INITIAL_HOSPITALS);
  const [config, setConfig] = useState<FederatedConfig>(INITIAL_CONFIG);
  const [metrics, setMetrics] = useState<MetricPoint[]>(INITIAL_METRICS);
  const [byzantineLogs, setByzantineLogs] = useState<ByzantineLog[]>(INITIAL_BYZANTINE_LOGS);
  const [activeTab, setActiveTab] = useState<'simulator' | 'vaults' | 'predictor' | 'audit' | 'consultant'>('simulator');

  const activeHospitalsCount = hospitals.filter((h) => h.isConnected).length;
  const latestMetric = metrics[metrics.length - 1] || { globalAccuracy: 91.8, globalLoss: 0.23 };

  // Execute 1 FL training round
  const handleStepRound = () => {
    const result = stepFederatedRound(hospitals, config, metrics);

    setHospitals(result.updatedHospitals);
    setConfig(result.updatedConfig);
    setMetrics((prev) => [...prev, result.newMetricPoint]);

    if (result.attackDetectedThisRound && result.detectedHospitalName) {
      const newLog: ByzantineLog = {
        id: `byz-${Date.now()}`,
        round: result.updatedConfig.currentRound,
        hospitalName: result.detectedHospitalName,
        attackType: 'Gradient Poisoning / Outlier Update',
        status: config.byzantineDefense === 'None (Standard Avg)' ? 'Bypassed Aggregator' : 'Detected & Sanitized',
        mitigationUsed: `${config.byzantineDefense} Defense Active`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
      };
      setByzantineLogs((prev) => [newLog, ...prev]);
    }
  };

  // Toggle Auto-Run FL Simulation Loop
  const handleToggleRun = () => {
    setConfig((prev) => ({ ...prev, isRunning: !prev.isRunning }));
  };

  // Auto-run timer effect
  useEffect(() => {
    let timer: any = null;
    if (config.isRunning) {
      timer = setInterval(() => {
        if (config.currentRound >= config.maxRounds) {
          setConfig((prev) => ({ ...prev, isRunning: false }));
        } else {
          handleStepRound();
        }
      }, config.simSpeedMs);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [config.isRunning, config.currentRound, config.maxRounds, config.simSpeedMs, hospitals]);

  const handleReset = () => {
    setHospitals(INITIAL_HOSPITALS);
    setConfig(INITIAL_CONFIG);
    setMetrics(INITIAL_METRICS);
    setByzantineLogs(INITIAL_BYZANTINE_LOGS);
  };

  const handleConfigChange = (newPartial: Partial<FederatedConfig>) => {
    setConfig((prev) => ({ ...prev, ...newPartial }));
  };

  const handleToggleHospital = (id: string) => {
    setHospitals((prev) =>
      prev.map((h) => (h.id === id ? { ...h, isConnected: !h.isConnected } : h))
    );
  };

  const handleToggleByzantine = (id: string) => {
    setHospitals((prev) =>
      prev.map((h) =>
        h.id === id
          ? {
              ...h,
              isByzantine: !h.isByzantine,
              attackType: !h.isByzantine ? 'Gradient Poisoning' : undefined,
            }
          : h
      )
    );
  };

  const handleAddPatientToHospital = (hospitalId: string, newPatients: PatientRecord[]) => {
    setHospitals((prev) =>
      prev.map((h) =>
        h.id === hospitalId
          ? {
              ...h,
              patientCount: h.patientCount + newPatients.length,
              samplePatients: [...newPatients, ...h.samplePatients],
            }
          : h
      )
    );
  };

  const handleSimulateAttack = (hospitalId: string, attackType: 'Gradient Poisoning' | 'Label Flip' | 'Sign Flip') => {
    setHospitals((prev) =>
      prev.map((h) =>
        h.id === hospitalId ? { ...h, isByzantine: true, attackType } : h
      )
    );
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Sticky App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        config={config}
        onToggleRun={handleToggleRun}
        onStepRound={handleStepRound}
        onReset={handleReset}
        globalAccuracy={latestMetric.globalAccuracy}
        globalLoss={latestMetric.globalLoss}
        activeHospitalsCount={activeHospitalsCount}
      />

      {/* Main View Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'simulator' && (
          <FederatedSimulatorView
            hospitals={hospitals}
            config={config}
            metrics={metrics}
            onConfigChange={handleConfigChange}
            onToggleHospital={handleToggleHospital}
            onToggleByzantine={handleToggleByzantine}
          />
        )}

        {activeTab === 'vaults' && (
          <HospitalVaultsView
            hospitals={hospitals}
            onAddPatientToHospital={handleAddPatientToHospital}
          />
        )}

        {activeTab === 'predictor' && (
          <DiseasePredictorView
            globalAccuracy={latestMetric.globalAccuracy}
          />
        )}

        {activeTab === 'audit' && (
          <PrivacySecurityAuditView
            config={config}
            hospitals={hospitals}
            byzantineLogs={byzantineLogs}
            onConfigChange={handleConfigChange}
            onSimulateAttack={handleSimulateAttack}
          />
        )}

        {activeTab === 'consultant' && (
          <GeminiAiConsultant
            config={config}
            hospitals={hospitals}
            metrics={metrics}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/60 bg-slate-950 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>FedMed AI Framework • Collaborative Privacy-Preserving Medical Intelligence</p>
          <p className="font-mono text-[11px] text-slate-400">
            Secure Aggregation • Differential Privacy (ε, δ) • Non-IID FedProx
          </p>
        </div>
      </footer>

    </div>
  );
}
