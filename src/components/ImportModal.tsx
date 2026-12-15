"use client";

import React, { useState } from "react";
import { X, Link2, Play, AlertCircle, Loader2 } from "lucide-react";
import type { Track } from "@/types/music";
import { enrichImportedTrack, parseImportedUrl } from "@/lib/audio-engine";

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onImportAndPlay: (track: Track) => void;
}

export function ImportModal({ open, onClose, onImportAndPlay }: ImportModalProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const parsed = parseImportedUrl(url);
    if (!parsed) {
      setError("Vui lòng dán link YouTube (Video / Playlist) hoặc link âm thanh trực tiếp (.mp3 / .m4a).");
      return;
    }
    setLoading(true);
    const enriched = await enrichImportedTrack(parsed);
    setLoading(false);
    onImportAndPlay(enriched);
    setUrl("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#19191b] border border-[#ededed14] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ededed14] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-[#e5884b]" />
            <h2 className="text-[15px] font-bold text-[#ededed]">Nhập link YouTube / Audio</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-[12px] font-medium text-[#a1a1a6] mb-1.5">
              Dán link YouTube Video, YouTube Playlist hoặc file .mp3/.m4a
            </label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... hoặc ?list=..."
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0f0f10] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[13px] text-[#ededed] placeholder:text-[#85858b]"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 text-[12px] text-[#ff6b6b] bg-[#ff5555]/10 border border-[#ff5555]/25 rounded-xl p-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-[12.5px] font-medium text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-[#e5884b] hover:bg-[#f3a668] text-[#0f0f10] text-[12.5px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              {loading ? "Đang lấy thông tin..." : "Phát ngay"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
