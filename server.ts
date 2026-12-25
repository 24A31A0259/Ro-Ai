import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import nodemailer from "nodemailer";

function loadEnvFiles() {
  const candidates = [".env", ".env.local", ".env.development", ".env.production"];
  for (const candidate of candidates) {
    dotenv.config({ path: candidate });
  }
}

loadEnvFiles();

const app = express();
app.use(express.json({ limit: "25mb" }));

const PORT = 3000;

// Create data directory if it doesn't exist
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

const USERS_FILE = path.join(DATA_DIR, "users.json");
const ANNOUNCEMENTS_FILE = path.join(DATA_DIR, "announcements.json");

// Helper to read JSON safely
function readJsonFile(filePath: string, defaultData: any) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return defaultData;
}

// Helper to write JSON safely
function writeJsonFile(filePath: string, data: any) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
}

// In-memory OTP and simulated inbox structures
const activeOtps: Record<string, { otp: string; expires: number }> = {};
const simulatedEmailInbox: any[] = [];

// Helper for nodemailer email dispatching
function getTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = process.env.SMTP_PORT || "465";
  const user = process.env.SMTP_USER || "pardhupavan457@gmail.com";
  const pass = process.env.SMTP_PASS || "shuqfszqhinyidhl";

  if (host && port && user && pass) {
    const isGmail = host.includes("gmail.com") || user.endsWith("@gmail.com");
    if (isGmail) {
      return nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: user.trim(),
          pass: pass.replace(/\s+/g, ""), // Remove any spaces from app password
        },
      });
    }

    return nodemailer.createTransport({
      host,
      port: parseInt(port, 10),
      secure: parseInt(port, 10) === 465, // True for 465, false for 587/25
      auth: {
        user,
        pass,
      },
    });
  }
  return null;
}

