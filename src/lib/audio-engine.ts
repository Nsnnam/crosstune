import type { Album, LyricLine, Platform, Playlist, TopMix, Track } from "@/types/music";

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

export function extractYouTubePlaylistId(url: string): string | null {
  const m = url.trim().match(/[?&]list=([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

export async function fetchYouTubeOEmbed(
  url: string
): Promise<{ title?: string; author_name?: string; thumbnail_url?: string } | null> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
    );
    if (!res.ok) return null;
    return (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };
  } catch {
    return null;
  }
}

export function parseImportedUrl(rawUrl: string): Track | null {
  const url = rawUrl.trim();
  if (!url) return null;

  const ytId = extractYouTubeId(url);
  const ytListId = extractYouTubePlaylistId(url);

  if (ytId || ytListId) {
    return {
      id: ytListId && !ytId ? `ytpl_${ytListId}` : `yt_${ytId}`,
      rawId: ytId || ytListId || "",
      title: ytListId && !ytId ? `YouTube Playlist (${ytListId})` : `YouTube Track (${ytId})`,
      artist: "YouTube",
      platform: "youtube",
      album: ytListId ? "YouTube Playlist" : "YouTube",
      duration: 210,
      time: "03:30",
      cover: ytId
        ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`
        : "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=400&q=80",
      youtubeId: ytId || undefined,
      youtubePlaylistId: ytListId || undefined,
      permalinkUrl: ytId
        ? `https://www.youtube.com/watch?v=${ytId}${ytListId ? `&list=${ytListId}` : ""}`
        : `https://www.youtube.com/playlist?list=${ytListId}`,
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

export async function enrichImportedTrack(track: Track): Promise<Track> {
  if (track.platform !== "youtube" || !track.permalinkUrl) return track;
  const info = await fetchYouTubeOEmbed(track.permalinkUrl);
  if (!info) return track;
  return {
    ...track,
    title: info.title || track.title,
    artist: info.author_name || track.artist,
    cover: info.thumbnail_url || track.cover,
  };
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

interface PipedSearchItem {
  url?: string;
  type?: string;
  title?: string;
  thumbnail?: string;
  uploaderName?: string;
  duration?: number;
}

function extractIdFromPipedUrl(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : null;
}

export async function searchYouTubeTracks(query: string, limit = 16): Promise<Track[]> {
  if (!query.trim()) return [];
  const tryFetch = async (filter: string) => {
    const res = await fetch(
      `https://api.piped.private.coffee/search?q=${encodeURIComponent(query)}&filter=${filter}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: PipedSearchItem[] };
    return (data.items || [])
      .map((item) => {
        const ytId = extractIdFromPipedUrl(item.url);
        if (!ytId || !item.title) return null;
        const durationSec = item.duration && item.duration > 0 ? item.duration : 210;
        return {
          id: `yt_${ytId}`,
          rawId: ytId,
          title: item.title,
          artist: item.uploaderName || "YouTube",
          platform: "youtube" as Platform,
          album: "YouTube Search",
          duration: durationSec,
          time: formatDuration(durationSec),
          cover: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
          youtubeId: ytId,
          permalinkUrl: `https://music.youtube.com/watch?v=${ytId}`,
        } as Track;
      })
      .filter((t): t is Track => t !== null)
      .slice(0, limit);
  };

  try {
    const music = await tryFetch("music_songs");
    if (music.length > 0) return music;
    return await tryFetch("videos");
  } catch {
    return [];
  }
}

const YT_MUSIC_TRENDING_QUERIES: Record<string, string> = {
  VN: "nhac tre vpop thinh hanh viet nam official audio",
  US: "top pop hits billboard hot 100 official audio",
  KR: "kpop top trending hits official audio",
  JP: "jpop top trending hits official audio",
  GB: "uk top 40 pop hits official audio",
};

export async function fetchYouTubeTrending(region = "VN", limit = 8): Promise<Track[]> {
  try {
    const q = YT_MUSIC_TRENDING_QUERIES[region] || YT_MUSIC_TRENDING_QUERIES.VN;
    const res = await fetch(
      `https://api.piped.private.coffee/search?q=${encodeURIComponent(q)}&filter=music_songs`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: PipedSearchItem[] };
    return (data.items || [])
      .map((item) => {
        const ytId = extractIdFromPipedUrl(item.url);
        if (!ytId || !item.title) return null;
        const durationSec = item.duration || 0;
        // Keep only single music tracks (1.5m - 10m), exclude multi-hour mixes/streams
        if (durationSec < 90 || durationSec > 600) return null;
        return {
          id: `yt_${ytId}`,
          rawId: ytId,
          title: item.title,
          artist: item.uploaderName || "YouTube Music",
          platform: "youtube" as Platform,
          album: `YouTube Music · ${region}`,
          duration: durationSec,
          time: formatDuration(durationSec),
          cover: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
          youtubeId: ytId,
          permalinkUrl: `https://music.youtube.com/watch?v=${ytId}`,
        } as Track;
      })
      .filter((t): t is Track => t !== null)
      .slice(0, limit);
  } catch {
    return [];
  }
}

export async function fetchAudiusTrending(genre?: string, limit = 12): Promise<Track[]> {
  try {
    const genreParam = genre && genre !== "all" ? `&genre=${encodeURIComponent(genre)}` : "";
    const res = await fetch(
      `https://api.audius.co/v1/tracks/trending?app_name=crosstune&limit=${limit}${genreParam}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { data?: AudiusTrack[] };
    return (data.data || []).slice(0, limit).map((item) => {
      const durationSec = Math.round(item.duration || 210);
      return {
        id: `au_${item.id}`,
        rawId: item.id,
        title: item.title,
        artist: item.user?.name || "Audius Artist",
        platform: "audius" as Platform,
        album: item.genre || "Audius Trending",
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

export async function fetchCountryTopAlbums(country = "vn", limit = 10): Promise<Album[]> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/${country.toLowerCase()}/rss/topalbums/limit=${limit}/json`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      feed?: {
        entry?: Array<{
          id?: { attributes?: { "im:id"?: string } };
          "im:name"?: { label?: string };
          "im:artist"?: { label?: string };
          "im:image"?: Array<{ label?: string }>;
          "im:itemCount"?: { label?: string };
          "im:releaseDate"?: { label?: string };
        }>;
      };
    };
    return (data.feed?.entry || []).map((e, idx) => {
      const id = e.id?.attributes?.["im:id"] || `alb_${country}_${idx}`;
      const imgs = e["im:image"] || [];
      const coverRaw = imgs[imgs.length - 1]?.label || "";
      const cover = coverRaw
        ? coverRaw.replace(/\/\d+x\d+bb\./, "/600x600bb.")
        : "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&q=80";
      const releaseDate = e["im:releaseDate"]?.label || "";
      return {
        id,
        title: e["im:name"]?.label || "Top Album",
        artist: e["im:artist"]?.label || "Various Artists",
        cover,
        trackCount: Number(e["im:itemCount"]?.label || 8),
        releaseYear: releaseDate ? releaseDate.slice(0, 4) : "2026",
        platform: "youtube" as Platform,
        tracks: [],
      };
    });
  } catch {
    return [];
  }
}

export async function fetchAlbumTracks(albumId: string): Promise<Track[]> {
  try {
    const res = await fetch(
      `https://itunes.apple.com/lookup?id=${encodeURIComponent(albumId)}&entity=song`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{
        wrapperType?: string;
        trackId?: number;
        trackName?: string;
        artistName?: string;
        collectionName?: string;
        artworkUrl100?: string;
        trackTimeMillis?: number;
      }>;
    };
    return (data.results || [])
      .filter((r) => r.wrapperType === "track" && r.trackName)
      .map((r) => {
        const dur = Math.round((r.trackTimeMillis || 210000) / 1000);
        return {
          id: `alb_${albumId}_${r.trackId}`,
          rawId: String(r.trackId || Date.now()),
          title: r.trackName || "Track",
          artist: r.artistName || "Artist",
          platform: "direct" as Platform,
          album: r.collectionName || "Album",
          duration: dur,
          time: formatDuration(dur),
          cover: r.artworkUrl100
            ? r.artworkUrl100.replace("100x100bb", "600x600bb")
            : "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&q=80",
        };
      });
  } catch {
    return [];
  }
}

const MIX_ACCENTS = ["#c84bff", "#e5884b", "#1DB954", "#38bdf8", "#f43f5e", "#f59e0b", "#a855f7", "#10b981"];

export function buildDynamicTopMixes(
  countryTracks: Track[],
  popTracks: Track[],
  hiphopTracks: Track[],
  edmTracks: Track[],
  region: string
): TopMix[] {
  const mixes: TopMix[] = [];
  const seenArtists = new Set<string>();

  // Top 4 artist mixes from current country chart
  for (const t of countryTracks) {
    const mainArtist = t.artist.split(/[,&]|feat\.|ft\./i)[0].trim();
    if (!mainArtist || seenArtists.has(mainArtist.toLowerCase())) continue;
    seenArtists.add(mainArtist.toLowerCase());
    const artistTracks = countryTracks.filter((x) =>
      x.artist.toLowerCase().includes(mainArtist.toLowerCase())
    );
    const fill = [...artistTracks, ...countryTracks.filter((x) => x.id !== t.id)].slice(0, 8);
    mixes.push({
      id: `mix_artist_${region}_${mixes.length}`,
      title: `${mainArtist} Mix`,
      accent: MIX_ACCENTS[mixes.length % MIX_ACCENTS.length],
      bg: "#232325",
      cover: t.cover,
      artistsText: `${mainArtist} & bảng xếp hạng ${region}`,
      tracks: fill,
    });
    if (mixes.length >= 4) break;
  }

  // Genre mixes
  const genreDefs: { title: string; list: Track[]; sub: string }[] = [
    { title: `Pop Thịnh Hành · ${region}`, list: popTracks, sub: `Top Pop tại ${region}` },
    { title: `Rap / Hip-Hop · ${region}`, list: hiphopTracks, sub: `Top Hip-Hop tại ${region}` },
    { title: `EDM / Dance · ${region}`, list: edmTracks, sub: `Top Dance tại ${region}` },
    { title: `Khám phá Mới · ${region}`, list: countryTracks.slice(8, 20), sub: `Cập nhật liên tục` },
  ];

  for (const g of genreDefs) {
    if (g.list.length > 0) {
      mixes.push({
        id: `mix_genre_${region}_${mixes.length}`,
        title: g.title,
        accent: MIX_ACCENTS[mixes.length % MIX_ACCENTS.length],
        bg: "#232325",
        cover: g.list[0].cover,
        artistsText: g.list.slice(0, 3).map((x) => x.artist).join(", "),
        tracks: g.list.slice(0, 12),
      });
    }
  }

  return mixes.slice(0, 8);
}

export async function fetchCountryChartTracks(
  country = "vn",
  genreId?: string,
  limit = 25
): Promise<Track[]> {
  try {
    const genreSeg = genreId ? `/genre=${genreId}` : "";
    const url = `https://itunes.apple.com/${country.toLowerCase()}/rss/topsongs/limit=${limit}${genreSeg}/json`;
    const res = await fetch(url);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      feed?: {
        entry?: Array<{
          id?: { attributes?: { "im:id"?: string } };
          "im:name"?: { label?: string };
          "im:artist"?: { label?: string };
          "im:collection"?: { "im:name"?: { label?: string } };
          "im:image"?: Array<{ label?: string }>;
          category?: { attributes?: { label?: string } };
        }>;
      };
    };
    const entries = data.feed?.entry || [];
    return entries.map((e, idx) => {
      const rawId = e.id?.attributes?.["im:id"] || `${country}_${idx}`;
      const images = e["im:image"] || [];
      const coverRaw = images[images.length - 1]?.label || "";
      const cover = coverRaw
        ? coverRaw.replace(/\/\d+x\d+bb\./, "/600x600bb.")
        : "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&q=80";
      return {
        id: `chart_${country}_${rawId}`,
        rawId,
        title: e["im:name"]?.label || "Unknown Track",
        artist: e["im:artist"]?.label || "Unknown Artist",
        platform: "direct" as Platform,
        album: e["im:collection"]?.["im:name"]?.label || `Top Charts · ${country.toUpperCase()}`,
        duration: 210,
        time: "03:30",
        cover,
        category: e.category?.attributes?.label || "Chart",
      };
    });
  } catch {
    return [];
  }
}

export async function fetchAudiusTrendingPlaylists(limit = 6): Promise<Playlist[]> {
  try {
    const res = await fetch(
      `https://api.audius.co/v1/playlists/trending?app_name=crosstune&limit=${limit}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      data?: Array<{
        id: string;
        playlist_name: string;
        description?: string;
        artwork?: { "480x480"?: string; "150x150"?: string };
        user?: { name?: string };
        tracks?: AudiusTrack[];
      }>;
    };
    return (data.data || [])
      .filter((p) => p.playlist_name && (p.tracks?.length || 0) > 0)
      .map((p) => {
        const tracks: Track[] = (p.tracks || []).map((item) => {
          const durationSec = Math.round(item.duration || 210);
          return {
            id: `au_${item.id}`,
            rawId: item.id,
            title: item.title,
            artist: item.user?.name || "Audius Artist",
            platform: "audius" as Platform,
            album: p.playlist_name,
            duration: durationSec,
            time: formatDuration(durationSec),
            cover:
              item.artwork?.["480x480"] ||
              item.artwork?.["150x150"] ||
              "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&q=80",
            category: item.genre || "Playlist",
            streamUrl: `https://api.audius.co/v1/tracks/${item.id}/stream?app_name=crosstune`,
            permalinkUrl: item.permalink ? `https://audius.co${item.permalink}` : undefined,
          };
        });
        return {
          id: `au_pl_${p.id}`,
          title: p.playlist_name,
          subtitle: `Audius · ${p.user?.name || "Trending"}`,
          cover:
            p.artwork?.["480x480"] ||
            p.artwork?.["150x150"] ||
            tracks[0]?.cover ||
            "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=600&q=80",
          trackCount: tracks.length,
          platform: "audius" as Platform,
          category: "trending",
          tracks,
        };
      });
  } catch {
    return [];
  }
}

