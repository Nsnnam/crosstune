"use client";

import React from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Volume2,
  VolumeX,
  Heart,
  Sliders,
  ListMusic,
  Maximize2,
  Loader2,
  Info,
  Download,
} from "lucide-react";
import type { RepeatMode, Track } from "@/types/music";
import { formatDuration } from "@/lib/audio-engine";
import { PlatformBadge } from "./icons";
import { SantaSleighThumb } from "./ChristmasDecor";

interface PlayerBarProps {
  currentTrack: Track | null;
  isPlaying: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  isLiked: boolean;
  eqEnabled: boolean;
  christmasMode?: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onVolumeChange: (val: number) => void;
  onToggleMute: () => void;
  onToggleShuffle: () => void;
  onCycleRepeat: () => void;
  onToggleLike: () => void;
  onOpenEq: () => void;
  onOpenQueue: () => void;
  onOpenLyricsMv: () => void;
  onOpenTrackInfo: () => void;
  onOpenDownload: () => void;
}

export function PlayerBar({
  currentTrack,
  isPlaying,
  isBuffering,
  currentTime,
  duration,
  volume,
  isMuted,
  shuffle,
  repeat,
  isLiked,
  eqEnabled,
  christmasMode = true,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onCycleRepeat,
  onToggleLike,
  onOpenEq,
  onOpenQueue,
  onOpenLyricsMv,
  onOpenTrackInfo,
  onOpenDownload,
}: PlayerBarProps) {
  const safeDuration = duration > 0 ? duration : currentTrack?.duration || 210;
  const progressPct = Math.min(100, Math.max(0, (currentTime / safeDuration) * 100));

  return (
    <footer className="h-[72px] md:h-[84px] shrink-0 bg-[#0f0f10]/95 backdrop-blur-xl border-t border-[#ededed14] px-2.5 md:px-5 flex items-center justify-between gap-2 md:gap-3 z-30 select-none">
      {/* Left: Track info */}
      <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1 md:flex-none md:w-[28%]">
        {currentTrack ? (
          <>
            <button
              onClick={onOpenLyricsMv}
              className="relative w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl overflow-hidden shrink-0 border border-[#ededed14] group cursor-pointer"
              title="Mở chế độ Toàn màn hình Lyrics / MV"
            >
              <img
                src={currentTrack.cover}
                alt={currentTrack.title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Maximize2 className="w-4 h-4 text-white" />
              </div>
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onOpenLyricsMv}
                  className="text-[12.5px] md:text-[13.5px] font-semibold text-[#ededed] truncate hover:text-[#e5884b] transition-colors cursor-pointer text-left"
                >
                  {currentTrack.title}
                </button>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[11px] md:text-[12px] text-[#a1a1a6] truncate">{currentTrack.artist}</span>
                <span className="hidden sm:inline-flex">
                  <PlatformBadge platform={currentTrack.platform} />
                </span>
              </div>
            </div>
            <button
              onClick={onToggleLike}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                isLiked ? "text-[#e5884b]" : "text-[#85858b] hover:text-[#ededed]"
              }`}
              title={isLiked ? "Bỏ thích" : "Thích bài hát"}
            >
              <Heart className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`} />
            </button>
            <button
              onClick={onOpenTrackInfo}
              className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] transition-colors cursor-pointer shrink-0 hidden sm:inline-flex"
              title="Kiểm tra thông tin & link bài hát"
            >
              <Info className="w-4 h-4" />
            </button>
          </>
        ) : (
          <div className="text-[12px] text-[#85858b] truncate">Chọn bài hát để phát</div>
        )}
      </div>

      {/* Center: Playback controls & seek */}
      <div className="flex flex-col items-center justify-center shrink-0 md:flex-1 md:max-w-xl">
        <div className="flex items-center gap-1.5 md:gap-4">
          <button
            onClick={onToggleShuffle}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer hidden sm:inline-flex ${
              shuffle ? "text-[#e5884b]" : "text-[#85858b] hover:text-[#ededed]"
            }`}
            title="Phát ngẫu nhiên (Shuffle)"
          >
            <Shuffle className="w-4 h-4" />
          </button>

          <button
            onClick={onPrev}
            className="p-1.5 rounded-lg text-[#a1a1a6] hover:text-[#ededed] transition-colors cursor-pointer"
            title="Bài trước"
          >
            <SkipBack className="w-4 h-4 md:w-5 md:h-5 fill-current" />
          </button>

          <button
            onClick={onTogglePlay}
            disabled={!currentTrack}
            className="w-9 h-9 rounded-full bg-[#ededed] hover:bg-[#e5884b] text-[#0f0f10] flex items-center justify-center transition-all cursor-pointer disabled:opacity-40 shadow-md"
            title={isPlaying ? "Tạm dừng (Space)" : "Phát (Space)"}
          >
            {isBuffering ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <button
            onClick={onNext}
            className="p-1.5 rounded-lg text-[#a1a1a6] hover:text-[#ededed] transition-colors cursor-pointer"
            title="Bài tiếp theo"
          >
            <SkipForward className="w-4 h-4 md:w-5 md:h-5 fill-current" />
          </button>

          <button
            onClick={onCycleRepeat}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer hidden sm:inline-flex ${
              repeat !== "off" ? "text-[#e5884b]" : "text-[#85858b] hover:text-[#ededed]"
            }`}
            title={`Lặp lại: ${repeat === "off" ? "Tắt" : repeat === "all" ? "Tất cả" : "1 bài"}`}
          >
            {repeat === "one" ? <Repeat1 className="w-4 h-4" /> : <Repeat className="w-4 h-4" />}
          </button>
        </div>

        {/* Seek bar (desktop & tablet; on mobile tap cover for fullscreen seek) */}
        <div className="hidden md:flex w-full items-center gap-2 mt-2">
          <span className="text-[10.5px] font-mono text-[#85858b] w-10 text-right">
            {formatDuration(currentTime)}
          </span>
          <div className="relative flex-1 flex items-center h-6">
            {christmasMode && (
              <div
                className="absolute -top-3.5 -translate-x-1/2 pointer-events-none z-10 transition-[left] duration-150"
                style={{ left: `${progressPct}%` }}
              >
                <SantaSleighThumb className="w-10 h-6 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
              </div>
            )}
            <input
              type="range"
              min={0}
              max={safeDuration}
              step={0.5}
              value={Math.min(currentTime, safeDuration)}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="ct-slider w-full"
              style={{
                background: `linear-gradient(to right, ${
                  christmasMode ? "#ef4444" : "#e5884b"
                } ${progressPct}%, rgba(255,255,255,0.12) ${progressPct}%)`,
                borderRadius: "9999px",
                height: "4px",
              }}
            />
          </div>
          <span className="text-[10.5px] font-mono text-[#85858b] w-10">
            {formatDuration(safeDuration)}
          </span>
        </div>
      </div>

      {/* Right: EQ, Download, Lyrics, Queue, Volume */}
      <div className="flex items-center justify-end gap-1 md:gap-2 shrink-0 md:w-[26%]">
        <button
          onClick={onOpenEq}
          className={`p-1.5 md:px-2 md:py-1.5 rounded-lg text-[11.5px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
            eqEnabled
              ? "bg-[#e5884b]/15 text-[#e5884b] border-[#e5884b]/35"
              : "bg-[#19191b] text-[#a1a1a6] border-[#ededed14] hover:text-[#ededed]"
          }`}
          title="10-Band AI Equalizer & Mixup"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">EQ</span>
        </button>

        <button
          onClick={onOpenDownload}
          disabled={!currentTrack}
          className="p-1.5 md:p-2 rounded-lg text-[#a1a1a6] hover:text-[#e5884b] hover:bg-[#232325] transition-colors cursor-pointer disabled:opacity-40"
          title="Tải nhạc về máy (MP3 / WAV / OGG / LRC)"
        >
          <Download className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenLyricsMv}
          className="p-2 rounded-lg text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors cursor-pointer hidden sm:inline-flex"
          title="Lời bài hát & MV toàn màn hình"
        >
          <Maximize2 className="w-4 h-4" />
        </button>

        <button
          onClick={onOpenQueue}
          className="p-1.5 md:p-2 rounded-lg text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] transition-colors cursor-pointer"
          title="Hàng đợi phát (Queue)"
        >
          <ListMusic className="w-4 h-4" />
        </button>

        <div className="hidden md:flex items-center gap-1.5 w-24">
          <button
            onClick={onToggleMute}
            className="p-1 text-[#a1a1a6] hover:text-[#ededed] transition-colors cursor-pointer"
            title={isMuted ? "Bật tiếng" : "Tắt tiếng"}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="w-4 h-4 text-[#ff5555]" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="ct-slider w-full"
            style={{
              background: `linear-gradient(to right, #ededed ${isMuted ? 0 : volume}%, rgba(255,255,255,0.14) ${
                isMuted ? 0 : volume
              }%)`,
              borderRadius: "9999px",
              height: "4px",
            }}
          />
        </div>
      </div>
    </footer>
  );
}
