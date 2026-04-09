import { AlertCircle, CheckCircle2, Info, ShieldCheck, Stethoscope } from "lucide-react";
import { motion } from "motion/react";
import { AnalysisResult } from "../lib/gemini";

interface AnalysisResultProps {
  result: AnalysisResult;
}

export default function AnalysisResultDisplay({ result }: AnalysisResultProps) {
  const isHealthy = result.diseaseName.toLowerCase().includes("healthy");
  const confidencePercent = Math.round(result.confidence * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto space-y-6 mt-8"
    >
      {/* Summary Card */}
      <div className={`rounded-3xl p-8 border ${isHealthy ? "bg-emerald-50 border-emerald-200" : "bg-amber-50 border-amber-200"}`}>
        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {isHealthy ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              ) : (
                <AlertCircle className="w-6 h-6 text-amber-600" />
              )}
              <span className={`text-sm font-bold uppercase tracking-wider ${isHealthy ? "text-emerald-700" : "text-amber-700"}`}>
                Diagnosis Result
              </span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900">{result.diseaseName}</h2>
          </div>
          <div className="text-right">
            <div className="text-sm font-medium text-slate-500 mb-1">Confidence</div>
            <div className={`text-2xl font-bold ${confidencePercent > 80 ? "text-emerald-600" : "text-amber-600"}`}>
              {confidencePercent}%
            </div>
          </div>
        </div>
        <p className="text-slate-700 leading-relaxed italic">"{result.explanation}"</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Symptoms */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Stethoscope className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-800">Observed Symptoms</h3>
          </div>
          <ul className="space-y-3">
            {result.symptoms.map((symptom, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                {symptom}
              </li>
            ))}
          </ul>
        </div>

        {/* Treatment */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Info className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-800">Treatment Steps</h3>
          </div>
          <ul className="space-y-3">
            {result.treatmentSteps.map((step, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                {step}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Prevention */}
      <div className="bg-emerald-900 rounded-3xl p-8 text-emerald-50 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <h3 className="text-xl font-bold">Preventive Measures</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {result.preventiveMeasures.map((measure, i) => (
            <div key={i} className="bg-emerald-800/50 rounded-2xl p-4 border border-emerald-700/50 text-sm">
              {measure}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
