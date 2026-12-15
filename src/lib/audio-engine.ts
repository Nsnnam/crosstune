import type { LyricLine, Platform, Track } from "@/types/music";

export const EQ_FREQUENCIES = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];

export const EQ_LABELS = ["32", "64", "125", "250", "500", "1K", "2K", "4K", "8K", "16K"];

export const EQ_PRESETS: Record<string, { label: string; bands: number[] }> = {
  flat: { label: "Mặc định (Flat)", bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  pop: { label: "Pop / V-Pop", bands: [-1, 2, 4, 3, 1, -1, 1, 3, 4, 2] },
  ballad: { label: "Ballad / Acoustic", bands: [1, 2, 3, 2, 0, 1, 3, 3, 2, 1] },
  hiphop: { label: "Rap / Hip-Hop", bands: [5, 6, 4, 1, -1, -1, 1, 2, 3, 4] },
  edm: { label: "EDM / Dance", bands: [5, 4, 2, 0, -2, 0, 2, 4, 5, 4] },
  rock: { label: "Rock", bands: [4, 3, 1, -1, -2, 0, 2, 4, 4, 3] },
  jazz: { label: "Jazz / Lofi", bands: [2, 2, 1, 2, -1, -1, 0, 2, 3, 2] },
  bass: { label: "Bass Boost", bands: [7, 6, 5, 3, 1, 0, 0, 0, 0, 0] },
  vocal: { label: "Tăng giọng hát", bands: [-2, -2, -1, 1, 4, 5, 4, 2, 0, -1] },
};

export function detectAiEqPreset(track: Track | null): { presetKey: string; reason: string } {
  if (!track) return { presetKey: "pop", reason: "Cân bằng Pop hiện đại" };
  const text = `${track.title} ${track.artist} ${track.album} ${track.category || ""}`.toLowerCase();
  if (/rap|hip|binz|đen|den|karik|bray|wxrdie|tlinh|low g|hieuthuhai/.test(text)) {
    return { presetKey: "hiphop", reason: "Tăng sub-bass & độ nảy vocal Rap/Hip-Hop" };
  }
  if (/edm|remix|dance|house|vinahouse|dj|alan walker|martin garrix/.test(text)) {
    return { presetKey: "edm", reason: "Mở rộng dải trầm & treble cho EDM" };
  }
  if (/lofi|chill|jazz|acoustic|piano|guitar|vũ\.|thịnh suy|ngọt|cá hồi/.test(text)) {
    return { presetKey: "jazz", reason: "Âm sắc ấm, tự nhiên cho Indie/Lofi" };
  }
  if (/ballad|buồn|mưa|lặng im|bích phương|soobin|hà anh tuấn|mỹ tâm/.test(text)) {
    return { presetKey: "ballad", reason: "Làm nổi bật vocal truyền cảm Ballad" };
  }
  return { presetKey: "pop", reason: "Tối ưu hóa dải âm Pop/V-Pop cân bằng" };
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = url.trim().match(p);
    if (m) return m[1];
  }
  return null;
}

export function parseImportedUrl(rawUrl: string): Track | null {
  const url = rawUrl.trim();
  if (!url) return null;

  const ytId = extractYouTubeId(url);
  if (ytId) {
    return {
      id: `yt_${ytId}`,
      rawId: ytId,
      title: `YouTube Track (${ytId})`,
      artist: "YouTube",
      platform: "youtube",
      album: "Imported URL",
      duration: 210,
      time: "03:30",
      cover: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
      youtubeId: ytId,
      permalinkUrl: `https://www.youtube.com/watch?v=${ytId}`,
    };
  }

  if (url.includes("soundcloud.com/")) {
    const parts = url.split("soundcloud.com/")[1]?.split("/").filter(Boolean) || [];
    const artist = parts[0] ? decodeURIComponent(parts[0]).replace(/-/g, " ") : "SoundCloud Artist";
    const title = parts[1] ? decodeURIComponent(parts[1].split("?")[0]).replace(/-/g, " ") : "SoundCloud Track";
    return {
      id: `sc_${Date.now()}`,
      rawId: String(Date.now()),
      title,
      artist,
      platform: "soundcloud",
      album: "SoundCloud",
      duration: 210,
      time: "03:30",
      cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&q=80",
      permalinkUrl: url,
    };
  }

  if (url.includes("open.spotify.com/")) {
    return {
      id: `sp_${Date.now()}`,
      rawId: String(Date.now()),
      title: "Spotify Imported Track",
      artist: "Spotify",
      platform: "spotify",
      album: "Imported URL",
      duration: 210,
      time: "03:30",
      cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&q=80",
      permalinkUrl: url,
    };
  }

  if (/^https?:\/\/.+\.(mp3|m4a|wav|ogg|aac)(\?.*)?$/i.test(url)) {
    const filename = decodeURIComponent(url.split("/").pop()?.split("?")[0] || "Audio Stream");
    return {
      id: `direct_${Date.now()}`,
      rawId: String(Date.now()),
      title: filename.replace(/\.[^.]+$/, ""),
      artist: "Direct Audio",
      platform: "direct",
      album: "Stream URL",
      duration: 180,
      time: "03:00",
      cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&q=80",
      streamUrl: url,
      previewUrl: url,
    };
  }

  return null;
}

