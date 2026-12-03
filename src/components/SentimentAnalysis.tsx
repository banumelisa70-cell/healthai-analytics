import React, { useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import { motion } from 'motion/react';

interface SentimentResponse {
  sentiment?: string;
  confidenceScore?: number;
  themes?: string[];
  summary?: string;
  error?: string;
}

const SAMPLE_DATA = [
  {
    label: "Case 1: Orthopedic (Mixed)",
    text: "My 72-year-old father was admitted for a total knee arthroplasty on 3/12. The surgical team, especially Dr. Chen, was fantastic and explained the procedure thoroughly. However, the post-op experience was deeply frustrating. He waited over 4 hours in the recovery room before being transferred to a bed. Once on the ward, the nursing staff seemed incredibly understaffed; call lights were frequently ignored for 20-30 minutes. The physical therapist, Sarah, was a bright spot, very patient and encouraging. Food was barely edible and often served cold. Discharge paperwork took an entire afternoon to process due to a 'pharmacy delay'. Clinically he is doing well, but the administrative and facility operations need serious improvement."
  },
  {
    label: "Case 2: Emergency (Negative)",
    text: "Arrived at the ED at 9 PM on a Tuesday with severe abdominal pain. The triage nurse was dismissive and told me to sit in the waiting room. I sat there in agony for nearly 5 hours before being taken back. The waiting area was filthy, and the trash cans were overflowing. When I finally saw a doctor, he spent less than two minutes with me, ordered a CT scan, and left. The billing department later double-charged me for the imaging, and I've spent three weeks trying to get someone on the phone to fix it. Absolutely unacceptable level of patient care and customer service."
  },
  {
    label: "Case 3: Oncology (Positive)",
    text: "I have been receiving chemotherapy at the Outpatient Infusion Center for the last 6 months. I cannot say enough good things about the nurses here (especially Mark and Jessica). They remember my name, my favorite snacks, and always make sure I have a warm blanket. The facility is immaculately clean and overlooks a nice garden, which helps with the anxiety. Scheduling appointments is seamless via the patient portal, and my oncologist always takes the time to answer my endless list of questions without making me feel rushed. Thank you for making a terrifying diagnosis a little more bearable."
  }
];

export default function SentimentAnalysis() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SentimentResponse | null>(null);

  const analyzeSentiment = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({ error: 'Failed to connect to the server.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto">
      <div className="mb-6">
        <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">Patient Feedback & Sentiment Analysis</h3>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Collect unstructured patient reviews or survey text. Use Natural Language Processing to perform sentiment analysis and categorize recurring themes like wait times or treatment satisfaction.
        </p>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
          <label htmlFor="feedback" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            Patient Feedback
          </label>
          <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 py-1 flex-shrink-0">Load Sample:</span>
            {SAMPLE_DATA.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setText(sample.text);
                  setResult(null);
                }}
                className="text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shadow-sm"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="feedback"
          rows={5}
          className="w-full rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 p-3 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm resize-none"
          placeholder="E.g., The wait time was terrible, but Dr. Smith was very empathetic and explained the treatment well..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="mt-4 flex justify-end">
          <button
            onClick={analyzeSentiment}
            disabled={loading || !text.trim()}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Analyze
          </button>
        </div>
      </div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4"
        >
          {result.error ? (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50">
              {result.error}
            </div>
          ) : (
            <div className="grid gap-6">
              <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">Classification</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    result.sentiment?.toLowerCase() === 'positive' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' :
                    result.sentiment?.toLowerCase() === 'negative' ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400' :
                    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                  }`}>
                    {result.sentiment || 'Unknown'}
                  </span>
                </div>
                {result.confidenceScore !== undefined && (
                  <div className="sm:text-right">
                    <span className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">Model Confidence</span>
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                        <div 
                          className="bg-indigo-600 dark:bg-indigo-500 h-2 rounded-full" 
                          style={{ width: `${Math.round(result.confidenceScore * 100)}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                        {Math.round(result.confidenceScore * 100)}%
                      </span>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg">
                <span className="block text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Key Themes</span>
                <div className="flex flex-wrap gap-2">
                  {result.themes && result.themes.length > 0 ? (
                    result.themes.map((theme, i) => (
                      <span key={i} className="inline-flex items-center px-3 py-1 rounded-md text-sm bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
                        {theme}
                      </span>
                    ))
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400 italic">No themes identified</span>
                  )}
                </div>
              </div>

              <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg">
                <span className="block text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Summary</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{result.summary || 'N/A'}</p>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
