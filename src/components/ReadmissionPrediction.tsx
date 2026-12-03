import React, { useState } from 'react';
import { Loader2, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ReadmissionResponse {
  riskLevel?: string;
  riskScore?: number;
  factors?: string[];
  featureImportance?: Array<{ feature: string; weight: number }>;
  explanation?: string;
  error?: string;
}

const SAMPLE_DATA = [
  {
    label: "Case 1: 78yo M (High Risk)",
    age: "78",
    diagnosis: "Congestive Heart Failure (Acute Exacerbation), Hypertension",
    labResults: "BNP: 1850 pg/mL (Critical)\nCreatinine: 2.4 mg/dL\nEjection Fraction: 30%\nPotassium: 3.2 mEq/L\n\nClinical Notes: Patient was discharged 3 weeks ago for similar symptoms. Lives alone on the second floor of a walk-up. Non-compliant with fluid restriction and daily weight monitoring due to poor health literacy and lack of caregiver support. Current meds: Furosemide 80mg BID, Carvedilol 12.5mg. High risk of decompensation."
  },
  {
    label: "Case 2: 62yo F (Medium Risk)",
    age: "62",
    diagnosis: "Type 2 Diabetes with Peripheral Neuropathy, Right Hallux Ulcer",
    labResults: "HbA1c: 11.4%\nWBC: 13.5 K/uL (Elevated)\nESR: 65 mm/hr\n\nClinical Notes: Right hallux ulcer (Stage III) debrided bedside. Discharged on oral Amoxicillin-Clavulanate. Patient reported inability to afford insulin glargine consistently due to insurance gap. Mobility is impaired, requiring a walker. Scheduled for wound care clinic follow-up in 7 days."
  },
  {
    label: "Case 3: 45yo M (Low Risk)",
    age: "45",
    diagnosis: "Acute Appendicitis (Uncomplicated Laparoscopic Appendectomy)",
    labResults: "WBC: 8.2 K/uL (Trending down from 14.5)\nHgb: 14.1 g/dL\nLactate: 1.1 mmol/L\n\nClinical Notes: Uncomplicated procedure. Afebrile for 24 hours post-op. Tolerating regular diet and passing flatus. Pain well-controlled on oral acetaminophen/ibuprofen. Spouse is a registered nurse and will assist with home care. Follow-up with general surgery in 2 weeks."
  }
];

export default function ReadmissionPrediction() {
  const [age, setAge] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [labResults, setLabResults] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ReadmissionResponse | null>(null);

  const predictReadmission = async () => {
    if (!age || !diagnosis || !labResults) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/readmission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ age, diagnosis, labResults }),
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
        <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">Hospital Readmission Prediction</h3>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Build a model using clinical variables (age, diagnosis, laboratory results) to predict the likelihood of a patient returning within 30 days.
        </p>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-5 mb-6 grid gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 pb-4 border-b border-slate-200 dark:border-slate-700 gap-2">
          <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Clinical Variables
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 py-1 flex-shrink-0">Load Patient Profile:</span>
            {SAMPLE_DATA.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setAge(sample.age);
                  setDiagnosis(sample.diagnosis);
                  setLabResults(sample.labResults);
                  setResult(null);
                }}
                className="text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shadow-sm"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="age" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Patient Age
          </label>
          <input
            type="number"
            id="age"
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 p-2.5 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm"
            placeholder="e.g. 65"
            value={age}
            onChange={(e) => setAge(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="diagnosis" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Primary Diagnosis
          </label>
          <input
            type="text"
            id="diagnosis"
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 p-2.5 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm"
            placeholder="e.g. Congestive Heart Failure"
            value={diagnosis}
            onChange={(e) => setDiagnosis(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="labResults" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Recent Lab Results / Notes
          </label>
          <textarea
            id="labResults"
            rows={3}
            className="w-full rounded-md border border-slate-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 p-2.5 shadow-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm resize-none"
            placeholder="e.g. High blood pressure, elevated troponin levels..."
            value={labResults}
            onChange={(e) => setLabResults(e.target.value)}
          />
        </div>

        <div className="mt-2 flex justify-end">
          <button
            onClick={predictReadmission}
            disabled={loading || !age || !diagnosis || !labResults}
            className="inline-flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-md font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
            Predict Risk
          </button>
        </div>
      </div>

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2"
        >
          {result.error ? (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-900/50">
              {result.error}
            </div>
          ) : (
            <div className="grid gap-6">
              <div className="flex gap-6">
                <div className="flex-1 p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg flex flex-col justify-center items-center">
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Risk Level</span>
                  <span className={`px-4 py-2 rounded-full text-lg font-bold ${
                    result.riskLevel?.toLowerCase() === 'high' ? 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400' :
                    result.riskLevel?.toLowerCase() === 'low' ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' :
                    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400'
                  }`}>
                    {result.riskLevel || 'Unknown'}
                  </span>
                </div>
                
                <div className="flex-1 p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg flex flex-col justify-center items-center">
                   <span className="text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Risk Score</span>
                   <div className="text-3xl font-bold text-slate-800 dark:text-slate-100">
                     {result.riskScore !== undefined ? result.riskScore : '--'}<span className="text-lg text-slate-400 dark:text-slate-500">/100</span>
                   </div>
                </div>
              </div>

              <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg">
                <span className="block text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Identified Risk Factors</span>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                  {result.factors && result.factors.length > 0 ? (
                    result.factors.map((factor, i) => (
                      <li key={i}>{factor}</li>
                    ))
                  ) : (
                    <li className="text-slate-500 dark:text-slate-400 italic list-none">No specific factors identified</li>
                  )}
                </ul>
              </div>

              <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg">
                <span className="block text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Clinical Explanation</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{result.explanation || 'N/A'}</p>
              </div>

              {result.featureImportance && result.featureImportance.length > 0 && (
                <div className="p-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg">
                  <span className="block text-sm font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">Model Feature Importance (SHAP-like Weights)</span>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.featureImportance} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#334155" opacity={0.2} />
                        <XAxis type="number" hide />
                        <YAxis dataKey="feature" type="category" width={140} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip 
                          cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                          contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: 'none', borderRadius: '8px', color: '#fff' }}
                        />
                        <Bar dataKey="weight" name="Impact Weight" fill="#f43f5e" radius={[0, 4, 4, 0]} barSize={20} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
