import { Sprout, Brain, RefreshCw, AlertCircle, History as HistoryIcon, Menu } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import ImageUpload from "./components/ImageUpload";
import AnalysisResultDisplay from "./components/AnalysisResult";
import LoadingState from "./components/LoadingState";
import HistorySidebar, { HistoryItem } from "./components/HistorySidebar";
import { analyzePlantImage, AnalysisResult } from "./lib/gemini";

const STORAGE_KEY = "cropguard_history";

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to localStorage when it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const handleImageSelect = async (base64: string) => {
    setImage(base64);
    setError(null);
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);
    try {
      const diagnosis = await analyzePlantImage(image);
      setResult(diagnosis);
      
      // Add to history
      const newItem: HistoryItem = {
        id: typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Math.random().toString(36).substring(2, 11),
        timestamp: Date.now(),
        image: image,
        result: diagnosis,
      };
      setHistory(prev => [newItem, ...prev].slice(0, 50)); // Keep last 50
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze image. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setImage(item.image);
    setResult(item.result);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setLoading(false);
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600"
              title="View History"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2">
              <div className="bg-emerald-600 p-1.5 rounded-lg">
                <Sprout className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900">CropGuard AI</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="hidden md:flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-emerald-600 transition-colors"
            >
              <HistoryIcon className="w-4 h-4" />
              History
            </button>
            <div className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-slate-400">
              <Brain className="w-4 h-4" />
              <span>Gemini Powered</span>
            </div>
          </div>
        </div>
      </header>

      <HistorySidebar
        history={history}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelect={handleSelectHistory}
        onDelete={handleDeleteHistory}
      />

      <main className="max-w-5xl mx-auto px-6 pt-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-black text-slate-900 mb-4 tracking-tight"
          >
            Protect Your <span className="text-emerald-600">Harvest.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 text-lg max-w-xl mx-auto"
          >
            Upload a photo of your plant leaf for instant disease detection and expert treatment advice.
          </motion.p>
        </div>

        <div className="space-y-8">
          <ImageUpload onImageSelect={handleImageSelect} disabled={loading} />

          <AnimatePresence mode="wait">
            {image && !result && !loading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex justify-center"
              >
                <button
                  onClick={handleAnalyze}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-emerald-200 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  <Brain className="w-5 h-5" />
                  Analyze Crop Health
                </button>
              </motion.div>
            )}

            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <LoadingState />
              </motion.div>
            )}

            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-700 max-w-xl mx-auto"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="text-sm font-medium">{error}</p>
                <button onClick={reset} className="ml-auto text-xs font-bold uppercase underline">Try Again</button>
              </motion.div>
            )}

            {result && (
              <div key="result" className="space-y-6">
                <AnalysisResultDisplay result={result} />
                <div className="flex justify-center pt-8">
                  <button
                    onClick={reset}
                    className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 font-bold transition-colors"
                  >
                    <RefreshCw className="w-5 h-5" />
                    Scan Another Plant
                  </button>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="mt-20 border-t border-slate-200 py-12 bg-white">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <p className="text-slate-400 text-sm mb-4">
            Powered by Google Gemini 3 Flash. For informational purposes only.
          </p>
          <div className="flex justify-center gap-6 grayscale opacity-50">
            {/* Simple placeholder logos or icons */}
            <div className="flex items-center gap-1 font-bold text-slate-900">
              <Sprout className="w-4 h-4" />
              <span>EcoPath</span>
            </div>
            <div className="flex items-center gap-1 font-bold text-slate-900">
              <Brain className="w-4 h-4" />
              <span>AgriAI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
