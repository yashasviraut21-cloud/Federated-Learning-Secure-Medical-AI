export type DiseaseCategory = 
  | 'Cardiovascular Disease' 
  | 'Type 2 Diabetes Complications' 
  | 'Oncology & Tumor Recurrence' 
  | 'Pulmonary / Pneumonia Severity';

export type RiskSeverity = 'Low' | 'Moderate' | 'High' | 'Critical';

export interface PatientRecord {
  patientId: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  systolicBp: number; // mmHg
  diastolicBp: number; // mmHg
  totalCholesterol: number; // mg/dL
  hba1c: number; // %
  bmi: number;
  troponinLevel: number; // ng/mL
  ecgAbnormality: boolean;
  primaryDiagnosis: string;
  riskSeverity: RiskSeverity;
  hospitalOrigin: string;
  clinicalNotes?: string;
}

export interface DiseaseDistribution {
  disease: DiseaseCategory;
  count: number;
  percentage: number;
}

export interface HospitalNode {
  id: string;
  name: string;
  shortName: string;
  location: string;
  avatarColor: string;
  patientCount: number;
  primarySpecialty: DiseaseCategory;
  isConnected: boolean;
  status: 'idle' | 'local_training' | 'noise_injection' | 'sec_agg' | 'synced' | 'byzantine_flagged';
  
  // Model performance & gradients
  localAccuracy: number; // %
  localLoss: number;
  weightDeltaNorm: number; // Norm of update
  privacyEpsilonSpent: number;
  
  // Non-IID Disease distribution
  diseaseDist: DiseaseDistribution[];
  
  // Sample local patients
  samplePatients: PatientRecord[];
  
  // Byzantine simulation
  isByzantine: boolean;
  attackType?: 'Label Flip' | 'Gradient Poisoning' | 'Sign Flip';
}

export type AggregationAlgorithm = 'FedAvg' | 'FedProx' | 'FedOpt (FedAdam)' | 'FedSVD';

export type ByzantineDefense = 'None (Standard Avg)' | 'Trimmed Mean' | 'Krum' | 'Geometric Median';

export type SecurityProtocol = 'Secure Aggregation (Masked Secret Sharing)' | 'Homomorphic Encryption (CKKS)' | 'Plain Noise DP';

export interface FederatedConfig {
  currentRound: number;
  maxRounds: number;
  algorithm: AggregationAlgorithm;
  
  // Differential Privacy
  noiseMultiplier: number; // sigma (0.1 to 2.5)
  clippingThreshold: number; // S (0.5 to 10.0)
  targetEpsilon: number; // Max budget target e.g. 3.0
  delta: number; // e.g. 1e-5
  
  // FedProx parameter
  proximalMu: number; // e.g. 0.01 to 0.5
  
  // Security & Defense
  securityProtocol: SecurityProtocol;
  byzantineDefense: ByzantineDefense;
  
  // Runtime controls
  isRunning: boolean;
  simSpeedMs: number; // e.g., 1000ms per round
}

export interface MetricPoint {
  round: number;
  globalAccuracy: number;
  globalLoss: number;
  avgLocalAccuracy: number;
  epsilonSpent: number;
  byzantineAttacksBlocked: number;
}

export interface ByzantineLog {
  id: string;
  round: number;
  hospitalName: string;
  attackType: string;
  status: 'Detected & Sanitized' | 'Bypassed Aggregator' | 'Isolated';
  mitigationUsed: string;
  timestamp: string;
}
