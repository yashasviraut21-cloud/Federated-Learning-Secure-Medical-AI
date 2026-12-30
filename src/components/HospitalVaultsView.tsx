import React, { useState } from 'react';
import { HospitalNode, PatientRecord, DiseaseCategory } from '../types';
import { 
  Building2, 
  Users, 
  Sparkles, 
  Database, 
  ShieldCheck, 
  FileSpreadsheet, 
  RefreshCw, 
  Activity, 
  Stethoscope, 
  Plus, 
  Filter 
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';

interface VaultsProps {
  hospitals: HospitalNode[];
  onAddPatientToHospital: (hospitalId: string, newPatients: PatientRecord[]) => void;
}

const SPECIALTY_COLORS: Record<string, string> = {
  'Cardiovascular Disease': '#2563eb',
  'Type 2 Diabetes Complications': '#059669',
  'Oncology & Tumor Recurrence': '#4f46e5',
  'Pulmonary / Pneumonia Severity': '#d97706',
};

export const HospitalVaultsView: React.FC<VaultsProps> = ({
  hospitals,
  onAddPatientToHospital,
}) => {
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(hospitals[0]?.id || 'hosp-1');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationMsg, setGenerationMsg] = useState<string>('');

  const selectedHospital = hospitals.find((h) => h.id === selectedHospitalId) || hospitals[0];

  const handleGenerateSyntheticPatients = async () => {
    if (!selectedHospital) return;
    setIsGenerating(true);
    setGenerationMsg('Generating synthetic, anonymized clinical patient cohort via Gemini AI...');

    try {
      const res = await fetch('/api/gemini/generate-patient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hospitalName: selectedHospital.name,
          diseaseType: selectedHospital.primarySpecialty,
          count: 2,
        }),
      });

      const data = await res.json();
      if (data.patients && Array.isArray(data.patients)) {
        const formattedPatients: PatientRecord[] = data.patients.map((p: any, idx: number) => ({
          patientId: p.patientId || `SYNTH-${Math.floor(1000 + Math.random() * 9000)}`,
          age: p.age || 55,
          gender: p.gender || 'Male',
          systolicBp: p.systolicBp || 135,
          diastolicBp: p.diastolicBp || 85,
          totalCholesterol: p.totalCholesterol || 210,
          hba1c: p.hba1c || 6.2,
          bmi: p.bmi || 26.5,
          troponinLevel: p.troponinLevel || 0.02,
          ecgAbnormality: Boolean(p.ecgAbnormality),
          primaryDiagnosis: p.primaryDiagnosis || 'Synthesized Clinical Observation',
          riskSeverity: p.riskSeverity || 'Moderate',
          hospitalOrigin: selectedHospital.shortName,
          clinicalNotes: p.clinicalNotes || 'Anonymized AI-generated research record.',
        }));

        onAddPatientToHospital(selectedHospital.id, formattedPatients);
        setGenerationMsg(`Successfully added ${formattedPatients.length} synthetic patient records!`);
      } else {
        setGenerationMsg('Failed to parse synthetic records.');
      }
    } catch (err) {
      console.error(err);
      setGenerationMsg('Error calling Gemini API.');
    } finally {
      setIsGenerating(false);
      setTimeout(() => setGenerationMsg(''), 4000);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* View Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-400" />
            Hospital Data Vaults & Non-IID Cohorts
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Each institution holds an isolated local EHR database with unique non-identically distributed (Non-IID) disease prevalence. Raw patient records remain strictly within local firewall perimeters.
          </p>
        </div>

        <button
          onClick={handleGenerateSyntheticPatients}
          disabled={isGenerating}
          className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white rounded-xl shadow-md border border-emerald-400/30 transition flex items-center gap-2 disabled:opacity-50 active:scale-95"
        >
          {isGenerating ? (
            <RefreshCw className="w-4 h-4 animate-spin text-white" />
          ) : (
            <Sparkles className="w-4 h-4 text-emerald-200" />
          )}
          <span>Synthesize Patients (Gemini AI)</span>
        </button>
      </div>

      {generationMsg && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 text-xs rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{generationMsg}</span>
          </div>
        </div>
      )}

      {/* Hospital Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {hospitals.map((h) => {
          const isSelected = h.id === selectedHospitalId;
          return (
            <button
              key={h.id}
              onClick={() => setSelectedHospitalId(h.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition flex items-center gap-2 whitespace-nowrap border ${
                isSelected
                  ? 'bg-slate-800 text-white border-cyan-500 shadow-md ring-1 ring-cyan-500/50'
                  : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <div className={`w-3 h-3 rounded-full ${h.avatarColor.split(' ')[0]}`} />
              <span>{h.shortName}</span>
              <span className="text-[10px] text-slate-500 font-mono">
                ({h.patientCount.toLocaleString()})
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Hospital Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Hospital Overview Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl ${selectedHospital.avatarColor} flex items-center justify-center font-bold text-sm shadow-md`}>
                {selectedHospital.shortName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{selectedHospital.name}</h3>
                <p className="text-xs text-slate-400">{selectedHospital.location}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-slate-400">Total Patient EHR Records:</span>
              <strong className="text-white font-mono">{selectedHospital.patientCount.toLocaleString()}</strong>
            </div>

            <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-slate-400">Primary Specialty:</span>
              <strong className="text-cyan-400">{selectedHospital.primarySpecialty}</strong>
            </div>

            <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-slate-400">Local Model Validation Accuracy:</span>
              <strong className="text-emerald-400 font-mono">{selectedHospital.localAccuracy}%</strong>
            </div>

            <div className="flex justify-between items-center bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-slate-400">Differential Privacy Budget Spent:</span>
              <strong className="text-amber-400 font-mono">ε = {selectedHospital.privacyEpsilonSpent}</strong>
            </div>
          </div>

          <div className="p-3 bg-cyan-950/40 border border-cyan-800/60 rounded-xl text-[11px] text-cyan-300 space-y-1">
            <span className="font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Non-IID Skew Notice
            </span>
            <p className="text-slate-300">
              This institution's training data is skewed towards {selectedHospital.primarySpecialty}. Federated Aggregation enables it to benefit from external cardiac & diabetes models without sharing patient identities.
            </p>
          </div>
        </div>

        {/* Right Column: Non-IID Distribution Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              Non-IID Clinical Disease Cohort Prevalence
            </h3>
            <span className="text-xs text-slate-400 font-mono">Local Hospital Data Vault</span>
          </div>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={selectedHospital.diseaseDist} layout="vertical" margin={{ top: 5, right: 30, left: 100, bottom: 5 }}>
                <XAxis type="number" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis dataKey="disease" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} width={120} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.75rem', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {selectedHospital.diseaseDist.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={SPECIALTY_COLORS[entry.disease] || '#38bdf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Local Anonymized Patient Registry Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">
              Anonymized Local Patient Registry ({selectedHospital.shortName})
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {selectedHospital.samplePatients.length} Samples Filtered
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider font-mono text-[10px] border-b border-slate-800">
              <tr>
                <th className="p-3">Patient ID</th>
                <th className="p-3">Age / Gender</th>
                <th className="p-3">Blood Pressure</th>
                <th className="p-3">Cholesterol</th>
                <th className="p-3">HbA1c</th>
                <th className="p-3">Troponin I</th>
                <th className="p-3">Primary Diagnosis</th>
                <th className="p-3">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {selectedHospital.samplePatients.map((p) => (
                <tr key={p.patientId} className="hover:bg-slate-800/40 transition">
                  <td className="p-3 font-mono font-bold text-cyan-400">{p.patientId}</td>
                  <td className="p-3">{p.age}y / {p.gender}</td>
                  <td className="p-3 font-mono">{p.systolicBp}/{p.diastolicBp} mmHg</td>
                  <td className="p-3 font-mono">{p.totalCholesterol} mg/dL</td>
                  <td className="p-3 font-mono">{p.hba1c}%</td>
                  <td className="p-3 font-mono">{p.troponinLevel} ng/mL</td>
                  <td className="p-3 font-medium text-slate-100">{p.primaryDiagnosis}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide border ${
                        p.riskSeverity === 'Critical'
                          ? 'bg-rose-950 text-rose-300 border-rose-800'
                          : p.riskSeverity === 'High'
                          ? 'bg-amber-950 text-amber-300 border-amber-800'
                          : p.riskSeverity === 'Moderate'
                          ? 'bg-indigo-950 text-indigo-300 border-indigo-800'
                          : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      }`}
                    >
                      {p.riskSeverity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
