import React, { useState, useEffect } from "react";
import ChatInterface from "./components/ChatInterface";
import InteractiveQuiz from "./components/InteractiveQuiz";
import MockInterview from "./components/MockInterview";
import ResumeBuilder from "./components/ResumeBuilder";
import PomodoroTimer from "./components/PomodoroTimer";
import ActivityHistoryLog from "./components/ActivityHistoryLog";
import WebBuilder from "./components/WebBuilder";
import GalleryView from "./components/GalleryView";
import { getHistory, HistoryItem } from "./lib/history";
import { 
  Sparkles, 
  MessageSquare, 
  GraduationCap, 
  Terminal, 
  FileText, 
  Clock, 
  User, 
  Award,
  ShieldCheck,
  Compass,
  Briefcase,
  History,
  LogOut,
  Mail,
  Lock,
  Key,
  Chrome,
  Bell,
  Inbox,
  Send,
  CheckCircle2,
  AlertTriangle,
  X,
  Plus,
  Code2,
  Sun,
  Moon,
  Menu,
  Image as ImageIcon
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"chat" | "quiz" | "interview" | "resume" | "productivity" | "history" | "webbuilder" | "gallery">("chat");
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("ro264_theme") as "light" | "dark") || "light";
  });
  const [recentActivities, setRecentActivities] = useState<HistoryItem[]>([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const [user, setUser] = useState<{ name: string; email: string; avatar?: string; authMethod: string } | null>(() => {
    const saved = localStorage.getItem("ro264_ai_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [authTab, setAuthTab] = useState<"google" | "otp">("google");
  const [emailInput, setEmailInput] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [simulatedInboxOpen, setSimulatedInboxOpen] = useState(false);
  const [simulatedEmails, setSimulatedEmails] = useState<any[]>([]);
  
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastContent, setBroadcastContent] = useState("");
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);
  const [broadcastLoading, setBroadcastLoading] = useState(false);

  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load announcements & inbox on boot
  useEffect(() => {
    fetchAnnouncements();
    fetchSimulatedEmails();
    
    // Poll for simulation updates
    const timer = setInterval(() => {
      fetchSimulatedEmails();
      fetchAnnouncements();
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch("/api/auth/announcements");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType || !contentType.includes("application/json")) {
        return;
      }
      const data = await res.json();
      if (data && data.announcements) {
        setAnnouncements(data.announcements);
        const lastRead = localStorage.getItem("ro264_announcements_read_count");
        const readCount = lastRead ? parseInt(lastRead, 10) : 0;
        if (data.announcements.length > readCount) {
          setUnreadCount(data.announcements.length - readCount);
        }
      }
    } catch (err) {
      console.warn("Polling announcements fallback:", err);
    }
  };

  const fetchSimulatedEmails = async () => {
    try {
      const res = await fetch("/api/auth/simulated-inbox");
      const contentType = res.headers.get("content-type");
      if (!res.ok || !contentType || !contentType.includes("application/json")) {
        return;
      }
      const data = await res.json();
      if (data && data.emails) {
        setSimulatedEmails(data.emails);
      }
    } catch (err) {
      console.warn("Polling emails fallback:", err);
    }
  };

  const markAnnouncementsRead = () => {
    localStorage.setItem("ro264_announcements_read_count", announcements.length.toString());
    setUnreadCount(0);
  };

  // Google Sign-In Simulation
  const handleGoogleLogin = async (e?: React.FormEvent, customEmail?: string) => {
    if (e) e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    
    const emailToUse = customEmail || emailInput || "pardhupavan457@gmail.com";
    const nameToUse = emailToUse.split("@")[0].split(".").map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(" ");
    
    try {
      const res = await fetch("/api/auth/google-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailToUse,
          name: nameToUse,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${nameToUse}`
        })
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Received an unexpected HTML/text response from the server. Please try again.");
      }
      
      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        localStorage.setItem("ro264_ai_user", JSON.stringify(data.user));
      } else {
        setAuthError(data.error || "Failed to log in with Google");
      }
    } catch (err: any) {
      setAuthError(err.message || "Network error occurred");
    } finally {
      setUser({
        name: nameToUse,
        email: emailToUse,
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${nameToUse}`,
        authMethod: "google"
      });
      setAuthLoading(false);
    }
  };

  // Register OTP trigger
  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !emailInput.includes("@")) {
      setAuthError("Please enter a valid email address");
      return;
    }
    setAuthLoading(true);
    setAuthError("");
    
    try {
      const res = await fetch("/api/auth/register-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput })
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Received an unexpected HTML/text response from the server. Please try again.");
      }
      
      const data = await res.json();
      if (res.ok && data.success) {
        setOtpSent(true);
        fetchSimulatedEmails();
        setSimulatedInboxOpen(true); // Pop up mail simulator to show code!
      } else {
        setAuthError(data.error || "Failed to send OTP code");
      }
    } catch (err: any) {
      setAuthError(err.message || "Network error occurred");
    } finally {
      setAuthLoading(false);
    }
  };

  // Verify OTP trigger
  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpInput) {
      setAuthError("Please enter the 6-digit OTP code");
      return;
    }
    setAuthLoading(true);
    setAuthError("");
    
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput, otp: otpInput })
      });
      
      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Received an unexpected HTML/text response from the server. Please try again.");
      }
      
      const data = await res.json();
      if (res.ok && data.success) {
        setUser(data.user);
        localStorage.setItem("ro264_ai_user", JSON.stringify(data.user));
        setSimulatedInboxOpen(false);
      } else {
        setAuthError(data.error || "Invalid or expired OTP code");
      }
    } catch (err: any) {
      setAuthError(err.message || "Network error occurred");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = () => {
    if (confirm("Are you sure you want to sign out of your Ro264.ai workspace?")) {
      setUser(null);
      localStorage.removeItem("ro264_ai_user");
      setEmailInput("");
      setOtpInput("");
      setOtpSent(false);
    }
  };

  const handleBroadcastAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastContent.trim()) return;
    setBroadcastLoading(true);
    
    try {
      const res = await fetch("/api/auth/broadcast-announcement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: broadcastTitle,
          content: broadcastContent,
          author: user?.name || "Workspace Admin"
        })
      });
      if (res.ok) {
        setBroadcastSuccess(true);
        setBroadcastTitle("");
        setBroadcastContent("");
        fetchAnnouncements();
        fetchSimulatedEmails();
        setTimeout(() => setBroadcastSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBroadcastLoading(false);
    }
  };

  useEffect(() => {
    const updateRecent = () => {
      setRecentActivities(getHistory().slice(0, 3));
    };
    updateRecent();
    window.addEventListener("ro264-ai-history-updated", updateRecent);
    return () => window.removeEventListener("ro264-ai-history-updated", updateRecent);
  }, []);

  // Handle integrated quick action transitions from the chat landing window
  const handleSuggestTopic = (topic: string, view: string) => {
    if (view === "quiz") {
      setActiveTab("quiz");
    } else if (view === "interview") {
      setActiveTab("interview");
    } else if (view === "resume") {
      setActiveTab("resume");
    }
  };

  const tabs = [
    { id: "chat", name: "Chat Interface", icon: MessageSquare, description: "Personal AI Mentor" },
    { id: "quiz", name: "Study Partner", icon: GraduationCap, description: "Adaptive Quizzes" },
    { id: "interview", name: "Mock Interview", icon: Terminal, description: "Technical Prep" },
    { id: "resume", name: "Resume Optimizer", icon: FileText, description: "ATS Optimizations" },
    { id: "webbuilder", name: "Web Builder Labs", icon: Code2, description: "HTML/CSS/JS Sandbox" },
    { id: "productivity", name: "Focus & Planner", icon: Clock, description: "Pomodoro Goals" },
    { id: "gallery", name: "AI Image Gallery", icon: ImageIcon, description: "Generated Art Studio" },
    { id: "history", name: "Performance History", icon: History, description: "Transcript Audit Logs" },
  ] as const;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen w-screen bg-slate-50 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] p-4 font-sans select-none antialiased">
        <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl p-8 shadow-[0_12px_40px_rgba(0,0,0,0.03)] flex flex-col space-y-6 relative overflow-hidden animate-fade-in">
          {/* Top glowing bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-blue-500" />
          
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-blue-600 text-white font-extrabold text-lg rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-blue-500/20 tracking-wide">
              Ro
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Ro264.ai Workbench</h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Secure student & professional portal. Authenticate using Google Credentials or verify with a secure Email OTP verification code.
            </p>
          </div>

          {/* Authentication Selection Tabs */}
          <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-2xl border border-slate-200/60">
            <button
              onClick={() => {
                setAuthTab("google");
                setAuthError("");
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                authTab === "google"
                  ? "bg-white text-slate-900 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                <Chrome className="w-3.5 h-3.5" />
                Google Account
              </span>
            </button>
            <button
              onClick={() => {
                setAuthTab("otp");
                setAuthError("");
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                authTab === "otp"
                  ? "bg-white text-slate-900 shadow-3xs"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                OTP Verification
              </span>
            </button>
          </div>

          {authError && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-700 rounded-xl text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {/* Google Auth Stage */}
          {authTab === "google" ? (
            <div className="space-y-4">
              <div className="space-y-2.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Choose google credential account</span>
                
                <button
                  onClick={() => handleGoogleLogin(undefined, "pardhupavan457@gmail.com")}
                  disabled={authLoading}
                  className="w-full p-4 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-all text-xs font-semibold flex items-center justify-between text-left shadow-3xs hover:translate-y-[-1px] group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-700">
                      PP
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">Pavan Pardhu</p>
                      <p className="text-[10px] text-slate-400 font-mono font-normal">pardhupavan457@gmail.com</p>
                    </div>
                  </div>
                  <Chrome className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
                </button>

                <div className="relative flex py-2 items-center">
                  <div className="flex-grow border-t border-slate-200"></div>
                  <span className="flex-shrink mx-3 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Or Use Another Email</span>
                  <div className="flex-grow border-t border-slate-200"></div>
                </div>

                <form onSubmit={handleGoogleLogin} className="space-y-3">
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="Enter other google email..."
                      className="w-full pl-9 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 transition-all font-sans"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authLoading || !emailInput}
                    className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    <Chrome className="w-3.5 h-3.5" />
                    {authLoading ? "Authorizing via Google..." : "Secure Login with Google Account"}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* OTP Auth Stage */
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOTP} className="space-y-3">
                  <div className="p-3.5 bg-blue-50/50 border border-blue-100 rounded-2xl text-[11px] text-blue-700 space-y-1 text-left">
                    <p className="font-bold flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" /> Real Email Verification Active
                    </p>
                    <p className="leading-relaxed">
                      If SMTP credentials are set in your workspace secrets, we will dispatch a real OTP code to your inbox.
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Otherwise, retrieve your OTP code instantly from our Simulated Mailbox at the bottom right.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter your registration email..."
                        className="w-full pl-9 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-xs focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 transition-all font-sans"
                      />
                    </div>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={authLoading || !emailInput}
                    className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {authLoading ? "Sending OTP Code..." : "Send Verification OTP"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-3">
                  <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-2xl text-[11px] text-emerald-700 text-center">
                    An OTP code has been dispatched to <strong className="font-semibold">{emailInput}</strong>. Check your real inbox or the Simulated Email Client below to retrieve it!
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Enter 6-Digit OTP Code</label>
                    <div className="relative">
                      <Key className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        maxLength={6}
                        required
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        placeholder="Type verification code..."
                        className="w-full pl-9 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-800 placeholder-slate-400 text-xs text-center tracking-widest font-mono font-bold focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 transition-all"
                      />
                    </div>
                  </div>
                  
                  <button
                    type="submit"
                    disabled={authLoading || !otpInput}
                    className="w-full py-3.5 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-500 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-all text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/10 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    {authLoading ? "Verifying..." : "Verify OTP & Complete Registration"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="w-full py-2 text-center text-xs text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    Back to Email Input
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Floating Mail Inbox Simulator for Auth Screen */}
        <div className="fixed bottom-6 right-6 z-50">
          <button
            onClick={() => setSimulatedInboxOpen(!simulatedInboxOpen)}
            className="flex items-center gap-2 px-4 py-3 bg-slate-900 text-white rounded-full hover:bg-slate-800 shadow-lg active:scale-95 transition-all text-xs font-bold select-none cursor-pointer"
          >
            <Inbox className="w-4 h-4 animate-bounce" />
            <span>📬 Simulated Email Inbox ({simulatedEmails.length})</span>
          </button>
        </div>

        {/* Simulated Inbox Modal */}
        {simulatedInboxOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
              <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-slate-900">
                  <Inbox className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-sm">Pardhu's Simulated Email Client</h3>
                </div>
                <button
                  onClick={() => setSimulatedInboxOpen(false)}
                  className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {simulatedEmails.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <Inbox className="w-8 h-8 mx-auto text-slate-300 stroke-[1.5]" />
                    <p className="text-xs">No emails received yet.</p>
                    <p className="text-[10px] max-w-xs mx-auto">Emails with registration OTP codes and update notifications will be captured and displayed here in real-time!</p>
                  </div>
                ) : (
                  simulatedEmails.map((email) => (
                    <div key={email.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col space-y-2 select-text text-left">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span>To: {email.to}</span>
                        <span>{new Date(email.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-800">{email.subject}</h4>
                      <p className="text-xs text-slate-600 whitespace-pre-wrap font-sans leading-relaxed pt-1 border-t border-slate-100">{email.body}</p>
                      {email.otp && (
                        <div className="pt-2">
                          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded border border-blue-100 font-mono">
                            OTP CODE: {email.otp}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex h-screen w-screen overflow-hidden font-sans antialiased select-none transition-colors duration-300 ${theme === "dark" ? "dark bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"}`}>
      {/* Mobile Sidebar Overlay Backdrop */}
      {isMobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 lg:hidden animate-fade-in"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <nav className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 flex flex-col h-full border-r border-slate-800 transition-transform duration-300 transform
        ${isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:relative lg:translate-x-0 lg:flex lg:shrink-0
      `}>
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-md shadow-blue-500/20">
                Ro
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Ro264.ai</span>
            </div>

            <div className="flex items-center gap-1">
              {/* Broadcast Bell in Sidebar header */}
              <button
                onClick={() => {
                  setBroadcastOpen(true);
                  markAnnouncementsRead();
                }}
                className="relative p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer shrink-0"
                title="Publish New Features & Announcements"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
                )}
              </button>

              {/* Close Sidebar Button on Mobile */}
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all cursor-pointer shrink-0 lg:hidden"
                title="Close Navigation"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 px-3 space-y-1.5 overflow-y-auto">
          <div className="text-xs font-semibold text-slate-500 px-3 py-2 uppercase tracking-wider">
            Navigation
          </div>
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setIsMobileSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${
                  isSelected
                    ? "bg-slate-800 text-white shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                }`}
              >
                <TabIcon className={`w-5 h-5 ${isSelected ? "text-blue-500" : "text-slate-400"}`} />
                <div className="flex-1 min-w-0">
                  <p className="truncate leading-tight">{tab.name}</p>
                  <p className="text-[10px] text-slate-500 truncate leading-none mt-0.5">{tab.description}</p>
                </div>
              </button>
            );
          })}

          {recentActivities.length > 0 && (
            <div className="pt-4 border-t border-slate-800/80 mt-4 space-y-2.5">
              <div className="flex items-center justify-between px-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                  Recent Progress
                </span>
                <button 
                  onClick={() => setActiveTab("history")} 
                  className="text-[9px] font-bold text-blue-400 hover:text-blue-300 uppercase tracking-wide transition-colors"
                >
                  View Logs
                </button>
              </div>
              <div className="space-y-1.5 px-1">
                {recentActivities.map((act) => (
                  <div 
                    key={act.id} 
                    onClick={() => setActiveTab("history")}
                    className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded bg-slate-800/20 hover:bg-slate-800/50 text-[11px] text-slate-400 hover:text-white cursor-pointer transition-all border border-transparent hover:border-slate-800/80"
                    title={act.title}
                  >
                    <span className="text-blue-500 shrink-0">•</span>
                    <span className="truncate flex-1 font-medium">{act.title.replace("Mock Interview: ", "").replace("Quiz: ", "").replace("Completed ", "")}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Footer in Sidebar */}
        <div className="mt-auto p-4 border-t border-slate-800/80 bg-slate-950/30">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8.5 h-8.5 rounded-full bg-blue-600 border border-blue-500 flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-md">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  user.name.slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-white truncate leading-tight">{user.name}</div>
                <div className="text-[9px] text-slate-500 truncate leading-none">{user.email}</div>
              </div>
            </div>
            
            <div className="flex items-center gap-1 shrink-0">
              {/* Premium Light/Dark Theme Switcher */}
              <button
                onClick={() => {
                  const nextTheme = theme === "light" ? "dark" : "light";
                  setTheme(nextTheme);
                  localStorage.setItem("ro264_theme", nextTheme);
                }}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-amber-400 rounded-lg transition-all cursor-pointer"
                title={`Switch to ${theme === "light" ? "Dark Theme" : "Light Theme"}`}
              >
                {theme === "light" ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              </button>

              <button
                onClick={handleSignOut}
                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-rose-400 rounded-lg transition-colors cursor-pointer"
                title="Sign Out of Session"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-50 dark:bg-slate-950 select-text">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 md:px-8 shrink-0 shadow-xs select-none">
          <div className="flex items-center gap-3">
            {/* Hamburger Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="p-2 -ml-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400 transition-colors lg:hidden cursor-pointer"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <span className="text-xs md:text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 md:w-2.5 md:h-2.5 bg-emerald-500 rounded-full animate-pulse"></span>
              System Ready
            </span>
            <span className="h-4 w-px bg-slate-200 dark:bg-slate-800 hidden sm:inline"></span>
            <span className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium italic hidden sm:inline">
              "Accuracy over guessing"
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Direct Admin Update Broadcaster Trigger */}
            <button
              onClick={() => {
                setBroadcastOpen(true);
                markAnnouncementsRead();
              }}
              className="relative flex bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full px-2.5 py-1.5 items-center gap-1.5 text-[10px] md:text-xs font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-3xs cursor-pointer transition-all"
            >
              <Bell className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-swing" />
              <span className="hidden xs:inline">Features Portal</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white font-mono text-[9px] font-black">
                  {unreadCount}
                </span>
              )}
            </button>
            <div className="flex bg-slate-50 dark:bg-slate-800 rounded-full px-2.5 py-1.5 items-center gap-1.5 text-[10px] md:text-xs font-bold text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shadow-3xs">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span className="hidden xs:inline">PRIVACY SECURE</span>
            </div>
          </div>
        </header>

        {/* Content Viewport Container */}
        <div className={`flex-1 flex flex-col min-h-0 overflow-hidden ${
          activeTab === "chat" 
            ? "p-0 lg:p-6 bg-slate-50 dark:bg-slate-950" 
            : "p-3 sm:p-4 md:p-6 lg:p-8 overflow-y-auto space-y-6 bg-slate-50 dark:bg-slate-950"
        }`}>
          <div className="max-w-6xl mx-auto w-full h-full flex flex-col min-h-0">
            {activeTab !== "chat" && (
              <section className="mb-4 select-none shrink-0">
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                  {activeTab === "quiz" && "Concept Mastery Practice"}
                  {activeTab === "interview" && "Interviewer Evaluation Panel"}
                  {activeTab === "resume" && "ATS Optimization Engine"}
                  {activeTab === "webbuilder" && "HTML/CSS/JS Coding Lab Sandbox"}
                  {activeTab === "productivity" && "Focus & Goal Manager"}
                  {activeTab === "gallery" && "AI Generated Art Studio Gallery"}
                  {activeTab === "history" && "Activity History & Performance Log"}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {activeTab === "quiz" && "Custom-tailored pedagogy quizzes calibrated for software principles."}
                  {activeTab === "interview" && "Practice your technical explanations verbally or in writing with immediate critique."}
                  {activeTab === "resume" && "Google X-Y-Z formula bullets audit to clear automated ATS screenings."}
                  {activeTab === "webbuilder" && "Design, write, and execute responsive websites in real-time with an interactive debugger."}
                  {activeTab === "productivity" && "Structure study goals with interval countdown focus timers."}
                  {activeTab === "gallery" && "Browse, search, download, and copy prompts for all your previously generated AI images."}
                  {activeTab === "history" && "Audit study partner quizzes, technical mocks, resume compatibility audits, and focus logs."}
                </p>
              </section>
            )}

            {/* Dynamic Panel Frame Display */}
            <div className={`flex-1 min-h-0 flex flex-col relative z-0 ${
              activeTab === "chat" 
                ? "" 
                : "bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden"
            }`}>
              {activeTab === "chat" && (
                <ChatInterface onSuggestTopic={handleSuggestTopic} />
              )}
              {activeTab === "quiz" && (
                <InteractiveQuiz />
              )}
              {activeTab === "interview" && (
                <MockInterview />
              )}
              {activeTab === "resume" && (
                <ResumeBuilder />
              )}
              {activeTab === "webbuilder" && (
                <WebBuilder />
              )}
              {activeTab === "productivity" && (
                <PomodoroTimer />
              )}
              {activeTab === "gallery" && (
                <GalleryView onNavigateToChat={() => setActiveTab("chat")} />
              )}
              {activeTab === "history" && (
                <ActivityHistoryLog />
              )}
            </div>
          </div>
        </div>

        {/* Feature Broadcast Announcements Modal */}
        {broadcastOpen && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-3xs flex items-center justify-center p-4 z-50 animate-fade-in select-none">
            <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
              <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2.5 text-slate-900">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-sm">Feature Announcements & Workspace Broadcasting</h3>
                </div>
                <button
                  onClick={() => setBroadcastOpen(false)}
                  className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Admin broadcast feature updates */}
                <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-4 text-left">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <h4 className="font-bold text-xs text-blue-800 uppercase tracking-wider">Broadcast a New Feature (Simulation Console)</h4>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-normal">
                    Write a custom feature or platform update here. Broadcasting will publish it to the workbench updates list, and instantly **dispatch email notifications** to all verified student emails (like <strong className="font-semibold">{user.email}</strong>)!
                  </p>

                  <form onSubmit={handleBroadcastAnnouncement} className="space-y-3 pt-1">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Update Subject / Title</label>
                      <input
                        type="text"
                        required
                        value={broadcastTitle}
                        onChange={(e) => setBroadcastTitle(e.target.value)}
                        placeholder="e.g. Added real-time PDF extraction capabilities..."
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg placeholder-slate-400 text-xs text-slate-700 focus:outline-none focus:border-blue-500/60 transition-all font-sans"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Announcement Content Details</label>
                      <textarea
                        required
                        rows={3}
                        value={broadcastContent}
                        onChange={(e) => setBroadcastContent(e.target.value)}
                        placeholder="Detail the update... Users will receive an email notice about this change instantly."
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg placeholder-slate-400 text-xs text-slate-700 focus:outline-none focus:border-blue-500/60 transition-all font-sans"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {broadcastSuccess ? (
                        <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 animate-pulse">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Published and emails sent!
                        </span>
                      ) : <span />}
                      <button
                        type="submit"
                        disabled={broadcastLoading || !broadcastTitle.trim() || !broadcastContent.trim()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-blue-500/10 active:scale-95 cursor-pointer disabled:opacity-40"
                      >
                        {broadcastLoading ? "Broadcasting..." : "Broadcast & Email Users 📢"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Published Updates list */}
                <div className="space-y-4 text-left">
                  <h4 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Historical Workbench Announcements</h4>
                  {announcements.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No announcements found.</p>
                  ) : (
                    announcements.map((announce: any) => (
                      <div key={announce.id} className="p-4 rounded-xl border border-slate-200 bg-white select-text space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                          <span>By: {announce.author}</span>
                          <span>{new Date(announce.timestamp).toLocaleDateString()}</span>
                        </div>
                        <h5 className="font-bold text-xs text-slate-800">{announce.title}</h5>
                        <p className="text-xs text-slate-600 leading-relaxed pt-1.5 border-t border-slate-100">{announce.content}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