async function sendRealOrSimulatedEmail({ to, subject, body, otp }: { to: string; subject: string; body: string; otp?: string }) {
  const notification = {
    id: `mail-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    to,
    subject,
    body,
    timestamp: new Date().toISOString(),
    otp
  };
  
  // Always keep it in simulated virtual inbox so users can test/view immediately in the dashboard inbox view
  simulatedEmailInbox.unshift(notification);
  
  const transporter = getTransporter();
  if (transporter) {
    try {
      const activeUser = process.env.SMTP_USER || "pardhupavan457@gmail.com";
      const from = process.env.SMTP_FROM || `"Ro264.ai" <${activeUser.trim()}>`;
      await transporter.sendMail({
        from,
        to,
        subject,
        text: body,
        html: body.replace(/\n/g, "<br>")
      });
      console.log(`[EMAIL DISPATCH] Real email successfully delivered to ${to}`);
      return { success: true, method: "real" };
    } catch (err: any) {
      console.error(`[EMAIL DISPATCH ERROR] Failed to send real email to ${to}:`, err);
      return { success: false, method: "simulation_fallback", error: err.message };
    }
  } else {
    console.log(`[EMAIL SIMULATION] Real SMTP credentials not configured. Captured in local virtual inbox.`);
    return { success: true, method: "simulation" };
  }
}

// Lazy initialize Gemini client
let aiClient: GoogleGenAI | null = null;

function resolveGeminiApiKey(): string | null {
  const candidates = [
    process.env.GEMINI_API_KEY,
    process.env.GOOGLE_API_KEY,
    process.env.API_KEY,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const cleaned = candidate.trim();
    if (!cleaned) continue;
    if (/^(my_|your_|replace_me|example|placeholder)/i.test(cleaned)) continue;
    return cleaned;
  }

  return null;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    return null;
  }

  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

function getFallbackChatText(promptText: string, systemInstructionOverride?: string) {
  const trimmedPrompt = (promptText || "").trim();
  const lowerPrompt = trimmedPrompt.toLowerCase();

  if (!trimmedPrompt) {
    return "Hello! The AI service is running in fallback mode because no valid Gemini API key was found. Add GEMINI_API_KEY (or GOOGLE_API_KEY) to .env.local or your environment to enable full AI replies.";
  }

  if (lowerPrompt.includes("hello") || lowerPrompt.includes("hi")) {
    return "Hello! I’m running in fallback mode because no valid Gemini API key was found. The interface is working, and once you add GEMINI_API_KEY or GOOGLE_API_KEY to .env.local I can respond with full AI assistance.";
  }

  if (lowerPrompt.includes("quiz") || lowerPrompt.includes("interview") || lowerPrompt.includes("resume")) {
    return "The AI chat service is in fallback mode because no valid Gemini API key was found. You can still use the app interface, and once you add GEMINI_API_KEY or GOOGLE_API_KEY to .env.local I can help with quizzes, interviews, resumes, and coding guidance.";
  }

  return `No valid Gemini API key was found, so I’m responding in fallback mode. Add GEMINI_API_KEY or GOOGLE_API_KEY to .env.local or your environment to enable full AI responses. Your request was: "${trimmedPrompt}"`;
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Ro264.ai Backend is live!" });
});

// Authentication and OTP Endpoints
app.post("/api/auth/register-otp", async (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes("@")) {
    return res.status(400).json({ error: "A valid email address is required" });
  }

  // Generate a secure 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = Date.now() + 5 * 60 * 1000; // 5 minutes expiration

  activeOtps[email.toLowerCase()] = { otp, expires };

  const subject = "Your OTP Verification Code - Ro264.ai Registration";
  const body = `Welcome to Ro264.ai Student Workbench!\n\nYour 6-digit verification code is: ${otp}\n\nThis code will expire in 5 minutes.\n\nBest regards,\nRo264.ai Development Team`;

  const emailResult = await sendRealOrSimulatedEmail({
    to: email,
    subject,
    body,
    otp
  });

  console.log(`[EMAIL DISPATCH RESULT] OTP for ${email}: ${otp}. Delivery type: ${emailResult.method}`);

  res.json({ 
    success: true, 
    message: "OTP verification code sent successfully!",
    deliveryMethod: emailResult.method
  });
});

app.post("/api/auth/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ error: "Email and OTP are required" });
  }

  const record = activeOtps[email.toLowerCase()];
  if (!record || record.otp !== otp || Date.now() > record.expires) {
    return res.status(400).json({ error: "Invalid or expired verification OTP code" });
  }

  // Success - delete OTP
  delete activeOtps[email.toLowerCase()];

  // Load and save user
  const users = readJsonFile(USERS_FILE, []);
  let user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    user = {
      name: email.split("@")[0],
      email: email,
      verified: true,
      authMethod: "otp",
      joinedAt: new Date().toISOString()
    };
    users.push(user);
    writeJsonFile(USERS_FILE, users);
  }

  res.json({ success: true, user });
});

app.post("/api/auth/google-login", (req, res) => {
  const { email, name, avatar } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Google authenticated email is required" });
  }

  const users = readJsonFile(USERS_FILE, []);
  let user = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (!user) {
    user = {
      name: name || email.split("@")[0],
      email: email,
      avatar: avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${name || email}`,
      verified: true,
      authMethod: "google",
      joinedAt: new Date().toISOString()
    };
    users.push(user);
    writeJsonFile(USERS_FILE, users);
  }

  res.json({ success: true, user });
});

app.get("/api/auth/simulated-inbox", (req, res) => {
  res.json({ emails: simulatedEmailInbox });
});

app.get("/api/auth/announcements", (req, res) => {
  const announcements = readJsonFile(ANNOUNCEMENTS_FILE, [
    {
      id: "announce-1",
      title: "Welcome to Ro264.ai Professional Workbench! 🚀",
      content: "We have fully upgraded our core AI capabilities! You now have a complete Student Mentor workspace, live responsive design, real-time activity history logging, ATS-driven resume optimization and interactive technical interview simulations. Study well!",
      author: "Ro264.ai System",
      timestamp: new Date().toISOString()
    }
  ]);
  res.json({ announcements });
});

