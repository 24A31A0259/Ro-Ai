import React, { useState, useEffect } from "react";
import { GalleryItem } from "../types";
import { getGalleryItems, deleteGalleryItem, clearGallery } from "../lib/gallery";
import { 
  Search, 
  Trash2, 
  Download, 
  Copy, 
  Check, 
  X, 
  Calendar, 
  Sparkles, 
  Image as ImageIcon,
  Clock,
  ArrowRight
} from "lucide-react";

interface GalleryViewProps {
  onNavigateToChat: () => void;
}

export default function GalleryView({ onNavigateToChat }: GalleryViewProps) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Load items on mount and listen for updates
  useEffect(() => {
    const loadItems = () => {
      setItems(getGalleryItems());
    };
    loadItems();

    window.addEventListener("ro264-ai-gallery-updated", loadItems);
    return () => window.removeEventListener("ro264-ai-gallery-updated", loadItems);
  }, []);

  const handleCopyPrompt = (text: string, id: string | null = null) => {
    navigator.clipboard.writeText(text);
    if (id) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } else {
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    }
  };

  const handleDownload = (item: GalleryItem) => {
    const link = document.createElement("a");
    link.href = item.image.url || `data:${item.image.mimeType};base64,${item.image.data}`;
    link.download = `ai-generated-${item.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm("Are you sure you want to delete this image from your gallery?")) {
      deleteGalleryItem(id);
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
    }
  };

  const handleClearAll = () => {
    if (confirm("Are you sure you want to permanently clear all generated images from your gallery? This cannot be undone.")) {
      clearGallery();
      setSelectedItem(null);
    }
  };

  const filteredItems = items.filter(item => 
    item.prompt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-hidden select-text">
      {/* Top Search & Action Bar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row gap-3 items-center justify-between shrink-0 select-none">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search generated prompts..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-blue-500/60 transition-all font-sans"
          />
        </div>

        {items.length > 0 && (
          <button
            onClick={handleClearAll}
            className="w-full sm:w-auto px-4 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border border-rose-100 dark:border-rose-900/40 rounded-lg text-xs font-bold text-rose-600 dark:text-rose-400 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Art Gallery
          </button>
        )}
      </div>

      {/* Main Grid View */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-thin">
        {filteredItems.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 select-none">
            <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 border border-blue-100 dark:border-blue-900/30">
              <ImageIcon className="w-8 h-8 stroke-[1.5]" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {searchQuery ? "No matching images found" : "Your Gallery is Empty"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed">
              {searchQuery 
                ? "Try refining your search keyword to match other generated prompts." 
                : "Ask the AI Mentor to generate an image or toggle the 'Image Generation Mode' in the chat to start building your collection!"}
            </p>
            {!searchQuery && (
              <button
                onClick={onNavigateToChat}
                className="mt-5 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/15 flex items-center gap-2 cursor-pointer group"
              >
                <span>Generate Images in Chat</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredItems.map((item) => {
              const imgSrc = item.image.url || `data:${item.image.mimeType};base64,${item.image.data}`;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  className="group bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden cursor-pointer shadow-3xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-900/60 transition-all flex flex-col h-full"
                >
                  {/* Image Frame */}
                  <div className="relative aspect-square overflow-hidden bg-slate-100 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shrink-0">
                    <img
                      src={imgSrc}
                      alt={item.prompt}
                      className="w-full h-full object-cover group-hover:scale-105 duration-500 transition-transform"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                      <p className="text-[10px] text-white font-medium line-clamp-2">
                        {item.prompt}
                      </p>
                    </div>
                  </div>

                  {/* Text Details */}
                  <div className="p-3 flex flex-col justify-between flex-1 gap-2.5">
                    <div className="space-y-1">
                      <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed" title={item.prompt}>
                        {item.prompt}
                      </p>
                      <div className="flex items-center gap-1 text-[9px] text-slate-400 dark:text-slate-500 font-medium">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(item.timestamp).toLocaleDateString()} at {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-50 dark:border-slate-800/60 pt-2 shrink-0">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyPrompt(item.prompt, item.id);
                          }}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          title="Copy Prompt"
                        >
                          {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(item);
                          }}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                          title="Download Image"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDelete(item.id, e)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                        title="Delete Image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full Resolution Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-50 animate-fade-in select-none">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl overflow-y-auto md:overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[95vh] md:max-h-[90vh]">
            {/* Left Image Pane */}
            <div className="flex-1 bg-slate-950 flex items-center justify-center relative min-h-[250px] sm:min-h-[300px] md:min-h-[450px]">
              <img
                src={selectedItem.image.url || `data:${selectedItem.image.mimeType};base64,${selectedItem.image.data}`}
                alt={selectedItem.prompt}
                className="max-h-[40vh] md:max-h-[80vh] max-w-full object-contain"
                referrerPolicy="no-referrer"
              />
              <button
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 left-4 p-2 bg-black/40 hover:bg-black/60 text-white rounded-full transition-colors md:hidden cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Right Information Pane */}
            <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between bg-white dark:bg-slate-900 select-text shrink-0 md:overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2.5 py-1 rounded-full border border-blue-100 dark:border-blue-900/30 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 animate-pulse" /> Imagen Generated
                  </span>
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-600 transition-colors hidden md:block cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Generation Prompt</h4>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 leading-relaxed max-h-40 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-100 dark:border-slate-800/80 scrollbar-thin select-all">
                    {selectedItem.prompt}
                  </p>
                </div>

                <div className="space-y-1">
                  <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Metadata</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{new Date(selectedItem.timestamp).toLocaleDateString()} {new Date(selectedItem.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-6 border-t border-slate-100 dark:border-slate-800/60 mt-6 select-none shrink-0">
                <button
                  onClick={() => handleCopyPrompt(selectedItem.prompt)}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border border-slate-200/40 dark:border-slate-700/40"
                >
                  {copiedPrompt ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPrompt ? "Prompt Copied!" : "Copy Full Prompt"}</span>
                </button>

                <button
                  onClick={() => handleDownload(selectedItem)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/10 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Image</span>
                </button>

                <button
                  onClick={() => handleDelete(selectedItem.id)}
                  className="w-full py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/25 dark:hover:bg-rose-950/45 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-rose-100 dark:border-rose-900/30"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Image</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
