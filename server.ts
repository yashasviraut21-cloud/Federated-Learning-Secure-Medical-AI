import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Initialize Google GenAI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Endpoint: AI Analysis of Federated Learning Status & Privacy Guarantees
app.post("/api/gemini/analyze-fl", async (req, res) => {
  try {
    const {
      round,
      algorithm,
      epsilon,
      delta,
      hospitals,
      globalAccuracy,
      globalLoss,
      byzantineDetected,
      question,
    } = req.body;

    const prompt = `
You are an expert Medical AI & Federated Learning Systems Researcher specializing in Differential Privacy, Non-IID clinical data distributions, and Secure Aggregation.

Current Federated Learning State:
- FL Training Round: ${round}
- Aggregation Algorithm: ${algorithm} (e.g., FedAvg, FedProx, FedOpt)
- Differential Privacy Budget: epsilon (ε) = ${epsilon}, delta (δ) = ${delta}
- Connected Institutions: ${JSON.stringify(hospitals)}
- Global Model Validation Accuracy: ${globalAccuracy}%
- Global Model Validation Loss: ${globalLoss}
- Byzantine / Malicious Updates Detected: ${byzantineDetected ? "Yes" : "No"}

User Inquiry / Focus: ${question || "Provide a comprehensive medical AI & privacy assessment."}

Please return a structured, highly informative clinical and cryptographic evaluation addressing:
1. **Privacy & Security Audit**: Explain what ε=${epsilon} means for patient privacy against Reconstruction and Model Inversion attacks. Is zero raw data leak guaranteed?
2. **Clinical Performance & Non-IID Data Analysis**: Evaluate how non-IID class skews across Mayo Clinic, Johns Hopkins, etc. affect disease prediction (Cardiovascular, Diabetes, Oncology).
3. **Optimizations & Recommendations**: Concrete settings for proximal term (μ), clipping norm (S), or noise multiplier (σ) to boost accuracy without violating HIPAA/GDPR.
4. **Actionable Summary**: 3 bullet points for clinical researchers.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Error in /api/gemini/analyze-fl:", err);
    res.status(500).json({
      error: "Failed to generate FL analysis",
      details: err?.message || String(err),
    });
  }
});

// Endpoint: Generate Synthetic Anonymized Clinical Patient Cohort
app.post("/api/gemini/generate-patient", async (req, res) => {
  try {
    const { hospitalName, diseaseType, count = 1 } = req.body;

    const prompt = `
Generate ${count} synthetic, anonymized, realistic medical patient record(s) for a healthcare research study on "${diseaseType}" conducted at "${hospitalName}".
Ensure NO real patient identifiers (PHI) are included.

Return ONLY a JSON array of objects with the following schema for each patient:
[
  {
    "patientId": "SYNTH-1029",
    "age": number,
    "gender": "Male" | "Female" | "Other",
    "systolicBp": number (mmHg, e.g. 110-180),
    "diastolicBp": number (mmHg, e.g. 70-110),
    "totalCholesterol": number (mg/dL, e.g. 150-320),
    "hba1c": number (%, e.g. 4.8-11.2),
    "bmi": number (e.g. 18.5-38.0),
    "troponinLevel": number (ng/mL, e.g. 0.01-4.5),
    "ecgAbnormality": boolean,
    "primaryDiagnosis": string (e.g. "Acute Coronary Syndrome", "Type 2 Diabetes", "Hypertensive Heart Disease", "Low Risk Healthy"),
    "riskSeverity": "Low" | "Moderate" | "High" | "Critical",
    "clinicalNotes": string (short anonymized clinical observation)
  }
]
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsedData = JSON.parse(response.text || "[]");
    res.json({ patients: parsedData });
  } catch (err: any) {
    console.error("Error in /api/gemini/generate-patient:", err);
    res.status(500).json({
      error: "Failed to generate patient records",
      details: err?.message || String(err),
    });
  }
});

// Endpoint: Explainable Disease Risk Diagnostic
app.post("/api/gemini/evaluate-prediction", async (req, res) => {
  try {
    const { patient, globalModelPrediction, localModelPredictions } = req.body;

    const prompt = `
You are an AI Clinical Decision Support Specialist evaluating a collaborative Federated Disease Prediction Model.

Patient Profile:
${JSON.stringify(patient, null, 2)}

Collaborative Global Model Risk Output: ${JSON.stringify(globalModelPrediction)}
Local Hospital Model Risk Outputs: ${JSON.stringify(localModelPredictions)}

Please provide a structured clinical explanation:
1. **Key Biomarker Risk Factors**: Which parameters (e.g., Troponin, Systolic BP, HbA1c) contributed most to the risk classification?
2. **Federated vs Local Advantage**: Explain why the Federated Global Model provides higher generalization and confidence compared to an isolated local hospital model.
3. **Recommended Clinical Next Steps**: Diagnostic tests or preventative interventions indicated.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Error in /api/gemini/evaluate-prediction:", err);
    res.status(500).json({
      error: "Failed to evaluate diagnostic prediction",
      details: err?.message || String(err),
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Federated Medical AI Server] running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
