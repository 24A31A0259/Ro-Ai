import React, { useState, useEffect, useRef } from "react";
import { Task } from "../types";
import { addHistoryItem } from "../lib/history";
import { 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckSquare, 
  Plus, 
  Trash2, 
  Tag, 
  AlertCircle, 
  CheckCircle2,
  ListTodo,
  Volume2
} from "lucide-react";

export default function PomodoroTimer() {
  // Timer States
  const [mode, setMode] = useState<"focus" | "shortBreak" | "longBreak">("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  
  // Tasks States
  const [tasks, setTasks] = useState<Task[]>([
    { id: "1", title: "Complete Spring Boot IoC Controller code", category: "project", completed: false, priority: "high" },
    { id: "2", title: "Review Dijkstra algorithm complexity", category: "study", completed: true, priority: "medium" },
    { id: "3", title: "Format Career Resume experience points", category: "career", completed: false, priority: "high" },
  ]);
  const [taskInput, setTaskInput] = useState("");
  const [taskCategory, setTaskCategory] = useState<Task["category"]>("study");
  const [taskPriority, setTaskPriority] = useState<Task["priority"]>("medium");

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const modeDurations = {
    focus: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60,
  };

  // Synchronize timer seconds when mode shifts
  useEffect(() => {
    setSecondsLeft(modeDurations[mode]);
    setIsActive(false);
  }, [mode]);

  // Main countdown logic
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, mode]);

  const handleTimerComplete = () => {
    setIsActive(false);
    
    // Play a friendly beep
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, audioCtx.currentTime); // high note
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      console.warn("Audio Context beep failed:", e);
    }

    const completedMsg = mode === "focus" 
      ? "Time to rest! Focus session finished. 🌸" 
      : "Rest over! Back to work. 🚀";

    setNotification(completedMsg);

    addHistoryItem({
      type: "productivity",
      title: mode === "focus" ? "Completed Focus Session" : "Completed Rest Session",
      description: mode === "focus" ? "Finished a 25-minute study sprint!" : "Finished a refreshing break block",
      details: {
        mode,
        duration: mode === "focus" ? 25 : mode === "shortBreak" ? 5 : 15,
      }
    });
    
    // Auto clear notification after 8 seconds
    setTimeout(() => {
      setNotification(null);
    }, 8000);
    
    // Automatically transition mode
    if (mode === "focus") {
      setMode("shortBreak");
    } else {
      setMode("focus");
    }
  };

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSecondsLeft(modeDurations[mode]);
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const totalDuration = modeDurations[mode];
  const progressPercent = ((totalDuration - secondsLeft) / totalDuration) * 100;

  // Task Operations
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: taskInput.trim(),
      category: taskCategory,
      completed: false,
      priority: taskPriority,
    };

    setTasks(prev => [newTask, ...prev]);
    setTaskInput("");
  };

  const toggleTaskCompletion = (id: string) => {
    setTasks(prev => 
      prev.map(t => {
        if (t.id === id) {
          const nextCompleted = !t.completed;
          if (nextCompleted) {
            addHistoryItem({
              type: "productivity",
              title: "Task Goal Completed",
              description: `Accomplished: "${t.title}"`,
              details: {
                title: t.title,
                category: t.category,
                priority: t.priority
              }
            });
          }
          return { ...t, completed: nextCompleted };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const getPriorityStyle = (priority: Task["priority"]) => {
    if (priority === "high") return "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400";
    if (priority === "medium") return "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/40 text-amber-600 dark:text-amber-400";
    return "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400";
  };

  const getCategoryIcon = (category: Task["category"]) => {
    if (category === "project") return "🛠️";
    if (category === "career") return "👔";
    if (category === "revision") return "🔄";
    return "📚";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full bg-white dark:bg-slate-900 border-0 lg:border border-slate-200 dark:border-slate-800 rounded-none lg:rounded-xl p-4 sm:p-6 overflow-y-auto transition-colors duration-300">
      {/* Left side: Pomodoro Timer Card */}
      <div className="flex flex-col items-center justify-center p-4 sm:p-6 bg-slate-50/50 dark:bg-slate-950/10 border border-slate-200 dark:border-slate-850 rounded-2xl shadow-3xs">
        <div className="text-center space-y-1 mb-6">
          <h3 className="font-display font-black text-lg text-slate-900 dark:text-white">Focus Pomodoro</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-sans">Maximize study efficiency with interval cycles</p>
        </div>

        {/* Mode Buttons */}
        <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 mb-8 w-full max-w-[280px] shadow-3xs">
          {(["focus", "shortBreak", "longBreak"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                mode === m
                  ? "bg-blue-600 text-white shadow shadow-blue-500/10"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250"
              }`}
            >
              {m === "focus" ? "Work" : m === "shortBreak" ? "Rest" : "Break"}
            </button>
          ))}
        </div>

        {/* Notification banner inside App */}
        {notification && (
          <div className="mb-4 px-4 py-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/55 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2 animate-bounce">
            <Volume2 className="w-4 h-4 flex-shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Circular SVG Timer Ring */}
        <div className="relative w-48 h-48 flex items-center justify-center mb-8">
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="96"
              cy="96"
              r="84"
              className="stroke-slate-100 dark:stroke-slate-800"
              strokeWidth="6"
              fill="transparent"
            />
            <svg cx="96" cy="96">
              <circle
                cx="0"
                cy="0"
                r="84"
                className={`transition-all duration-300 ${
                  mode === "focus" 
                    ? "stroke-blue-500" 
                    : "stroke-emerald-500"
                }`}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray="528"
                strokeDashoffset={528 - (528 * progressPercent) / 100}
              />
            </svg>
          </svg>

          <div className="flex flex-col items-center select-none">
            <span className="font-mono text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {formatTime(secondsLeft)}
            </span>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1.5 flex items-center gap-1">
              <Clock className="w-3 h-3 text-blue-500" />
              {mode === "focus" ? "FOCUS BLOCK" : "BREAK SESSION"}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={toggleTimer}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isActive 
                ? "bg-rose-55 border border-rose-300 text-rose-600 hover:bg-rose-100/50" 
                : "bg-blue-600 text-white hover:bg-blue-500 shadow-md shadow-blue-500/10"
            }`}
            title={isActive ? "Pause Focus Countdown" : "Start Focus Countdown"}
          >
            {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          <button
            onClick={resetTimer}
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center shadow-3xs cursor-pointer"
            title="Reset Countdown Timer"
          >
            <RotateCcw className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Right side: Study Task Planner Checklist */}
      <div className="flex flex-col p-4 sm:p-6 bg-slate-50/50 dark:bg-slate-950/10 border border-slate-200 dark:border-slate-850 rounded-2xl h-full min-h-[400px] shadow-3xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/45">
              <ListTodo className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-slate-800 dark:text-slate-100">Study Task Board</h4>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">Manage daily goals & revision tasks</p>
            </div>
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-850 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 shadow-3xs">
            {tasks.filter(t => t.completed).length}/{tasks.length} Completed
          </span>
        </div>

        {/* Task input form */}
        <form onSubmit={handleAddTask} className="space-y-3 mb-5 flex-shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              value={taskInput}
              onChange={(e) => setTaskInput(e.target.value)}
              placeholder="Add new study/project goal..."
              className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/30 transition-all text-xs shadow-3xs"
            />
            <button
              type="submit"
              disabled={!taskInput.trim()}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium transition-all text-xs disabled:opacity-40 disabled:pointer-events-none shadow-md shadow-blue-500/10 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex gap-2.5">
            {/* Category Select */}
            <div className="flex-1 flex items-center gap-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 p-1.5 rounded-xl text-[10px] text-slate-500 dark:text-slate-400 shadow-3xs">
              <Tag className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 ml-1" />
              <select
                value={taskCategory}
                onChange={(e) => setTaskCategory(e.target.value as Task["category"])}
                className="flex-1 bg-transparent border-none text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-0 cursor-pointer"
              >
                <option value="study" className="dark:bg-slate-800">Study Guide</option>
                <option value="project" className="dark:bg-slate-800">Project Code</option>
                <option value="career" className="dark:bg-slate-800">Career Builder</option>
                <option value="revision" className="dark:bg-slate-800">Revision Quiz</option>
              </select>
            </div>

            {/* Priority Select */}
            <div className="flex-1 flex items-center gap-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 p-1.5 rounded-xl text-[10px] text-slate-500 dark:text-slate-400 shadow-3xs">
              <AlertCircle className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 ml-1" />
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as Task["priority"])}
                className="flex-1 bg-transparent border-none text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-0 cursor-pointer"
              >
                <option value="high" className="dark:bg-slate-800">High</option>
                <option value="medium" className="dark:bg-slate-800">Medium</option>
                <option value="low" className="dark:bg-slate-800">Low</option>
              </select>
            </div>
          </div>
        </form>

        {/* Task list container */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {tasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 dark:text-slate-500">
              <CheckSquare className="w-7 h-7 mb-2 text-slate-300 dark:text-slate-700" />
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">No tasks listed today</p>
              <p className="text-[10px]">Add study goals to track focus time!</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                  task.completed
                    ? "bg-slate-50/50 dark:bg-slate-900/30 border-slate-200/50 dark:border-slate-800/40 opacity-50"
                    : "bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-750 hover:border-slate-300 dark:hover:border-slate-600 shadow-3xs"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    onClick={() => toggleTaskCompletion(task.id)}
                    className="flex-shrink-0 transition-transform active:scale-95 cursor-pointer"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 fill-emerald-500/10" />
                    ) : (
                      <div className="w-4.5 h-4.5 rounded-md border-2 border-slate-300 dark:border-slate-600 hover:border-blue-500 transition-colors bg-white dark:bg-slate-800" />
                    )}
                  </button>
 
                  <div className="min-w-0 flex-1">
                    <p className={`text-[12.5px] font-medium leading-relaxed truncate ${
                      task.completed ? "line-through text-slate-400 dark:text-slate-550" : "text-slate-800 dark:text-slate-100"
                    }`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 font-mono text-[9px]">
                      <span className="text-slate-500 dark:text-slate-450">
                        {getCategoryIcon(task.category)} {task.category}
                      </span>
                      <span className={`px-1 rounded border uppercase ${getPriorityStyle(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-all ml-2 cursor-pointer"
                  title="Delete study task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
