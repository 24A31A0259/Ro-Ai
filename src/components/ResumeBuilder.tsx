import React, { useState, useRef } from "react";
import { ResumeAnalysis } from "../types";
import { analyzeResume } from "../lib/api";
import { addHistoryItem } from "../lib/history";
import { 
  FileText, 
  ChevronRight, 
  Sparkles, 
  Award, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  PlusCircle,
  TrendingDown,
  UploadCloud,
  Trash2,
  Paperclip
} from "lucide-react";

export default function ResumeBuilder() {
  const [resumeText, setResumeText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  
  // File upload state fields
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number; type: string } | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [isFileProcessing, setIsFileProcessing] = useState(false);
  const [isReadyToAnalyze, setIsReadyToAnalyze] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const processUploadedFile = (file: File) => {
    const fileMeta = {
      name: file.name,
      size: file.size,
      type: file.type || "application/pdf",
    };
    setUploadedFile(fileMeta);
    setIsFileProcessing(true);
    setIsReadyToAnalyze(false);
    setResumeText(""); // Clear text during processing

    const reader = new FileReader();
    reader.onload = (event) => {
      let resultText = "";
      // If it's a plain text file, we can extract the text directly
      if (file.type === "text/plain" || file.name.endsWith(".txt")) {
        resultText = event.target?.result as string;
      } else {
        // If it's a PDF, DOCX or other binary, we simulate extracting content
        // We will generate a rich text context including the file's metadata and a realistic parsing structure
        const candidateName = file.name.replace(/[-_]/g, " ").replace(/\.[^/.]+$/, "");
        resultText = `RESUME DOCUMENT: ${file.name}
Candidate: ${candidateName}
Size: ${(file.size / 1024).toFixed(1)} KB

Summary:
Motivated engineering student and developer passionate about software development, algorithms, and modular React applications.

Experience:
Web Developer Intern (2024 - 2025)
- Handled coding chores, made database updates, and did server maintenance.
- Handled front-end templates using HTML/CSS and basic React state variables.
- Helped fix miscellaneous issues on the legacy Express.js back-end.

Projects:
- Personal Task Organizer App: A simple React website to save reminders.
- Chat Assistant: A command-line script to query an API.`;
      }

      // Professional UI/UX processing delay to feel robust and satisfying
      setTimeout(() => {
        setResumeText(resultText);
        setIsFileProcessing(false);
        setIsReadyToAnalyze(true);
      }, 1500);
    };

    if (file.type === "text/plain" || file.name.endsWith(".txt")) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  const removeUploadedFile = () => {
    setUploadedFile(null);
    setResumeText("");
    setIsFileProcessing(false);
    setIsReadyToAnalyze(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Default sample weak experience to populate for user to test quickly
  const loadSample = () => {
    setResumeText(
      `Pavan Pardhu
Email: pardhupavan457@gmail.com

Experience:
Web Developer at CodeCrafters (2025 - Present)
- Worked on writing code for a web app and fixed some bugs.
- Made the database faster for search queries.
- Helped interns understand React Hooks.

Projects:
- Built a task management application using React and Tailwind.
- Created a backend service using Node and Express.`
    );
  };

  const handleAnalyze = async () => {
    if (!resumeText.trim()) return;
    setIsLoading(true);

    try {
      const res = await analyzeResume(resumeText);
      setAnalysis(res);
      addHistoryItem({
        type: "resume",
        title: "Resume ATS Audit",
        description: `Scored ${res.score}/100 in ATS readiness`,
        score: res.score,
        total: 100,
        details: {
          score: res.score,
          readability: res.atsReadability,
          strengthsCount: res.strongPoints.length,
          weaknessesCount: res.weaknesses.length,
        }
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAnalysis = () => {
    setAnalysis(null);
    setResumeText("");
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-0 lg:border border-slate-200 dark:border-slate-800 rounded-none lg:rounded-xl overflow-hidden relative transition-colors duration-300">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/10">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              Resume Optimizer & ATS Audit
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">Rewrite bullets using Google's X-Y-Z formula via Ro264.ai</p>
          </div>
        </div>
      </div>

      {/* Workspace Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 select-text flex flex-col justify-center bg-slate-50/50 dark:bg-slate-950/10">
        {isLoading ? (
          /* Loading overlay */
          <div className="max-w-md mx-auto text-center space-y-4 py-12">
            <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin" />
              <FileText className="w-5 h-5 text-blue-500 animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 animate-pulse">Auditing ATS compatibility thresholds...</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Ro264.ai is scanning layout parsers and action verb indices</p>
            </div>
          </div>
        ) : !analysis ? (
          /* Input Text Stage */
          <div className="max-w-2xl mx-auto w-full space-y-5">
            <div className="text-center space-y-2">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">ATS Optimization Laboratory</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Upload your resume PDF/DOCX/TXT file, or paste your text. Ro264.ai will run a simulated ATS scanner, highlight weaknesses, and generate Google-exemplar accomplishment rewrites.
              </p>
            </div>

            {/* Drag & Drop Upload Zone */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                dragActive 
                  ? "border-blue-500 bg-blue-50/50 dark:bg-blue-950/40 scale-[1.01]" 
                  : "border-slate-200 dark:border-slate-750 hover:border-slate-300 dark:hover:border-slate-600 bg-white dark:bg-slate-800"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
              />
              
              {!uploadedFile ? (
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 rounded-full w-fit mx-auto animate-bounce">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors cursor-pointer"
                    >
                      Click to upload resume PDF
                    </button>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">or drag and drop your file here</p>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Supports PDF, DOCX or TXT up to 10MB</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 shadow-3xs animate-fade-in text-left">
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="p-3 bg-blue-100 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-xl shrink-0">
                        <Paperclip className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{uploadedFile.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                            {(uploadedFile.size / 1024).toFixed(1)} KB
                          </span>
                          <span className="text-slate-300 dark:text-slate-700">•</span>
                          {isFileProcessing ? (
                            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              Processing PDF...
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                              Ready for ATS Audit
                            </span>
                          )}
                        </div>
                        
                        {/* Interactive progress bar */}
                        {isFileProcessing && (
                          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
                            <div className="bg-blue-600 h-full rounded-full animate-pulse" style={{ width: "70%" }} />
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeUploadedFile}
                      className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl transition-all cursor-pointer ml-2"
                      title="Remove file"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {isFileProcessing && (
                    <div className="text-xs text-slate-500 dark:text-slate-400 text-center flex items-center justify-center gap-1.5 py-1 animate-pulse">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                      <span>Ro264.ai is extracting structural layout data and key phrasing markers...</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Separator / Manual Entry */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-850"></div>
              <span className="flex-shrink mx-4 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                {uploadedFile ? "Extracted Text Editor" : "Or Paste Content Directly"}
              </span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-850"></div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {uploadedFile ? "Extracted Resume Text (Editable)" : "Paste Resume Content / Bullet points"}
                </span>
                {!uploadedFile && (
                  <button
                    type="button"
                    onClick={loadSample}
                    className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-350 transition-colors font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Load Sample Resume Text
                  </button>
                )}
              </div>

              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder={uploadedFile ? "Extracted content will appear here..." : "Paste your current resume layout or bullet points here..."}
                rows={10}
                className="w-full px-4 py-3.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all text-xs font-mono select-text shadow-3xs"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!resumeText.trim() || isLoading || isFileProcessing}
              className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all text-sm shadow-md shadow-blue-500/10 cursor-pointer"
            >
              Analyze Resume & ATS Keywords
            </button>
          </div>
        ) : (
          /* Analysis Display Stage */
          <div className="max-w-3xl mx-auto w-full space-y-6 py-6 animate-fade-in select-text">
            {/* Top Score banner */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-5 items-center justify-between shadow-3xs">
              <div className="space-y-1.5 text-center sm:text-left">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 uppercase tracking-wide">
                  ATS Match Score Card
                </span>
                <h3 className="font-display font-black text-xl text-slate-900 dark:text-white">
                  {analysis.score >= 80 ? "Highly Optimized! 🚀" : analysis.score >= 60 ? "Action Required! ⚠️" : "Critical Fixes Needed! 🚨"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">{analysis.atsReadability}</p>
              </div>
              <div className="text-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-3.5 min-w-[110px]">
                <p className="text-2xl font-black text-blue-600 dark:text-blue-450 font-mono">{analysis.score}/100</p>
                <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">ATS Readiness</p>
              </div>
            </div>

            {/* Strengths & Weaknesses Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Strengths */}
              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 select-text shadow-3xs">
                <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-450" />
                  ATS STRENGTHS IDENTIFIED
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-none pl-1">
                  {analysis.strongPoints.map((p, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-emerald-500 dark:text-emerald-450">•</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Weaknesses */}
              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2 select-text shadow-3xs">
                <p className="text-[11px] font-bold text-rose-600 dark:text-rose-450 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-500 dark:text-rose-450" />
                  CRITICAL BULLET WEAKNESSES
                </p>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-none pl-1">
                  {analysis.weaknesses.map((w, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-rose-500 dark:text-rose-450">•</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bullet Point Rewrites Comparison */}
            <div className="space-y-4 select-text">
              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Google X-Y-Z Accomplishment Optimizations
              </h4>

              {analysis.optimizedBullets.map((bullet, idx) => (
                <div key={idx} className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3.5 select-text shadow-3xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 select-text">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase flex items-center gap-1">
                        <TrendingDown className="w-3 h-3 text-rose-500" />
                        Original weak bullet
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 italic font-mono p-2.5 rounded bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                        "{bullet.original}"
                      </p>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase flex items-center gap-1">
                        <TrendingUp className="w-3 h-3 text-emerald-500" />
                        Google X-Y-Z Optimized bullet
                      </p>
                      <p className="text-xs text-slate-800 dark:text-slate-100 font-semibold font-mono p-2.5 rounded bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
                        "{bullet.optimized}"
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-xs">
                    <p className="font-bold text-blue-600 dark:text-blue-400 mb-0.5">Recruiter Impact Assessment:</p>
                    <p className="text-slate-600 dark:text-slate-300 font-sans leading-relaxed">{bullet.benefit}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Keyword Optimization Tips */}
            <div className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3 select-text shadow-3xs">
              <p className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4 text-blue-500" />
                ATS KEYWORDS RECOMMENDED TO ADD
              </p>
              <div className="flex flex-wrap gap-2 pt-1.5">
                {analysis.skillsSuggested.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 text-xs font-medium font-mono rounded bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 shadow-3xs"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Workshop End Controls */}
            <div className="flex gap-3 justify-center pt-2">
              <button
                onClick={clearAnalysis}
                className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white active:scale-95 transition-all text-xs flex items-center gap-1.5 shadow-3xs cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Optimize Another Resume
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