interface ItunesResult {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackTimeMillis?: number;
  primaryGenreName?: string;
}

interface AudiusTrack {
  id: string;
  title: string;
  duration?: number;
  genre?: string;
  permalink?: string;
  artwork?: { "480x480"?: string; "150x150"?: string };
  user?: { name?: string };
}

export async function searchAudiusTracks(query: string, limit = 15): Promise<Track[]> {
  if (!query.trim()) return [];
  try {
    const url = `https://api.audius.co/v1/tracks/search?query=${encodeURIComponent(query)}&app_name=crosstune`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as { data?: AudiusTrack[] };
    return (data.data || []).slice(0, limit).map((item) => {
      const durationSec = Math.round(item.duration || 210);
      return {
        id: `au_${item.id}`,
        rawId: item.id,
        title: item.title,
        artist: item.user?.name || "Audius Artist",
        platform: "soundcloud" as Platform,
        album: item.genre || "Full Stream",
        duration: durationSec,
        time: formatDuration(durationSec),
        cover:
          item.artwork?.["480x480"] ||
          item.artwork?.["150x150"] ||
          "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&q=80",
        category: item.genre || "Music",
        streamUrl: `https://api.audius.co/v1/tracks/${item.id}/stream?app_name=crosstune`,
        permalinkUrl: item.permalink ? `https://audius.co${item.permalink}` : undefined,
      };
    });
  } catch {
    return [];
  }
}

export async function searchItunesTracks(query: string, limit = 20): Promise<Track[]> {
  if (!query.trim()) return [];
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=${limit}&country=VN`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`iTunes search failed: ${res.status}`);
  const data = (await res.json()) as { results?: ItunesResult[] };
  return (data.results || [])
    .filter((item) => item.trackName && item.artistName)
    .map((item) => {
      const durationSec = Math.round((item.trackTimeMillis || 210000) / 1000);
      const cover = item.artworkUrl100
        ? item.artworkUrl100.replace("100x100bb", "600x600bb")
        : "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&q=80";
      return {
        id: `sp_${item.trackId}`,
        rawId: String(item.trackId),
        title: item.trackName,
        artist: item.artistName,
        platform: "spotify" as Platform,
        album: item.collectionName || "Single",
        duration: durationSec,
        time: formatDuration(durationSec),
        cover,
        category: item.primaryGenreName || "Pop",
        previewUrl: item.previewUrl,
      };
    });
}

export async function resolveTrackPreviewUrl(track: Track): Promise<string | null> {
  if (track.streamUrl) return track.streamUrl;
  if (track.previewUrl) return track.previewUrl;
  try {
    const q = `${track.title} ${track.artist}`.replace(/\(.*?\)|\[.*?\]/g, "").trim();
    const results = await searchItunesTracks(q, 5);
    const match = results.find((r) => r.previewUrl);
    return match?.previewUrl || null;
  } catch {
    return null;
  }
}

export function parseLrc(lrcText: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const regex = /^\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)$/;
  for (const raw of lrcText.split(/\r?\n/)) {
    const m = raw.trim().match(regex);
    if (!m) continue;
    const mins = parseInt(m[1], 10);
    const secs = parseInt(m[2], 10);
    const msStr = m[3] || "0";
    const ms = parseInt(msStr.padEnd(3, "0").slice(0, 3), 10);
    const text = m[4].trim();
    if (text) {
      lines.push({ time: mins * 60 + secs + ms / 1000, text });
    }
  }
  return lines.sort((a, b) => a.time - b.time);
}

interface LrclibItem {
  id: number;
  trackName: string;
  artistName: string;
  plainLyrics?: string;
  syncedLyrics?: string;
}

export async function fetchLyricsForTrack(
  track: Track
): Promise<{ synced: LyricLine[]; plain: string[] }> {
  try {
    const cleanTitle = track.title.replace(/\(.*?\)|\[.*?\]/g, "").trim();
    const q = `${cleanTitle} ${track.artist}`;
    const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(q)}`);
    if (!res.ok) return { synced: [], plain: [] };
    const items = (await res.json()) as LrclibItem[];
    if (!items.length) return { synced: [], plain: [] };
    const withSynced = items.find((i) => i.syncedLyrics);
    const best = withSynced || items[0];
    const synced = best.syncedLyrics ? parseLrc(best.syncedLyrics) : [];
    const plain = best.plainLyrics
      ? best.plainLyrics
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
      : [];
    return { synced, plain };
  } catch {
    return { synced: [], plain: [] };
  }
}
