
"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeProfiles, generatePdf } from '@/lib/api';
import { ResumeSchema } from '@/lib/types';
import { calculateResumeScore, getScoreColor } from '@/lib/score';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ResumePreview } from '@/components/ResumePreview';
import { AlertCircle, Github, ArrowRight, Trash2, FileText as FileTextPlaceholder, ChevronDown, ChevronUp, Plus } from 'lucide-react';

export default function Home() {
  const [github, setGithub] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Section visibility
  const [isExpOpen, setIsExpOpen] = useState(true);
  const [isEduOpen, setIsEduOpen] = useState(true);
  const [isHighlightsOpen, setIsHighlightsOpen] = useState(true);

  const [isStudent, setIsStudent] = useState(false);
  const [manualExp, setManualExp] = useState<{ company: string, role: string, duration: string, description: string }[]>([]);
  const [showManualExp, setShowManualExp] = useState(false);
  const [newExp, setNewExp] = useState({ company: '', role: '', duration: '', description: '' });

  // Manual Education State
  const [manualEdu, setManualEdu] = useState<any[]>([]); // simplified type for now
  const [showManualEdu, setShowManualEdu] = useState(false);
  const [newEdu, setNewEdu] = useState({
    institution: '',
    degree: '',
    duration: '',
    gpa: '',
    honors: [] as string[],
    coursework: [] as string[],
    details: [] as string[]
  });

  // Highlights State
  const [showHighlights, setShowHighlights] = useState(false);
  const [highlightsText, setHighlightsText] = useState('');

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [resumeData, setResumeData] = useState<ResumeSchema | null>(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!github && manualExp.length === 0) {
      setError('Please provide a GitHub URL or manual experience');
      return;
    }

    setLoading(true);
    setError('');
    setStatus('Fetching profile data...');

    try {
      // Simulate progress steps for UX
      setTimeout(() => setStatus('Analyzing with Gemini 2.5 Flash...'), 800);
      setTimeout(() => setStatus('Structuring resume data...'), 2000);

      const manualHighlights = highlightsText.split('\n').filter(line => line.trim().length > 0);

      // We need to update the API to accept these args in the previous step, but I forgot to update api.ts signature in the implementation plan?
      // Wait, I DID update api.ts? No, I only verified it.
      // Actually, I need to update api.ts signature first or just pass them if I can.
      // Let's assume I will update api.ts next.
      // But wait, the previous tool call to endpoints.py added them.
      // So I need to pass them to `analyzeProfiles`.

      // Re-reading my own memory: I checked `endpoints.py` and `llm.py`. I have NOT updated `api.ts` frontend yet to pass these extra params.
      // So I should pass them here, and the next step will be updating `api.ts`.

      // Correction: I should pass them here assuming the signature supports it (it doesn't yet).
      // I will update this file to call it with new args, and then update `api.ts` to match.

      const data = await analyzeProfiles(github, manualExp, manualEdu, manualHighlights, isStudent, linkedin, email, phone);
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

  // Calculate score for header
  const score = calculateResumeScore(resumeData);

  return (
    <div className="min-h-screen pb-20">
      {/* Sticky Header */}
      {/* Sticky Header */}
      {/* Sticky Header */}
      <header className="sticky top-4 mx-4 z-50 mb-8">
        <div className="clay-card-sm px-3 py-3 md:px-6 md:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-200">
              AI
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight">ResumeGenius</h1>
          </div>

          <div className="flex items-center gap-2 md:gap-6">
            {/* Mode Toggle in Header */}
            <div className="flex items-center gap-2 md:gap-3 bg-slate-100/80 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-inner border border-slate-200/50">
              <span className={`text-[10px] md:text-xs font-semibold transition-colors ${!isStudent ? 'text-blue-600' : 'text-slate-400'}`}>Pro</span>
              <button
                onClick={() => setIsStudent(!isStudent)}
                className={`relative inline-flex h-4 w-7 md:h-5 md:w-9 items-center rounded-full transition-colors focus:outline-none ${isStudent ? 'bg-blue-500' : 'bg-slate-300'} shadow-sm`}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className={`inline-block h-2.5 w-2.5 md:h-3 md:w-3 transform rounded-full bg-white shadow-sm ${isStudent ? 'translate-x-[14px] md:translate-x-5' : 'translate-x-[2px] md:translate-x-1'}`}
                />
              </button>
              <span className={`text-[10px] md:text-xs font-semibold transition-colors ${isStudent ? 'text-blue-600' : 'text-slate-400'}`}>Student</span>
            </div>

            {/* Resume Score Display */}
            <AnimatePresence>
              {score > 0 && (
                <motion.div
                  key="score-display"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className={`px-3 py-1.5 md:px-4 md:py-1.5 rounded-full border text-[10px] md:text-xs font-bold transition-colors shadow-sm ${getScoreColor(score)}`}
                >
                  <span className="hidden sm:inline">Resume Score: </span>{score}/100
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>



      <div className="max-w-[1400px] mx-auto px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">

        {/* Left Column: Form Inputs */}
        <div className="lg:col-span-4 space-y-4 md:space-y-6">

          {/* Main Form Container */}
          <div className="clay-card p-0 overflow-hidden">

            {/* GitHub Section */}
            <div className="p-4 md:p-6 border-b border-slate-100">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                  <Github className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-bold text-slate-800">GitHub Source</h2>
              </div>
              <Input
                label=""
                placeholder="https://github.com/username"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                className="clay-input transistion-all hover:shadow-md"
                icon={<Github className="h-4 w-4 text-slate-400" />}
              />

              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label=""
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="clay-input transistion-all hover:shadow-md"
                />
                <Input
                  label=""
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="clay-input transistion-all hover:shadow-md"
                />
              </div>

              <div className="mt-4"></div>
              <Input
                label=""
                placeholder="https://linkedin.com/in/username"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                className="clay-input transistion-all hover:shadow-md"
                icon={<span className="text-slate-400 font-bold text-xs">in</span>}
              />

              <p className="text-xs text-slate-500 mt-3 px-1 leading-relaxed">
                We analyze your repositories to extract technical skills and project details automatically. Contact info is optional and added to header.
              </p>
            </div>

            {/* Manual Experience Section */}
            <div className="border-b border-slate-100">
              <button
                onClick={() => setIsExpOpen(!isExpOpen)}
                className="w-full flex items-center justify-between p-4 md:p-6 text-left hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <FileTextPlaceholder className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-800">Experience</h2>
                </div>
                {isExpOpen ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
              </button>

              <AnimatePresence>
                {isExpOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-6 pt-0 md:px-6">
                      {manualExp.length > 0 && (
                        <div className="space-y-3 mb-4">
                          {manualExp.map((exp, idx) => (
                            <div key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex justify-between items-center group hover:bg-white hover:shadow-sm transition-all">
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 text-sm truncate">{exp.company}</div>
                                <div className="text-xs text-slate-500 truncate">{exp.role}</div>
                              </div>
                              <button onClick={() => {
                                const newExps = [...manualExp];
                                newExps.splice(idx, 1);
                                setManualExp(newExps);
                              }} className="text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-all">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {!showManualExp ? (
                        <button
                          onClick={() => setShowManualExp(true)}
                          className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors py-2"
                        >
                          <Plus className="h-4 w-4" />
                          Add Experience
                        </button>
                      ) : (
                        <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100/50 animate-in fade-in slide-in-from-top-2">
                          <input
                            placeholder="Company"
                            className="w-full clay-input p-2.5 text-base md:text-sm"
                            value={newExp.company}
                            onChange={(e) => setNewExp({ ...newExp, company: e.target.value })}
                          />
                          <input
                            placeholder="Role"
                            className="w-full clay-input p-2.5 text-base md:text-sm"
                            value={newExp.role}
                            onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                          />
                          <input
                            placeholder="Duration (e.g. 2023 - Present)"
                            className="w-full clay-input p-2.5 text-base md:text-sm"
                            value={newExp.duration}
                            onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
                          />
                          <textarea
                            placeholder="Description"
                            className="w-full clay-input p-2.5 text-base md:text-sm min-h-[80px]"
                            value={newExp.description}
                            onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                          />
                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              onClick={() => setShowManualExp(false)}
                              className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => {
                                if (newExp.company && newExp.role) {
                                  setManualExp([...manualExp, newExp]);
                                  setNewExp({ company: '', role: '', duration: '', description: '' });
                                  setShowManualExp(false);
                                }
                              }}
                              className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
                            >
                              Add Item
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Manual Education Section */}
            <div className="border-b border-slate-100">
              <button
                onClick={() => setIsEduOpen(!isEduOpen)}
                className="w-full flex items-center justify-between p-4 md:p-6 text-left hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <FileTextPlaceholder className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-800">Education</h2>
                </div>
                {isEduOpen ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
              </button>

              <AnimatePresence>
                {isEduOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-6 pt-0 md:px-6">
                      {manualEdu.length > 0 && (
                        <div className="space-y-3 mb-4">
                          {manualEdu.map((edu, idx) => (
                            <div key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex justify-between items-center group hover:bg-white hover:shadow-sm transition-all">
                              <div className="min-w-0">
                                <div className="font-bold text-slate-900 text-sm truncate">{edu.institution}</div>
                                <div className="text-xs text-slate-500 truncate">{edu.degree}</div>
                              </div>
                              <button onClick={() => {
                                const newEdus = [...manualEdu];
                                newEdus.splice(idx, 1);
                                setManualEdu(newEdus);
                              }} className="text-slate-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-all">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {!showManualEdu ? (
                        <button
                          onClick={() => setShowManualEdu(true)}
                          className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors py-2"
                        >
                          <Plus className="h-4 w-4" />
                          Add Education
                        </button>
                      ) : (
                        <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-100/50 animate-in fade-in slide-in-from-top-2">
                          <input
                            placeholder="University / School"
                            className="w-full clay-input p-2.5 text-base md:text-sm"
                            value={newEdu.institution}
                            onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              placeholder="Degree (B.Sc CS)"
                              className="w-full clay-input p-2.5 text-base md:text-sm"
                              value={newEdu.degree}
                              onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                            />
                            <input
                              placeholder="GPA (3.8/4.0)"
                              className="w-full clay-input p-2.5 text-base md:text-sm"
                              value={newEdu.gpa}
                              onChange={(e) => setNewEdu({ ...newEdu, gpa: e.target.value })}
                            />
                          </div>
                          <input
                            placeholder="Duration (2020 - 2024)"
                            className="w-full clay-input p-2.5 text-base md:text-sm"
                            value={newEdu.duration}
                            onChange={(e) => setNewEdu({ ...newEdu, duration: e.target.value })}
                          />
                          <input
                            placeholder="Honors (Dean's List...)"
                            className="w-full clay-input p-2.5 text-base md:text-sm"
                            value={newEdu.honors.join(', ')}
                            onChange={(e) => setNewEdu({ ...newEdu, honors: e.target.value.split(',').filter(s => s.trim()) })}
                          />
                          <input
                            placeholder="Coursework (DSA, OS...)"
                            className="w-full clay-input p-2.5 text-base md:text-sm"
                            value={newEdu.coursework.join(', ')}
                            onChange={(e) => setNewEdu({ ...newEdu, coursework: e.target.value.split(',').filter(s => s.trim()) })}
                          />
                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              onClick={() => setShowManualEdu(false)}
                              className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => {
                                if (newEdu.institution && newEdu.degree) {
                                  setManualEdu([...manualEdu, newEdu]);
                                  setNewEdu({ institution: '', degree: '', duration: '', gpa: '', honors: [], coursework: [], details: [] });
                                  setShowManualEdu(false);
                                }
                              }}
                              className="px-4 py-1.5 text-xs font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
                            >
                              Add School
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Highlights Section */}
            <div>
              <button
                onClick={() => setIsHighlightsOpen(!isHighlightsOpen)}
                className="w-full flex items-center justify-between p-4 md:p-6 text-left hover:bg-slate-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                    <FileTextPlaceholder className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-800">Highlights</h2>
                </div>
                {isHighlightsOpen ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
              </button>

              <AnimatePresence>
                {isHighlightsOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-6 pt-0 md:px-6">
                      {!showHighlights && !highlightsText ? (
                        <button
                          onClick={() => setShowHighlights(true)}
                          className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors py-2"
                        >
                          <Plus className="h-4 w-4" />
                          Add Highlights
                        </button>
                      ) : (
                        showHighlights ? (
                          <div className="space-y-2 animate-in fade-in">
                            <textarea
                              placeholder="• Won First Place at Hackathon&#10;• Published research paper&#10;• Led team of 5 developers"
                              className="w-full clay-input p-3 text-base md:text-sm min-h-[120px] leading-relaxed"
                              value={highlightsText}
                              onChange={(e) => setHighlightsText(e.target.value)}
                            />
                            <div className="flex justify-between items-center">
                              <p className="text-[10px] text-slate-400 font-medium">One item per line</p>
                              <button
                                onClick={() => setShowHighlights(false)}
                                className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                              >
                                Done
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="group relative">
                            <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                              {highlightsText}
                            </div>
                            <div className="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => setShowHighlights(true)}
                                className="p-1.5 bg-white text-blue-600 rounded-lg shadow-sm hover:text-blue-700"
                              >
                                <FileTextPlaceholder className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-2 sticky bottom-4 z-40 pb-4 px-1">
            <Button
              onClick={handleAnalyze}
              className="w-full clay-button py-4 md:py-6 text-sm md:text-base font-bold transition-all active:scale-[0.98] shadow-xl shadow-blue-200/50"
              size="lg"
              isLoading={loading}
              disabled={!github && manualExp.length === 0}
            >
              {loading ? status || 'Analyzing...' : (
                <>
                  Generate Resume
                  <ArrowRight className="ml-2 h-4 w-4 md:h-5 md:w-5" />
                </>
              )}
            </Button>
            {error && (
              <div className="mt-4 p-4 clay-card-sm border-l-4 border-red-500 bg-red-50 text-red-700 text-sm flex items-start gap-3">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Preview */}
        <div className="lg:col-span-8 sticky top-28 h-[calc(100vh-8rem)]">
          <AnimatePresence mode="wait">
            {resumeData ? (
              <motion.div
                key="preview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="h-full clay-card overflow-hidden border-0"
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
                className="clay-card h-full flex flex-col items-center justify-center text-slate-400 p-12 text-center"
              >
                <div className="h-32 w-32 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
                  <FileTextPlaceholder className="h-12 w-12 text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Ready to Create</h3>
                <p className="max-w-md mx-auto text-slate-500 leading-relaxed">
                  Fill out the details on the left. We'll use AI to craft a statistically focused, ATS-friendly resume for you.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div >
  );
}

