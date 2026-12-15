"use client";

import React from "react";
import { X, Trash2, Play, Clock } from "lucide-react";
import type { Track } from "@/types/music";
import { EqPlayingBars, PlatformBadge } from "./icons";

interface QueueDrawerProps {
  open: boolean;
  onClose: () => void;
  currentTrack: Track | null;
  isPlaying: boolean;
  queue: Track[];
  history: Track[];
  onPlayTrack: (track: Track) => void;
  onRemoveFromQueue: (trackId: string) => void;
  onClearQueue: () => void;
}

export function QueueDrawer({
  open,
  onClose,
  currentTrack,
  isPlaying,
  queue,
  history,
  onPlayTrack,
  onRemoveFromQueue,
  onClearQueue,
}: QueueDrawerProps) {
  const [tab, setTab] = React.useState<"queue" | "history">("queue");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-[2px]">
      <div className="w-full max-w-sm bg-[#141415] border-l border-[#ededed14] h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3.5 border-b border-[#ededed14] flex items-center justify-between">
          <div className="flex items-center gap-1.5 bg-[#0f0f10] p-1 rounded-lg border border-[#ededed14]">
            <button
              onClick={() => setTab("queue")}
              className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${
                tab === "queue" ? "bg-[#232325] text-[#ededed]" : "text-[#85858b] hover:text-[#ededed]"
              }`}
            >
              Tiếp theo ({queue.length})
            </button>
            <button
              onClick={() => setTab("history")}
              className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors cursor-pointer ${
                tab === "history" ? "bg-[#232325] text-[#ededed]" : "text-[#85858b] hover:text-[#ededed]"
              }`}
            >
              Gần đây ({history.length})
            </button>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {currentTrack && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#85858b] mb-2">
                Đang phát
              </div>
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#232325]/80 border border-[#e5884b]/30">
                <img
                  src={currentTrack.cover}
                  alt={currentTrack.title}
                  className="w-11 h-11 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-[#e5884b] truncate">
                    {currentTrack.title}
                  </div>
                  <div className="text-[11.5px] text-[#a1a1a6] truncate">{currentTrack.artist}</div>
                </div>
                <EqPlayingBars active={isPlaying} />
              </div>
            </div>
          )}

          {tab === "queue" ? (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#85858b]">
                  Danh sách chờ
                </span>
                {queue.length > 0 && (
                  <button
                    onClick={onClearQueue}
                    className="text-[11px] text-[#85858b] hover:text-[#ff5555] cursor-pointer"
                  >
                    Xóa hàng đợi
                  </button>
                )}
              </div>
              {queue.length === 0 ? (
                <p className="text-[12.5px] text-[#85858b] py-6 text-center">
                  Hàng đợi đang trống.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {queue.map((t, idx) => (
                    <div
                      key={`${t.id}-${idx}`}
                      className="group flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#19191b] transition-colors"
                    >
                      <button
                        onClick={() => onPlayTrack(t)}
                        className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 cursor-pointer"
                      >
                        <img src={t.cover} alt={t.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                          <Play className="w-4 h-4 text-white fill-current" />
                        </div>
                      </button>
                      <button
                        onClick={() => onPlayTrack(t)}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-[#ededed] truncate">
                          {t.title}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[11px] text-[#85858b] truncate">{t.artist}</span>
                          <PlatformBadge platform={t.platform} />
                        </div>
                      </button>
                      <button
                        onClick={() => onRemoveFromQueue(t.id)}
                        className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ff5555] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Xóa khỏi hàng đợi"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#85858b] mb-2 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                Lịch sử nghe gần đây
              </div>
              {history.length === 0 ? (
                <p className="text-[12.5px] text-[#85858b] py-6 text-center">
                  Chưa có lịch sử phát.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {history.map((t, idx) => (
                    <button
                      key={`${t.id}-hist-${idx}`}
                      onClick={() => onPlayTrack(t)}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-[#19191b] transition-colors text-left cursor-pointer"
                    >
                      <img
                        src={t.cover}
                        alt={t.title}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="text-[12.5px] font-medium text-[#ededed] truncate">
                          {t.title}
                        </div>
                        <div className="text-[11px] text-[#85858b] truncate">{t.artist}</div>
                      </div>
                      <span className="text-[11px] font-mono text-[#85858b]">{t.time}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
