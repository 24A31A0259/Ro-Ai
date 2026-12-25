export interface HistoryItem {
  id: string;
  type: "quiz" | "interview" | "resume" | "productivity" | "chat" | "web";
  title: string;
  description: string;
  timestamp: string;
  score?: number;
  total?: number;
  details?: any;
}

export function getHistory(): HistoryItem[] {
  try {
    const data = localStorage.getItem("ro264_ai_activity_history");
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Failed to parse history data", err);
    return [];
  }
}

export function addHistoryItem(item: Omit<HistoryItem, "id" | "timestamp">) {
  try {
    const newItem: HistoryItem = {
      ...item,
      id: `hist-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    };
    const current = getHistory();
    const updated = [newItem, ...current].slice(0, 100); // Retain last 100 entries
    localStorage.setItem("ro264_ai_activity_history", JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("ro264-ai-history-updated"));
  } catch (err) {
    console.error("Failed to add history item", err);
  }
}

export function clearHistory() {
  try {
    localStorage.removeItem("ro264_ai_activity_history");
    window.dispatchEvent(new CustomEvent("ro264-ai-history-updated"));
  } catch (err) {
    console.error("Failed to clear history", err);
  }
}
