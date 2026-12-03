import React, { useState, useRef } from 'react';
import { Loader2, UploadCloud, FileImage, Stethoscope } from 'lucide-react';
import { motion } from 'motion/react';
import Markdown from 'react-markdown';

interface DiagnosticsResponse {
  analysis?: string;
  error?: string;
}

const SAMPLE_DATA = [
  {
    label: "Chest X-Ray (Normal)",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b3/Normal_CXR.png/800px-Normal_CXR.png",
    filename: "normal_cxr.png"
  },
  {
    label: "Chest X-Ray (Pneumonia)",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Pneumonia_x-ray.jpg/800px-Pneumonia_x-ray.jpg",
    filename: "pneumonia_cxr.jpg"
  },
  {
    label: "Brain MRI (Axial)",
    url: "https://upload.wikimedia.org/wikipedia/commons/e/ee/Normal_axial_T2-weighted_MR_image_of_the_brain.jpg",
    filename: "brain_mri.jpg"
  }
];

export default function MedicalDiagnostics() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosticsResponse | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setResult(null); // Clear previous results
    }
  };

  const analyzeImage = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/diagnostics', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setResult({ error: 'Failed to connect to the server.' });
    } finally {
      setLoading(false);
    }
  };

  const loadSample = async (sample: typeof SAMPLE_DATA[0]) => {
    setLoading(true);
    setResult(null);
    try {
      const response = await fetch(sample.url, { mode: 'cors' });
      const blob = await response.blob();
      const loadedFile = new File([blob], sample.filename, { type: blob.type });
      setFile(loadedFile);
      setPreviewUrl(URL.createObjectURL(loadedFile));
    } catch (err) {
      console.error("Failed to load sample image", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto">
      <div className="mb-6">
        <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">Medical Image Diagnostics</h3>
        <p className="text-slate-600 dark:text-slate-400 mt-2">
          Go beyond tabular data by building a multimodal model to analyze X-ray or MRI imagery for disease classification.
        </p>
      </div>

      <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-lg p-5 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 pb-4 border-b border-slate-200 dark:border-slate-700 gap-2">
          <span className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
            Image Upload
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 py-1 flex-shrink-0">Load Sample:</span>
            {SAMPLE_DATA.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => loadSample(sample)}
                disabled={loading}
                className="text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap shadow-sm disabled:opacity-50"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        {!previewUrl ? (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors"
          >
            <UploadCloud className="w-12 h-12 text-slate-400 dark:text-slate-500 mb-4" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Click to upload X-ray or MRI image</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">PNG, JPG up to 10MB</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
             <div className="relative w-full max-w-md bg-black rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700">
               <img src={previewUrl} alt="Medical scan preview" className="w-full h-auto max-h-64 object-contain" />
             </div>
             <div className="flex gap-3 w-full justify-center">
                <button
                  onClick={() => { setFile(null); setPreviewUrl(null); setResult(null); }}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-700"
                  disabled={loading}
                >
                  Remove Image
                </button>
                <button
                  onClick={analyzeImage}
                  disabled={loading || !file}
                  className="inline-flex items-center gap-2 bg-indigo-600 text-white px-6 py-2 rounded-md font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Stethoscope className="w-4 h-4" />}
                  Run Diagnostics
                </button>
             </div>
          </div>
        )}

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />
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
            <div className="p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm rounded-lg">
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-100 dark:border-slate-700">
                <FileImage className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Diagnostic Report</h4>
              </div>
              <div className="prose prose-slate prose-sm max-w-none text-slate-700 dark:text-slate-300 dark:prose-invert">
                {result.analysis ? (
                   <div>
                     <Markdown>{result.analysis}</Markdown>
                   </div>
                ) : (
                  <span className="italic">No analysis available.</span>
                )}
              </div>
              <div className="mt-6 p-4 bg-amber-50 dark:bg-amber-900/20 rounded-md border border-amber-200 dark:border-amber-900/50">
                <p className="text-sm text-amber-800 dark:text-amber-400/90 font-medium">
                  <strong>Disclaimer:</strong> This is an AI-generated mock analysis for academic demonstration only and should not be used for actual medical diagnosis.
                </p>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
