import React, { useState } from 'react';
import { FederatedConfig, HospitalNode, MetricPoint } from '../types';
import { 
  Sparkles, 
  Send, 
  RefreshCw, 
  Bot, 
  ShieldCheck, 
  Activity, 
  BookOpen, 
  Lightbulb, 
  MessageSquare,
  Building2
} from 'lucide-react';

interface ConsultantProps {
  config: FederatedConfig;
  hospitals: HospitalNode[];
  metrics: MetricPoint[];
}

export const GeminiAiConsultant: React.FC<ConsultantProps> = ({
  config,
  hospitals,
  metrics,
}) => {
  const [userQuery, setUserQuery] = useState<string>('');
  const [responseMarkdown, setResponseMarkdown] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const latestMetric = metrics[metrics.length - 1] || { globalAccuracy: 91.8, globalLoss: 0.23 };

  const handleAskGemini = async (customPrompt?: string) => {
    const questionToSend = customPrompt || userQuery;
    if (!questionToSend.trim()) return;

    setIsLoading(true);
    setResponseMarkdown('');

    try {
      const res = await fetch('/api/gemini/analyze-fl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          round: config.currentRound,
          algorithm: config.algorithm,
          epsilon: (0.04 * config.currentRound).toFixed(2),
          delta: config.delta,
          hospitals: hospitals.map((h) => ({ name: h.shortName, specialty: h.primarySpecialty, acc: h.localAccuracy })),
          globalAccuracy: latestMetric.globalAccuracy,
          globalLoss: latestMetric.globalLoss,
          byzantineDetected: hospitals.some((h) => h.isByzantine),
          question: questionToSend,
        }),
      });

      const data = await res.json();
      if (data.text) {
        setResponseMarkdown(data.text);
      } else {
        setResponseMarkdown('No response received from Gemini server.');
      }
    } catch (err) {
      console.error(err);
      setResponseMarkdown('An error occurred while connecting to the Gemini AI server endpoint.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Gemini AI Medical & Federated Systems Consultant
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Consult Gemini 3.6 Flash for automated clinical model analysis, non-IID variance tuning, differential privacy loss budgeting, and HIPAA/GDPR compliance auditing.
          </p>
        </div>

        <div className="px-3 py-1.5 bg-indigo-950/80 border border-indigo-800 rounded-xl text-indigo-300 text-xs font-semibold flex items-center gap-2 shadow-sm">
          <Bot className="w-4 h-4 text-indigo-400" />
          <span>Server-Side Gemini 3.6 Flash Connected</span>
        </div>
      </div>

      {/* Recommended Prompt Pills */}
      <div className="space-y-2">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
          Quick Research Prompts:
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleAskGemini("Evaluate current ε privacy budget and guarantee zero raw data leak under HIPAA.")}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs rounded-xl transition flex items-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Audit Privacy Budget (ε = {(0.04 * config.currentRound).toFixed(2)})</span>
          </button>

          <button
            onClick={() => handleAskGemini("How does FedProx handle the Non-IID disease skews across Mayo, Johns Hopkins, and Charité?")}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs rounded-xl transition flex items-center gap-1.5"
          >
            <Building2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Non-IID Skew Mitigation Analysis</span>
          </button>

          <button
            onClick={() => handleAskGemini("Provide recommendations for tuning clipping norm S and noise sigma to reach 95% accuracy.")}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs rounded-xl transition flex items-center gap-1.5"
          >
            <Activity className="w-3.5 h-3.5 text-indigo-400" />
            <span>Hyperparameter Optimization</span>
          </button>
        </div>
      </div>

      {/* Input Query Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-lg flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-indigo-400 ml-2" />
        <input
          type="text"
          value={userQuery}
          onChange={(e) => setUserQuery(e.target.value)}
          placeholder="Ask Gemini AI about federated medical architecture, DP noise bounds, or clinical risk aggregation..."
          onKeyDown={(e) => e.key === 'Enter' && handleAskGemini()}
          className="w-full bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none p-2 font-sans"
        />
        <button
          onClick={() => handleAskGemini()}
          disabled={isLoading}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl transition flex items-center gap-1.5 disabled:opacity-50 active:scale-95 shadow-md"
        >
          {isLoading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
          <span>Consult</span>
        </button>
      </div>

      {/* AI Response Output Box */}
      {responseMarkdown && (
        <div className="bg-slate-900 border border-indigo-900/60 rounded-2xl p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="text-sm font-bold text-white">Gemini AI Systems & Clinical Research Output</h3>
            </div>
            <span className="text-xs font-mono text-cyan-400">gemini-3.6-flash</span>
          </div>

          <div className="text-xs text-slate-300 leading-relaxed whitespace-pre-line font-sans bg-slate-950 p-5 rounded-xl border border-slate-800">
            {responseMarkdown}
          </div>
        </div>
      )}

    </div>
  );
};
