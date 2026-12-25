import { GalleryItem } from "../types";

export function getGalleryItems(): GalleryItem[] {
  try {
    const data = localStorage.getItem("ro264_ai_gallery");
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Failed to parse gallery data", err);
    return [];
  }
}

export function addGalleryItem(prompt: string, image: { mimeType: string; data?: string; url?: string }) {
  try {
    const newItem: GalleryItem = {
      id: `gal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      prompt,
      timestamp: new Date().toISOString(),
      image,
    };
    const current = getGalleryItems();
    const updated = [newItem, ...current];
    localStorage.setItem("ro264_ai_gallery", JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("ro264-ai-gallery-updated"));
  } catch (err) {
    console.error("Failed to add gallery item", err);
  }
}

export function clearGallery() {
  try {
    localStorage.removeItem("ro264_ai_gallery");
    window.dispatchEvent(new CustomEvent("ro264-ai-gallery-updated"));
  } catch (err) {
    console.error("Failed to clear gallery", err);
  }
}

export function deleteGalleryItem(id: string) {
  try {
    const current = getGalleryItems();
    const updated = current.filter(item => item.id !== id);
    localStorage.setItem("ro264_ai_gallery", JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent("ro264-ai-gallery-updated"));
  } catch (err) {
    console.error("Failed to delete gallery item", err);
  }
}