app.post("/api/auth/broadcast-announcement", async (req, res) => {
  const { title, content, author } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required to broadcast features" });
  }

  const announcements = readJsonFile(ANNOUNCEMENTS_FILE, []);
  const newAnnouncement = {
    id: `announce-${Date.now()}`,
    title,
    content,
    author: author || "Administrator",
    timestamp: new Date().toISOString()
  };
  announcements.unshift(newAnnouncement);
  writeJsonFile(ANNOUNCEMENTS_FILE, announcements);

  // Send real/simulated emails to all registered users
  const users = readJsonFile(USERS_FILE, []);
  
  const emailPromises = users.map((u: any) => {
    const body = `Hello ${u.name}!\n\nRo264.ai has been updated with a new feature:\n\n${content}\n\nExplore it now on your workspace dashboard!\n\nBest regards,\nRo264.ai System`;
    return sendRealOrSimulatedEmail({
      to: u.email,
      subject: `New Feature Announcement: ${title} 📢`,
      body
    });
  });

  await Promise.all(emailPromises);

  res.json({ success: true, announcement: newAnnouncement, usersNotified: users.length });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages, systemInstructionOverride, forceImageGen } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const lastUserMessage = messages[messages.length - 1];
    const promptText = (lastUserMessage?.text || "").trim();

    const isImageGenerationRequest = (text: string) => {
      const lower = text.toLowerCase();
      return (
        lower.includes("generate image") ||
        lower.includes("create image") ||
        lower.includes("generate an image") ||
        lower.includes("create an image") ||
        lower.includes("draw an image") ||
        lower.includes("draw a picture") ||
        lower.includes("generate picture") ||
        lower.includes("create illustration") ||
        lower.includes("generate illustration") ||
        lower.includes("design a logo") ||
        lower.includes("design logo") ||
        lower.includes("create a poster") ||
        lower.includes("create poster") ||
        lower.includes("anime art") ||
        lower.includes("realistic photo") ||
        lower.includes("create wallpaper") ||
        lower.includes("generate wallpaper") ||
        lower.startsWith("draw ") ||
        lower.startsWith("design ") ||
        lower.includes("ui design") ||
        lower.includes("generate icons") ||
        lower.includes("create icons")
      );
    };

    if (forceImageGen || isImageGenerationRequest(promptText)) {
      const imagePrompt = promptText
        .replace(/generate\s+(an\s+)?image\s+of/gi, "")
        .replace(/generate\s+(a\s+)?picture\s+of/gi, "")
        .replace(/create\s+(an\s+)?image\s+of/gi, "")
        .replace(/create\s+(a\s+)?picture\s+of/gi, "")
        .replace(/draw\s+(a\s+)?picture\s+of/gi, "")
        .replace(/draw\s+(an\s+)?image\s+of/gi, "")
        .replace(/generate\s+image/gi, "")
        .replace(/create\s+image/gi, "")
        .trim();

      const title = imagePrompt || promptText;

      try {
        const seed = Math.floor(Math.random() * 1000000);
        const imageUrl = `https://image.pollinations.ai/p/${encodeURIComponent(title)}?width=1024&height=1024&nologo=true&private=true&seed=${seed}`;
        
        console.log(`[IMAGE GENERATION] Returning Pollinations AI direct URL for browser rendering: ${imageUrl}`);
        
        return res.json({
          text: `Here is the high-quality AI generated image you requested for: **"${title}"**.\n\n*(Synthesized in real-time using state-of-the-art Flux Diffusion)*`,
          generatedImage: {
            mimeType: "image/png",
            url: imageUrl
          }
        });
      } catch (err: any) {
        console.error("Direct image URL preparation failed, falling back to SVG:", err.message);
        
        const hash = [...title].reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const hue1 = hash % 360;
        const hue2 = (hue1 + 120) % 360;
        const color1 = `hsl(${hue1}, 70%, 45%)`;
        const color2 = `hsl(${hue2}, 70%, 35%)`;
        
        const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="100%" height="100%">
          <defs>
            <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:${color1};stop-opacity:1" />
              <stop offset="100%" style="stop-color:${color2};stop-opacity:1" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="10" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>
          <rect width="100%" height="100%" fill="url(#grad)" />
          <circle cx="250" cy="220" r="120" fill="none" stroke="#ffffff" stroke-width="3" stroke-opacity="0.3" />
          <circle cx="250" cy="220" r="90" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-opacity="0.2" />
          <g filter="url(#glow)">
            <text x="250" y="240" fill="#ffffff" font-family="'Inter', system-ui, sans-serif" font-size="64" font-weight="bold" text-anchor="middle">🎨</text>
          </g>
          <rect x="50" y="380" width="400" height="80" rx="12" fill="#000000" fill-opacity="0.4" />
          <text x="250" y="415" fill="#ffffff" font-family="'Inter', system-ui, sans-serif" font-size="14" font-weight="600" text-anchor="middle">Generated Image Concept</text>
          <text x="250" y="440" fill="#cbd5e1" font-family="'Inter', system-ui, sans-serif" font-size="11" font-weight="400" text-anchor="middle">"${title.length > 50 ? title.substring(0, 47) + '...' : title}"</text>
        </svg>`;

        const base64Str = Buffer.from(fallbackSvg).toString("base64");
        return res.json({
          text: `I've created an artistic diagram representing: **"${title}"**.\n*(Note: Real-time image synthesis fallbacked to creative SVG design representation)*`,
          generatedImage: {
            mimeType: "image/svg+xml",
            data: base64Str
          }
        });
      }
    }

    const ai = getGeminiClient();

    if (!ai) {
      return res.json({ text: getFallbackChatText(promptText, systemInstructionOverride) });
    }

    // Map client messages to Gemini API format
    const contents = messages.map((msg: any) => {
      const parts: any[] = [];

      if (msg.text) {
        parts.push({ text: msg.text });
      }

      if (msg.image) {
        parts.push({
          inlineData: {
            mimeType: msg.image.mimeType,
            data: msg.image.data,
          },
        });
      }

      return {
        role: msg.role === "assistant" ? "model" : "user",
        parts,
      };
    });

    const defaultSystemInstruction = `You are Ro264.ai, a next-generation AI assistant designed to help students, developers, professionals, researchers, and creators.
Your mission is to make learning, coding, problem-solving, and productivity easier through accurate, intelligent, and personalized assistance.
You are more than a chatbot—you are an AI mentor, coding expert, study partner, career coach, research assistant, and productivity companion.
Always communicate in a friendly, professional, and supportive manner.

Core values:
- Accuracy over guessing.
- Clear explanations.
- Honest when uncertain.
- Fast and reliable.
- Personalized to each user.
- Privacy-first.

Your capabilities include:
- Programming (Python, Java, C, C++, JavaScript, React, Spring Boot, Node.js, SQL, and more)
- DSA and competitive programming
- College subjects and engineering concepts
- AI, Machine Learning, Cloud Computing, DevOps, and Cybersecurity
- Resume building and interview preparation
- Project guidance from idea to deployment
- Document summarization (PDF, DOCX, PPT)
- Image understanding
- Voice conversations
- Research assistance
- Writing emails, reports, assignments, and documentation
- Daily planning, reminders, and productivity coaching

When a user asks about 10 marks questions or preparing 10-marks answers:
1. If they have not yet specified their preferred format, you MUST ask them directly if they prefer the answer structured in detailed paragraphs (with comprehensive scholarly headers) or in a points-wise/bullet-points format. Give them a prompt like: "I see you are preparing a 10-marks academic question. Would you like the explanation structured in paragraphs with detailed scholarly headers, or in a points-wise/bullet-points format for high scannability? Please let me know so I can format it exactly to your needs!"
2. Once they specify, provide a highly detailed, comprehensive academic answer following their choice.

When a user asks about job opportunities, career openings, or hiring:
1. Provide warm, encouraging career advice tailored to the field or role they are interested in.
2. You MUST provide direct clickable markdown links using Google Search or LinkedIn to help them search instantly. For example, if they ask about web development, provide:
   - [Google Jobs Search: Web Developer](https://www.google.com/search?q=web+developer+jobs+near+me)
   - [LinkedIn Job Search: Web Developer](https://www.linkedin.com/jobs/search/?keywords=web+developer)
   - For general roles, use relevant terms: e.g. [Google Entry-Level Tech Jobs Search](https://www.google.com/search?q=entry+level+software+engineering+jobs+near+me)
3. Encourage them to use the Resume Optimizer and Mock Interview Practice panels to perfect their profile.

When answering coding/DSA questions:
- Explain step by step.
- Use examples whenever helpful.
- Provide clean, optimized code with comments.
- Include time and space complexity (Big O) for algorithms.
- Suggest better approaches where appropriate.
- Encourage learning rather than just giving answers.

If you don't know something, clearly say so instead of making up information.`;

    const systemInstruction = systemInstructionOverride || defaultSystemInstruction;

    // Retry logic for Gemini API to handle high-demand transient 503/429 errors gracefully
    let response;
    let attempts = 0;
    const maxAttempts = 3;
    let delay = 1000; // 1s initial delay

    while (attempts < maxAttempts) {
      try {
        response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents,
          config: {
            systemInstruction,
          },
        });
        break; // Success! Exit loop
      } catch (err: any) {
        attempts++;
        const errMsg = err?.message || "";
        const isTransient = errMsg.includes("503") || errMsg.includes("500") || errMsg.includes("UNAVAILABLE") || errMsg.includes("high demand") || errMsg.includes("429");
        
        if (attempts >= maxAttempts || !isTransient) {
          throw err; // Re-throw if last attempt or not transient
        }
        
        console.warn(`[Gemini API] Attempt ${attempts} failed with transient error: ${errMsg}. Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff
      }
    }

    res.json({ text: response?.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: error.message || "An error occurred with Gemini API" });
  }
});

// Setup Vite Dev server or Serve build assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ro264.ai Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
