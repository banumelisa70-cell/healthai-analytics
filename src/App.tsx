import React, { useState, useEffect } from 'react';
import { Activity, MessageSquare, Image as ImageIcon, HeartPulse, Moon, Sun, LayoutDashboard, Info, X, Github } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import SentimentAnalysis from './components/SentimentAnalysis';
import ReadmissionPrediction from './components/ReadmissionPrediction';
import MedicalDiagnostics from './components/MedicalDiagnostics';
import AnalyticsDashboard from './components/AnalyticsDashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'sentiment' | 'readmission' | 'diagnostics'>('overview');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });
  const [isInfoOpen, setIsInfoOpen] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200 flex flex-col">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-10 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <HeartPulse className="w-8 h-8" />
            <h1 className="text-xl font-semibold text-slate-900 dark:text-white">HealthAI Analytics</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsInfoOpen(true)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 text-sm font-medium"
              aria-label="Project Methodology"
            >
              <Info className="w-5 h-5" />
              <span className="hidden sm:inline">Methodology</span>
            </button>
            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Dark Mode"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Healthcare Analytics & Responsible AI</h2>
          <p className="mt-2 text-lg text-slate-600 dark:text-slate-400 max-w-3xl">
            Tackling messy, real-world data with strict ethical handling for academic demonstration.
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar Navigation */}
          <nav className="w-full md:w-64 flex-shrink-0 flex flex-col gap-2">
            <button
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === 'overview'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              Analytics Overview
            </button>
            <button
              onClick={() => setActiveTab('sentiment')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === 'sentiment'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              Patient Feedback
            </button>
            <button
              onClick={() => setActiveTab('readmission')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === 'readmission'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
              }`}
            >
              <Activity className="w-5 h-5" />
              Readmission Prediction
            </button>
            <button
              onClick={() => setActiveTab('diagnostics')}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === 'diagnostics'
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
              }`}
            >
              <ImageIcon className="w-5 h-5" />
              Medical Diagnostics
            </button>
          </nav>

          {/* Main Content Area */}
          <div className="flex-1 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 sm:p-8 min-h-[500px] transition-colors duration-200">
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <AnalyticsDashboard />
                </motion.div>
              )}
              {activeTab === 'sentiment' && (
                <motion.div
                  key="sentiment"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <SentimentAnalysis />
                </motion.div>
              )}
              {activeTab === 'readmission' && (
                <motion.div
                  key="readmission"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <ReadmissionPrediction />
                </motion.div>
              )}
              {activeTab === 'diagnostics' && (
                <motion.div
                  key="diagnostics"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <MedicalDiagnostics />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Methodology Modal */}
      <AnimatePresence>
        {isInfoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setIsInfoOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  Project Architecture & Methodology
                </h2>
                <button
                  onClick={() => setIsInfoOpen(false)}
                  className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
                
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">Technical Stack</h3>
                  <div className="flex flex-wrap gap-2">
                    {['React 19', 'TypeScript', 'Node.js/Express', 'Google Gemini 3.7 Pro SDK', 'Tailwind CSS', 'Recharts'].map(tech => (
                      <span key={tech} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-full text-xs font-medium">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                  <p>
                    <strong className="text-slate-900 dark:text-white block mb-1">1. AI Pipeline & Structured Extraction</strong>
                    The backend utilizes the <code>@google/genai</code> SDK, prompting the model to return strongly typed JSON matching strict schemas. This avoids fragile regex parsing and ensures data integrity for downstream visualization.
                  </p>
                  
                  <p>
                    <strong className="text-slate-900 dark:text-white block mb-1">2. Synthetic Feature Importance (SHAP-like)</strong>
                    For the readmission model, we simulate predictive explainability. By prompting the LLM to output feature weights, the application mimics how tree-based models (like XGBoost) output SHAP values, visualizing the variables most responsible for patient risk scoring.
                  </p>

                  <p>
                    <strong className="text-slate-900 dark:text-white block mb-1">3. Multimodal Diagnostics</strong>
                    The diagnostic tool leverages Gemini's Vision capabilities. Incoming image buffers (X-Rays, MRIs) are processed server-side alongside structured system instructions to classify anomalies and generate simulated radiology reports.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-auto py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Healthcare Analytics Portfolio. For academic demonstration and CV review only.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer transition-colors">
              <Github className="w-4 h-4" /> View Source
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