export async function resolveTrackToYouTube(track: Track): Promise<Track> {
  if (track.youtubeId) return track;
  const q = `${track.title} ${track.artist}`.replace(/\(.*?\)|\[.*?\]/g, "").trim();
  const matches = await searchYouTubeTracks(q, 1);
  if (matches.length > 0 && matches[0].youtubeId) {
    return {
      ...track,
      platform: "youtube",
      youtubeId: matches[0].youtubeId,
      permalinkUrl: matches[0].permalinkUrl,
      duration: matches[0].duration || track.duration,
      time: matches[0].time || track.time,
    };
  }
  return track;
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
        platform: "audius" as Platform,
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
        platform: "audius" as Platform,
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

function cleanTrackTitleForLyrics(raw: string): string {
  return raw
    .replace(/\(.*?\)|\[.*?\]|\|.*$/g, "")
    .replace(/\b(official|music video|mv|audio|lyrics?|live session|mashup|remix|cover|4k|hd)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanArtistForLyrics(raw: string): string {
  return raw
    .replace(/\s*-\s*Topic$/i, "")
    .replace(/\b(official|vevo)\b/gi, "")
    .split(/[,&]|feat\.|ft\./i)[0]
    .trim();
}

function mapLrclibItem(best: LrclibItem): { synced: LyricLine[]; plain: string[] } {
  const synced = best.syncedLyrics ? parseLrc(best.syncedLyrics) : [];
  const plain = best.plainLyrics
    ? best.plainLyrics
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
    : [];
  return { synced, plain };
}

export async function searchLyricsCandidates(query: string): Promise<LrclibItem[]> {
  try {
    if (!query.trim()) return [];
    const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(query.trim())}`);
    if (!res.ok) return [];
    return (await res.json()) as LrclibItem[];
  } catch {
    return [];
  }
}

export async function fetchLyricsForTrack(
  track: Track
): Promise<{ synced: LyricLine[]; plain: string[] }> {
  const cleanTitle = cleanTrackTitleForLyrics(track.title);
  const cleanArtist = cleanArtistForLyrics(track.artist);
  const queries = [
    `${cleanTitle} ${cleanArtist}`.trim(),
    cleanTitle,
    track.title.split("/")[0]?.trim() || "",
  ].filter((q, i, arr) => q.length >= 2 && arr.indexOf(q) === i);

  for (const q of queries) {
    const items = await searchLyricsCandidates(q);
    if (items.length > 0) {
      const withSynced = items.find((i) => i.syncedLyrics);
      return mapLrclibItem(withSynced || items[0]);
    }
  }
  return { synced: [], plain: [] };
}
