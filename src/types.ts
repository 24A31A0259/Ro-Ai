export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  image?: {
    mimeType: string;
    data?: string; // base64
    url?: string;  // direct image URL
  };
  fileName?: string;
  isSpeech?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // Index of correct option (0-3)
  explanation: string;
}

export interface QuizSession {
  topic: string;
  questions: QuizQuestion[];
  currentIndex: number;
  userAnswers: number[]; // -1 for unanswered/skipped
  completed: boolean;
  score: number;
}

export interface Task {
  id: string;
  title: string;
  category: "study" | "project" | "career" | "revision";
  completed: boolean;
  priority: "high" | "medium" | "low";
  dueDate?: string;
}

export interface InterviewSession {
  roleName: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  questions: string[];
  currentIndex: number;
  userAnswers: string[];
  feedbacks: {
    score: number; // 0-100
    strengths: string;
    improvements: string;
    sampleAnswer: string;
  }[];
  completed: boolean;
}

export interface ResumeAnalysis {
  score: number; // 0-100
  atsReadability: string;
  strongPoints: string[];
  weaknesses: string[];
  optimizedBullets: {
    original: string;
    optimized: string;
    benefit: string;
  }[];
  skillsSuggested: string[];
}

export interface GalleryItem {
  id: string;
  prompt: string;
  timestamp: string;
  image: {
    mimeType: string;
    data?: string;
    url?: string;
  };
}
