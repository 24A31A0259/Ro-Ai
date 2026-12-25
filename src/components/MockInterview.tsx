import React, { useState, useRef, useEffect } from "react";
import { InterviewSession } from "../types";
import { generateInterviewQuestions, evaluateInterviewAnswer, EvaluationResult } from "../lib/api";
import { addHistoryItem } from "../lib/history";
import { 
  Terminal, 
  ChevronRight, 
  HelpCircle, 
  Award, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  User, 
  Mic, 
  MicOff, 
  Sparkles, 
  BookOpen,
  ArrowRight,
  AlertCircle
} from "lucide-react";

export default function MockInterview() {
  const [roleInput, setRoleInput] = useState("");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("intermediate");
  const [isLoading, setIsLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [currentStep, setCurrentStep] = useState<"setup" | "interview" | "result">("setup");
  const [session, setSession] = useState<InterviewSession | null>(null);
  
  const [answerInput, setAnswerInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [speechError, setSpeechError] = useState<string | null>(null);
  
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onresult = (event: any) => {
        const text = event.results[event.results.length - 1][0].transcript;
        setAnswerInput(prev => (prev + " " + text).trim());
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsRecording(false);
        setSpeechError("Microphone access failed or timed out.");
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  const startRecording = () => {
    setSpeechError(null);
    if (!recognitionRef.current) {
      setSpeechError("Speech recognition is not supported in this browser. Please try Chrome.");
      return;
    }
    setIsRecording(true);
    try {
      recognitionRef.current.start();
    } catch (err) {
      console.error(err);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.error(err);
      }
    }
    setIsRecording(false);
  };

  const handleStartInterview = async () => {
    const activeRole = roleInput.trim() || "Full Stack Engineer";
    setIsLoading(true);
    setLoadingMessage("Calibrating mock interview parameters...");

    try {
      const questions = await generateInterviewQuestions(activeRole, difficulty);
      setSession({
        roleName: activeRole,
        difficulty,
        questions,
        currentIndex: 0,
        userAnswers: [],
        feedbacks: [],
        completed: false,
      });
      setAnswerInput("");
      setSpeechError(null);
      setCurrentStep("interview");
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!session) return;
    stopRecording();
    setIsEvaluating(true);
    setLoadingMessage("Critiquing and grading candidate response...");

    const currentQuestion = session.questions[session.currentIndex];
    const candidateAnswer = answerInput.trim() || "[Skipped/No answer provided]";

    try {
      const evaluation: EvaluationResult = await evaluateInterviewAnswer(
        currentQuestion,
        candidateAnswer,
        session.roleName
      );

      const updatedAnswers = [...session.userAnswers, candidateAnswer];
      const updatedFeedbacks = [...session.feedbacks, evaluation];

      setSession(prev => {
        if (!prev) return null;
        return {
          ...prev,
          userAnswers: updatedAnswers,
          feedbacks: updatedFeedbacks,
        };
      });

      setAnswerInput("");
      setSpeechError(null);
      
      // Advance stage
      if (session.currentIndex < session.questions.length - 1) {
        setSession(prev => {
          if (!prev) return null;
          return {
            ...prev,
            currentIndex: prev.currentIndex + 1
          };
        });
      } else {
        const avgScore = Math.round((updatedFeedbacks.reduce((acc, f) => acc + f.score, 0)) / updatedFeedbacks.length);
        addHistoryItem({
          type: "interview",
          title: `Mock Interview: ${session.roleName}`,
          description: `Average score: ${avgScore}% (${session.difficulty})`,
          score: avgScore,
          total: 100,
          details: {
            roleName: session.roleName,
            difficulty: session.difficulty,
            score: avgScore,
            totalQuestions: session.questions.length,
          }
        });

        setSession(prev => {
          if (!prev) return null;
          return {
            ...prev,
            userAnswers: updatedAnswers,
            feedbacks: updatedFeedbacks,
            completed: true
          };
        });
        setCurrentStep("result");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvaluating(false);
    }
  };

  const getAverageScore = () => {
    if (!session || session.feedbacks.length === 0) return 0;
    const sum = session.feedbacks.reduce((acc, f) => acc + f.score, 0);
    return Math.round(sum / session.feedbacks.length);
  };

  const getGradeAssessment = () => {
    const score = getAverageScore();
    if (score >= 90) return { label: "Strong Hire 🌟", desc: "Superb depth! Your conceptual grasp, terminology usage, and structural answers are pristine." };
    if (score >= 80) return { label: "Lean Hire 🚀", desc: "Solid performance! You articulate well. Improving metric details in examples can elevate you to strong hire." };
    if (score >= 60) return { label: "Development Needed 📈", desc: "Good base. Make sure to structure answers with the STAR method (Situation, Task, Action, Result) and add tech stack specifics." };
    return { label: "Needs Improvement 📚", desc: "Focus on technical conceptual clarity, revise study notes with Rohit AI, and attempt the interview again." };
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-0 lg:border border-slate-200 dark:border-slate-800 rounded-none lg:rounded-xl overflow-hidden relative transition-colors duration-300">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/10">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              Interactive Mock Interview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">Simulate coding & technical interviews with Rohit AI</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col justify-center bg-slate-50/50 dark:bg-slate-950/10">
        {isLoading || isEvaluating ? (
          /* Loading or Evaluating state */
          <div className="max-w-md mx-auto text-center space-y-4 py-12">
            <div className="relative w-14 h-14 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin" />
              <Sparkles className="w-5 h-5 text-blue-500 animate-pulse" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 animate-pulse">{loadingMessage}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Rohit AI is synthesizing specialized criteria indices</p>
            </div>
          </div>
        ) : currentStep === "setup" ? (
          /* Interview Setup Mode */
          <div className="max-w-xl mx-auto w-full space-y-6">
            <div className="text-center space-y-2">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">Begin a Mock Interview</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Test your skills in real-time. Choose a target profession and difficulty. Rohit AI will interview you and score your explanations.
              </p>
            </div>

            <div className="space-y-4">
              {/* Role input */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Job Role / Specialty</label>
                <input
                  type="text"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  placeholder="e.g., Spring Boot Developer, Frontend Engineer, ML Scientist..."
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm"
                />
              </div>

              {/* Difficulty Selection */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Target Seniority Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {(["beginner", "intermediate", "advanced"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      className={`py-2.5 rounded-xl border font-medium text-xs capitalize transition-all cursor-pointer ${
                        difficulty === level
                          ? "bg-blue-50 dark:bg-blue-950/40 border-blue-400 dark:border-blue-500/50 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500/10"
                          : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 shadow-3xs"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action trigger */}
              <button
                onClick={handleStartInterview}
                className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 active:scale-95 transition-all text-sm shadow-md shadow-blue-500/10 cursor-pointer"
              >
                Launch Interview Panel
              </button>
            </div>
          </div>
        ) : currentStep === "interview" && session ? (
          /* Active Question State */
          <div className="max-w-2xl mx-auto w-full space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 uppercase tracking-wider">
                  Mock Interview
                </span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {session.roleName} ({session.difficulty})
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700">
                Question {session.currentIndex + 1} of {session.questions.length}
              </span>
            </div>

            {/* AI Question display */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-3xs relative select-text">
              <span className="absolute -top-3 left-4 text-[10px] font-bold uppercase tracking-wider bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-full flex items-center gap-1.5">
                <Terminal className="w-3 h-3" />
                Interviewer Query
              </span>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-relaxed pt-1 select-text">
                {session.questions[session.currentIndex]}
              </p>
            </div>

            {/* Speech error indicator */}
            {speechError && (
              <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-xl text-xs text-amber-700 dark:text-amber-400">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p>{speechError}</p>
              </div>
            )}

            {/* Candidate Response box */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Your Verbal/Written Explanation</label>
                {/* Verbal mic clicker */}
                <button
                  type="button"
                  onClick={isRecording ? stopRecording : startRecording}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer self-start sm:self-auto ${
                    isRecording 
                      ? "bg-rose-500 text-white animate-pulse border-rose-400" 
                      : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-3xs"
                  }`}
                >
                  {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-blue-500" />}
                  {isRecording ? "Recording Spoken Answer..." : "Speak Answer"}
                </button>
              </div>

              <textarea
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="Type your conceptual response here or click 'Speak Answer' to dictate verbally..."
                rows={5}
                className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm font-sans"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <button
                onClick={handleSubmitAnswer}
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 active:scale-95 transition-all text-xs flex items-center gap-1.5 shadow cursor-pointer"
              >
                Submit & Evaluate Answer
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* Finished scorecard mode with all transcripts */
          session && (
            <div className="max-w-2xl mx-auto w-full space-y-6 py-6 select-text animate-fade-in">
              {/* Score card assessment banner */}
              <div className="p-6 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-5 items-center justify-between shadow-3xs">
                <div className="space-y-2 text-center sm:text-left">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 uppercase tracking-wide">
                    Overall Candidate Grading
                  </span>
                  <h3 className="font-display font-black text-xl text-slate-900 dark:text-white">{getGradeAssessment().label}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">{getGradeAssessment().desc}</p>
                </div>
                <div className="text-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-5 py-3.5 min-w-[110px]">
                  <p className="text-2xl font-black text-blue-600 dark:text-blue-400 font-mono">{getAverageScore()}%</p>
                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-0.5">Average Score</p>
                </div>
              </div>

              {/* Questions/Evaluations detailed transcript reviews */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Detailed Panel Transcript Critique</h4>
                
                {session.questions.map((q, idx) => {
                  const f = session.feedbacks[idx];
                  const ans = session.userAnswers[idx];

                  if (!f) return null;

                  return (
                    <div key={idx} className="p-5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-3.5 select-text shadow-3xs">
                      {/* Q header */}
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-700">
                        <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">Question {idx + 1}</span>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          f.score >= 80 
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/80" 
                            : f.score >= 60 
                            ? "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/80" 
                            : "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800/80"
                        }`}>{f.score}/100</span>
                      </div>

                      {/* Content */}
                      <div className="space-y-2.5 text-xs select-text">
                        <div>
                          <p className="font-bold text-slate-500 dark:text-slate-400">Question:</p>
                          <p className="text-slate-800 dark:text-slate-250 font-sans italic">"{q}"</p>
                        </div>
                        <div>
                          <p className="font-bold text-slate-500 dark:text-slate-400">Your Response:</p>
                          <p className="text-slate-700 dark:text-slate-300 font-sans bg-slate-50 dark:bg-slate-900 p-2.5 rounded border border-slate-200 dark:border-slate-700">"{ans}"</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50 dark:bg-slate-900/50 p-3.5 rounded-lg border border-slate-100 dark:border-slate-750">
                          <div>
                            <p className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" />
                              Key Strengths:
                            </p>
                            <p className="text-slate-600 dark:text-slate-300 font-sans mt-0.5 leading-relaxed">{f.strengths}</p>
                          </div>
                          <div>
                            <p className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" />
                              Areas to Improve:
                            </p>
                            <p className="text-slate-600 dark:text-slate-300 font-sans mt-0.5 leading-relaxed">{f.improvements}</p>
                          </div>
                        </div>
                        <div className="p-3.5 rounded bg-blue-50/50 dark:bg-blue-950/10 border border-blue-100 dark:border-blue-900/30">
                          <p className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                            <BookOpen className="w-3.5 h-3.5" />
                            Exemplar Answer:
                          </p>
                          <p className="text-slate-600 dark:text-slate-300 font-sans mt-1 leading-relaxed">{f.sampleAnswer}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* End Panel Controls */}
              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={() => setCurrentStep("setup")}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 active:scale-95 transition-all text-xs shadow shadow-blue-500/10 cursor-pointer"
                >
                  New Mock Session
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
