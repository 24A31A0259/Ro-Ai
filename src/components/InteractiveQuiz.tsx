import React, { useState } from "react";
import { QuizQuestion, QuizSession } from "../types";
import { generateQuiz } from "../lib/api";
import { addHistoryItem } from "../lib/history";
import { 
  BookOpen, 
  ChevronRight, 
  HelpCircle, 
  Award, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Clock, 
  GraduationCap, 
  Compass 
} from "lucide-react";

export default function InteractiveQuiz() {
  const [topicInput, setTopicInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<"setup" | "quiz" | "scorecard">("setup");
  const [session, setSession] = useState<QuizSession | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerChecked, setAnswerChecked] = useState(false);
  const [loadingMessageIdx, setLoadingMessageIdx] = useState(0);

  // Pre-configured popular engineering subjects
  const presets = [
    { name: "React Hooks & Performance", icon: "⚛️" },
    { name: "Dijkstra & BFS/DFS", icon: "🌲" },
    { name: "SQL Normalization & Joins", icon: "🗄️" },
    { name: "Machine Learning Loss Functions", icon: "🤖" },
    { name: "Spring Boot Microservices", icon: "🍃" },
  ];

  const loadingMessages = [
    "Formulating custom pedagogical taxonomy...",
    "Synthesizing high-fidelity conceptual questions...",
    "Injecting detailed step-by-step educational explanations...",
    "Assembling your custom quiz scorecard...",
  ];

  const handleStartQuiz = async (topic: string) => {
    const activeTopic = topic.trim() || "Computer Science Fundamentals";
    setIsLoading(true);
    setCurrentStep("setup");
    
    // Cycle through loader messages
    const interval = setInterval(() => {
      setLoadingMessageIdx(prev => (prev + 1) % loadingMessages.length);
    }, 2500);

    try {
      const questions = await generateQuiz(activeTopic);
      setSession({
        topic: activeTopic,
        questions,
        currentIndex: 0,
        userAnswers: Array(questions.length).fill(-1),
        completed: false,
        score: 0,
      });
      setSelectedOption(null);
      setAnswerChecked(false);
      setCurrentStep("quiz");
    } catch (err) {
      console.error(err);
    } finally {
      clearInterval(interval);
      setIsLoading(false);
    }
  };

  const handleCheckAnswer = () => {
    if (selectedOption === null || !session) return;
    
    setAnswerChecked(true);
    const currentQuestion = session.questions[session.currentIndex];
    const isCorrect = selectedOption === currentQuestion.correctAnswer;

    // Update answers
    const updatedAnswers = [...session.userAnswers];
    updatedAnswers[session.currentIndex] = selectedOption;

    setSession(prev => {
      if (!prev) return null;
      return {
        ...prev,
        userAnswers: updatedAnswers,
        score: isCorrect ? prev.score + 1 : prev.score
      };
    });
  };

  const handleNextQuestion = () => {
    if (!session) return;

    if (session.currentIndex < session.questions.length - 1) {
      setSession(prev => {
        if (!prev) return null;
        return {
          ...prev,
          currentIndex: prev.currentIndex + 1
        };
      });
      setSelectedOption(null);
      setAnswerChecked(false);
    } else {
      const pct = Math.round((session.score / session.questions.length) * 100);
      addHistoryItem({
        type: "quiz",
        title: `Quiz: ${session.topic}`,
        description: `Scored ${session.score}/${session.questions.length} (${pct}%)`,
        score: pct,
        total: 100,
        details: {
          topic: session.topic,
          score: session.score,
          totalQuestions: session.questions.length,
          percentage: pct,
        }
      });

      setSession(prev => {
        if (!prev) return null;
        return {
          ...prev,
          completed: true
        };
      });
      setCurrentStep("scorecard");
    }
  };

  const getPercentage = () => {
    if (!session) return 0;
    return Math.round((session.score / session.questions.length) * 100);
  };

  const getFeedbackMessage = () => {
    const pct = getPercentage();
    if (pct === 100) return { title: "Perfect Score! 🌟", body: "Exceptional mastery of this topic! You fully understand the edge cases and mechanics." };
    if (pct >= 80) return { title: "Excellent Work! 🚀", body: "Great grasp of this subject! Just a minor revision of explanations is needed." };
    if (pct >= 60) return { title: "Solid Understanding! 📈", body: "Good attempt! Reviewing the detailed explanations will solidify your knowledge." };
    return { title: "Keep Learning! 📚", body: "A great opportunity to master a new topic. Try reviewing the step-by-step explanations and retry!" };
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-0 lg:border border-slate-200 dark:border-slate-800 rounded-none lg:rounded-xl overflow-hidden relative transition-colors duration-300">
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/10">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              Study Partner & Quiz Generator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">Adaptive quizzes powered by Rohit AI</p>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col justify-center bg-slate-50/50 dark:bg-slate-950/10">
        {isLoading ? (
          /* Loading State */
          <div className="max-w-md mx-auto text-center space-y-5 py-12">
            <div className="relative w-16 h-16 mx-auto flex items-center justify-center">
              <div className="absolute inset-0 border-4 border-blue-500/10 border-t-blue-500 rounded-full animate-spin" />
              <BookOpen className="w-6 h-6 text-blue-500 animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200 animate-pulse">
                {loadingMessages[loadingMessageIdx]}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Please wait while Rohit AI models the pedagogical guidelines</p>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-850 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${(loadingMessageIdx + 1) * 25}%` }}
              />
            </div>
          </div>
        ) : currentStep === "setup" ? (
          /* Setup / Topics Choice */
          <div className="max-w-xl mx-auto w-full space-y-6">
            <div className="text-center space-y-2">
              <h3 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100">Generate a Custom Quiz</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Type any computer science, engineering, or custom academic subject. Rohit AI will generate custom-calibrated multi-choice questions.
              </p>
            </div>

            {/* Custom Input */}
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                placeholder="e.g., Spring Boot Dependency Injection, Redux, Operating System Paging..."
                className="flex-1 px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all text-sm"
              />
              <button
                onClick={() => handleStartQuiz(topicInput)}
                className="px-6 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 active:scale-95 transition-all shadow-md shadow-blue-500/10 text-sm whitespace-nowrap cursor-pointer"
              >
                Generate Quiz
              </button>
            </div>

            {/* Preset Options */}
            <div className="space-y-3">
              <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-blue-500" />
                PRE-CONFIGURED CS TOPICS
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {presets.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleStartQuiz(preset.name)}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-500/50 hover:bg-blue-50/10 dark:hover:bg-slate-700/20 text-left transition-all duration-200 group shadow-3xs cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg bg-slate-50 dark:bg-slate-700 p-1.5 rounded-lg">{preset.icon}</span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {preset.name}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : currentStep === "quiz" && session ? (
          /* Quiz Execution State */
          <div className="max-w-2xl mx-auto w-full space-y-6">
            {/* Subject Indicator */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 uppercase tracking-wider">
                  Quiz Mode
                </span>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate max-w-[150px] sm:max-w-md">
                  Topic: {session.topic}
                </span>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded border border-slate-200 dark:border-slate-700">
                Question {session.currentIndex + 1} of {session.questions.length}
              </span>
            </div>

            {/* Question Text */}
            <div className="space-y-4">
              <div className="flex gap-3 items-start">
                <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 mt-1 flex-shrink-0">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <h4 className="text-base font-semibold text-slate-900 dark:text-slate-100 select-text leading-relaxed">
                  {session.questions[session.currentIndex].question}
                </h4>
              </div>

              {/* Multiple Choice Options Cards */}
              <div className="space-y-2.5 pl-0 sm:pl-9">
                {session.questions[session.currentIndex].options.map((option, optIdx) => {
                  const isSelected = selectedOption === optIdx;
                  const isCorrect = optIdx === session.questions[session.currentIndex].correctAnswer;
                  const isUserAnswer = session.userAnswers[session.currentIndex] === optIdx;

                  let cardStyle = "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-200";
                  if (isSelected && !answerChecked) {
                    cardStyle = "bg-blue-50/50 dark:bg-blue-950/20 border-blue-400 dark:border-blue-500/50 text-blue-700 dark:text-blue-400 ring-1 ring-blue-500/10";
                  } else if (answerChecked) {
                    if (isCorrect) {
                      cardStyle = "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400";
                    } else if (isSelected) {
                      cardStyle = "bg-rose-50 dark:bg-rose-950/20 border-rose-300 dark:border-rose-800 text-rose-850 dark:text-rose-400";
                    } else {
                      cardStyle = "bg-white dark:bg-slate-850 border-slate-100 dark:border-slate-800/60 text-slate-400 dark:text-slate-500 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => !answerChecked && setSelectedOption(optIdx)}
                      disabled={answerChecked}
                      className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all shadow-3xs cursor-pointer ${cardStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-mono font-bold border ${
                          isSelected && !answerChecked
                            ? "bg-blue-100 border-blue-300 text-blue-600 dark:bg-blue-900/40 dark:border-blue-700 dark:text-blue-300"
                            : answerChecked && isCorrect
                            ? "bg-emerald-100 border-emerald-300 text-emerald-600 dark:bg-emerald-900/40 dark:border-emerald-700 dark:text-emerald-300"
                            : answerChecked && isSelected
                            ? "bg-rose-100 border-rose-300 text-rose-600 dark:bg-rose-900/40 dark:border-rose-700 dark:text-rose-300"
                            : "bg-slate-50 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400"
                        }`}>
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="text-[13.5px] font-medium leading-relaxed">{option}</span>
                      </div>
                      
                      {/* Checked visual indicators */}
                      {answerChecked && isCorrect && <CheckCircle className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />}
                      {answerChecked && isSelected && !isCorrect && <XCircle className="w-4.5 h-4.5 text-rose-500 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Explanation Disclosure Box */}
            {answerChecked && (
              <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-3xs animate-fade-in pl-4 sm:pl-13 select-text">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border ${
                    selectedOption === session.questions[session.currentIndex].correctAnswer
                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                      : "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                  }`}>
                    {selectedOption === session.questions[session.currentIndex].correctAnswer ? "Correct Explanation" : "Explanation Guidance"}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans">
                  {session.questions[session.currentIndex].explanation}
                </p>
              </div>
            )}

            {/* Next/Check Action Controls */}
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              {!answerChecked ? (
                <button
                  onClick={handleCheckAnswer}
                  disabled={selectedOption === null}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all text-xs cursor-pointer"
                >
                  Check Answer
                </button>
              ) : (
                <button
                  onClick={handleNextQuestion}
                  className="px-6 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition-all text-xs flex items-center gap-1 shadow-3xs cursor-pointer"
                >
                  {session.currentIndex < session.questions.length - 1 ? "Next Question" : "Complete Quiz"}
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Scorecard Summary State */
          session && (
            <div className="max-w-md mx-auto w-full text-center space-y-6 animate-fade-in py-6">
              <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                {/* Visual Circle Meter */}
                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    className="stroke-slate-200 dark:stroke-slate-700"
                    strokeWidth="6"
                    fill="transparent"
                  />
                  <svg cx="48" cy="48">
                    <circle
                      cx="0"
                      cy="0"
                      r="42"
                      className="stroke-emerald-500 transition-all duration-1000"
                      strokeWidth="6"
                      fill="transparent"
                      strokeDasharray="264"
                      strokeDashoffset={264 - (264 * getPercentage()) / 100}
                    />
                  </svg>
                </svg>
                <div className="flex flex-col items-center">
                  <span className="font-display font-black text-2xl text-slate-900 dark:text-white">{session.score}</span>
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">of {session.questions.length}</span>
                </div>
              </div>

              {/* Feedback */}
              <div className="space-y-1.5">
                <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">{getFeedbackMessage().title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 px-4 leading-relaxed">{getFeedbackMessage().body}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 justify-center pt-2">
                <button
                  onClick={() => handleStartQuiz(session.topic)}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 active:scale-95 transition-all text-xs flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry Same Topic
                </button>
                <button
                  onClick={() => setCurrentStep("setup")}
                  className="px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 active:scale-95 transition-all text-xs flex items-center gap-1.5 shadow-3xs cursor-pointer"
                >
                  New Quiz
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
