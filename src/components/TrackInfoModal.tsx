"use client";

import React, { useState } from "react";
import { X, Info, ExternalLink, Copy, Check, Save } from "lucide-react";
import type { Track } from "@/types/music";
import { PlatformBadge } from "./icons";

interface TrackInfoModalProps {
  track: Track | null;
  onClose: () => void;
  onSaveTrack: (updated: Track) => void;
}

export function TrackInfoModal({ track, onClose, onSaveTrack }: TrackInfoModalProps) {
  const [title, setTitle] = useState(track?.title || "");
  const [artist, setArtist] = useState(track?.artist || "");
  const [album, setAlbum] = useState(track?.album || "");
  const [youtubeId, setYoutubeId] = useState(track?.youtubeId || "");
  const [streamUrl, setStreamUrl] = useState(track?.streamUrl || track?.previewUrl || "");
  const [copied, setCopied] = useState(false);

  if (!track) return null;

  const musicLink = youtubeId
    ? `https://www.youtube.com/watch?v=${youtubeId}`
    : track.permalinkUrl || streamUrl || "";

  const handleCopy = () => {
    if (!musicLink) return;
    navigator.clipboard.writeText(musicLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    let cleanYt = youtubeId.trim();
    const ytMatch = cleanYt.match(/(?:v=|youtu\.be\/|shorts\/)([a-zA-Z0-9_-]{11})/);
    if (ytMatch) cleanYt = ytMatch[1];

    onSaveTrack({
      ...track,
      title: title.trim() || track.title,
      artist: artist.trim() || track.artist,
      album: album.trim() || track.album,
      youtubeId: cleanYt || undefined,
      streamUrl: streamUrl.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#19191b] border border-[#ededed14] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ededed14] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-[#e5884b]" />
            <h2 className="text-[15px] font-bold text-[#ededed]">Thông tin & Chỉnh sửa bài hát</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#0f0f10] border border-[#ededed14]">
            <img src={track.cover} alt={track.title} className="w-14 h-14 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <PlatformBadge platform={track.platform} />
                <span className="text-[11px] font-mono text-[#85858b]">{track.time}</span>
              </div>
              <div className="text-[12px] text-[#85858b] mt-1 truncate">ID: {track.id}</div>
            </div>
          </div>

          {musicLink && (
            <div className="p-3 rounded-xl bg-[#0f0f10] border border-[#ededed14] space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#85858b]">
                Link nhạc hiện tại
              </div>
              <div className="flex items-center justify-between gap-2">
                <a
                  href={musicLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[12.5px] text-[#e5884b] hover:underline truncate flex items-center gap-1"
                >
                  {musicLink}
                  <ExternalLink className="w-3 h-3 shrink-0" />
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-1 rounded-lg bg-[#232325] hover:bg-[#2a2a2d] text-[11px] text-[#ededed] flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3 text-[#1DB954]" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Đã chép" : "Chép"}
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11.5px] text-[#a1a1a6] mb-1">Tên bài hát</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0f0f10] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[13px] text-[#ededed]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] text-[#a1a1a6] mb-1">Nghệ sĩ</label>
              <input
                type="text"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0f0f10] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[13px] text-[#ededed]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] text-[#a1a1a6] mb-1">Album</label>
            <input
              type="text"
              value={album}
              onChange={(e) => setAlbum(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0f0f10] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[13px] text-[#ededed]"
            />
          </div>

          <div>
            <label className="block text-[11.5px] text-[#a1a1a6] mb-1">
              YouTube Video ID hoặc Link YouTube (phát full cả bài)
            </label>
            <input
              type="text"
              value={youtubeId}
              onChange={(e) => setYoutubeId(e.target.value)}
              placeholder="VD: _w2PR0Sko8g hoặc https://www.youtube.com/watch?v=..."
              className="w-full px-3 py-2 rounded-xl bg-[#0f0f10] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[13px] text-[#ededed] placeholder:text-[#85858b]"
            />
          </div>

          <div>
            <label className="block text-[11.5px] text-[#a1a1a6] mb-1">
              Link Stream Audio trực tiếp (.mp3 / .m4a / Audius)
            </label>
            <input
              type="text"
              value={streamUrl}
              onChange={(e) => setStreamUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl bg-[#0f0f10] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[13px] text-[#ededed] placeholder:text-[#85858b]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl text-[12.5px] text-[#a1a1a6] hover:bg-[#232325] cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#e5884b] hover:bg-[#f3a668] text-[#0f0f10] text-[12.5px] font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Lưu thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
