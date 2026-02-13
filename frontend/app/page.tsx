
"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeProfiles, generatePdf } from '@/lib/api';
import { ResumeSchema } from '@/lib/types';
import { Hero } from '@/components/Hero';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ResumePreview } from '@/components/ResumePreview';
import { AlertCircle, Github, Linkedin, ArrowRight } from 'lucide-react';

export default function Home() {
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [resumeData, setResumeData] = useState<ResumeSchema | null>(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkedin && !github) {
      setError('Please provide at least one profile URL (LinkedIn or GitHub)');
      return;
    }

    setLoading(true);
    setError('');
    setStatus('Fetching profile data...');

    try {
      // Simulate progress steps for UX
      setTimeout(() => setStatus('Analyzing with Gemini 2.5 Flash...'), 800);
      setTimeout(() => setStatus('Structuring resume data...'), 2000);

      const data = await analyzeProfiles(linkedin, github);
      setResumeData(data);
      setStatus('');
    } catch (err: any) {
      setError(err.message || 'Failed to analyze profiles. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = (newData: ResumeSchema) => {
    setResumeData(newData);
  };

  const handleDownload = async () => {
    if (!resumeData) return;
    try {
      // Filter out hidden items before sending to backend
      const cleanData = JSON.parse(JSON.stringify(resumeData));

      // We rely on the fact that hidden property is added in UI but we want to exclude them
      // NOTE: backend schema doesn't know about 'hidden', so if we send it, it might be ignored or cause issues?
      // Actually, we should just remove them from the array.
      cleanData.experience = cleanData.experience.filter((item: any) => !item.hidden);
      cleanData.projects = cleanData.projects.filter((item: any) => !item.hidden);
      cleanData.education = cleanData.education.filter((item: any) => !item.hidden);

      const blob = await generatePdf(cleanData);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume_${resumeData.personal_info.full_name.replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message || 'Failed to generate PDF');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900">
      <Hero />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* Left Column: Input Form */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 sticky top-8">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Profile Details</h2>
              <form onSubmit={handleAnalyze} className="space-y-4">
                <div className="space-y-1">
                  <Input
                    label="LinkedIn URL (Optional)"
                    placeholder="https://linkedin.com/in/username"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    error={error && !linkedin && !github ? 'At least one URL required' : ''}
                    icon={<Linkedin className="h-4 w-4" />}
                  />
                  <p className="text-xs text-slate-500 ml-1">
                    LinkedIn integration is optional for now and currently simulated.
                  </p>
                </div>

                <div className="space-y-1">
                  <Input
                    label="GitHub URL"
                    placeholder="https://github.com/username"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    icon={<Github className="h-4 w-4" />}
                  />
                  <p className="text-xs text-slate-500 ml-1">
                    GitHub is used to generate real projects and technical experience.
                  </p>
                </div>

                <div className="pt-2">
                  <Button
                    type="submit"
                    className="w-full"
                    size="lg"
                    isLoading={loading}
                  >
                    {loading ? status || 'Processing...' : (
                      <>
                        Generate Resume
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </form>

              {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <p>{error}</p>
                </div>
              )}

              <div className="mt-6 pt-6 border-t border-slate-100">
                <p className="text-xs text-slate-500 text-center">
                  Your data is processed securely and never stored.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Preview */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {resumeData ? (
                <motion.div
                  key="preview"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  <ResumePreview
                    data={resumeData}
                    onUpdate={handleUpdate}
                    onDownload={handleDownload}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-xl border border-dashed border-slate-300 p-12 text-center h-[600px] flex flex-col items-center justify-center text-slate-400"
                >
                  <div className="h-24 w-24 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                    <FileTextPlaceholder className="h-10 w-10 text-slate-300" />
                  </div>
                  <h3 className="text-lg font-medium text-slate-900 mb-2">Ready to Generate?</h3>
                  <p className="max-w-sm mx-auto">
                    Enter your profile URLs on the left to generate a professional, ATS-optimized resume in seconds.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </main>
  );
}

function FileTextPlaceholder({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}
