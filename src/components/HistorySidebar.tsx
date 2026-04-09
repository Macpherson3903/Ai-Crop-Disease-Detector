import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, History, Clock, ChevronRight, Trash2 } from "lucide-react";
import { AnalysisResult } from "../lib/gemini";

export interface HistoryItem {
  id: string;
  timestamp: number;
  image: string;
  result: AnalysisResult;
}

interface HistorySidebarProps {
  history: HistoryItem[];
  isOpen: boolean;
  onClose: () => void;
  onSelect: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
}

export default function HistorySidebar({ history, isOpen, onClose, onSelect, onDelete }: HistorySidebarProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60]"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 h-full w-[80%] md:w-[380px] bg-white shadow-2xl z-[70] flex flex-col"
          >
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-emerald-600" />
                <h2 className="font-bold text-xl text-slate-900">Analysis History</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center px-6">
                  <div className="bg-slate-50 p-4 rounded-full mb-4">
                    <History className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 font-medium">No history yet</p>
                  <p className="text-slate-400 text-sm">Your past analyses will appear here.</p>
                </div>
              ) : (
                history.sort((a, b) => b.timestamp - a.timestamp).map((item) => (
                  <div
                    key={item.id}
                    className="group relative bg-white border border-slate-100 rounded-2xl overflow-hidden hover:border-emerald-200 hover:shadow-md transition-all cursor-pointer"
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                  >
                    <div className="flex p-3 gap-3">
                      <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-slate-100">
                        <img
                          src={item.image}
                          alt={item.result.diseaseName}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h3 className="font-bold text-slate-900 truncate text-sm md:text-base">
                          {item.result.diseaseName}
                        </h3>
                        <div className="flex items-center gap-1 text-slate-400 text-xs mt-1">
                          <Clock className="w-3 h-3" />
                          <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                        </div>
                        <div className="mt-2 flex items-center text-emerald-600 text-xs font-bold uppercase tracking-wider">
                          View Details
                          <ChevronRight className="w-3 h-3 ml-1" />
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(item.id);
                      }}
                      className="absolute top-2 right-2 p-1.5 bg-white/80 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-all border border-slate-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50/50">
              <p className="text-xs text-slate-400 text-center">
                History is stored locally on your device.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
