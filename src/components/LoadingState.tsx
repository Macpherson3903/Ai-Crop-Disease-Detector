import { Loader2 } from "lucide-react";
import { motion } from "motion/react";

const messages = [
  "Analyzing leaf structure...",
  "Identifying potential pathogens...",
  "Consulting plant pathology database...",
  "Generating treatment recommendations...",
  "Almost there, finalizing diagnosis..."
];

export default function LoadingState() {
  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-6">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        className="bg-emerald-100 p-4 rounded-full"
      >
        <Loader2 className="w-10 h-10 text-emerald-600" />
      </motion.div>
      <div className="text-center">
        <h3 className="text-xl font-bold text-slate-800 mb-2">AI is Analyzing</h3>
        <p className="text-slate-500 animate-pulse">Scanning image for disease markers...</p>
      </div>
    </div>
  );
}
