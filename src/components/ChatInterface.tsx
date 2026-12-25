import React, { useState, useRef, useEffect } from "react";
import { Message } from "../types";
import { sendChatMessage, sendChatMessageExtended } from "../lib/api";
import { addHistoryItem } from "../lib/history";
import { addGalleryItem } from "../lib/gallery";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Sparkles, 
  Image as ImageIcon, 
  Volume2, 
  VolumeX, 
  Mic, 
  MicOff, 
  Trash2, 
  Copy, 
  Check, 
  FileText, 
  Cpu, 
  BookOpen, 
  TrendingUp, 
  Terminal,
  Paperclip,
  X,
  Download,
  Plus,
  ChevronDown,
  ZoomIn,
  ZoomOut,
  RotateCw,
  Maximize2
} from "lucide-react";

const PRESET_IMAGES = [
  {
    name: "DSA_Recursion_Tree.svg",
    mimeType: "image/svg+xml",
    title: "🌳 DSA Recursion Tree Diagram",
    description: "Sample recursion tree diagram mapping binary merges.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <rect width="100%" height="100%" fill="#0f172a"/>
      <text x="200" y="35" fill="#38bdf8" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle">Recursion Tree: T(N) = 2T(N/2) + O(N)</text>
      <circle cx="200" cy="80" r="18" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
      <text x="200" y="84" fill="#f8fafc" font-family="monospace" font-size="11" text-anchor="middle">N</text>
      <line x1="200" y1="98" x2="120" y2="148" stroke="#64748b" stroke-width="1.5"/>
      <circle cx="120" cy="148" r="16" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
      <text x="120" y="152" fill="#f8fafc" font-family="monospace" font-size="10" text-anchor="middle">N/2</text>
      <line x1="200" y1="98" x2="280" y2="148" stroke="#64748b" stroke-width="1.5"/>
      <circle cx="280" cy="148" r="16" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
      <text x="280" y="152" fill="#f8fafc" font-family="monospace" font-size="10" text-anchor="middle">N/2</text>
      <line x1="120" y1="164" x2="80" y2="204" stroke="#64748b" stroke-width="1"/>
      <circle cx="80" cy="204" r="12" fill="#1e293b" stroke="#0ea5e9" stroke-width="1.5"/>
      <text x="80" y="207" fill="#cbd5e1" font-family="monospace" font-size="8" text-anchor="middle">N/4</text>
      <line x1="120" y1="164" x2="160" y2="204" stroke="#64748b" stroke-width="1"/>
      <circle cx="160" cy="204" r="12" fill="#1e293b" stroke="#0ea5e9" stroke-width="1.5"/>
      <text x="160" y="207" fill="#cbd5e1" font-family="monospace" font-size="8" text-anchor="middle">N/4</text>
      <line x1="280" y1="164" x2="240" y2="204" stroke="#64748b" stroke-width="1"/>
      <circle cx="240" cy="204" r="12" fill="#1e293b" stroke="#0ea5e9" stroke-width="1.5"/>
      <text x="240" y="207" fill="#cbd5e1" font-family="monospace" font-size="8" text-anchor="middle">N/4</text>
      <line x1="280" y1="164" x2="320" y2="204" stroke="#64748b" stroke-width="1"/>
      <circle cx="320" cy="204" r="12" fill="#1e293b" stroke="#0ea5e9" stroke-width="1.5"/>
      <text x="320" y="207" fill="#cbd5e1" font-family="monospace" font-size="8" text-anchor="middle">N/4</text>
    </svg>`
  },
  {
    name: "React_Hooks_Bug.svg",
    mimeType: "image/svg+xml",
    title: "❌ React Bug Compilation Error",
    description: "Sample browser/terminal console showing missing hook imports.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <rect width="100%" height="100%" fill="#180c0c"/>
      <rect x="10" y="10" width="380" height="30" rx="4" fill="#2d1616"/>
      <circle cx="25" cy="25" r="5" fill="#f87171"/>
      <circle cx="40" cy="25" r="5" fill="#fbbf24"/>
      <circle cx="55" cy="25" r="5" fill="#34d399"/>
      <text x="20" y="70" fill="#f87171" font-family="monospace" font-size="12" font-weight="bold">ReferenceError: useState is not defined</text>
      <text x="20" y="100" fill="#fca5a5" font-family="monospace" font-size="10">at App.tsx:12:35</text>
      <text x="20" y="125" fill="#991b1b" font-family="monospace" font-size="10">---------------------------------------</text>
      <text x="20" y="150" fill="#cbd5e1" font-family="monospace" font-size="10">> 12 |   const [data, setData] = useState(null);</text>
      <text x="20" y="170" fill="#ef4444" font-family="monospace" font-size="10">     |                           ^</text>
      <text x="20" y="205" fill="#94a3b8" font-family="monospace" font-size="9">Tip: Import useState from 'react' at line 1.</text>
    </svg>`
  },
  {
    name: "Database_Model_ERD.svg",
    mimeType: "image/svg+xml",
    title: "🗄️ Database E-R Structure",
    description: "Sample entity diagram mapping primary database fields.",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="100%" height="100%">
      <rect width="100%" height="100%" fill="#0f172a"/>
      <text x="200" y="35" fill="#38bdf8" font-family="monospace" font-size="13" font-weight="bold" text-anchor="middle">Entity-Relationship Diagram</text>
      <rect x="30" y="70" width="120" height="100" rx="6" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
      <rect x="30" y="70" width="120" height="25" rx="6" fill="#2563eb"/>
      <text x="90" y="87" fill="#ffffff" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">users</text>
      <text x="40" y="115" fill="#38bdf8" font-family="monospace" font-size="9">🔑 id: VARCHAR</text>
      <text x="40" y="135" fill="#94a3b8" font-family="monospace" font-size="9">👤 name: VARCHAR</text>
      <text x="40" y="155" fill="#94a3b8" font-family="monospace" font-size="9">📧 email: VARCHAR</text>
      <line x1="150" y1="120" x2="250" y2="120" stroke="#64748b" stroke-dasharray="4" stroke-width="2"/>
      <text x="200" y="110" fill="#64748b" font-family="monospace" font-size="9" text-anchor="middle">1 to N</text>
      <rect x="250" y="70" width="120" height="100" rx="6" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
      <rect x="250" y="70" width="120" height="25" rx="6" fill="#059669"/>
      <text x="310" y="87" fill="#ffffff" font-family="monospace" font-size="11" font-weight="bold" text-anchor="middle">sessions</text>
      <text x="260" y="115" fill="#34d399" font-family="monospace" font-size="9">🔑 id: VARCHAR</text>
      <text x="260" y="135" fill="#10b981" font-family="monospace" font-size="9">🔗 user_id: FK</text>
      <text x="260" y="155" fill="#94a3b8" font-family="monospace" font-size="9">📅 date: TIMESTAMP</text>
    </svg>`
  }
];

interface ChatInterfaceProps {
  onSuggestTopic: (topic: string, view: string) => void;
}

export default function ChatInterface({ onSuggestTopic }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I am **Ro264.ai**, your personal AI mentor, study partner, and career guide. 🌟\n\nHow can I help you today? I can review your **code/DSA problems**, design a **study guide** for engineering subjects, conduct a **mock interview**, or optimize your **resume**!",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [imageAttachment, setImageAttachment] = useState<{ mimeType: string; data: string } | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);
  const [isPresetSelectorOpen, setIsPresetSelectorOpen] = useState(false);
  const [imageGenerationMode, setImageGenerationMode] = useState(false);
  const [promptPanelTab, setPromptPanelTab] = useState<"prompts" | "diagrams">("prompts");
  const [promptCategory, setPromptCategory] = useState<"image" | "code" | "study">("image");
  const [lightboxImage, setLightboxImage] = useState<{ src: string; caption?: string } | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [rotationAngle, setRotationAngle] = useState(0);
  
  // Voice Synthesis & Recognition State
  const [isMuted, setIsMuted] = useState(true);

  const [userName, setUserName] = useState("pardhu");
  const [selectedModel, setSelectedModel] = useState<"Pro" | "Flash">("Pro");
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("ro264_ai_user");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name) {
          const first = parsed.name.trim().split(" ")[0];
          if (first) {
            setUserName(first);
          }
        }
      } catch (e) {
        // ignore
      }
    }
  }, []);

  // Handle escape key to close lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxImage(null);
      }
    };
    if (lightboxImage) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxImage]);

  // Helper to export AI response as standard PDF using the browser printing engine
  const downloadAsPdf = (text: string) => {
    // Process basic Markdown to HTML
    const processedHtml = text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/```([\s\S]*?)```/g, '<pre style="background: #f1f5f9; border: 1px solid #cbd5e1; padding: 12px; border-radius: 6px; font-family: monospace; white-space: pre-wrap; font-size: 13px; color: #0f172a; margin: 14px 0;">$1</pre>')
      .replace(/`([^`]+)`/g, '<code style="background: #f1f5f9; padding: 2px 5px; font-family: monospace; border-radius: 4px; font-size: 12px; color: #b91c1c;">$1</code>')
      .replace(/\n/g, "<br/>");

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document || iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(`
        <html>
        <head>
          <title>Ro264.ai Academic Document Export</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
            body { 
              font-family: 'Inter', sans-serif; 
              line-height: 1.6; 
              margin: 40px; 
              color: #1e293b; 
              font-size: 14px;
            }
            .header {
              border-bottom: 2px solid #3b82f6;
              padding-bottom: 12px;
              margin-bottom: 24px;
              display: flex;
              justify-content: space-between;
              align-items: center;
            }
            .logo {
              font-size: 18px;
              font-weight: 800;
              color: #1e3a8a;
            }
            .timestamp {
              font-size: 11px;
              color: #64748b;
            }
            h1, h2, h3 { 
              color: #1e3a8a; 
              margin-top: 20px;
            }
            strong { color: #0f172a; font-weight: 600; }
            pre { 
              background-color: #f8fafc; 
              padding: 16px; 
              border: 1px solid #e2e8f0; 
              border-radius: 8px; 
              overflow-x: auto; 
              white-space: pre-wrap;
              margin: 16px 0;
            }
            @media print {
              body { margin: 15mm; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <span class="logo">🚀 Ro264.ai Academic Workbench</span>
            <span class="timestamp">Exported: ${new Date().toLocaleString()}</span>
          </div>
          <div>${processedHtml}</div>
        </body>
        </html>
      `);
      doc.close();

      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        document.body.removeChild(iframe);
      }, 500);

      addHistoryItem({
        type: "chat",
        title: "Exported Chat PDF",
        description: "Generated academic PDF export from AI Mentor dialogue.",
        details: {}
      });
    } else {
      document.body.removeChild(iframe);
    }
  };

  // Helper to export AI response as standard Word Document (.doc) compatible with Microsoft Word & Google Docs
  const downloadAsDoc = (text: string) => {
    const processedHtml = text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/```([\s\S]*?)```/g, '<pre style="background: #f3f4f6; border: 1px solid #cbd5e1; padding: 12px; border-radius: 6px; font-family: monospace;">$1</pre>')
      .replace(/`([^`]+)`/g, '<code style="background: #f3f4f6; padding: 2px 4px; font-family: monospace; border-radius: 4px;">$1</code>')
      .replace(/\n/g, "<br/>");

    const html = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>Ro264.ai Assistant Export</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; color: #333333; }
          h2 { color: #1e3a8a; border-bottom: 2px solid #3b82f6; padding-bottom: 8px; }
          .meta { font-size: 11px; color: #666666; margin-bottom: 20px; }
          pre { background-color: #f3f4f6; padding: 12px; border: 1px solid #cbd5e1; border-radius: 6px; }
        </style>
      </head>
      <body>
        <h2>Ro264.ai Study Assistant Document</h2>
        <div class="meta">Exported on ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}</div>
        <hr/>
        <div>${processedHtml}</div>
      </body>
      </html>
    `;
    
    const blob = new Blob(['\ufeff' + html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ro264-ai-study-document-${Date.now()}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    addHistoryItem({
      type: "chat",
      title: "Exported Chat DOC",
      description: "Generated Microsoft Word .doc study guide from AI Mentor dialogue.",
      details: {}
    });
  };
  const [isRecording, setIsRecording] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const preRecordingInputRef = useRef("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 140)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(e);
    }
  };

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onresult = (event: any) => {
        let completeFinal = "";
        let currentInterim = "";

        for (let i = 0; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            completeFinal += event.results[i][0].transcript + " ";
          } else {
            currentInterim += event.results[i][0].transcript;
          }
        }

        const spokenText = (completeFinal + currentInterim).trim();
        const base = preRecordingInputRef.current.trim();
        const updatedInput = base ? `${base} ${spokenText}` : spokenText;
        setInput(updatedInput);
      };

      rec.onerror = (e: any) => {
        console.error("Speech recognition error:", e);
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Speak response out loud
  const speakText = (text: string) => {
    if (isMuted) return;
    
    // Stop any ongoing speech
    window.speechSynthesis.cancel();
    
    // Clean markdown before speaking
    const cleanText = text
      .replace(/\*\*/g, "")
      .replace(/\*/g, "")
      .replace(/```[\s\S]*?```/g, "[Code snippet omitted from speech]")
      .replace(/`/g, "")
      .slice(0, 300); // Speak up to first 300 chars to avoid rambling

    const utterance = new SpeechSynthesisUtterance(cleanText);
    window.speechSynthesis.speak(utterance);
  };

  // Handle Voice Input Dictation
  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser. Try Google Chrome.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      preRecordingInputRef.current = input;
      setIsRecording(true);
      recognitionRef.current.start();
    }
  };

  // Image Selection Handler
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file (PNG, JPG, WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Str = (reader.result as string).split(",")[1];
      setImageAttachment({
        mimeType: file.type,
        data: base64Str,
      });
      setImagePreview(reader.result as string);
      setImageFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  // Handle Ctrl+V / Paste of images from clipboard
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement | HTMLDivElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.indexOf("image") !== -1) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault(); // Prevent pasting file binary data as text
          const reader = new FileReader();
          reader.onload = () => {
            const base64Str = (reader.result as string).split(",")[1];
            setImageAttachment({
              mimeType: file.type,
              data: base64Str,
            });
            setImagePreview(reader.result as string);
            setImageFileName(file.name || "pasted-image.png");
          };
          reader.readAsDataURL(file);
          break; // process first image only
        }
      }
    }
  };

  const clearImageAttachment = () => {
    setImageAttachment(null);
    setImagePreview(null);
    setImageFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Send Message Logic
  const handleSend = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
    const promptText = (customText || input).trim();
    if (!promptText && !imageAttachment) return;

    const userMsgId = `user-${Date.now()}`;
    const userMessage: Message = {
      id: userMsgId,
      role: "user",
      text: promptText,
      timestamp: new Date().toISOString(),
      ...(imageAttachment ? { image: imageAttachment, fileName: imageFileName || "image.png" } : {}),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    clearImageAttachment();
    setIsLoading(true);

    try {
      const history = [...messages, userMessage];
      const chatRes = await sendChatMessageExtended(history, undefined, imageGenerationMode);
      
      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        text: chatRes.text,
        timestamp: new Date().toISOString(),
        ...(chatRes.image ? { image: chatRes.image } : {}),
      };

      setMessages(prev => [...prev, assistantMessage]);
      speakText(chatRes.text);

      if (chatRes.image) {
        addGalleryItem(promptText, chatRes.image);
      }

      addHistoryItem({
        type: "chat",
        title: "Mentoring Query",
        description: promptText.length > 60 ? `${promptText.substring(0, 57)}...` : promptText,
        details: {
          query: promptText,
          responseSnippet: chatRes.text.length > 200 ? `${chatRes.text.substring(0, 197)}...` : chatRes.text,
        }
      });
    } catch (error: any) {
      console.error(error);
      setMessages(prev => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          text: `⚠️ **Connection Error**: ${error.message || "Failed to contact Rohit AI backend. Please verify that your GEMINI_API_KEY is properly added."}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // Suggestions triggers
  const quickPrompts = [
    { text: "Help me study React state management", icon: BookOpen, type: "quiz", label: "Study Partner" },
    { text: "Explain Dijkstra's algorithm step-by-step", icon: Cpu, type: "chat", label: "Coding Mentor" },
    { text: "Conduct a Mock Interview for a Web Developer role", icon: Terminal, type: "interview", label: "Mock Interview" },
    { text: "Help me optimize my resume", icon: FileText, type: "resume", label: "Resume Builder" },
    { text: "Show me job openings for Web Developers", icon: TrendingUp, type: "chat", label: "Career Search" },
  ];

  const clearChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        text: "Hello! I am **Ro264.ai**, your personal AI mentor, study partner, and career guide. 🌟\n\nHow can I help you today? I can review your **code/DSA problems**, design a **study guide** for engineering subjects, conduct a **mock interview**, or optimize your **resume**!",
        timestamp: new Date().toISOString(),
      },
    ]);
    window.speechSynthesis.cancel();
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Helper to parse bold, inline code inside a text block
  const parseInlineStyles = (text: string): React.ReactNode[] => {
    // First, split by backticks to find inline code `code`
    const codeParts = text.split(/`([^`]+)`/g);
    
    return codeParts.map((part, index) => {
      const isInlineCode = index % 2 === 1;
      if (isInlineCode) {
        return (
          <code 
            key={`code-${index}`} 
            className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-rose-600 dark:text-rose-400 font-mono text-[12.5px] rounded border border-slate-200/50 dark:border-slate-700/50"
          >
            {part}
          </code>
        );
      }
      
      // For non-code parts, split by double-asterisks for bold **bold**
      const boldParts = part.split(/\*\*([^*]+)\*\*/g);
      return boldParts.map((bPart, bIndex) => {
        const isBold = bIndex % 2 === 1;
        if (isBold) {
          return (
            <strong key={`bold-${index}-${bIndex}`} className="font-semibold text-slate-950 dark:text-white">
              {bPart}
            </strong>
          );
        }
        return <span key={`text-${index}-${bIndex}`}>{bPart}</span>;
      });
    });
  };

  // Custom Rich Text & Code Snippet Parser
  const renderMessageContent = (text: string) => {
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith("```") && part.endsWith("```")) {
        // Extract language and code content
        const lines = part.split("\n");
        const firstLine = lines[0].replace("```", "").trim();
        const language = firstLine || "code";
        const code = lines.slice(1, -1).join("\n");
        const codeId = `code-${index}-${Date.now()}`;

        return (
          <div key={index} className="my-4 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden font-mono text-xs shadow-sm bg-slate-900">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700/50 text-slate-300">
              <span className="flex items-center gap-1.5 uppercase tracking-wide font-semibold text-[10px] text-blue-400">
                <Terminal className="w-3.5 h-3.5" />
                {language}
              </span>
              <button
                onClick={() => handleCopyText(code, codeId)}
                className="flex items-center gap-1 text-[11px] hover:text-white transition-colors"
                title="Copy code"
              >
                {copiedId === codeId ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-slate-100 selection:bg-blue-500/30 whitespace-pre scrollbar-thin">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Format bold, inline code, and lists
      let content = part;
      
      // Split into paragraphs or list items
      const lines = content.split("\n");
      
      return (
        <div key={index} className="space-y-1.5 leading-relaxed text-[14px] text-slate-800 dark:text-slate-200 select-text">
          {lines.map((line, lineIdx) => {
            let currentStr = line;

            // Simple bullet checks
            const isBullet = currentStr.trim().startsWith("- ") || currentStr.trim().startsWith("* ");
            if (isBullet) {
              currentStr = currentStr.trim().substring(2);
            }

            const processedLine = parseInlineStyles(currentStr);

            if (isBullet) {
              return (
                <div key={lineIdx} className="flex gap-2 pl-4 text-slate-700 dark:text-slate-300">
                  <span className="text-blue-500 mt-1.5 select-none">•</span>
                  <p className="flex-1">{processedLine}</p>
                </div>
              );
            }

            if (!line.trim()) {
              return <div key={lineIdx} className="h-2" />;
            }

            return <p key={lineIdx}>{processedLine}</p>;
          })}
        </div>
      );
    });
  };

  return (
    <div 
      className="flex flex-col h-full bg-white dark:bg-slate-900 border-0 lg:border border-slate-200 dark:border-slate-800 rounded-none lg:rounded-xl overflow-hidden relative transition-colors duration-300"
      onPaste={handlePaste}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/10">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              Ro264.ai Mentor Chat
              <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">AI Tutor, Coding Mentor, Study Guide</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* TTS Toggle Speaker */}
          <button
            onClick={() => {
              setIsMuted(!isMuted);
              if (!isMuted) window.speechSynthesis.cancel();
            }}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${
              !isMuted 
                ? "bg-blue-50 border-blue-200 dark:border-blue-900/50 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30" 
                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-white"
            }`}
            title={isMuted ? "Enable Voice Assistant Output" : "Mute Voice Assistant Output"}
          >
            {isMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5" />}
          </button>

          {/* New Chat "+" Button */}
          <button
            onClick={clearChat}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all shadow-sm shadow-blue-500/10 cursor-pointer"
            title="Start New Chat (Reset Thread)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">New Chat</span>
          </button>
        </div>
      </div>

      {/* Messages Window */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 scroll-smooth bg-slate-50/50 dark:bg-slate-950/10">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-4 max-w-3xl ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar / Icon */}
            <div className={`flex-shrink-0 w-8.5 h-8.5 rounded-lg flex items-center justify-center font-bold text-xs shadow-xs ${
              msg.role === "user"
                ? "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700"
                : "bg-blue-600 text-white"
            }`}>
              {msg.role === "user" ? "ME" : "R"}
            </div>

            {/* Message Bubble Container */}
            <div className="space-y-1 max-w-[calc(100%-3rem)]">
              <div className={`px-4.5 py-3 rounded-2xl text-[14.5px] ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-tr-none"
                  : "bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-none shadow-3xs"
              }`}>
                {/* Uploaded Image Preview */}
                {msg.image && (
                  <div 
                    onClick={() => {
                      const src = msg.image!.url || `data:${msg.image!.mimeType};base64,${msg.image!.data}`;
                      setZoomScale(1);
                      setRotationAngle(0);
                      setLightboxImage({
                        src,
                        caption: msg.fileName || msg.text || "AI Generated Diagram"
                      });
                    }}
                    className="mb-3 max-w-sm rounded-lg overflow-hidden border border-slate-250 dark:border-slate-700 bg-slate-50 dark:bg-slate-850 p-1 cursor-pointer relative group/img transition-all hover:ring-2 hover:ring-blue-500/20"
                    title="Click to view in distraction-free fullscreen"
                  >
                    <div className="relative overflow-hidden rounded-lg">
                      <img 
                        src={msg.image.url || `data:${msg.image.mimeType};base64,${msg.image.data}`} 
                        alt="AI Payload" 
                        className="max-h-80 w-full object-cover rounded-lg transition-transform duration-300 group-hover/img:scale-[1.02]" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-white text-xs font-semibold bg-black/60 px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm">
                          <Maximize2 className="w-3.5 h-3.5" /> View Fullscreen
                        </span>
                      </div>
                    </div>
                    {msg.fileName && (
                      <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 p-1.5 flex items-center gap-1">
                        <Paperclip className="w-3 h-3" />
                        {msg.fileName}
                      </span>
                    )}
                  </div>
                )}
                
                {msg.role === "user" ? (
                  <div className="whitespace-pre-wrap select-text leading-relaxed">{msg.text}</div>
                ) : (
                  renderMessageContent(msg.text)
                )}
              </div>
              
              {/* Footer / Info / Speak button */}
              <div className={`flex items-center gap-3.5 text-[10px] text-slate-400 dark:text-slate-500 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}>
                <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {msg.role === "assistant" && msg.id !== "welcome" && (
                  <div className="flex items-center gap-2.5">
                    <button 
                      onClick={() => speakText(msg.text)}
                      className="hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-0.5 rounded flex items-center gap-0.5 cursor-pointer font-medium"
                      title="Speak text aloud"
                    >
                      <Volume2 className="w-3 h-3" />
                      Speak
                    </button>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <button 
                      onClick={() => downloadAsPdf(msg.text)}
                      className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors p-0.5 rounded flex items-center gap-0.5 cursor-pointer font-semibold text-slate-500 dark:text-slate-400"
                      title="Save as styled PDF document"
                    >
                      <Download className="w-3 h-3" />
                      PDF
                    </button>
                    <span className="text-slate-300 dark:text-slate-700">|</span>
                    <button 
                      onClick={() => downloadAsDoc(msg.text)}
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors p-0.5 rounded flex items-center gap-0.5 cursor-pointer font-semibold text-slate-500 dark:text-slate-400"
                      title="Save as standard Microsoft Word .doc file"
                    >
                      <FileText className="w-3 h-3" />
                      Word (.doc)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Loading Bubble */}
        {isLoading && (
          <div className="flex gap-4 max-w-lg mr-auto">
            <div className="flex-shrink-0 w-8.5 h-8.5 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs animate-pulse">
              R
            </div>
            <div className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-2xl rounded-tl-none px-4 py-3 text-slate-500 dark:text-slate-400 shadow-3xs flex items-center gap-2">
              <span className="text-xs font-sans">Rohit AI is synthesizing response</span>
              <div className="flex gap-1 items-center">
                <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce-slow" style={{ animationDelay: "0s" }} />
                <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce-slow" style={{ animationDelay: "0.2s" }} />
                <span className="h-1.5 w-1.5 bg-blue-500 rounded-full animate-bounce-slow" style={{ animationDelay: "0.4s" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Tray */}
      <form onSubmit={handleSend} className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-200 dark:border-slate-800 space-y-3 z-10 shrink-0">
        {/* 10 Mark formatting quick choice */}
        {(input.toLowerCase().includes("10 mark") || input.toLowerCase().includes("10-mark") || input.toLowerCase().includes("10 marks")) && (
          <div className="flex items-center justify-between px-3.5 py-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-100/50 dark:border-blue-900/50 rounded-xl max-w-full animate-fade-in text-xs gap-3">
            <span className="font-semibold text-blue-700 dark:text-blue-400 flex items-center gap-1.5 shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
              10-Marks Format Prep:
            </span>
            <div className="flex gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  const finalPrompt = input + " (Please structure this 10-marks answer in detailed paragraph form with headings)";
                  handleSend(undefined, finalPrompt);
                }}
                className="px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-blue-100/50 dark:hover:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-slate-700 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap shadow-3xs"
              >
                📝 Paragraphs with Headings
              </button>
              <button
                type="button"
                onClick={() => {
                  const finalPrompt = input + " (Please structure this 10-marks answer in a clean, point-wise / bullet-points format)";
                  handleSend(undefined, finalPrompt);
                }}
                className="px-2.5 py-1.5 bg-white dark:bg-slate-800 hover:bg-blue-100/50 dark:hover:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-slate-700 rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap shadow-3xs"
              >
                📋 Point-wise / Bullet-points
              </button>
            </div>
          </div>
        )}

        {/* Uploaded image tag */}
        {imagePreview && (
          <div className="flex items-center gap-2 p-1.5 pl-3 pr-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 max-w-fit animate-fade-in text-xs font-mono text-slate-600 dark:text-slate-300">
            <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
            <span className="truncate max-w-[150px]">{imageFileName}</span>
            <button
              type="button"
              onClick={clearImageAttachment}
              className="p-1 rounded bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors ml-1.5 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Image Generation Mode Status Indicator */}
        {imageGenerationMode && (
          <div className="flex items-center justify-between px-3.5 py-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-150 dark:border-emerald-900/50 rounded-xl max-w-full animate-fade-in text-xs gap-3">
            <span className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              Image Generation Mode Active (Imagen Text-to-Image)
            </span>
            <button
              type="button"
              onClick={() => setImageGenerationMode(false)}
              className="text-[10px] text-emerald-600 dark:text-emerald-500 bg-emerald-100/40 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full font-mono font-medium hover:bg-emerald-200/50 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
            >
              DISABLE MODE ×
            </button>
          </div>
        )}

        <div className="flex items-end gap-2 sm:gap-2.5">
          {/* File attachment button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-500/50 transition-all shadow-3xs cursor-pointer shrink-0"
            title="Attach image for code review or diagrams"
          >
            <Paperclip className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          {/* Preset image selector (+) button */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setIsPresetSelectorOpen(!isPresetSelectorOpen)}
              className={`p-3 rounded-xl border transition-all cursor-pointer shadow-3xs ${
                isPresetSelectorOpen
                  ? "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/40 dark:border-blue-900/50 dark:text-blue-400"
                  : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 dark:hover:border-blue-500/50"
              }`}
              title="Select a sample learning diagram/image"
            >
              <Plus className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
            </button>

            {isPresetSelectorOpen && (
              <div className="absolute left-0 bottom-full mb-3 w-[calc(100vw-2.5rem)] sm:w-96 max-h-[440px] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 animate-fade-in scrollbar-thin">
                {/* Header Tabs */}
                <div className="flex border-b border-slate-100 dark:border-slate-800 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPromptPanelTab("prompts")}
                    className={`flex-1 py-2.5 text-xs font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
                      promptPanelTab === "prompts"
                        ? "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/20"
                        : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    💡 Suggestions
                  </button>
                  <button
                    type="button"
                    onClick={() => setPromptPanelTab("diagrams")}
                    className={`flex-1 py-2.5 text-xs font-semibold tracking-wide border-b-2 transition-all cursor-pointer ${
                      promptPanelTab === "diagrams"
                        ? "border-blue-600 text-blue-600 dark:text-blue-400 bg-blue-50/20"
                        : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    🖼️ Diagrams
                  </button>
                </div>

                <div className="p-3 overflow-y-auto space-y-3">
                  {promptPanelTab === "prompts" ? (
                    <div className="space-y-3">
                      {/* Sub-categories Selector */}
                      <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <button
                          type="button"
                          onClick={() => setPromptCategory("image")}
                          className={`flex-1 py-1 px-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer uppercase ${
                            promptCategory === "image"
                              ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-3xs"
                              : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          🎨 Image Gen
                        </button>
                        <button
                          type="button"
                          onClick={() => setPromptCategory("code")}
                          className={`flex-1 py-1 px-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer uppercase ${
                            promptCategory === "code"
                              ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-3xs"
                              : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          💻 Code Debug
                        </button>
                        <button
                          type="button"
                          onClick={() => setPromptCategory("study")}
                          className={`flex-1 py-1 px-1.5 text-[10px] font-bold rounded-md transition-all cursor-pointer uppercase ${
                            promptCategory === "study"
                              ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-3xs"
                              : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          📚 Study Plan
                        </button>
                      </div>

                      {/* Prompts list */}
                      <div className="space-y-1.5">
                        {promptCategory === "image" && [
                          {
                            title: "Minimal Tech Logo",
                            desc: "Clean vector logo for a school technology club",
                            prompt: "Design a modern minimalist vector logo for a student technology club with clean curves"
                          },
                          {
                            title: "3D Glassmorphism Icon",
                            desc: "Futuristic mobile app icon with glass-morphism effect",
                            prompt: "Create a realistic 3D glassmorphism style icon for a mobile personal organizer app on a dark background"
                          },
                          {
                            title: "Synthwave Skyline Wallpaper",
                            desc: "A futuristic neon-lit city with a retro sun",
                            prompt: "Create a futuristic, neon-lit synthwave cyberpunk city skyline wallpaper with a glowing sun and retro grid"
                          },
                          {
                            title: "AI Dashboard UI Mockup",
                            desc: "A clean landing page layout for an AI application",
                            prompt: "Create a high-fidelity modern UI design mockup for an AI-powered student dashboard web app"
                          },
                          {
                            title: "Cozy Sunset Study Anime Art",
                            desc: "An aesthetic study desk overlooking a warm sunset",
                            prompt: "Draw a beautiful anime art style illustration of a peaceful student desk with books and laptop during a warm sunset"
                          }
                        ].map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setImageGenerationMode(true);
                              setInput(item.prompt);
                              setIsPresetSelectorOpen(false);
                            }}
                            className="w-full text-left p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20 hover:border-emerald-200 dark:hover:border-emerald-900/40 transition-colors flex items-start gap-2 group cursor-pointer"
                          >
                            <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 group-hover:bg-emerald-100/60 dark:group-hover:bg-emerald-900/60 transition-colors shrink-0">
                              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {item.title}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-1">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        ))}

                        {promptCategory === "code" && [
                          {
                            title: "React Infinite Re-render Loop",
                            desc: "Understand and prevent the common useEffect/state infinite loop",
                            prompt: "Explain what causes infinite re-render loops in React components and how to debug them step-by-step"
                          },
                          {
                            title: "Recursive Binary Search Fix",
                            desc: "Get a correct, bug-free, optimized binary search code with logic",
                            prompt: "Write a clean, optimized recursive binary search function in TypeScript, explain the base cases, and analyze its O(log N) time complexity"
                          },
                          {
                            title: "TypeScript Express safe API route",
                            desc: "How to handle parameters and try-catch validation professionally",
                            prompt: "Provide a robust Express.js API route example in TypeScript with type validation, robust error handling, and structured response format"
                          },
                          {
                            title: "PostgreSQL Query Optimizer",
                            desc: "Best practices for indexing, joining, and explaining plans",
                            prompt: "Explain how to identify and optimize a slow-performing SQL query in PostgreSQL, highlighting the role of indexes and EXPLAIN ANALYZE"
                          },
                          {
                            title: "Dijkstra's Algorithm Visualized",
                            desc: "Step-by-step graph traversal pathfinding analysis",
                            prompt: "Explain Dijkstra's shortest path algorithm step-by-step with complexity analysis and a clean pseudo-code/TypeScript implementation"
                          }
                        ].map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setImageGenerationMode(false);
                              setInput(item.prompt);
                              setIsPresetSelectorOpen(false);
                            }}
                            className="w-full text-left p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 hover:border-indigo-200 dark:hover:border-indigo-900/40 transition-colors flex items-start gap-2 group cursor-pointer"
                          >
                            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-100/60 dark:group-hover:bg-indigo-900/60 transition-colors shrink-0">
                              <Terminal className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {item.title}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-1">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        ))}

                        {promptCategory === "study" && [
                          {
                            title: "React State Study Guide (4 Weeks)",
                            desc: "Week-by-week learning plan from local state to global stores",
                            prompt: "Design a highly structured, week-by-week study guide to learn React state management, including key resources and code projects"
                          },
                          {
                            title: "Database Mock Test Prep",
                            desc: "Exam study roadmap with key schemas, mock test, and cards",
                            prompt: "Create a complete mock test with 5 essential questions and solutions on Relational Database Design, Normalization, and Joins"
                          },
                          {
                            title: "System Design Essentials",
                            desc: "Roadmap to master load balancing, caching, and database scaling",
                            prompt: "Create a complete, highly structured study plan for learning System Design, focusing on horizontal scaling, load balancers, and caching"
                          },
                          {
                            title: "Frontend Developer Mock Interview",
                            desc: "Start an interactive interview roleplay simulation with the mentor",
                            prompt: "Conduct a realistic, step-by-step mock interview roleplay for a Frontend Web Developer role. Ask me questions one by one and wait for my response."
                          },
                          {
                            title: "Resume Audit & Optimization Guide",
                            desc: "Best formats, strong verbs, and metrics-oriented presentation",
                            prompt: "Help me study how to optimize my engineering resume. Provide clear guidelines on formatting, action-oriented descriptions, and how to quantify achievements."
                          }
                        ].map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setImageGenerationMode(false);
                              setInput(item.prompt);
                              setIsPresetSelectorOpen(false);
                            }}
                            className="w-full text-left p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-blue-50/40 dark:hover:bg-blue-950/20 hover:border-blue-200 dark:hover:border-blue-900/40 transition-colors flex items-start gap-2 group cursor-pointer"
                          >
                            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 group-hover:bg-blue-100/60 dark:group-hover:bg-blue-900/60 transition-colors shrink-0">
                              <BookOpen className="w-3.5 h-3.5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {item.title}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed line-clamp-1">
                                {item.desc}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="px-1 py-0.5">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                          Quick Sample Diagrams
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          No image file? Try one of our study presets!
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        {PRESET_IMAGES.map((preset, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => {
                              const base64Str = btoa(preset.svg);
                              setImageAttachment({
                                mimeType: "image/svg+xml",
                                data: base64Str,
                              });
                              setImagePreview(`data:image/svg+xml;base64,${base64Str}`);
                              setImageFileName(preset.name);
                              setIsPresetSelectorOpen(false);
                              if (!input.trim()) {
                                if (preset.name.includes("Recursion")) {
                                  setInput("Explain how to calculate the time complexity of this recursion tree diagram.");
                                } else if (preset.name.includes("Error")) {
                                  setInput("Explain the bug in this React screenshot and how to fix it step-by-step.");
                                } else if (preset.name.includes("ERD")) {
                                  setInput("Explain this database entity relation structure and propose SQL table creations for it.");
                                }
                              }
                            }}
                            className="w-full text-left p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-start gap-2.5 group cursor-pointer"
                          >
                            <div className="p-1.5 rounded bg-slate-100 dark:bg-slate-700 text-blue-600 dark:text-blue-400 group-hover:bg-blue-100/50 dark:group-hover:bg-blue-900/40 font-mono text-xs shrink-0">
                              {preset.name.includes("Recursion") ? "🌳" : preset.name.includes("Error") ? "❌" : "🗄️"}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 line-clamp-1">
                                {preset.title.replace(/^[^\w]*/, "").trim()}
                              </p>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 line-clamp-1">
                                {preset.description}
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>

                      <div className="px-1 pt-2 border-t border-slate-100 dark:border-slate-800 mt-2">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                          Popular Capabilities
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 mb-1.5">
                          Quick educational, coding, or career paths
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {quickPrompts.map((p, index) => (
                            <button
                              key={`prompt-${index}`}
                              type="button"
                              onClick={() => {
                                setIsPresetSelectorOpen(false);
                                if (p.type === "chat") {
                                  setInput(p.text);
                                } else {
                                  onSuggestTopic(p.text.replace("Help me study ", "").replace("Conduct a Mock Interview for a ", "").replace("Help me optimize my ", ""), p.type);
                                }
                              }}
                              className="text-left p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex items-center gap-2 group cursor-pointer"
                            >
                              <div className="p-1 rounded bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 group-hover:bg-blue-100/50 dark:group-hover:bg-blue-900/40 font-mono text-xs shrink-0">
                                <p.icon className="w-3 h-3" />
                              </div>
                              <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate">
                                {p.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Explicit Image Generation Toggle Button */}
          <button
            type="button"
            onClick={() => setImageGenerationMode(!imageGenerationMode)}
            className={`p-3 rounded-xl border transition-all cursor-pointer shadow-3xs flex items-center justify-center shrink-0 ${
              imageGenerationMode
                ? "bg-emerald-50 border-emerald-200 text-emerald-600 dark:bg-emerald-950/40 dark:border-emerald-900/50 dark:text-emerald-400 ring-2 ring-emerald-500/20"
                : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-500/50"
            }`}
            title="Toggle Image Generation Mode (Powered by Imagen Model)"
          >
            <ImageIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImageChange}
            accept="image/*"
            className="hidden"
          />

          {/* Prompt text field (Auto-growing textarea) */}
          <div className="flex-1 relative">
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              onPaste={handlePaste}
              placeholder={imageGenerationMode ? "Describe the image you want Imagen to generate in detail..." : "Ask Rohit AI about DSA, Career, Projects..."}
              disabled={isLoading}
              style={{ resize: "none" }}
              className={`w-full pl-4 pr-11 py-3 rounded-xl bg-white dark:bg-slate-800 border text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-1 transition-all font-sans text-sm disabled:opacity-50 min-h-[44px] max-h-[140px] overflow-y-auto ${
                imageGenerationMode 
                  ? "border-emerald-300 dark:border-emerald-500/50 focus:border-emerald-400/60 dark:focus:border-emerald-500/50 focus:ring-emerald-500/30" 
                  : "border-slate-200 dark:border-slate-700 focus:border-blue-400/60 dark:focus:border-blue-500/50 focus:ring-blue-500/30"
              }`}
            />
            {/* Dictate / Microphone */}
            <button
              type="button"
              onClick={toggleRecording}
              className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-md transition-all cursor-pointer ${
                isRecording 
                  ? "bg-rose-500 text-white animate-pulse" 
                  : "text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
              }`}
              title={isRecording ? "Stop voice dictation" : "Dictate with your voice"}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading || (!input.trim() && !imageAttachment)}
            className="p-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 active:scale-95 transition-all shadow-md shadow-blue-500/10 disabled:opacity-40 disabled:pointer-events-none cursor-pointer shrink-0"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </div>
      </form>

      {/* Lightbox / Fullscreen image viewer */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-950/95 z-[9999] flex flex-col md:flex-row select-none"
          >
            {/* Main view area (Clicking here closes the lightbox if not clicking buttons) */}
            <div 
              onClick={() => setLightboxImage(null)}
              className="flex-1 relative flex items-center justify-center p-4 cursor-zoom-out overflow-hidden h-[60vh] md:h-full"
            >
              {/* Close helper instructions */}
              <div className="absolute top-4 left-4 text-xs font-mono text-slate-400 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 pointer-events-none">
                Press <kbd className="font-bold bg-slate-800 px-1 rounded text-white">Esc</kbd> or click outside to exit
              </div>

              {/* The image itself */}
              <motion.img
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: zoomScale, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                src={lightboxImage.src}
                alt={lightboxImage.caption}
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking the image itself
                className="max-h-[80%] max-w-[85%] object-contain select-none cursor-default transition-all duration-200"
                style={{
                  transform: `scale(${zoomScale}) rotate(${rotationAngle}deg)`,
                }}
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Side information and interaction control panel */}
            <div className="w-full md:w-80 bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 p-6 flex flex-col justify-between shrink-0 select-text text-slate-200">
              <div className="space-y-6">
                <div className="flex items-center justify-between select-none">
                  <span className="text-[10px] font-bold text-blue-400 bg-blue-950/40 px-2.5 py-1 rounded-full border border-blue-900/40 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 animate-pulse" /> Focus Lightbox
                  </span>
                  <button
                    onClick={() => setLightboxImage(null)}
                    className="p-1.5 bg-slate-850 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                    title="Close"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Interactive adjustment buttons */}
                <div className="space-y-2 select-none">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Image Controls</h4>
                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setZoomScale(prev => Math.min(prev + 0.25, 4))}
                      className="py-2 bg-slate-850 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer border border-slate-800"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                      <span>In</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomScale(prev => Math.max(prev - 0.25, 0.5))}
                      className="py-2 bg-slate-850 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer border border-slate-800"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                      <span>Out</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRotationAngle(prev => (prev + 90) % 360)}
                      className="py-2 bg-slate-850 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer border border-slate-800"
                      title="Rotate 90° Clockwise"
                    >
                      <RotateCw className="w-4 h-4" />
                      <span>Rotate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZoomScale(1);
                        setRotationAngle(0);
                      }}
                      className="py-2 bg-slate-850 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors text-xs font-semibold flex flex-col items-center gap-1 cursor-pointer border border-slate-800"
                      title="Reset Zoom & Rotation"
                    >
                      <Maximize2 className="w-4 h-4" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>

                {/* Image prompt context */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Prompt / Source Context</h4>
                  <div className="text-xs text-slate-300 bg-slate-950 p-3.5 rounded-xl border border-slate-850/80 leading-relaxed font-sans max-h-48 overflow-y-auto scrollbar-thin select-all">
                    {lightboxImage.caption}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-6 border-t border-slate-800/80 select-none">
                {/* Copy text prompt helper */}
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(lightboxImage.caption || "");
                    alert("Prompt copied to clipboard!");
                  }}
                  className="w-full py-2.5 bg-slate-850 hover:bg-slate-800 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-800"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Associated Prompt</span>
                </button>

                {/* Download image */}
                <button
                  type="button"
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = lightboxImage.src;
                    link.download = `rohit-ai-generated-${Date.now()}.png`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/15 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image Payload</span>
                </button>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="w-full py-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer border border-transparent hover:border-slate-850"
                >
                  <span>Close Viewer</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
