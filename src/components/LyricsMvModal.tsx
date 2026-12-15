"use client";

import React, { useEffect, useRef } from "react";
import { X, Play, Pause, SkipBack, SkipForward, Heart, Disc3, Mic2, Loader2 } from "lucide-react";
import type { LyricLine, Track } from "@/types/music";
import { formatDuration } from "@/lib/audio-engine";
import { PlatformBadge } from "./icons";

interface LyricsMvModalProps {
  open: boolean;
  onClose: () => void;
  track: Track | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  syncedLyrics: LyricLine[];
  plainLyrics: string[];
  loadingLyrics: boolean;
  isLiked: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onToggleLike: () => void;
}

export function LyricsMvModal({
  open,
  onClose,
  track,
  isPlaying,
  currentTime,
  duration,
  syncedLyrics,
  plainLyrics,
  loadingLyrics,
  isLiked,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleLike,
}: LyricsMvModalProps) {
  const activeLineRef = useRef<HTMLButtonElement | null>(null);

  const activeIdx = React.useMemo(() => {
    if (!syncedLyrics.length) return -1;
    let idx = -1;
    for (let i = 0; i < syncedLyrics.length; i++) {
      if (currentTime >= syncedLyrics[i].time) idx = i;
      else break;
    }
    return idx;
  }, [syncedLyrics, currentTime]);

  useEffect(() => {
    if (open && activeLineRef.current) {
      activeLineRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeIdx, open]);

  if (!open || !track) return null;

  const safeDuration = duration > 0 ? duration : track.duration || 210;
  const progressPct = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));

  return (
    <div className="fixed inset-0 z-50 bg-[#0f0f10] flex flex-col overflow-hidden">
      {/* Blurred Cover Background */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-125 blur-3xl opacity-35 pointer-events-none transition-all duration-700"
        style={{ backgroundImage: `url(${track.cover})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-[#0f0f10]/70 to-[#0f0f10] pointer-events-none" />

      {/* Top Bar */}
      <div className="relative z-10 px-6 py-4 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <Disc3 className={`w-5 h-5 text-[#e5884b] ${isPlaying ? "animate-spin" : ""}`} />
          <span className="text-[13px] font-semibold tracking-wide text-[#ededed]">
            Toàn màn hình · Lời bài hát & MV
          </span>
          <PlatformBadge platform={track.platform} />
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          title="Thu nhỏ"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 md:p-10 max-w-6xl w-full mx-auto items-center">
        {/* Left: Spinning Vinyl / Album Art & Controls */}
        <div className="lg:col-span-5 flex flex-col items-center text-center">
          <div className="relative w-56 h-56 sm:w-72 sm:h-72 rounded-3xl overflow-hidden shadow-2xl border border-white/15">
            <img
              src={track.cover}
              alt={track.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="mt-5 w-full max-w-sm">
            <div className="flex items-center justify-center gap-2">
              <h2 className="text-xl font-bold text-[#ededed] truncate">{track.title}</h2>
              <button
                onClick={onToggleLike}
                className={`p-1.5 rounded-full cursor-pointer ${
                  isLiked ? "text-[#e5884b]" : "text-[#a1a1a6] hover:text-white"
                }`}
              >
                <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
              </button>
            </div>
            <p className="text-sm text-[#a1a1a6] mt-1 truncate">{track.artist}</p>

            {/* Seek */}
            <div className="mt-5 flex items-center gap-2.5">
              <span className="text-[11px] font-mono text-[#a1a1a6] w-10 text-right">
                {formatDuration(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={safeDuration}
                step={0.5}
                value={Math.min(currentTime, safeDuration)}
                onChange={(e) => onSeek(Number(e.target.value))}
                className="ct-slider flex-1"
                style={{
                  background: `linear-gradient(to right, #e5884b ${progressPct}%, rgba(255,255,255,0.2) ${progressPct}%)`,
                  borderRadius: "9999px",
                  height: "4px",
                }}
              />
              <span className="text-[11px] font-mono text-[#a1a1a6] w-10">
                {formatDuration(safeDuration)}
              </span>
            </div>

            {/* Playback buttons */}
            <div className="mt-4 flex items-center justify-center gap-6">
              <button
                onClick={onPrev}
                className="p-2 text-[#a1a1a6] hover:text-white transition-colors cursor-pointer"
              >
                <SkipBack className="w-6 h-6 fill-current" />
              </button>
              <button
                onClick={onTogglePlay}
                className="w-12 h-12 rounded-full bg-[#e5884b] hover:bg-[#f3a668] text-[#0f0f10] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer shadow-lg"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>
              <button
                onClick={onNext}
                className="p-2 text-[#a1a1a6] hover:text-white transition-colors cursor-pointer"
              >
                <SkipForward className="w-6 h-6 fill-current" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Synced Lyrics */}
        <div className="lg:col-span-7 h-full max-h-[58vh] lg:max-h-[70vh] overflow-y-auto px-2 sm:px-6 py-4 space-y-3">
          {loadingLyrics ? (
            <div className="h-full flex flex-col items-center justify-center text-[#a1a1a6] gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[#e5884b]" />
              <span className="text-sm">Đang tải lời bài hát đồng bộ từ LRCLIB...</span>
            </div>
          ) : syncedLyrics.length > 0 ? (
            syncedLyrics.map((line, i) => {
              const isActive = i === activeIdx;
              return (
                <button
                  key={`${line.time}-${i}`}
                  ref={isActive ? activeLineRef : undefined}
                  onClick={() => onSeek(line.time)}
                  className={`block w-full text-left text-lg sm:text-2xl font-bold leading-snug transition-all duration-300 cursor-pointer ${
                    isActive
                      ? "text-[#ededed] scale-[1.02] origin-left"
                      : i < activeIdx
                      ? "text-white/35 hover:text-white/70"
                      : "text-white/50 hover:text-white/80"
                  }`}
                >
                  {line.text}
                </button>
              );
            })
          ) : plainLyrics.length > 0 ? (
            plainLyrics.map((line, i) => (
              <p key={i} className="text-base sm:text-lg font-medium text-white/80 leading-relaxed">
                {line}
              </p>
            ))
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-[#85858b] gap-2 text-center">
              <Mic2 className="w-8 h-8 opacity-50" />
              <p className="text-sm">Chưa tìm thấy lời bài hát cho ca khúc này.</p>
              <p className="text-xs opacity-75">Hãy thưởng thức giai điệu cùng 10-Band AI EQ!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
