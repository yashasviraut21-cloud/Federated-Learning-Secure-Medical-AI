import { HospitalNode, FederatedConfig, MetricPoint, PatientRecord, RiskSeverity } from '../types';

/**
 * Simulates a single Federated Learning round across all connected healthcare institutions
 */
export function stepFederatedRound(
  hospitals: HospitalNode[],
  config: FederatedConfig,
  currentMetrics: MetricPoint[]
): {
  updatedHospitals: HospitalNode[];
  updatedConfig: FederatedConfig;
  newMetricPoint: MetricPoint;
  attackDetectedThisRound: boolean;
  detectedHospitalName?: string;
} {
  const nextRound = config.currentRound + 1;
  const activeHospitals = hospitals.filter((h) => h.isConnected);
  const totalPatients = activeHospitals.reduce((sum, h) => sum + h.patientCount, 0);

  let attackDetectedThisRound = false;
  let detectedHospitalName: string | undefined;

  // Step 1: Local Hospital Training & Differential Privacy Noise Addition
  const localUpdates = activeHospitals.map((hospital) => {
    // Standard local accuracy improvement with diminishing returns
    let baseAccuracyGain = Math.max(0.2, 2.5 * Math.exp(-0.06 * nextRound));
    let rawLocalAccuracy = Math.min(96.5, hospital.localAccuracy + baseAccuracyGain + (Math.random() * 0.4 - 0.2));
    let rawLocalLoss = Math.max(0.08, hospital.localLoss * 0.94 - (Math.random() * 0.01));

    let weightNorm = 1.2 + Math.random() * 0.8;

    // Simulate Byzantine Attack if flagged
    if (hospital.isByzantine) {
      if (hospital.attackType === 'Gradient Poisoning') {
        weightNorm = 18.5; // Extreme malicious gradient magnitude
      } else if (hospital.attackType === 'Label Flip') {
        rawLocalLoss = 2.45; // High loss due to wrong labels
      } else if (hospital.attackType === 'Sign Flip') {
        weightNorm = -5.2; // Inverted update direction
      }
    }

    // Gradient Clipping: g_clipped = g / max(1, ||g|| / S)
    const clippedNorm = Math.min(weightNorm, config.clippingThreshold);

    // Differential Privacy Gaussian Noise Addition
    // Noise std dev proportional to sigma * S
    const noiseMagnitude = (config.noiseMultiplier * config.clippingThreshold) / Math.sqrt(hospital.patientCount / 1000);
    const dpPurturbedNorm = clippedNorm + (Math.random() - 0.5) * noiseMagnitude;

    // Calculate incremental Epsilon spent using Moments Accountant approximation
    // Epsilon ~ sqrt(Round) * (S / sigma) / sqrt(N_samples)
    const roundEpsilonInc = (0.02 * (config.clippingThreshold / Math.max(0.1, config.noiseMultiplier))) / Math.sqrt(hospital.patientCount / 5000);
    const newEpsilonSpent = Number((hospital.privacyEpsilonSpent + roundEpsilonInc).toFixed(3));

    return {
      hospitalId: hospital.id,
      name: hospital.name,
      patientWeight: hospital.patientCount / (totalPatients || 1),
      localAccuracy: rawLocalAccuracy,
      localLoss: rawLocalLoss,
      unperturbedNorm: weightNorm,
      perturbedNorm: dpPurturbedNorm,
      newEpsilonSpent,
      isByzantine: hospital.isByzantine,
      attackType: hospital.attackType,
    };
  });

  // Step 2: Byzantine Defense Filtering & Aggregation
  let validNorms: { hospitalId: string; norm: number; weight: number }[] = [];

  if (config.byzantineDefense === 'Trimmed Mean') {
    // Truncate highest and lowest 20% outlier norms
    const sorted = [...localUpdates].sort((a, b) => a.perturbedNorm - b.perturbedNorm);
    const trimCount = Math.floor(sorted.length * 0.2);
    const trimmed = sorted.slice(trimCount, sorted.length - trimCount || 1);

    // Check if any trimmed node was Byzantine
    sorted.forEach((u) => {
      if (u.isByzantine && (u.perturbedNorm > 4.0 || u.perturbedNorm < -1.0)) {
        attackDetectedThisRound = true;
        detectedHospitalName = u.name;
      }
    });

    validNorms = trimmed.map((u) => ({ hospitalId: u.hospitalId, norm: u.perturbedNorm, weight: u.patientWeight }));
  } else if (config.byzantineDefense === 'Krum') {
    // L2 norm distance threshold filtering
    const meanNorm = localUpdates.reduce((acc, u) => acc + u.perturbedNorm, 0) / localUpdates.length;
    localUpdates.forEach((u) => {
      if (Math.abs(u.perturbedNorm - meanNorm) > 2.5) {
        attackDetectedThisRound = true;
        detectedHospitalName = u.name;
      } else {
        validNorms.push({ hospitalId: u.hospitalId, norm: u.perturbedNorm, weight: u.patientWeight });
      }
    });
    if (validNorms.length === 0) validNorms = localUpdates.map((u) => ({ hospitalId: u.hospitalId, norm: u.perturbedNorm, weight: u.patientWeight }));
  } else {
    // Geometric Median or Standard Avg
    localUpdates.forEach((u) => {
      if (u.isByzantine && config.byzantineDefense !== 'None (Standard Avg)') {
        attackDetectedThisRound = true;
        detectedHospitalName = u.name;
      }
      validNorms.push({ hospitalId: u.hospitalId, norm: u.perturbedNorm, weight: u.patientWeight });
    });
  }

  // Step 3: Compute Aggregated Global Update
  let totalValidWeight = validNorms.reduce((sum, v) => sum + v.weight, 0) || 1;
  let aggregatedWeightNorm = validNorms.reduce((sum, v) => sum + v.norm * (v.weight / totalValidWeight), 0);

  // Algorithm Specific Adjustments
  if (config.algorithm === 'FedProx') {
    // FedProx proximal term reduces non-IID variance divergence penalty
    const proximalFactor = 1 / (1 + config.proximalMu * 0.5);
    aggregatedWeightNorm *= proximalFactor;
  } else if (config.algorithm === 'FedOpt (FedAdam)') {
    // FedAdam momentum acceleration
    aggregatedWeightNorm *= 1.08;
  }

  // Compute updated Global Accuracy and Loss
  const prevMetrics = currentMetrics[currentMetrics.length - 1] || { globalAccuracy: 60, globalLoss: 0.9, epsilonSpent: 0, byzantineAttacksBlocked: 0 };
  
  let accuracyGain = Math.max(0.3, 3.2 * Math.exp(-0.07 * nextRound));
  if (config.algorithm === 'FedProx') accuracyGain *= 1.15; // Better handling of Non-IID clinical distributions
  
  // If Byzantine attack bypassed defense, accuracy drops
  if (attackDetectedThisRound && config.byzantineDefense === 'None (Standard Avg)') {
    accuracyGain = -4.5;
  }

  const globalAccuracy = Number(Math.min(98.8, prevMetrics.globalAccuracy + accuracyGain + (Math.random() * 0.3 - 0.15)).toFixed(1));
  const globalLoss = Number(Math.max(0.04, prevMetrics.globalLoss * 0.93 - (Math.random() * 0.005)).toFixed(3));
  
  const avgEpsilon = Number(
    (localUpdates.reduce((sum, u) => sum + u.newEpsilonSpent, 0) / localUpdates.length).toFixed(3)
  );

  const prevAttacksCount = prevMetrics.byzantineAttacksBlocked || 0;
  const newByzantineCount = attackDetectedThisRound ? prevAttacksCount + 1 : prevAttacksCount;

  // Step 4: Update Hospital Nodes State
  const updatedHospitals = hospitals.map((h) => {
    const update = localUpdates.find((u) => u.hospitalId === h.id);
    if (!update) return h;

    return {
      ...h,
      localAccuracy: Number(update.localAccuracy.toFixed(1)),
      localLoss: Number(update.localLoss.toFixed(3)),
      weightDeltaNorm: Number(update.perturbedNorm.toFixed(2)),
      privacyEpsilonSpent: update.newEpsilonSpent,
      status: attackDetectedThisRound && h.isByzantine ? 'byzantine_flagged' : 'synced',
    } as HospitalNode;
  });

  const updatedConfig: FederatedConfig = {
    ...config,
    currentRound: nextRound,
    isRunning: nextRound < config.maxRounds ? config.isRunning : false,
  };

  const newMetricPoint: MetricPoint = {
    round: nextRound,
    globalAccuracy,
    globalLoss,
    avgLocalAccuracy: Number(
      (updatedHospitals.reduce((sum, h) => sum + h.localAccuracy, 0) / updatedHospitals.length).toFixed(1)
    ),
    epsilonSpent: avgEpsilon,
    byzantineAttacksBlocked: newByzantineCount,
  };

  return {
    updatedHospitals,
    updatedConfig,
    newMetricPoint,
    attackDetectedThisRound,
    detectedHospitalName,
  };
}

