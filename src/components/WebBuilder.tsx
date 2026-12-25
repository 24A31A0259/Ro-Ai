import React, { useState, useEffect, useRef } from "react";
import { 
  Code2, 
  Play, 
  Download, 
  Sparkles, 
  Smartphone, 
  Monitor, 
  RefreshCw, 
  Check, 
  Copy, 
  RotateCcw, 
  FileCode, 
  FileJson,
  Cpu, 
  Terminal as ConsoleIcon,
  ChevronRight
} from "lucide-react";
import { generateWebPageWithAI } from "../lib/api";
import { addHistoryItem } from "../lib/history";

interface ConsoleLogItem {
  type: "log" | "error" | "warn";
  message: string;
  timestamp: string;
}

export default function WebBuilder() {
  const [activeEditorTab, setActiveEditorTab] = useState<"html" | "css" | "js">("html");
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
  const [aiPrompt, setAiPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLogItem[]>([]);

  // Default Code States
  const [htmlCode, setHtmlCode] = useState(() => {
    return `<!-- Ro264.ai Web Builder Sandbox -->
<div class="app-container">
  <header class="hero">
    <div class="logo">🚀 StarSpace</div>
    <h1>Build Something Amazing</h1>
    <p>Use HTML, CSS, and JS to build, preview, and test interactive websites in real-time.</p>
  </header>
  
  <main class="content">
    <div class="card">
      <h3>Interactive Counter</h3>
      <p class="counter-val" id="counter-display">0</p>
      <div class="btn-group">
        <button id="btn-decrement" class="btn btn-outline">- Decrease</button>
        <button id="btn-increment" class="btn btn-primary">+ Increase</button>
      </div>
    </div>
    
    <div class="card">
      <h3>Quick Controls</h3>
      <p>Click below to change the ambient color palette of this workspace container.</p>
      <button id="btn-color" class="btn btn-secondary">🎨 Alternate Background</button>
    </div>
  </main>
</div>`;
  });

  const [cssCode, setCssCode] = useState(() => {
    return `/* Custom Sandbox Stylesheet */
:root {
  --primary: #2563eb;
  --primary-hover: #1d4ed8;
  --secondary: #4f46e5;
  --bg-color: #f8fafc;
  --card-bg: #ffffff;
  --text-main: #0f172a;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  background-color: var(--bg-color);
  color: var(--text-main);
  margin: 0;
  padding: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

.app-container {
  width: 100%;
  max-width: 600px;
  padding: 24px;
  box-sizing: border-box;
}

.hero {
  text-align: center;
  margin-bottom: 32px;
}

.logo {
  font-weight: 800;
  font-size: 14px;
  text-transform: uppercase;
  color: var(--primary);
  letter-spacing: 1px;
  margin-bottom: 8px;
}

h1 {
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 12px 0;
  letter-spacing: -0.5px;
}

p {
  color: #64748b;
  font-size: 15px;
  line-height: 1.6;
  margin: 0;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card {
  background: var(--card-bg);
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);
}

h3 {
  margin: 0 0 8px 0;
  font-size: 18px;
  font-weight: 700;
}

.counter-val {
  font-size: 48px;
  font-weight: 800;
  color: var(--primary);
  text-align: center;
  margin: 16px 0;
}

.btn-group {
  display: flex;
  gap: 12px;
}

.btn {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  text-align: center;
}

.btn-primary {
  background-color: var(--primary);
  color: white;
}

.btn-primary:hover {
  background-color: var(--primary-hover);
}

.btn-outline {
  background-color: transparent;
  border: 1.5px solid #cbd5e1;
  color: #475569;
}

.btn-outline:hover {
  background-color: #f1f5f9;
}

.btn-secondary {
  background-color: var(--secondary);
  color: white;
  width: 100%;
}

.btn-secondary:hover {
  opacity: 0.9;
}`;
  });

  const [jsCode, setJsCode] = useState(() => {
    return `// Dynamic JavaScript Handlers
console.log("Welcome to Ro264.ai Web Labs!");

let count = 0;
const display = document.getElementById("counter-display");
const btnInc = document.getElementById("btn-increment");
const btnDec = document.getElementById("btn-decrement");
const btnColor = document.getElementById("btn-color");

// Event Listeners
if (btnInc) {
  btnInc.addEventListener("click", () => {
    count++;
    display.textContent = count;
    console.log("Counter increased to:", count);
  });
}

if (btnDec) {
  btnDec.addEventListener("click", () => {
    count--;
    display.textContent = count;
    console.log("Counter decreased to:", count);
  });
}

if (btnColor) {
  btnColor.addEventListener("click", () => {
    const colors = ["#f8fafc", "#f0fdf4", "#fef2f2", "#fffbeb", "#f5f3ff", "#f0f9ff"];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    document.body.style.backgroundColor = randomColor;
    console.log("Background adjusted to:", randomColor);
  });
}`;
  });

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Ready templates
  const templates = {
    portfolio: {
      name: "Portfolio Page",
      desc: "Styled Developer Portfolio with Socials",
      html: `<!-- Developer Portfolio Template -->
<div class="portfolio-container">
  <div class="avatar">👨‍💻</div>
  <h1>Rohit Kumar</h1>
  <p class="subtitle">AI & Full-Stack Engineering Student</p>
  
  <div class="bio">
    <p>Calibrating predictive AI networks and building ultra-responsive web sandboxes. Passionate about algorithms, high-efficiency system architecture, and UI/UX design.</p>
  </div>
  
  <div class="skills">
    <span class="badge">React</span>
    <span class="badge">TypeScript</span>
    <span class="badge">Node.js</span>
    <span class="badge">Gemini API</span>
    <span class="badge">Python</span>
  </div>
  
  <div class="links">
    <a href="#" class="link-btn" id="github-link">🔗 Github Profile</a>
    <a href="#" class="link-btn" id="linkedin-link">🔗 LinkedIn Connection</a>
  </div>
  
  <button id="toggle-p-theme" class="theme-switch-btn">🌙 Toggle Dark Mode</button>
</div>`,
      css: `/* Developer Portfolio CSS */
body {
  font-family: system-ui, -apple-system, sans-serif;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  margin: 0;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  transition: all 0.3s ease;
}

.portfolio-container {
  background: white;
  max-width: 440px;
  width: 100%;
  padding: 32px;
  border-radius: 24px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.05);
  text-align: center;
  transition: all 0.3s ease;
}

.avatar {
  font-size: 64px;
  margin-bottom: 12px;
}

h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 800;
  color: #0f172a;
}

.subtitle {
  color: #3b82f6;
  font-weight: 600;
  font-size: 14px;
  margin-top: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.bio {
  margin: 18px 0;
  font-size: 14px;
  color: #64748b;
  line-height: 1.6;
}

.skills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-bottom: 24px;
}

.badge {
  background-color: #f1f5f9;
  color: #334155;
  font-size: 11px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 9999px;
}

.links {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.link-btn {
  background-color: #0f172a;
  color: white;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
  padding: 12px;
  border-radius: 12px;
  transition: all 0.2s;
}

.link-btn:hover {
  background-color: #1e293b;
  transform: translateY(-1px);
}

.theme-switch-btn {
  background: none;
  border: none;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  margin-top: 20px;
  cursor: pointer;
  text-decoration: underline;
}

/* Dark mode overrides in preview */
body.dark-mode {
  background: #0f172a;
  color: #f8fafc;
}

body.dark-mode .portfolio-container {
  background: #1e293b;
  box-shadow: 0 10px 25px rgba(0,0,0,0.3);
}

body.dark-mode h1 {
  color: white;
}

body.dark-mode .badge {
  background-color: #334155;
  color: #cbd5e1;
}

body.dark-mode .link-btn {
  background-color: #3b82f6;
}

body.dark-mode .link-btn:hover {
  background-color: #2563eb;
}`,
      js: `// Dynamic Bio Interactive Handlers
console.log("Developer portfolio preview active.");

const themeBtn = document.getElementById("toggle-p-theme");
const githubBtn = document.getElementById("github-link");

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    themeBtn.textContent = isDark ? "☀️ Toggle Light Mode" : "🌙 Toggle Dark Mode";
    console.log("Interactive portfolio theme set to:", isDark ? "Dark" : "Light");
  });
}

if (githubBtn) {
  githubBtn.addEventListener("click", (e) => {
    e.preventDefault();
    console.log("Github link simulation triggered!");
    alert("You clicked the simulation link! Inside a real website, this will redirect to your GitHub profile.");
  });
}`
    },
    game: {
      name: "Asteroid Game",
      desc: "Interactive Canvas Dodge-Asteroid Game",
      html: `<!-- Game Stage -->
<div class="game-wrapper">
  <div class="hud">
    <div>Points: <span id="score-val">0</span></div>
    <div>Health: <span id="health-val">❤️❤️❤️</span></div>
  </div>
  <canvas id="game-canvas" width="400" height="400"></canvas>
  <div class="controls-overlay" id="start-overlay">
    <h2>Space Avoiders ☄️</h2>
    <p>Move your mouse or drag your touch to slide your starship side-to-side. Avoid the falling space asteroids!</p>
    <button class="play-btn" id="start-btn">Start Missions</button>
  </div>
</div>`,
      css: `/* Retro Canvas Game Stylesheet */
body {
  margin: 0;
  padding: 0;
  background-color: #030712;
  color: white;
  font-family: monospace;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
}

.game-wrapper {
  position: relative;
  background-color: #090d16;
  border: 2px solid #374151;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}

.hud {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: #111827;
  border-bottom: 2px solid #374151;
  font-size: 14px;
  font-weight: bold;
}

canvas {
  display: block;
}

.controls-overlay {
  position: absolute;
  top: 48px;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(3, 7, 18, 0.95);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 24px;
  text-align: center;
  z-index: 10;
}

h2 {
  color: #3b82f6;
  margin: 0 0 12px 0;
}

p {
  font-size: 12px;
  line-height: 1.5;
  color: #9ca3af;
  margin: 0 0 20px 0;
  max-width: 280px;
}

.play-btn {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 10px 24px;
  font-family: monospace;
  font-weight: bold;
  font-size: 14px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.play-btn:hover {
  background-color: #2563eb;
}`,
      js: `// HTML Canvas Arcade Game Game loops
console.log("Interactive Canvas Game Loaded.");

const canvas = document.getElementById("game-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const scoreDisplay = document.getElementById("score-val");
const healthDisplay = document.getElementById("health-val");
const startOverlay = document.getElementById("start-overlay");
const startBtn = document.getElementById("start-btn");

let gameActive = false;
let score = 0;
let health = 3;
let shipX = 200;
const shipY = 350;
const shipSize = 24;

let obstacles = [];

if (startBtn) {
  startBtn.addEventListener("click", () => {
    startOverlay.style.display = "none";
    gameActive = true;
    score = 0;
    health = 3;
    obstacles = [];
    console.log("Space game started. Good luck!");
    requestAnimationFrame(gameLoop);
  });
}

// Track mouse positioning
if (canvas) {
  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    shipX = Math.max(12, Math.min(388, x));
  });
  
  canvas.addEventListener("touchmove", (e) => {
    if (e.touches.length > 0) {
      const rect = canvas.getBoundingClientRect();
      const x = e.touches[0].clientX - rect.left;
      shipX = Math.max(12, Math.min(388, x));
    }
  });
}

function spawnObstacle() {
  if (Math.random() < 0.05 && obstacles.length < 8) {
    obstacles.push({
      x: Math.random() * 380 + 10,
      y: 0,
      speed: Math.random() * 3 + 2,
      radius: Math.random() * 12 + 6
    });
  }
}

function updateObstacles() {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].y += obstacles[i].speed;
    
    // Collision check
    const dx = obstacles[i].x - shipX;
    const dy = obstacles[i].y - shipY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < obstacles[i].radius + 12) {
      obstacles.splice(i, 1);
      health--;
      console.warn("Ship hit by space meteor! Health remaining:", health);
      if (healthDisplay) {
        healthDisplay.textContent = "❤️".repeat(health) || "💔 DEFEAT";
      }
      if (health <= 0) {
        gameActive = false;
        startOverlay.style.display = "flex";
        startOverlay.querySelector("h2").textContent = "Missions Terminated 💥";
        startOverlay.querySelector("p").textContent = "Your starship was destroyed! Score accomplished: " + score;
        startOverlay.querySelector("#start-btn").textContent = "Retry Adventure";
        console.error("Game Over. Ultimate Score:", score);
      }
      continue;
    }
    
    // Clean up offscreen asteroids
    if (obstacles[i].y > 410) {
      obstacles.splice(i, 1);
      score += 10;
      if (scoreDisplay) scoreDisplay.textContent = score;
    }
  }
}

function draw() {
  if (!ctx) return;
  
  // Clear Frame
  ctx.fillStyle = "#090d16";
  ctx.fillRect(0, 0, 400, 400);
  
  // Draw Space Stars Background
  ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
  for (let i = 0; i < 20; i++) {
    ctx.fillRect((i * 47) % 400, (Date.now() / 4 + i * 37) % 400, 1.5, 1.5);
  }

  // Draw Space ship
  ctx.fillStyle = "#3b82f6";
  ctx.beginPath();
  ctx.moveTo(shipX, shipY - 14);
  ctx.lineTo(shipX - 12, shipY + 10);
  ctx.lineTo(shipX + 12, shipY + 10);
  ctx.closePath();
  ctx.fill();
  
  // Engine fire glow
  ctx.fillStyle = Math.random() > 0.5 ? "#f97316" : "#ef4444";
  ctx.beginPath();
  ctx.moveTo(shipX - 4, shipY + 11);
  ctx.lineTo(shipX, shipY + 18);
  ctx.lineTo(shipX + 4, shipY + 11);
  ctx.closePath();
  ctx.fill();

  // Draw Falling Asteroids
  ctx.fillStyle = "#9ca3af";
  obstacles.forEach(obs => {
    ctx.beginPath();
    ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Crater shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.beginPath();
    ctx.arc(obs.x - obs.radius/4, obs.y - obs.radius/4, obs.radius/2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9ca3af";
  });
}

function gameLoop() {
  if (!gameActive) return;
  spawnObstacle();
  updateObstacles();
  draw();
  requestAnimationFrame(gameLoop);
}`
    }
  };

  // Switch template
  const loadTemplate = (key: "portfolio" | "game") => {
    const t = templates[key];
    setHtmlCode(t.html);
    setCssCode(t.css);
    setJsCode(t.js);
    setConsoleLogs([]);
    console.log(`Loaded visual template: ${t.name}`);
  };

  // Compile full code to be served inside the iframe
  const getCompiledCode = () => {
    // We add a console logging capture script inside the iframe to post console messages back
    const consoleCaptureScript = `
      <script>
        (function() {
          const originalLog = console.log;
          const originalError = console.error;
          const originalWarn = console.warn;

          window.addEventListener('error', function(e) {
            window.parent.postMessage({
              type: 'CONSOLE_LOG',
              logType: 'error',
              message: e.message
            }, '*');
          });

          console.log = function(...args) {
            originalLog.apply(console, args);
            window.parent.postMessage({
              type: 'CONSOLE_LOG',
              logType: 'log',
              message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')
            }, '*');
          };

          console.error = function(...args) {
            originalError.apply(console, args);
            window.parent.postMessage({
              type: 'CONSOLE_LOG',
              logType: 'error',
              message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')
            }, '*');
          };

          console.warn = function(...args) {
            originalWarn.apply(console, args);
            window.parent.postMessage({
              type: 'CONSOLE_LOG',
              logType: 'warn',
              message: args.map(a => typeof a === 'object' ? JSON.stringify(a) : a).join(' ')
            }, '*');
          };
        })();
      </script>
    `;

    return `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          ${consoleCaptureScript}
          <style>
            ${cssCode}
          </style>
        </head>
        <body>
          ${htmlCode}
          <script>
            try {
              ${jsCode}
            } catch (err) {
              console.error("Runtime Script Error: " + err.message);
            }
          </script>
        </body>
      </html>
    `;
  };

  // Update preview when state of templates change
  const refreshPreview = () => {
    if (!iframeRef.current) return;
    const doc = iframeRef.current.contentDocument || iframeRef.current.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(getCompiledCode());
      doc.close();
    }
  };

  useEffect(() => {
    // Initial and debounced automatic preview updating
    const timeout = setTimeout(() => {
      refreshPreview();
    }, 600);

    return () => clearTimeout(timeout);
  }, [htmlCode, cssCode, jsCode]);

  // Receive console output from iframe
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.type === "CONSOLE_LOG") {
        setConsoleLogs(prev => [
          ...prev,
          {
            type: e.data.logType,
            message: e.data.message,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
          }
        ].slice(-30)); // Maintain maximum of 30 log lines
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // AI Generation Service
  const handleAIGenerateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    setErrorMsg("");

    try {
      const generated = await generateWebPageWithAI(aiPrompt);
      setHtmlCode(generated.html);
      setCssCode(generated.css);
      setJsCode(generated.js);
      setConsoleLogs([]);

      addHistoryItem({
        type: "web",
        title: `Built Web Asset: ${aiPrompt.substring(0, 30)}`,
        description: `Scaffolded responsive HTML/CSS/JS with AI matching: "${aiPrompt}"`,
        details: {
          prompt: aiPrompt,
          linesOfCode: generated.html.split("\n").length + generated.css.split("\n").length + generated.js.split("\n").length
        }
      });

      setAiPrompt("");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate website with AI. Please make sure you have added GEMINI_API_KEY.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Export fully self-contained bundle
  const downloadSingleFileBundle = () => {
    const documentBody = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ro264.ai Web Sandbox - Generated Website</title>
  <style>
    ${cssCode}
  </style>
</head>
<body>
  ${htmlCode}
  <script>
    ${jsCode}
  </script>
</body>
</html>`;

    const blob = new Blob([documentBody], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ro264-ai-web-bundle-${Date.now()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addHistoryItem({
      type: "web",
      title: "Exported Standalone Website",
      description: "Bundled and downloaded standard single-file HTML workspace deployment.",
      details: {}
    });
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-0 lg:border border-slate-200 dark:border-slate-800 rounded-none lg:rounded-xl overflow-hidden relative transition-colors duration-300">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/10">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              HTML/CSS/JS Lab Sandbox
              <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Active</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">Build, test, preview responsive websites client-side</p>
          </div>
        </div>

        {/* Template Quick Selectors */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">Templates:</span>
          <button 
            onClick={() => loadTemplate("portfolio")}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors"
          >
            👨‍💻 Portfolio
          </button>
          <button 
            onClick={() => loadTemplate("game")}
            className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer transition-colors"
          >
            ☄️ Arcade Canvas
          </button>
        </div>
      </div>

      {/* AI Prompt Input Bar */}
      <div className="px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-indigo-50/50 dark:bg-indigo-950/10 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-bold text-xs uppercase shrink-0">
          <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
          <span>AI Developer Companion:</span>
        </div>
        <form onSubmit={handleAIGenerateCode} className="flex-1 flex gap-2">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            disabled={isGenerating}
            placeholder="e.g. 'Build a stunning interactive mortgage calculator' or 'A beautiful landing page for a coffee shop'"
            className="flex-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-450 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="submit"
            disabled={isGenerating || !aiPrompt.trim()}
            className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Cpu className="w-3.5 h-3.5" />
                Scaffold
              </>
            )}
          </button>
        </form>
      </div>

      {errorMsg && (
        <div className="mx-4 sm:mx-6 mt-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-700 dark:text-rose-450">
          {errorMsg}
        </div>
      )}

      {/* Workspace Sandbox Split Panel */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left editor block */}
        <div className="w-full lg:w-1/2 border-r border-slate-200 dark:border-slate-800 flex flex-col min-h-0 bg-slate-50 dark:bg-slate-950/5">
          {/* Tab selector */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 bg-white dark:bg-slate-900 shrink-0">
            <div className="flex gap-1.5">
              {(["html", "css", "js"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveEditorTab(tab)}
                  className={`px-3 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer uppercase ${
                    activeEditorTab === tab
                      ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 dark:border-indigo-400"
                      : "border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                  }`}
                >
                  {tab === "html" && "📄 index.html"}
                  {tab === "css" && "🎨 style.css"}
                  {tab === "js" && "⚙️ script.js"}
                </button>
              ))}
            </div>

            <button
              onClick={() => {
                refreshPreview();
                const log: ConsoleLogItem = {
                  type: "log",
                  message: "Manual live compilation update triggered.",
                  timestamp: new Date().toLocaleTimeString()
                };
                setConsoleLogs(prev => [...prev, log]);
              }}
              className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
              title="Force Refresh Preview"
            >
              <Play className="w-3 h-3" />
              <span>Compile & Run</span>
            </button>
          </div>

          {/* Text Area Code Inputs */}
          <div className="flex-1 p-4 relative min-h-[250px] lg:min-h-0 overflow-hidden flex">
            {activeEditorTab === "html" && (
              <textarea
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                spellCheck={false}
                className="w-full h-full bg-slate-900 text-slate-100 font-mono text-[13px] leading-relaxed p-4 rounded-xl border border-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-700 resize-none overflow-y-auto selection:bg-indigo-500/30"
              />
            )}
            {activeEditorTab === "css" && (
              <textarea
                value={cssCode}
                onChange={(e) => setCssCode(e.target.value)}
                spellCheck={false}
                className="w-full h-full bg-slate-900 text-slate-100 font-mono text-[13px] leading-relaxed p-4 rounded-xl border border-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-700 resize-none overflow-y-auto selection:bg-indigo-500/30"
              />
            )}
            {activeEditorTab === "js" && (
              <textarea
                value={jsCode}
                onChange={(e) => setJsCode(e.target.value)}
                spellCheck={false}
                className="w-full h-full bg-slate-900 text-slate-100 font-mono text-[13px] leading-relaxed p-4 rounded-xl border border-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-700 resize-none overflow-y-auto selection:bg-indigo-500/30"
              />
            )}
          </div>
        </div>

        {/* Right preview block */}
        <div className="w-full lg:w-1/2 flex flex-col min-h-0 bg-slate-100 dark:bg-slate-950/50">
          {/* Controls Bar */}
          <div className="flex items-center justify-between px-5 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPreviewMode("desktop")}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  previewMode === "desktop" ? "bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
                title="Desktop Layout"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPreviewMode("mobile")}
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  previewMode === "mobile" ? "bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400" : "text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
                }`}
                title="Mobile Responsive Stage"
              >
                <Smartphone className="w-4 h-4" />
              </button>
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider ml-1">Live Sandbox</span>
            </div>

            <button
              onClick={downloadSingleFileBundle}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold transition-all cursor-pointer shadow-3xs hover:shadow-indigo-500/10"
              title="Download Offline HTML Single File Page"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export HTML Page</span>
            </button>
          </div>

          {/* Sandbox Render Iframe Area */}
          <div className="flex-1 p-6 flex items-center justify-center overflow-auto">
            {previewMode === "mobile" ? (
              /* High fidelity mobile enclosure simulator */
              <div className="w-[340px] h-[580px] bg-slate-900 dark:bg-slate-950 rounded-[44px] p-3 shadow-2xl border-[10px] border-slate-800 dark:border-slate-850 relative flex flex-col shrink-0">
                {/* Speaker pill top */}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-800 dark:bg-slate-900 rounded-full z-10 flex items-center justify-center">
                  <div className="w-10 h-1 bg-slate-700 dark:bg-slate-800 rounded-full" />
                </div>
                {/* Iframe wrapper inside phone screen */}
                <div className="flex-1 bg-white rounded-[32px] overflow-hidden border border-slate-950 relative">
                  <iframe
                    ref={iframeRef}
                    title="Mobile Web Sandbox"
                    className="w-full h-full border-0 bg-white"
                    sandbox="allow-scripts"
                  />
                </div>
              </div>
            ) : (
              /* Full desk style container */
              <div className="w-full h-full bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
                <iframe
                  ref={iframeRef}
                  title="Desktop Web Sandbox"
                  className="w-full flex-1 border-0 bg-white"
                  sandbox="allow-scripts"
                />
              </div>
            )}
          </div>

          {/* Dynamic Console Logs panel */}
          <div className="h-32 border-t border-slate-200 dark:border-slate-800 bg-slate-950 shrink-0 flex flex-col overflow-hidden font-mono text-[11px]">
            <div className="px-4 py-1.5 bg-slate-900 border-b border-slate-800/80 flex items-center justify-between text-slate-400 shrink-0">
              <span className="font-bold flex items-center gap-1.5 text-[10px] uppercase text-slate-300">
                <ConsoleIcon className="w-3.5 h-3.5 text-amber-500" /> Console Logs Output
              </span>
              <button 
                onClick={() => setConsoleLogs([])}
                className="text-[9px] text-slate-500 hover:text-slate-300 transition-colors uppercase tracking-wider cursor-pointer"
              >
                Clear Console
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5 space-y-1 scrollbar-thin">
              {consoleLogs.length === 0 ? (
                <div className="text-slate-600 dark:text-slate-500 text-center py-4">
                  No sandbox terminal outputs generated. Call console.log() in script.js!
                </div>
              ) : (
                consoleLogs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2 select-text">
                    <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                    {log.type === "error" && (
                      <span className="text-rose-400 font-semibold">❌ [Error] {log.message}</span>
                    )}
                    {log.type === "warn" && (
                      <span className="text-amber-400 font-semibold">⚠️ [Warning] {log.message}</span>
                    )}
                    {log.type === "log" && (
                      <span className="text-emerald-400 font-semibold">⚡ [Log] {log.message}</span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
