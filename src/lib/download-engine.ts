import type { LyricLine, Track } from "@/types/music";
import { formatDuration } from "./audio-engine";

function getGmt7DateStamp(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")?.value || "2026";
  const m = parts.find((p) => p.type === "month")?.value || "12";
  const d = parts.find((p) => p.type === "day")?.value || "15";
  return `${y}${m}${d}`;
}

export function buildSafeFilename(track: Track, ext: string): string {
  const clean = `${track.title} - ${track.artist}`
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return `${clean}_NSN_${getGmt7DateStamp()}.${ext}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function encodeWavFromAudioBuffer(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numChannels * 2;
  const arrayBuffer = new ArrayBuffer(44 + length);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, "RIFF");
  view.setUint32(4, 36 + length, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, length, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: "audio/wav" });
}

export async function downloadAudioStream(
  track: Track,
  format: "mp3" | "wav" | "ogg",
  onStatus?: (msg: string) => void
): Promise<void> {
  const sourceUrl = track.streamUrl || track.previewUrl;
  if (!sourceUrl) {
    throw new Error("Bài hát này chưa có luồng audio trực tiếp (CORS) để tải từ trình duyệt.");
  }

  onStatus?.("Đang tải dữ liệu âm thanh...");
  const res = await fetch(sourceUrl);
  if (!res.ok) throw new Error(`Không thể tải file (${res.status})`);
  const rawBuffer = await res.arrayBuffer();

  if (format === "mp3") {
    const blob = new Blob([rawBuffer], { type: "audio/mpeg" });
    triggerBlobDownload(blob, buildSafeFilename(track, "mp3"));
    return;
  }

  if (format === "ogg") {
    const blob = new Blob([rawBuffer], { type: "audio/ogg" });
    triggerBlobDownload(blob, buildSafeFilename(track, "ogg"));
    return;
  }

  // WAV Lossless 16-bit PCM conversion via Web Audio API
  onStatus?.("Đang chuyển đổi sang WAV 16-bit...");
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
    const wavBlob = encodeWavFromAudioBuffer(decoded);
    triggerBlobDownload(wavBlob, buildSafeFilename(track, "wav"));
  } finally {
    ctx.close().catch(() => {});
  }
}

export function downloadLyricsFile(
  track: Track,
  format: "lrc" | "txt",
  synced: LyricLine[],
  plain: string[]
): boolean {
  if (format === "lrc" && synced.length > 0) {
    const body = synced
      .map((l) => `[${formatDuration(l.time)}.00] ${l.text}`)
      .join("\n");
    const header = `[ti:${track.title}]\n[ar:${track.artist}]\n[al:${track.album || ""}]\n\n`;
    triggerBlobDownload(
      new Blob([header + body], { type: "text/plain;charset=utf-8" }),
      buildSafeFilename(track, "lrc")
    );
    return true;
  }

  const lines = plain.length > 0 ? plain : synced.map((l) => l.text);
  if (lines.length === 0) return false;
  const content = `${track.title} — ${track.artist}\n${"=".repeat(36)}\n\n${lines.join("\n")}`;
  triggerBlobDownload(
    new Blob([content], { type: "text/plain;charset=utf-8" }),
    buildSafeFilename(track, "txt")
  );
  return true;
}

export async function downloadCoverArt(track: Track): Promise<void> {
  const res = await fetch(track.cover);
  const blob = await res.blob();
  triggerBlobDownload(blob, buildSafeFilename(track, "jpg"));
}
