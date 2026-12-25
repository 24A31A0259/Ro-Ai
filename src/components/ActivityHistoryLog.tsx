import React, { useState, useEffect, useRef } from "react";
import { HistoryItem, getHistory, clearHistory, addHistoryItem } from "../lib/history";
import { sendChatMessage } from "../lib/api";
import { 
  History, 
  Trash2, 
  Download, 
  GraduationCap, 
  Terminal, 
  FileText, 
  Clock, 
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Award,
  BookOpen,
  CheckCircle2,
  ListTodo,
  Search,
  X,
  Code2,
  Plus,
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  Sparkles
} from "lucide-react";

const SUPPORTED_LANGUAGES = [
  { code: "en-US", name: "English (US)", flag: "🇺🇸" },
  { code: "en-GB", name: "English (UK)", flag: "🇬🇧" },
  { code: "es-ES", name: "Spanish (Spain)", flag: "🇪🇸" },
  { code: "es-MX", name: "Spanish (Mexico)", flag: "🇲🇽" },
  { code: "fr-FR", name: "French (France)", flag: "🇫🇷" },
  { code: "de-DE", name: "German (Germany)", flag: "🇩🇪" },
  { code: "it-IT", name: "Italian (Italy)", flag: "🇮🇹" },
  { code: "pt-BR", name: "Portuguese (Brazil)", flag: "🇧🇷" },
  { code: "hi-IN", name: "Hindi (India)", flag: "🇮🇳" },
  { code: "zh-CN", name: "Chinese (Simplified)", flag: "🇨🇳" },
  { code: "ja-JP", name: "Japanese (Japan)", flag: "🇯🇵" },
  { code: "ko-KR", name: "Korean (South Korea)", flag: "🇰🇷" },
];

