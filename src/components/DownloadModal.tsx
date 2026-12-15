"use client";

import React, { useState } from "react";
import {
  X,
  Download,
  FileAudio,
  FileText,
  Image as ImageIcon,
  Terminal,
  Copy,
  Check,
  Loader2,
  Search,
} from "lucide-react";
import type { LyricLine, Track } from "@/types/music";
import {
  downloadAudioStream,
  downloadCoverArt,
  downloadLyricsFile,
} from "@/lib/download-engine";
import { searchAudiusTracks } from "@/lib/audio-engine";
import { PlatformBadge } from "./icons";

interface DownloadModalProps {
  track: Track | null;
  syncedLyrics: LyricLine[];
  plainLyrics: string[];
  onClose: () => void;
  onNotify: (msg: string) => void;
}

type YtDlpFmt = "mp3" | "flac" | "m4a" | "wav";

export function DownloadModal({
  track,
  syncedLyrics,
  plainLyrics,
  onClose,
  onNotify,
}: DownloadModalProps) {
  const [busy, setBusy] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [ytFormat, setYtFormat] = useState<YtDlpFmt>("mp3");
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [audiusMatch, setAudiusMatch] = useState<Track | null>(null);
  const [searchingAudius, setSearchingAudius] = useState(false);

  if (!track) return null;

  const activeDownloadTrack = audiusMatch || track;
  const hasDirectAudio = !!(activeDownloadTrack.streamUrl || activeDownloadTrack.previewUrl);

  const handleDownloadAudio = async (fmt: "mp3" | "wav" | "ogg") => {
    try {
      setBusy(fmt);
      await downloadAudioStream(activeDownloadTrack, fmt, (m) => setStatusMsg(m));
      onNotify(`Đã tải xuống "${activeDownloadTrack.title}" (.${fmt.toUpperCase()})`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : "Không thể tải bài hát này.");
    } finally {
      setBusy(null);
      setStatusMsg("");
    }
  };

  const handleFindAudiusCopy = async () => {
    setSearchingAudius(true);
    const results = await searchAudiusTracks(`${track.title} ${track.artist}`, 3);
    setSearchingAudius(false);
    if (results.length > 0) {
      setAudiusMatch(results[0]);
      onNotify(`Đã tìm thấy bản tải trực tiếp: ${results[0].title}`);
    } else {
      onNotify("Không tìm thấy bản mirror trên Audius cho bài này.");
    }
  };

  const ytUrl = track.youtubeId
    ? `https://www.youtube.com/watch?v=${track.youtubeId}`
    : track.permalinkUrl || "";

  const ytDlpCommand = `yt-dlp -x --audio-format ${ytFormat} --audio-quality 0 --embed-thumbnail --add-metadata "${ytUrl}"`;

  const handleCopyCmd = () => {
    navigator.clipboard.writeText(ytDlpCommand);
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2000);
    onNotify("Đã sao chép lệnh yt-dlp!");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#19191b] border border-[#ededed14] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#ededed14] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-[#e5884b]" />
            <h2 className="text-[15px] font-bold text-[#ededed]">Tải nhạc về máy (Đa định dạng)</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Track Preview */}
          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-[#0f0f10] border border-[#ededed14]">
            <img src={track.cover} alt={track.title} className="w-14 h-14 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-bold text-[#ededed] truncate">{track.title}</div>
              <div className="text-[12px] text-[#a1a1a6] truncate">{track.artist}</div>
              <div className="mt-1 flex items-center gap-2">
                <PlatformBadge platform={activeDownloadTrack.platform} />
                <span className="text-[11px] font-mono text-[#85858b]">{track.time}</span>
              </div>
            </div>
          </div>

          {statusMsg && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#e5884b]/15 border border-[#e5884b]/30 text-[12px] text-[#e5884b]">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Direct Browser Audio Formats */}
          {hasDirectAudio ? (
            <div className="space-y-2.5">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#85858b]">
                Tải âm thanh trực tiếp từ trình duyệt
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { id: "mp3", label: "MP3", sub: "Chuẩn phổ biến" },
                    { id: "wav", label: "WAV", sub: "Lossless 16-bit" },
                    { id: "ogg", label: "OGG", sub: "Nhẹ & sắc nét" },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    disabled={!!busy}
                    onClick={() => handleDownloadAudio(fmt.id)}
                    className="p-3 rounded-xl bg-[#0f0f10] hover:bg-[#232325] border border-[#ededed14] hover:border-[#e5884b]/50 transition-all text-left cursor-pointer disabled:opacity-50"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13.5px] font-bold text-[#ededed]">{fmt.label}</span>
                      {busy === fmt.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#e5884b]" />
                      ) : (
                        <FileAudio className="w-4 h-4 text-[#e5884b]" />
                      )}
                    </div>
                    <div className="text-[11px] text-[#85858b] mt-1">{fmt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3 rounded-xl bg-[#0f0f10] border border-[#ededed14] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[13px] font-bold text-[#ededed]">
                    Nguồn YouTube (Cần yt-dlp hoặc bản Audius)
                  </div>
                  <p className="text-[11.5px] text-[#85858b] mt-0.5 leading-relaxed">
                    Trình duyệt tĩnh không thể tải thẳng luồng YouTube do CORS. Bạn có thể tìm bản
                    Audius để tải trực tiếp hoặc dùng lệnh `yt-dlp` bên dưới:
                  </p>
                </div>
              </div>

              <button
                onClick={handleFindAudiusCopy}
                disabled={searchingAudius}
                className="w-full py-2 px-3 rounded-xl bg-[#e5884b]/15 hover:bg-[#e5884b]/25 text-[#e5884b] border border-[#e5884b]/30 text-[12.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {searchingAudius ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
                Tìm bản Audio trên Audius để tải trực tiếp (MP3/WAV/OGG)
              </button>

              {ytUrl && (
                <div className="pt-2 border-t border-[#ededed14] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11.5px] font-semibold text-[#a1a1a6] flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-[#e5884b]" />
                      Tải chất lượng cao qua yt-dlp
                    </span>
                    <div className="flex gap-1">
                      {(["mp3", "flac", "m4a", "wav"] as YtDlpFmt[]).map((f) => (
                        <button
                          key={f}
                          onClick={() => setYtFormat(f)}
                          className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase cursor-pointer ${
                            ytFormat === f
                              ? "bg-[#e5884b] text-[#0f0f10]"
                              : "bg-[#232325] text-[#a1a1a6]"
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 px-2.5 py-2 rounded-lg bg-[#141415] text-[11px] font-mono text-[#ededed] overflow-x-auto whitespace-nowrap border border-[#ededed14]">
                      {ytDlpCommand}
                    </code>
                    <button
                      onClick={handleCopyCmd}
                      className="px-2.5 py-2 rounded-lg bg-[#232325] hover:bg-[#2a2a2d] text-[#ededed] text-[11.5px] font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      {copiedCmd ? (
                        <Check className="w-3.5 h-3.5 text-[#1DB954]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      Chép
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Extra Assets: Lyrics & Cover */}
          <div className="space-y-2">
            <div className="text-[12px] font-semibold uppercase tracking-wider text-[#85858b]">
              Tải lời bài hát & ảnh bìa
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={() => {
                  const ok = downloadLyricsFile(track, "lrc", syncedLyrics, plainLyrics);
                  onNotify(ok ? "Đã tải file lời bài hát (.LRC)" : "Bài hát này chưa có lời đồng bộ.");
                }}
                className="p-2.5 rounded-xl bg-[#0f0f10] hover:bg-[#232325] border border-[#ededed14] text-[12px] font-semibold text-[#ededed] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#e5884b]" />
                Lời .LRC
              </button>
              <button
                onClick={() => {
                  const ok = downloadLyricsFile(track, "txt", syncedLyrics, plainLyrics);
                  onNotify(ok ? "Đã tải file lời bài hát (.TXT)" : "Bài hát này chưa có lời.");
                }}
                className="p-2.5 rounded-xl bg-[#0f0f10] hover:bg-[#232325] border border-[#ededed14] text-[12px] font-semibold text-[#ededed] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[#a1a1a6]" />
                Lời .TXT
              </button>
              <button
                onClick={async () => {
                  try {
                    await downloadCoverArt(track);
                    onNotify("Đã tải ảnh bìa (.JPG)");
                  } catch {
                    onNotify("Không thể tải ảnh bìa do hạn chế CORS của ảnh nguồn.");
                  }
                }}
                className="p-2.5 rounded-xl bg-[#0f0f10] hover:bg-[#232325] border border-[#ededed14] text-[12px] font-semibold text-[#ededed] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#1DB954]" />
                Bìa .JPG
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
