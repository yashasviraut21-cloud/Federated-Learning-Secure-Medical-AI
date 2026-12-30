import React, { useState } from 'react';
import { PatientRecord, RiskSeverity } from '../types';
import { calculateDiseaseRisk } from '../utils/federatedEngine';
import { 
  Stethoscope, 
  Activity, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  RefreshCw, 
  Layers, 
  ShieldCheck, 
  Building2, 
  Sliders 
} from 'lucide-react';

interface PredictorProps {
  globalAccuracy: number;
}

export const DiseasePredictorView: React.FC<PredictorProps> = ({ globalAccuracy }) => {
  const [patient, setPatient] = useState<Partial<PatientRecord>>({
    patientId: 'EVAL-PATIENT-01',
    age: 62,
    gender: 'Male',
    systolicBp: 156,
    diastolicBp: 96,
    totalCholesterol: 245,
    hba1c: 7.2,
    bmi: 29.8,
    troponinLevel: 0.12,
    ecgAbnormality: true,
  });

  const [geminiReport, setGeminiReport] = useState<string>('');
  const [isLoadingReport, setIsLoadingReport] = useState<boolean>(false);

  const riskEval = calculateDiseaseRisk(patient, globalAccuracy);

  const applyPreset = (preset: 'cardiac' | 'diabetic' | 'oncology' | 'healthy') => {
    if (preset === 'cardiac') {
      setPatient({
        patientId: 'CARDIAC-ALERT-9',
        age: 66,
        gender: 'Male',
        systolicBp: 165,
        diastolicBp: 102,
        totalCholesterol: 268,
        hba1c: 6.1,
        bmi: 28.4,
        troponinLevel: 0.35,
        ecgAbnormality: true,
      });
    } else if (preset === 'diabetic') {
      setPatient({
        patientId: 'DIABETIC-ALERT-4',
        age: 54,
        gender: 'Female',
        systolicBp: 142,
        diastolicBp: 88,
        totalCholesterol: 225,
        hba1c: 10.4,
        bmi: 34.2,
        troponinLevel: 0.02,
        ecgAbnormality: false,
      });
    } else if (preset === 'oncology') {
      setPatient({
        patientId: 'ONCOLOGY-RECURRENCE-2',
        age: 60,
        gender: 'Female',
        systolicBp: 135,
        diastolicBp: 85,
        totalCholesterol: 215,
        hba1c: 5.9,
        bmi: 23.5,
        troponinLevel: 0.01,
        ecgAbnormality: false,
      });
    } else {
      setPatient({
        patientId: 'HEALTHY-BASELINE-1',
        age: 35,
        gender: 'Male',
        systolicBp: 118,
        diastolicBp: 78,
        totalCholesterol: 175,
        hba1c: 5.2,
        bmi: 22.4,
        troponinLevel: 0.01,
        ecgAbnormality: false,
      });
    }
  };

  const handleGenerateGeminiReport = async () => {
    setIsLoadingReport(true);
    setGeminiReport('');

    try {
      const res = await fetch('/api/gemini/evaluate-prediction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient,
          globalModelPrediction: riskEval.globalPrediction,
          localModelPredictions: riskEval.localHospitalPredictions,
        }),
      });

      const data = await res.json();
      if (data.text) {
        setGeminiReport(data.text);
      } else {
        setGeminiReport('No diagnostic evaluation generated.');
      }
    } catch (err) {
      console.error(err);
      setGeminiReport('Failed to generate diagnostic report from Gemini server endpoint.');
    } finally {
      setIsLoadingReport(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-indigo-400" />
            Global Disease Risk Predictor & Clinical Decision Support
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Evaluate patient biomarkers against the aggregated global federated model. Compare global predictions against individual local hospital models to observe the elimination of regional Non-IID bias.
          </p>
        </div>

        {/* Clinical Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-400 font-medium">Case Presets:</span>
          <button
            onClick={() => applyPreset('cardiac')}
            className="px-2.5 py-1 text-[11px] font-semibold bg-rose-950 hover:bg-rose-900 text-rose-300 border border-rose-800 rounded-lg transition"
          >
            Acute Cardiac
          </button>
          <button
            onClick={() => applyPreset('diabetic')}
            className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 rounded-lg transition"
          >
            Severe Diabetic
          </button>
          <button
            onClick={() => applyPreset('oncology')}
            className="px-2.5 py-1 text-[11px] font-semibold bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-800 rounded-lg transition"
          >
            Oncology Risk
          </button>
          <button
            onClick={() => applyPreset('healthy')}
            className="px-2.5 py-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition"
          >
            Healthy Adult
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Interactive Biomarker Sliders Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              Patient Biomarker Inputs
            </h3>
            <span className="text-xs font-mono text-cyan-400">{patient.patientId}</span>
          </div>

          <div className="space-y-3 text-xs">
            
            {/* Age & Gender */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-400 block mb-1">Age (years): <strong className="text-white">{patient.age}</strong></label>
                <input
                  type="range"
                  min="20"
                  max="90"
                  value={patient.age}
                  onChange={(e) => setPatient({ ...patient, age: parseInt(e.target.value) })}
                  className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Gender</label>
                <select
                  value={patient.gender}
                  onChange={(e) => setPatient({ ...patient, gender: e.target.value as any })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 text-slate-200"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Systolic Blood Pressure */}
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Systolic Blood Pressure (mmHg):</span>
                <strong className={patient.systolicBp! > 140 ? 'text-rose-400 font-mono' : 'text-emerald-400 font-mono'}>
                  {patient.systolicBp} mmHg
                </strong>
              </div>
              <input
                type="range"
                min="90"
                max="200"
                value={patient.systolicBp}
                onChange={(e) => setPatient({ ...patient, systolicBp: parseInt(e.target.value) })}
                className="w-full accent-rose-400 h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* Serum Troponin Level (Acute Cardiac Marker) */}
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Cardiac Troponin I (ng/mL):</span>
                <strong className={patient.troponinLevel! > 0.04 ? 'text-rose-400 font-mono font-bold' : 'text-slate-300 font-mono'}>
                  {patient.troponinLevel} ng/mL
                </strong>
              </div>
              <input
                type="range"
                min="0.00"
                max="1.00"
                step="0.01"
                value={patient.troponinLevel}
                onChange={(e) => setPatient({ ...patient, troponinLevel: parseFloat(e.target.value) })}
                className="w-full accent-rose-500 h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* HbA1c Glycemic Index */}
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>HbA1c Glycemic Index (%):</span>
                <strong className={patient.hba1c! > 6.5 ? 'text-emerald-400 font-mono' : 'text-slate-300 font-mono'}>
                  {patient.hba1c}%
                </strong>
              </div>
              <input
                type="range"
                min="4.5"
                max="12.0"
                step="0.1"
                value={patient.hba1c}
                onChange={(e) => setPatient({ ...patient, hba1c: parseFloat(e.target.value) })}
                className="w-full accent-emerald-400 h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* Serum Total Cholesterol */}
            <div>
              <div className="flex justify-between text-slate-400 mb-1">
                <span>Total Cholesterol (mg/dL):</span>
                <strong className="text-amber-400 font-mono">{patient.totalCholesterol} mg/dL</strong>
              </div>
              <input
                type="range"
                min="130"
                max="350"
                value={patient.totalCholesterol}
                onChange={(e) => setPatient({ ...patient, totalCholesterol: parseInt(e.target.value) })}
                className="w-full accent-amber-400 h-1.5 bg-slate-800 rounded-lg"
              />
            </div>

            {/* ECG ST-Segment Abnormality Toggle */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-slate-300 font-medium">ECG ST-Segment Abnormality</span>
              <button
                onClick={() => setPatient({ ...patient, ecgAbnormality: !patient.ecgAbnormality })}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition border ${
                  patient.ecgAbnormality
                    ? 'bg-rose-950 text-rose-300 border-rose-800'
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}
              >
                {patient.ecgAbnormality ? 'ABNORMAL DETECTED' : 'NORMAL SINUS'}
              </button>
            </div>

          </div>
        </div>

        {/* Right Column: Global Federated Model Diagnostic Predictions */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Risk Prediction Summary Hero Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  Aggregated Global Model Clinical Diagnostic Output
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                Model Confidence: {riskEval.globalPrediction.confidence.toFixed(1)}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase text-slate-400 font-semibold">Primary Risk Category</span>
                <p className="text-sm font-bold text-white truncate">
                  {riskEval.globalPrediction.primaryRiskCategory}
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase text-slate-400 font-semibold">Overall Risk Score</span>
                <p className="text-2xl font-extrabold text-cyan-400 font-mono">
                  {riskEval.globalPrediction.predictedRisk} / 100
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase text-slate-400 font-semibold">Clinical Severity</span>
                <div>
                  <span
                    className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold tracking-wide border ${
                      riskEval.overallSeverity === 'Critical'
                        ? 'bg-rose-950 text-rose-300 border-rose-800'
                        : riskEval.overallSeverity === 'High'
                        ? 'bg-amber-950 text-amber-300 border-amber-800'
                        : riskEval.overallSeverity === 'Moderate'
                        ? 'bg-indigo-950 text-indigo-300 border-indigo-800'
                        : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                    }`}
                  >
                    {riskEval.overallSeverity} SEVERITY
                  </span>
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase text-slate-400 font-semibold">Top Risk Factor</span>
                <p className="text-xs font-semibold text-rose-300 truncate">
                  {riskEval.topRiskFactor}
                </p>
              </div>

            </div>

            {/* Disease Specific Risk Breakdown Bars */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Multi-Disease Risk Probabilities (Global Model)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-300">Cardiovascular Disease</span>
                    <span className="text-blue-400 font-mono font-bold">{riskEval.cardioRisk}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-500 h-full" style={{ width: `${riskEval.cardioRisk}%` }}></div>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-300">Type 2 Diabetes Complications</span>
                    <span className="text-emerald-400 font-mono font-bold">{riskEval.diabetesRisk}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full" style={{ width: `${riskEval.diabetesRisk}%` }}></div>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-300">Oncology Recurrence Biomarkers</span>
                    <span className="text-indigo-400 font-mono font-bold">{riskEval.oncologyRisk}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-indigo-500 h-full" style={{ width: `${riskEval.oncologyRisk}%` }}></div>
                  </div>
                </div>

                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
                  <div className="flex justify-between font-medium">
                    <span className="text-slate-300">Pulmonary / Respiratory Risk</span>
                    <span className="text-amber-400 font-mono font-bold">{riskEval.pulmonaryRisk}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full" style={{ width: `${riskEval.pulmonaryRisk}%` }}></div>
                  </div>
                </div>

              </div>
            </div>

            {/* AI Diagnostic Report Trigger Button */}
            <div className="pt-2">
              <button
                onClick={handleGenerateGeminiReport}
                disabled={isLoadingReport}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white rounded-xl font-semibold text-xs shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95"
              >
                {isLoadingReport ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Sparkles className="w-4 h-4 text-cyan-200" />
                )}
                <span>Generate Gemini AI Diagnostic Rationale Report</span>
              </button>
            </div>

          </div>

          {/* Gemini AI Clinical Explanation Output Card */}
          {geminiReport && (
            <div className="bg-slate-900 border border-indigo-900/60 rounded-2xl p-5 shadow-xl space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h4 className="text-sm font-bold text-white">
                  Gemini AI Clinical Rationale & Risk Factor Explanation
                </h4>
              </div>
              <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line font-sans bg-slate-950 p-4 rounded-xl border border-slate-800">
                {geminiReport}
              </div>
            </div>
          )}

          {/* Comparison: Global Federated Model vs Skewed Local Models */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-400" />
                Global Federated Model vs Local Hospital Skewed Models
              </h4>
              <span className="text-[11px] text-slate-400 font-mono">Eliminating Non-IID Bias</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {riskEval.localHospitalPredictions.map((loc) => (
                <div key={loc.hospitalName} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-white">{loc.hospitalName.split(' ')[0]} {loc.hospitalName.split(' ')[1]}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{loc.confidence}% Conf</span>
                  </div>
                  <div className="flex justify-between items-center text-slate-400 pt-1">
                    <span>Local Model Predicted Risk:</span>
                    <strong className="text-cyan-300 font-mono">{loc.predictedRisk}%</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