export default function ActivityHistoryLog() {
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
  const [filter, setFilter] = useState<"all" | "chat" | "quiz" | "interview" | "resume" | "productivity" | "web">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Spoken Note & Microphone API States
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcriptText, setTranscriptText] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteCategory, setNoteCategory] = useState<"study" | "interview">("study");
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const [isAIPolishing, setIsAIPolishing] = useState(false);
  const [recordingError, setRecordingError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);
  const recognitionRef = useRef<any>(null);

  // Audio recording toggle/handlers
  const startRecording = async () => {
    setRecordingError(null);
    setAudioUrl(null);
    audioChunksRef.current = [];
    setRecordingTime(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      // Real-time Speech-to-Text SpeechRecognition API
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = selectedLanguage;

        recognition.onresult = (event: any) => {
          let interimTranscript = "";
          let finalTranscript = "";

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          if (finalTranscript) {
            setTranscriptText(prev => prev + (prev ? " " : "") + finalTranscript);
          }
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
        };

        recognitionRef.current = recognition;
        recognition.start();
      }

      mediaRecorder.start();
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error("Failed to start audio recording:", err);
      setRecordingError(
        err.name === "NotAllowedError" || err.message?.includes("permission")
          ? "Microphone permission was denied. Please allow mic access in your browser."
          : "Could not access microphone. Please check your system settings."
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error(e);
      }
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setIsRecording(false);
  };

  const closeRecordModal = () => {
    stopRecording();
    setIsRecordModalOpen(false);
    setAudioUrl(null);
    setTranscriptText("");
    setNoteTitle("");
    setRecordingError(null);
  };

  const handleAIPolish = async () => {
    if (!transcriptText.trim()) return;
    setIsAIPolishing(true);
    try {
      const response = await sendChatMessage([
        {
          id: `polish-${Date.now()}`,
          role: "user",
          text: `Please clean up and professionalize this raw spoken audio transcript. Format it as a beautifully structured study note or interview reflection, using appropriate headings, subheadings, and bullet points if needed. Preserve all the technical concepts and exact details spoken, but remove filler words, hesitation, grammar mistakes, and repetitive thoughts.

Raw Spoken Transcript:
"${transcriptText}"`,
          timestamp: new Date().toISOString()
        }
      ], "You are Rohit AI's professional note enhancer. Your job is to format raw voice transcripts into clean, beautiful, structured markdown-style notes with headings and bullets. Return only the final polished text.");
      setTranscriptText(response);
    } catch (err) {
      console.error("AI polishing failed:", err);
      alert("AI Polishing failed. Please review your raw transcript or check your connection.");
    } finally {
      setIsAIPolishing(false);
    }
  };

  const handleSaveSpokenNote = () => {
    if (!transcriptText.trim()) return;

    const finalTitle = noteTitle.trim() || (noteCategory === "study" ? "Spoken Study Notes" : "Interview Reflection Note");
    const finalDesc = `Voice recorded and transcribed on ${new Date().toLocaleDateString()}`;

    addHistoryItem({
      type: noteCategory === "study" ? "productivity" : "interview",
      title: finalTitle,
      description: finalDesc,
      details: {
        isVoiceNote: true,
        transcript: transcriptText,
        audioUrl: audioUrl,
        category: noteCategory,
        language: selectedLanguage,
      }
    });

    closeRecordModal();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Load history and register change listeners
  useEffect(() => {
    const load = () => {
      setHistoryList(getHistory());
    };
    load();
    window.addEventListener("ro264-ai-history-updated", load);
    return () => {
      window.removeEventListener("ro264-ai-history-updated", load);
    };
  }, []);

  const handleClear = () => {
    if (confirm("Are you sure you want to permanently delete all performance records and activity logs? This action cannot be undone.")) {
      clearHistory();
    }
  };

  const handleExportTranscript = () => {
    if (historyList.length === 0) return;

    let text = `==================================================\n`;
    text += `         RO264.AI STUDENT ACADEMIC TRANSCRIPT    \n`;
    text += `         Generated: ${new Date().toLocaleString()}     \n`;
    text += `==================================================\n\n`;

    // Calculate quick stats
    const quizzes = historyList.filter(h => h.type === "quiz");
    const interviews = historyList.filter(h => h.type === "interview");
    const resumes = historyList.filter(h => h.type === "resume");
    const focus = historyList.filter(h => h.type === "productivity");

    text += `STUDENT WORKBENCH METRICS SUMMARY:\n`;
    text += `--------------------------------------------------\n`;
    text += `- Total Registered Activities: ${historyList.length}\n`;
    if (quizzes.length > 0) {
      const avgQuiz = Math.round(quizzes.reduce((acc, q) => acc + (q.score || 0), 0) / quizzes.length);
      text += `- Adaptive Quizzes Taken: ${quizzes.length} (Average Score: ${avgQuiz}%)\n`;
    }
    if (interviews.length > 0) {
      const avgInt = Math.round(interviews.reduce((acc, i) => acc + (i.score || 0), 0) / interviews.length);
      text += `- Technical Mock Interviews: ${interviews.length} (Average Score: ${avgInt}%)\n`;
    }
    if (resumes.length > 0) {
      const avgRes = Math.round(resumes.reduce((acc, r) => acc + (r.score || 0), 0) / resumes.length);
      text += `- Resume ATS Audits Conducted: ${resumes.length} (Average Match: ${avgRes}%)\n`;
    }
    if (focus.length > 0) {
      text += `- Productivity Sprints & Goals: ${focus.length}\n`;
    }
    text += `--------------------------------------------------\n\n`;

    text += `DETAILED ACTIVITY LEDGER:\n`;
    text += `==================================================\n`;

    historyList.forEach((item, idx) => {
      const date = new Date(item.timestamp).toLocaleString();
      text += `[${idx + 1}] ${date} | TYPE: ${item.type.toUpperCase()}\n`;
      text += `    Title: ${item.title}\n`;
      text += `    Summary: ${item.description}\n`;
      if (item.score !== undefined) {
        text += `    Acquired Score: ${item.score}/100\n`;
      }
      if (item.details) {
        text += `    Metadata details:\n`;
        Object.entries(item.details).forEach(([key, val]) => {
          text += `      - ${key}: ${typeof val === "object" ? JSON.stringify(val) : val}\n`;
        });
      }
      text += `--------------------------------------------------\n`;
    });

    text += `\n==================================================\n`;
    text += `         END OF TRANSCRIPT - POWERED BY RO264.AI  \n`;
    text += `==================================================\n`;

    // Download file in browser
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ro264-ai-performance-transcript-${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getIcon = (type: HistoryItem["type"]) => {
    switch (type) {
      case "chat": return <MessageSquare className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
      case "quiz": return <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case "interview": return <Terminal className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      case "resume": return <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
      case "productivity": return <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case "web": return <Code2 className="w-4 h-4 text-pink-600 dark:text-pink-400" />;
    }
  };

  const getTypeStyle = (type: HistoryItem["type"]) => {
    switch (type) {
      case "chat": return "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-100 dark:border-sky-900/30";
      case "quiz": return "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30";
      case "interview": return "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border-indigo-100 dark:border-indigo-900/30";
      case "resume": return "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-100 dark:border-purple-900/30";
      case "productivity": return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-100 dark:border-amber-900/30";
      case "web": return "bg-pink-50 dark:bg-pink-950/40 text-pink-700 dark:text-pink-400 border-pink-100 dark:border-pink-900/30";
    }
  };

  const filteredHistory = historyList
    .filter(h => filter === "all" ? true : h.type === filter)
    .filter(h => {
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      const matchTitle = h.title?.toLowerCase().includes(term);
      const matchDesc = h.description?.toLowerCase().includes(term);
      const matchType = h.type?.toLowerCase().includes(term);
      let matchDetails = false;
      if (h.details) {
        matchDetails = Object.values(h.details).some(val => 
          String(val).toLowerCase().includes(term)
        );
      }
      return matchTitle || matchDesc || matchType || matchDetails;
    });

  // Statistics calculation
  const totalCount = historyList.length;
  const quizScores = historyList.filter(h => h.type === "quiz" && h.score !== undefined).map(h => h.score!);
  const avgQuizScore = quizScores.length > 0 ? Math.round(quizScores.reduce((a,b) => a+b, 0) / quizScores.length) : null;

  const interviewScores = historyList.filter(h => h.type === "interview" && h.score !== undefined).map(h => h.score!);
  const avgInterviewScore = interviewScores.length > 0 ? Math.round(interviewScores.reduce((a,b) => a+b, 0) / interviewScores.length) : null;

  const resumeScores = historyList.filter(h => h.type === "resume" && h.score !== undefined).map(h => h.score!);
  const avgResumeScore = resumeScores.length > 0 ? Math.round(resumeScores.reduce((a,b) => a+b, 0) / resumeScores.length) : null;

  const focusCount = historyList.filter(h => h.type === "productivity").length;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 rounded-none lg:rounded-xl overflow-hidden relative transition-colors duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 z-10 shrink-0 gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/10 shrink-0">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-sm sm:text-base text-slate-900 dark:text-white flex items-center gap-1.5">
              Performance Log & History Tracker
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-sans">Audit and inspect study achievements and feedback transcripts</p>
          </div>
        </div>

        {historyList.length > 0 && (
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handleExportTranscript}
              className="px-3.5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-500 transition-all text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-500/10 cursor-pointer"
              title="Download official student transcript"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Transcript Report</span>
            </button>
            <button
              onClick={handleClear}
              className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 text-slate-500 dark:text-slate-400 hover:border-rose-200 dark:hover:border-rose-900/40 transition-all cursor-pointer"
              title="Clear entire activity log"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Main Container */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50 dark:bg-slate-950/20 flex flex-col gap-4 sm:gap-6">
        
        {/* Metric Grid (Only show if there is some history) */}
        {totalCount > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
            {/* KPI CARD: TOTAL ACTIVITIES */}
            <div className="p-4 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between shadow-3xs">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Tasks Logged</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900 dark:text-white font-mono">{totalCount}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-450">records</span>
              </div>
            </div>

            {/* KPI CARD: QUIZZES */}
            <div className="p-4 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between shadow-3xs">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Quiz Performance</span>
              <div className="mt-2">
                {avgQuizScore !== null ? (
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">{avgQuizScore}%</span>
                    <span className="text-[9px] font-bold text-emerald-500 dark:text-emerald-400 uppercase">AVG</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 dark:text-slate-500 italic">No quizzes taken</span>
                )}
              </div>
            </div>

            {/* KPI CARD: INTERVIEWS */}
            <div className="p-4 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between shadow-3xs">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Interview Grade</span>
              <div className="mt-2">
                {avgInterviewScore !== null ? (
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono">{avgInterviewScore}%</span>
                    <span className="text-[9px] font-bold text-indigo-500 dark:text-indigo-400 uppercase">AVG</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 dark:text-slate-500 italic">No interview reps</span>
                )}
              </div>
            </div>

            {/* KPI CARD: RESUMES */}
            <div className="p-4 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between shadow-3xs">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Resume Quality</span>
              <div className="mt-2">
                {avgResumeScore !== null ? (
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black text-purple-600 dark:text-purple-400 font-mono">{avgResumeScore}%</span>
                    <span className="text-[9px] font-bold text-purple-500 dark:text-purple-400 uppercase">AVG</span>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400 dark:text-slate-500 italic">No resumes run</span>
                )}
              </div>
            </div>

            {/* KPI CARD: PRODUCTIVITY */}
            <div className="p-4 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col justify-between shadow-3xs grid-cols-subgrid col-span-2 md:col-span-1">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Focus Sprints</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-black text-amber-500 dark:text-amber-450 font-mono">{focusCount}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-450">sessions</span>
              </div>
            </div>
          </div>
        )}

        {/* Filters and List */}
        <div className="flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex-1 shadow-3xs">
          
          {/* Filter Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Activity Ledger Logs</span>
              
              {/* Search Bar with integrated Plus button */}
              <div className="relative w-full sm:w-64 flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search keyword, category, score..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-16 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg placeholder-slate-400 dark:placeholder-slate-500 text-slate-700 dark:text-slate-350 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 transition-all font-sans"
                />
                
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1 bg-slate-50 dark:bg-slate-850 rounded-md py-0.5 px-1 border border-slate-100 dark:border-slate-750">
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="p-0.5 hover:bg-slate-250 dark:hover:bg-slate-700 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer animate-fade-in"
                      title="Clear search query"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                  <span className="h-3.5 w-px bg-slate-250 dark:bg-slate-700" />
                  <button
                    type="button"
                    onClick={() => setIsRecordModalOpen(true)}
                    className="p-0.5 text-blue-600 dark:text-blue-400 hover:text-blue-500 hover:bg-blue-100/40 dark:hover:bg-blue-900/40 rounded transition-all cursor-pointer"
                    title="Record voice study notes or interview reflections"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 overflow-x-auto max-w-full w-full lg:w-auto">
              {([
                { id: "all", label: "All" },
                { id: "chat", label: "Chats" },
                { id: "quiz", label: "Quizzes" },
                { id: "interview", label: "Interviews" },
                { id: "resume", label: "Resume Checks" },
                { id: "productivity", label: "Productivity" },
                { id: "web", label: "Web Sandbox" },
              ] as const).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    filter === tab.id
                      ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-3xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* List Display */}
          <div className="flex-1 overflow-y-auto mt-4 space-y-3 pr-1 min-h-[300px]">
            {filteredHistory.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-12 text-slate-400">
                <History className="w-10 h-10 mb-3 text-slate-300 stroke-[1.5]" />
                <p className="text-sm font-semibold text-slate-600">No matching activities found</p>
                <p className="text-xs max-w-xs mt-1">
                  Complete quizzes, interview mock sessions, or resume checks to generate professional transcripts.
                </p>
              </div>
            ) : (
              filteredHistory.map((item) => {
                const isExpanded = expandedId === item.id;
                const formattedDate = new Date(item.timestamp).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                });

                return (
                  <div 
                    key={item.id} 
                    className={`border rounded-xl transition-all ${
                      isExpanded 
                        ? "border-blue-500/35 bg-blue-50/10 dark:bg-blue-950/10 shadow-3xs" 
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-850"
                    }`}
                  >
                    {/* Log Card Row */}
                    <div 
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className={`p-2 rounded-xl border ${getTypeStyle(item.type)} shrink-0`}>
                          {getIcon(item.type)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{item.title}</h4>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{item.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {item.score !== undefined && (
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350 shadow-3xs">
                            {item.score}%
                          </span>
                        )}
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium whitespace-nowrap">{formattedDate}</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </div>

                    {/* Expandable Technical Details Drawer */}
                    {isExpanded && (
                      <div className="px-4 sm:px-5 pb-5 border-t border-slate-100 dark:border-slate-800/60 pt-4 bg-slate-50/60 dark:bg-slate-900/20 rounded-b-xl text-xs select-text animate-fade-in space-y-3">
                        <p className="font-bold text-slate-800 dark:text-slate-300 uppercase tracking-wider text-[9px] flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                          RECORD METADATA & ARTIFACT DETAILS
                        </p>
                        
                        {item.details?.isVoiceNote ? (
                          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3.5 shadow-3xs">
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 text-sm">
                                <Mic className="w-4 h-4 text-rose-500 animate-pulse" />
                                {item.title}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {item.details.language && (
                                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 flex items-center gap-1 font-sans">
                                    <span className="text-xs">
                                      {SUPPORTED_LANGUAGES.find(l => l.code === item.details.language)?.flag || "🌐"}
                                    </span>
                                    <span>
                                      {SUPPORTED_LANGUAGES.find(l => l.code === item.details.language)?.name || item.details.language}
                                    </span>
                                  </span>
                                )}
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/40 text-rose-600 dark:text-rose-450">
                                  {item.details.category === "study" ? "Spoken Study Note" : "Interview Reflection"}
                                </span>
                              </div>
                            </div>
                            
                            {item.details.audioUrl && (
                              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800 p-2 rounded-lg flex items-center gap-2">
                                <span className="font-bold text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-wider shrink-0 ml-1">Audio Recording:</span>
                                <audio src={item.details.audioUrl} controls className="w-full h-8 outline-none" />
                              </div>
                            )}

                            <div>
                              <p className="font-bold text-blue-600 dark:text-blue-400 text-[10px] uppercase mb-1.5 tracking-wider">Transcribed & Polished Log</p>
                              <div className="text-slate-700 dark:text-slate-200 font-sans text-xs leading-relaxed whitespace-pre-wrap bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 p-3 rounded-xl font-medium shadow-3xs">
                                {item.details.transcript}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <>
                            {item.type === "chat" && item.details && (
                              <div className="space-y-2 animate-fade-in">
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg p-3">
                                  <p className="font-bold text-slate-500 dark:text-slate-450 text-[10px] uppercase mb-1">User Query</p>
                                  <p className="text-slate-850 dark:text-slate-100 font-mono text-[11px] whitespace-pre-wrap">"{item.details.query}"</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg p-3">
                                  <p className="font-bold text-blue-600 dark:text-blue-400 text-[10px] uppercase mb-1">Mentor Response Snippet</p>
                                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-sans text-xs whitespace-pre-wrap">{item.details.responseSnippet}</p>
                                </div>
                              </div>
                            )}

                            {item.type === "quiz" && item.details && (
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in">
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Quiz Subject</p>
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">{item.details.topic}</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Correct Answers</p>
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">{item.details.score} / {item.details.totalQuestions}</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Accuracy Percent</p>
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 font-mono">{item.details.percentage}%</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Pedagogy Grade</p>
                                  <p className={`text-xs font-bold mt-0.5 ${item.details.percentage >= 80 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                                    {item.details.percentage >= 80 ? "Concept Master 🏆" : "Needs Review 📚"}
                                  </p>
                                </div>
                              </div>
                            )}

                            {item.type === "web" && item.details && (
                              <div className="space-y-2 animate-fade-in">
                                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg p-3">
                                  <p className="font-bold text-slate-500 dark:text-slate-450 text-[10px] uppercase mb-1">Sandbox AI Prompt</p>
                                  <p className="text-slate-800 dark:text-slate-100 font-mono text-[11px] whitespace-pre-wrap">"{item.details.prompt || 'Standalone export bundle operation'}"</p>
                                </div>
                                {item.details.linesOfCode && (
                                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg p-3">
                                    <p className="font-bold text-blue-600 dark:text-blue-400 text-[10px] uppercase mb-1">Total Generated Lines of Code</p>
                                    <p className="text-slate-600 dark:text-slate-300 font-sans text-xs">{item.details.linesOfCode} lines of HTML/CSS/JS</p>
                                  </div>
                                )}
                              </div>
                            )}

                            {item.type === "interview" && item.details && (
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in">
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Target Job Role</p>
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 truncate">{item.details.roleName}</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Calibrated Difficulty</p>
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 uppercase tracking-wide font-mono">{item.details.difficulty}</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Evaluator Grade</p>
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5 font-mono">{item.details.score}%</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Hiring Recommendation</p>
                                  <p className={`text-xs font-bold mt-0.5 ${item.details.score >= 80 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                                    {item.details.score >= 90 ? "Strong Hire 🌟" : item.details.score >= 80 ? "Lean Hire 🚀" : "Needs Work 📊"}
                                  </p>
                                </div>
                              </div>
                            )}

                            {item.type === "resume" && item.details && (
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 animate-fade-in">
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg col-span-2">
                                  <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">ATS Impact Statement Readability</p>
                                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed mt-1 font-sans">{item.details.readability}</p>
                                </div>
                                <div className="bg-white dark:bg-slate-900 p-2.5 border border-slate-100 dark:border-slate-850 rounded-lg flex flex-col justify-between">
                                  <div>
                                    <p className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">ATS Compatibility Score</p>
                                    <p className="text-lg font-black text-slate-900 dark:text-white font-mono mt-0.5">{item.details.score}/100</p>
                                  </div>
                                  <span className="text-[9px] text-slate-400 dark:text-slate-500">
                                    Analyzed {item.details.strengthsCount} strengths, {item.details.weaknessesCount} gaps
                                  </span>
                                </div>
                              </div>
                            )}

                            {item.type === "productivity" && item.details && (
                              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg p-3 animate-fade-in">
                                <div className="flex justify-between items-center text-xs">
                                  <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                                    <ListTodo className="w-3.5 h-3.5 text-blue-500" />
                                    {item.title}
                                  </span>
                                  {item.details.duration && (
                                    <span className="font-mono text-slate-500 dark:text-slate-400 font-medium">{item.details.duration} mins block</span>
                                  )}
                                </div>
                                {item.details.category && (
                                  <div className="mt-2 flex gap-1.5 items-center font-mono text-[9px]">
                                    <span className="text-slate-500 dark:text-slate-400 uppercase">Category: {item.details.category}</span>
                                    <span className="text-slate-300 dark:text-slate-700">|</span>
                                    <span className="text-slate-500 dark:text-slate-400 uppercase">Priority: {item.details.priority}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </>
                        )}

                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Spoken Notes Recording Popover Modal */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] animate-scale-up">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between bg-slate-50 dark:bg-slate-950 shrink-0">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30">
                  <Mic className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-950 dark:text-white text-sm font-display">Record Voice Study Note / Reflection</h3>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">Record audio with your mic and transcribe with AI</p>
                </div>
              </div>
              <button 
                onClick={closeRecordModal}
                className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-350 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {recordingError && (
                <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-100 dark:border-rose-900/30 text-rose-700 dark:text-rose-300 text-xs rounded-xl flex items-start gap-2 animate-fade-in font-medium">
                  <span className="mt-0.5">⚠️</span>
                  <p>{recordingError}</p>
                </div>
              )}

              {/* Form Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Reflection Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Dijkstra algorithm notes"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg placeholder-slate-400 dark:placeholder-slate-500 text-slate-700 dark:text-slate-350 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 transition-all font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Category</label>
                  <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-850 rounded-lg h-[34px] items-center">
                    <button
                      type="button"
                      onClick={() => setNoteCategory("study")}
                      className={`flex-1 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                        noteCategory === "study"
                          ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-3xs"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                      }`}
                    >
                      Study Note
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoteCategory("interview")}
                      className={`flex-1 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                        noteCategory === "interview"
                          ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-3xs"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                      }`}
                    >
                      Interview
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">Language</label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => setSelectedLanguage(e.target.value)}
                    disabled={isRecording}
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-350 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 transition-all font-sans disabled:opacity-50 cursor-pointer h-[34px]"
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code} className="dark:bg-slate-900 dark:text-white">
                        {lang.flag} {lang.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Recording Status Area */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/40 flex flex-col items-center justify-center min-h-[140px] text-center space-y-3 relative overflow-hidden">
                {isRecording ? (
                  <>
                    {/* Recording indicator */}
                    <div className="relative">
                      <div className="w-12 h-12 bg-rose-500 text-white rounded-full flex items-center justify-center animate-ping absolute inset-0 opacity-40" />
                      <div className="w-12 h-12 bg-rose-600 text-white rounded-full flex items-center justify-center relative z-10">
                        <Mic className="w-6 h-6 animate-pulse" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-bold text-rose-600 tracking-wider uppercase animate-pulse">RECORDING ACTIVE</p>
                      <p className="font-mono text-xl font-bold text-slate-800 dark:text-slate-100">{formatTime(recordingTime)}</p>
                    </div>

                    {/* Styled CSS visualizer */}
                    <div className="flex items-center justify-center gap-1.5 h-6">
                      <span className="w-1 bg-rose-500 rounded-full animate-bounce-slow" style={{ animationDelay: "0s", height: "100%" }} />
                      <span className="w-1 bg-rose-500 rounded-full animate-bounce-slow" style={{ animationDelay: "0.15s", height: "60%" }} />
                      <span className="w-1 bg-rose-500 rounded-full animate-bounce-slow" style={{ animationDelay: "0.3s", height: "80%" }} />
                      <span className="w-1 bg-rose-500 rounded-full animate-bounce-slow" style={{ animationDelay: "0.45s", height: "40%" }} />
                      <span className="w-1 bg-rose-500 rounded-full animate-bounce-slow" style={{ animationDelay: "0.6s", height: "70%" }} />
                    </div>

                    <button
                      type="button"
                      onClick={stopRecording}
                      className="px-4 py-2 bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" />
                      Stop Recording
                    </button>
                  </>
                ) : (
                  <>
                    <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 rounded-full flex items-center justify-center">
                      <Mic className="w-6 h-6" />
                    </div>
                    
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-250">Ready to dictate</p>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-sans">Press start and speak clearly into your mic</p>
                    </div>

                    <button
                      type="button"
                      onClick={startRecording}
                      className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-500 flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-blue-500/10"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Start Recording
                    </button>
                  </>
                )}
              </div>

              {/* Transcript display / Textarea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Live Transcription Editor</label>
                  
                  {transcriptText.trim() && !isRecording && (
                    <button
                      type="button"
                      onClick={handleAIPolish}
                      disabled={isAIPolishing}
                      className="text-[10px] font-bold text-blue-600 dark:text-blue-450 hover:text-blue-500 dark:hover:text-blue-350 flex items-center gap-1 bg-blue-50 dark:bg-blue-950/40 px-2 py-1 rounded border border-blue-100 dark:border-blue-900/30 cursor-pointer disabled:opacity-50 transition-colors"
                      title="Polish spoken transcript grammar and structure"
                    >
                      <Sparkles className="w-3 h-3 text-blue-600" />
                      {isAIPolishing ? "Polishing with AI..." : "AI Polish & Structure"}
                    </button>
                  )}
                </div>

                <textarea
                  placeholder="Your spoken words will appear here in real-time as you speak... Or you can manually type out notes here directly."
                  value={transcriptText}
                  onChange={(e) => setTranscriptText(e.target.value)}
                  className="w-full h-28 p-3 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl placeholder-slate-400 dark:placeholder-slate-500 text-slate-700 dark:text-slate-300 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-500/20 transition-all resize-none font-sans leading-relaxed"
                />
              </div>

              {/* Audio Player Pre-Listen */}
              {audioUrl && !isRecording && (
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl flex flex-col space-y-1">
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider ml-1">Listen to your recorded audio:</span>
                  <audio src={audioUrl} controls className="w-full h-8 outline-none" />
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={closeRecordModal}
                className="px-4 py-2 text-xs font-bold border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveSpokenNote}
                disabled={!transcriptText.trim() || isRecording || isAIPolishing}
                className="px-4 py-2 text-xs font-bold rounded-lg bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-50 disabled:pointer-events-none cursor-pointer transition-all shadow-md shadow-blue-500/10"
              >
                Save Note to History
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