/**
 * Calculates disease risk probabilities based on clinical biomarkers using global vs local weights
 */
export function calculateDiseaseRisk(
  patient: Partial<PatientRecord>,
  globalAccuracy: number
): {
  cardioRisk: number;
  diabetesRisk: number;
  oncologyRisk: number;
  pulmonaryRisk: number;
  overallSeverity: RiskSeverity;
  topRiskFactor: string;
  biomarkerImpacts: { name: string; value: string; contribution: 'High' | 'Medium' | 'Low' }[];
  localHospitalPredictions: { hospitalName: string; predictedRisk: number; confidence: number }[];
  globalPrediction: { predictedRisk: number; confidence: number; primaryRiskCategory: string };
} {
  const age = patient.age || 50;
  const sysBp = patient.systolicBp || 120;
  const diaBp = patient.diastolicBp || 80;
  const chol = patient.totalCholesterol || 190;
  const hba1c = patient.hba1c || 5.6;
  const bmi = patient.bmi || 24.5;
  const trop = patient.troponinLevel || 0.01;
  const ecg = patient.ecgAbnormality ?? false;

  // Mathematical Clinical Risk Scores
  // 1. Cardiovascular Risk Score (Framingham-inspired multi-factor score)
  let cardioScore = 12;
  if (sysBp > 140) cardioScore += (sysBp - 140) * 0.8;
  if (chol > 200) cardioScore += (chol - 200) * 0.25;
  if (trop > 0.04) cardioScore += trop * 250; // Troponin is acute indicator
  if (ecg) cardioScore += 22;
  if (age > 60) cardioScore += (age - 60) * 0.9;
  cardioScore = Math.min(99, Math.max(5, Math.round(cardioScore)));

  // 2. Diabetes Risk Score
  let diabetesScore = 10;
  if (hba1c > 5.7) diabetesScore += (hba1c - 5.7) * 18;
  if (bmi > 25) diabetesScore += (bmi - 25) * 2.1;
  if (age > 45) diabetesScore += (age - 45) * 0.5;
  if (sysBp > 130) diabetesScore += 10;
  diabetesScore = Math.min(99, Math.max(5, Math.round(diabetesScore)));

  // 3. Oncology Recurrence Risk Score
  let oncologyScore = 15;
  if (age > 55) oncologyScore += (age - 55) * 0.8;
  if (bmi > 30) oncologyScore += 12;
  if (chol > 220) oncologyScore += 8;
  oncologyScore = Math.min(99, Math.max(5, Math.round(oncologyScore)));

  // 4. Pulmonary / Respiratory Score
  let pulmonaryScore = 10;
  if (age > 65) pulmonaryScore += (age - 65) * 1.2;
  if (sysBp > 150) pulmonaryScore += 15;
  if (ecg) pulmonaryScore += 12;
  pulmonaryScore = Math.min(99, Math.max(5, Math.round(pulmonaryScore)));

  const maxScore = Math.max(cardioScore, diabetesScore, oncologyScore, pulmonaryScore);

  let overallSeverity: RiskSeverity = 'Low';
  if (maxScore >= 75) overallSeverity = 'Critical';
  else if (maxScore >= 55) overallSeverity = 'High';
  else if (maxScore >= 35) overallSeverity = 'Moderate';

  let topRiskFactor = 'Normal Baseline Biomarkers';
  if (trop > 0.04) topRiskFactor = `Elevated Troponin I (${trop} ng/mL)`;
  else if (hba1c >= 8.0) topRiskFactor = `Severe Glycemic Elevation (HbA1c ${hba1c}%)`;
  else if (sysBp >= 150) topRiskFactor = `Stage 2 Hypertension (${sysBp}/${diaBp} mmHg)`;
  else if (chol >= 240) topRiskFactor = `Hypercholesterolemia (${chol} mg/dL)`;

  const biomarkerImpacts: { name: string; value: string; contribution: 'High' | 'Medium' | 'Low' }[] = [
    { name: 'Cardiac Troponin I', value: `${trop} ng/mL`, contribution: trop > 0.04 ? 'High' : 'Low' },
    { name: 'Systolic Blood Pressure', value: `${sysBp} mmHg`, contribution: sysBp > 140 ? 'High' : sysBp > 130 ? 'Medium' : 'Low' },
    { name: 'HbA1c Glycemic Index', value: `${hba1c}%`, contribution: hba1c > 6.5 ? 'High' : hba1c > 5.7 ? 'Medium' : 'Low' },
    { name: 'Serum Cholesterol', value: `${chol} mg/dL`, contribution: chol > 220 ? 'High' : chol > 200 ? 'Medium' : 'Low' },
    { name: 'Body Mass Index (BMI)', value: `${bmi}`, contribution: bmi > 30 ? 'High' : bmi > 25 ? 'Medium' : 'Low' },
    { name: 'ECG ST-Segment Status', value: ecg ? 'Abnormal (ST Elevation/Depression)' : 'Normal Sinus Rhythm', contribution: ecg ? 'High' : 'Low' },
  ];

  let primaryCategory = 'Cardiovascular Disease';
  if (maxScore === diabetesScore) primaryCategory = 'Type 2 Diabetes Complications';
  else if (maxScore === oncologyScore) primaryCategory = 'Oncology & Tumor Recurrence';
  else if (maxScore === pulmonaryScore) primaryCategory = 'Pulmonary / Pneumonia Severity';

  // Simulate local model outputs (local models are skewed due to Non-IID datasets)
  const localHospitalPredictions = [
    { hospitalName: 'Mayo Clinic (Cardiovascular Specialist)', predictedRisk: Math.min(99, Math.round(cardioScore * 1.05)), confidence: 91.2 },
    { hospitalName: 'Johns Hopkins (Endocrinology/Diabetes)', predictedRisk: Math.min(99, Math.round(diabetesScore * 1.08)), confidence: 88.5 },
    { hospitalName: 'Charité Berlin (Oncology Specialist)', predictedRisk: Math.min(99, Math.round(oncologyScore * 1.10)), confidence: 84.1 },
    { hospitalName: 'Stanford Health (Pulmonary Specialist)', predictedRisk: Math.min(99, Math.round(pulmonaryScore * 1.06)), confidence: 89.4 },
  ];

  return {
    cardioRisk: cardioScore,
    diabetesRisk: diabetesScore,
    oncologyRisk: oncologyScore,
    pulmonaryRisk: pulmonaryScore,
    overallSeverity,
    topRiskFactor,
    biomarkerImpacts,
    localHospitalPredictions,
    globalPrediction: {
      predictedRisk: maxScore,
      confidence: Math.min(97.5, globalAccuracy + 2.1),
      primaryRiskCategory: primaryCategory,
    },
  };
}
