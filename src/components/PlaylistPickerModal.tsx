"use client";

import React, { useState } from "react";
import { X, Plus, Check, ListMusic } from "lucide-react";
import type { Track, UserPlaylist } from "@/types/music";

interface PlaylistPickerModalProps {
  track: Track | null;
  playlists: UserPlaylist[];
  onClose: () => void;
  onToggleTrackInPlaylist: (playlistId: string, track: Track) => void;
  onCreatePlaylistWithTrack: (name: string, track: Track) => void;
}

export function PlaylistPickerModal({
  track,
  playlists,
  onClose,
  onToggleTrackInPlaylist,
  onCreatePlaylistWithTrack,
}: PlaylistPickerModalProps) {
  const [newName, setNewName] = useState("");

  if (!track) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreatePlaylistWithTrack(newName.trim(), track);
    setNewName("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#19191b] border border-[#ededed14] shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ededed14] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListMusic className="w-4 h-4 text-[#e5884b]" />
            <h2 className="text-[15px] font-bold text-[#ededed]">Chọn Playlist để thêm</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#0f0f10] border border-[#ededed14]">
            <img src={track.cover} alt={track.title} className="w-10 h-10 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-bold text-[#ededed] truncate">{track.title}</div>
              <div className="text-[11.5px] text-[#a1a1a6] truncate">{track.artist}</div>
            </div>
          </div>

          <div className="space-y-1.5 max-h-56 overflow-y-auto">
            {playlists.length === 0 ? (
              <p className="text-[12.5px] text-[#85858b] text-center py-3">
                Chưa có playlist nào. Tạo playlist mới bên dưới!
              </p>
            ) : (
              playlists.map((pl) => {
                const exists = pl.tracks.some((t) => t.id === track.id);
                return (
                  <button
                    key={pl.id}
                    type="button"
                    onClick={() => onToggleTrackInPlaylist(pl.id, track)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      exists
                        ? "bg-[#e5884b]/15 border-[#e5884b]/40 text-[#ededed]"
                        : "bg-[#0f0f10] border-[#ededed14] text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold truncate">{pl.name}</div>
                      <div className="text-[11px] text-[#85858b]">{pl.tracks.length} bài hát</div>
                    </div>
                    {exists ? (
                      <span className="w-6 h-6 rounded-full bg-[#e5884b] text-[#0f0f10] flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="w-6 h-6 rounded-full bg-[#232325] text-[#a1a1a6] flex items-center justify-center shrink-0">
                        <Plus className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          <form onSubmit={handleCreate} className="pt-2 border-t border-[#ededed14] flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Tên playlist mới..."
              className="flex-1 px-3 py-2 rounded-xl bg-[#0f0f10] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[12.5px] text-[#ededed] placeholder:text-[#85858b]"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#e5884b] hover:bg-[#f3a668] text-[#0f0f10] text-[12px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Tạo & Thêm
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
