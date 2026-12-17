"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  Play,
  Pause,
  Heart,
  Plus,
  ListPlus,
  Sliders,
  Info,
  Sparkles,
  Disc3,
  Radio,
  Home,
  Compass,
  Library,
  Settings,
  Link2,
  Loader2,
  Trash2,
  Pencil,
  Snowflake,
  Upload,
  RefreshCw,
  Download,
  Menu,
} from "lucide-react";
import catalogData from "@/data/catalog.json";
import type {
  Album,
  BackgroundPreset,
  Category,
  EqState,
  LyricLine,
  NavTab,
  Platform,
  Playlist,
  RepeatMode,
  TopMix,
  Track,
  UserPlaylist,
} from "@/types/music";
import {
  EQ_FREQUENCIES,
  EQ_PRESETS,
  detectAiEqPreset,
  buildDynamicTopMixes,
  enrichImportedTrack,
  fetchAlbumTracks,
  fetchAudiusTrending,
  fetchAudiusTrendingPlaylists,
  fetchCountryChartTracks,
  fetchCountryTopAlbums,
  fetchLyricsForTrack,
  fetchYouTubeOEmbed,
  fetchYouTubeTrending,
  parseImportedUrl,
  resolveTrackPreviewUrl,
  resolveTrackToYouTube,
  searchAudiusTracks,
  searchYouTubeTracks,
} from "@/lib/audio-engine";
import { Sidebar } from "./Sidebar";
import { PlayerBar } from "./PlayerBar";
import { EqModal } from "./EqModal";
import { LyricsMvModal } from "./LyricsMvModal";
import { QueueDrawer } from "./QueueDrawer";
import { ImportModal } from "./ImportModal";
import { NsnInfoModal } from "./NsnInfoModal";
import { TrackInfoModal } from "./TrackInfoModal";
import { DownloadModal } from "./DownloadModal";
import { PlaylistPickerModal } from "./PlaylistPickerModal";
import { ChristmasGarland, SnowfallOverlay } from "./ChristmasDecor";
import { CrossTuneLogo, EqPlayingBars, PlatformBadge } from "./icons";

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          height?: string;
          width?: string;
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onStateChange?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState?: { PLAYING: number; PAUSED: number; ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  loadVideoById: (id: string) => void;
  loadPlaylist: (opts: { list: string; listType: string; index?: number }) => void;
  getPlaylist: () => string[] | null;
  getVideoData: () => { video_id?: string; title?: string; author?: string } | undefined;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (sec: number, allowSeekAhead?: boolean) => void;
  setVolume: (vol: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

const categories = catalogData.categories as Category[];
const playlists = catalogData.playlists as Playlist[];
const albums = catalogData.albums as Album[];
const topMixes = catalogData.topMixes as TopMix[];
const trendingTracks = catalogData.trending as Track[];
const unifiedTracks = catalogData.unifiedTracks as Track[];
const initialQueue = catalogData.initialQueue as Track[];

const BG_THEMES: Record<BackgroundPreset, { label: string; style: string }> = {
  christmas: {
    label: "Giáng sinh Noel 🎄",
    style:
      "radial-gradient(circle at 18% 0%, rgba(22,101,52,0.28), transparent 45%), radial-gradient(circle at 85% 15%, rgba(185,28,28,0.22), transparent 45%), #121314",
  },
  graphite: {
    label: "Graphite mặc định",
    style: "radial-gradient(circle at 20% 0%, rgba(229,136,75,0.08), transparent 45%), #141415",
  },
  midnight: {
    label: "Đêm xanh Midnight",
    style: "radial-gradient(circle at 50% 0%, rgba(30,64,175,0.22), transparent 50%), #0d111a",
  },
  "warm-studio": {
    label: "Đèn phòng thu ấm",
    style: "radial-gradient(circle at 80% 10%, rgba(229,136,75,0.18), transparent 50%), #161311",
  },
  "emerald-forest": {
    label: "Rừng đêm Emerald",
    style: "radial-gradient(circle at 15% 15%, rgba(29,185,84,0.14), transparent 50%), #0f1613",
  },
  "purple-sunset": {
    label: "Hoàng hôn tím",
    style: "radial-gradient(circle at 75% 15%, rgba(168,85,247,0.16), transparent 50%), #141118",
  },
  "cover-ambient": {
    label: "Theo màu bìa bài hát",
    style: "radial-gradient(circle at 50% 0%, rgba(229,136,75,0.20), transparent 55%), #121214",
  },
  custom: {
    label: "Ảnh nền tùy chọn",
    style: "#141415",
  },
};

export function CrossTuneApp() {
  // Navigation & Filters
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [platformFilter, setPlatformFilter] = useState<Platform | "all">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedUserPlaylistId, setSelectedUserPlaylistId] = useState<string | null>(null);
  const [activeCollection, setActiveCollection] = useState<{
    title: string;
    subtitle: string;
    cover: string;
    tracks: Track[];
  } | null>(null);

  // Search
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Playback state
  const [currentTrack, setCurrentTrack] = useState<Track | null>(trendingTracks[0] || null);
  const [queue, setQueue] = useState<Track[]>(initialQueue);
  const [history, setHistory] = useState<Track[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [autoRadio, setAutoRadio] = useState(true);
  const [backgroundPlayback, setBackgroundPlayback] = useState(true);
  const [liveTrending, setLiveTrending] = useState<Track[]>(trendingTracks);
  const [liveTopMixes, setLiveTopMixes] = useState<TopMix[]>(topMixes);
  const [liveAlbums, setLiveAlbums] = useState<Album[]>(albums);
  const [liveUnifiedTracks, setLiveUnifiedTracks] = useState<Track[]>(unifiedTracks);
  const [trendingLoading, setTrendingLoading] = useState(false);
  const [trendingSource, setTrendingSource] = useState<"youtube" | "audius" | "mixed">("youtube");
  const [trendingRegion, setTrendingRegion] = useState<"VN" | "US" | "KR" | "JP" | "GB">("VN");
  const [exploreCountry, setExploreCountry] = useState<"vn" | "us" | "kr" | "jp" | "gb">("vn");
  const [explorePlaylists, setExplorePlaylists] = useState<Playlist[]>(playlists);
  const [exploreLoading, setExploreLoading] = useState(false);
  const [convertingPlaylist, setConvertingPlaylist] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Library & Preferences
  const [likedTracks, setLikedTracks] = useState<Track[]>([]);
  const [userPlaylists, setUserPlaylists] = useState<UserPlaylist[]>([]);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [christmasMode, setChristmasMode] = useState(true);
  const [bgPreset, setBgPreset] = useState<BackgroundPreset>("christmas");
  const [customBgUrl, setCustomBgUrl] = useState("");
  const [bgUrlInput, setBgUrlInput] = useState("");
  const [mixupSeconds, setMixupSeconds] = useState(4);
  const [eqState, setEqState] = useState<EqState>({
    enabled: true,
    mode: "ai",
    presetName: "pop",
    bands: [...EQ_PRESETS.pop.bands],
  });

  // Modals & Drawers
  const [eqOpen, setEqOpen] = useState(false);
  const [lyricsOpen, setLyricsOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [inspectedTrack, setInspectedTrack] = useState<Track | null>(null);
  const [downloadTrack, setDownloadTrack] = useState<Track | null>(null);
  const [pickerTrack, setPickerTrack] = useState<Track | null>(null);
  const [nsnModal, setNsnModal] = useState<{ open: boolean; tab: "about" | "coffee" | "changelog" }>({
    open: false,
    tab: "about",
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Lyrics & Local Cache
  const [syncedLyrics, setSyncedLyrics] = useState<LyricLine[]>([]);
  const [plainLyrics, setPlainLyrics] = useState<string[]>([]);
  const [loadingLyrics, setLoadingLyrics] = useState(false);
  const [lyricsCache, setLyricsCache] = useState<
    Record<string, { synced: LyricLine[]; plain: string[] }>
  >({});
  const hasHydratedRef = useRef(false);

  // Audio & YouTube refs
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const eqFiltersRef = useRef<BiquadFilterNode[]>([]);
  const eqConnectedRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  // Load saved state from localStorage (nsn-crosstune-*)
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedLikes = localStorage.getItem("nsn-crosstune-likes");
        if (savedLikes) setLikedTracks(JSON.parse(savedLikes));
        const savedPl = localStorage.getItem("nsn-crosstune-playlists");
        if (savedPl) setUserPlaylists(JSON.parse(savedPl));
        const savedHist = localStorage.getItem("nsn-crosstune-history");
        if (savedHist) setHistory(JSON.parse(savedHist));
        const savedQueue = localStorage.getItem("nsn-crosstune-queue");
        if (savedQueue) setQueue(JSON.parse(savedQueue));
        const savedCurrent = localStorage.getItem("nsn-crosstune-current");
        if (savedCurrent) setCurrentTrack(JSON.parse(savedCurrent));
        const savedLyrics = localStorage.getItem("nsn-crosstune-lyrics-cache");
        if (savedLyrics) setLyricsCache(JSON.parse(savedLyrics));
        const savedEq = localStorage.getItem("nsn-crosstune-eq");
        if (savedEq) setEqState(JSON.parse(savedEq));
        const savedBg = localStorage.getItem("nsn-crosstune-bg") as BackgroundPreset | null;
        if (savedBg && BG_THEMES[savedBg]) setBgPreset(savedBg);
        const savedXmas = localStorage.getItem("nsn-crosstune-christmas");
        if (savedXmas !== null) setChristmasMode(savedXmas === "true");
        const savedCustomBg = localStorage.getItem("nsn-crosstune-custom-bg");
        if (savedCustomBg) {
          setCustomBgUrl(savedCustomBg);
          setBgUrlInput(savedCustomBg);
        }
        const savedLang = localStorage.getItem("nsn-crosstune-lang");
        if (savedLang === "en" || savedLang === "vi") setLang(savedLang);
        const savedMix = localStorage.getItem("nsn-crosstune-mixup");
        if (savedMix) setMixupSeconds(Number(savedMix));
        const savedVol = localStorage.getItem("nsn-crosstune-volume");
        if (savedVol) setVolume(Number(savedVol));
        const savedBgPlay = localStorage.getItem("nsn-crosstune-bg-play");
        if (savedBgPlay !== null) setBackgroundPlayback(savedBgPlay === "true");
      } catch {
        // ignore storage errors
      } finally {
        hasHydratedRef.current = true;
      }
    });
  }, []);

  // Persist preferences & library ONLY after hydration (prevents overwriting saved data!)
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      localStorage.setItem("nsn-crosstune-likes", JSON.stringify(likedTracks));
      localStorage.setItem("nsn-crosstune-playlists", JSON.stringify(userPlaylists));
      localStorage.setItem("nsn-crosstune-history", JSON.stringify(history.slice(0, 30)));
      localStorage.setItem("nsn-crosstune-queue", JSON.stringify(queue.slice(0, 50)));
      if (currentTrack) {
        localStorage.setItem("nsn-crosstune-current", JSON.stringify(currentTrack));
      }
      localStorage.setItem("nsn-crosstune-lyrics-cache", JSON.stringify(lyricsCache));
      localStorage.setItem("nsn-crosstune-eq", JSON.stringify(eqState));
      localStorage.setItem("nsn-crosstune-bg", bgPreset);
      localStorage.setItem("nsn-crosstune-christmas", String(christmasMode));
      localStorage.setItem("nsn-crosstune-custom-bg", customBgUrl);
      localStorage.setItem("nsn-crosstune-lang", lang);
      localStorage.setItem("nsn-crosstune-mixup", String(mixupSeconds));
      localStorage.setItem("nsn-crosstune-volume", String(volume));
      localStorage.setItem("nsn-crosstune-bg-play", String(backgroundPlayback));
    } catch {
      // ignore
    }
  }, [
    likedTracks,
    userPlaylists,
    history,
    queue,
    currentTrack,
    lyricsCache,
    eqState,
    bgPreset,
    christmasMode,
    customBgUrl,
    lang,
    mixupSeconds,
    volume,
    backgroundPlayback,
  ]);

  // Apply Web Audio API 10-band EQ when available
  const setupAudioEq = useCallback(() => {
    if (!audioRef.current || eqConnectedRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audioRef.current);
      const filters = EQ_FREQUENCIES.map((freq, idx) => {
        const f = ctx.createBiquadFilter();
        f.type = idx === 0 ? "lowshelf" : idx === EQ_FREQUENCIES.length - 1 ? "highshelf" : "peaking";
        f.frequency.value = freq;
        f.Q.value = 1.4;
        f.gain.value = eqState.enabled ? eqState.bands[idx] : 0;
        return f;
      });
      source.connect(filters[0]);
      for (let i = 0; i < filters.length - 1; i++) {
        filters[i].connect(filters[i + 1]);
      }
      filters[filters.length - 1].connect(ctx.destination);
      audioCtxRef.current = ctx;
      eqFiltersRef.current = filters;
      eqConnectedRef.current = true;
    } catch {
      // Graceful fallback if browser blocks MediaElementSource
    }
  }, [eqState.bands, eqState.enabled]);

  // Effective EQ state (auto-tunes in AI mode without extra effect renders)
  const effectiveEqState = useMemo<EqState>(() => {
    if (eqState.mode === "ai" && currentTrack) {
      const { presetKey } = detectAiEqPreset(currentTrack);
      const preset = EQ_PRESETS[presetKey];
      if (preset) {
        return {
          ...eqState,
          presetName: presetKey,
          bands: [...preset.bands],
        };
      }
    }
    return eqState;
  }, [eqState, currentTrack]);

  useEffect(() => {
    if (!eqFiltersRef.current.length) return;
    eqFiltersRef.current.forEach((f, idx) => {
      f.gain.value = effectiveEqState.enabled ? effectiveEqState.bands[idx] || 0 : 0;
    });
  }, [effectiveEqState]);

  // Fetch lyrics when track changes (check local cache first, then auto-search LRCLIB & cache)
  useEffect(() => {
    if (!currentTrack) return;
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      const cached = lyricsCache[currentTrack.id];
      if (cached && (cached.synced.length > 0 || cached.plain.length > 0)) {
        setSyncedLyrics(cached.synced);
        setPlainLyrics(cached.plain);
        setLoadingLyrics(false);
        return;
      }
      setLoadingLyrics(true);
      setSyncedLyrics([]);
      setPlainLyrics([]);
      const res = await fetchLyricsForTrack(currentTrack);
      if (cancelled) return;
      setSyncedLyrics(res.synced);
      setPlainLyrics(res.plain);
      setLoadingLyrics(false);
      if (res.synced.length > 0 || res.plain.length > 0) {
        setLyricsCache((prev) => ({
          ...prev,
          [currentTrack.id]: { synced: res.synced, plain: res.plain },
        }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [currentTrack, lyricsCache]);

  // Preload YouTube IFrame API on mount for instant playback
  useEffect(() => {
    if (typeof window === "undefined" || window.YT?.Player) return;
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(s);
    }
  }, []);

  // YouTube IFrame API loader & playlist handler
  const ensureYouTubePlayer = useCallback(
    (track: Track) => {
      const syncPlaylistQueue = async (player: YTPlayer) => {
        const listIds = player.getPlaylist?.();
        if (!listIds || listIds.length <= 1) return;
        const upcomingIds = listIds.slice(1, 25);
        const initialTracks: Track[] = upcomingIds.map((vid, idx) => ({
          id: `yt_${vid}`,
          rawId: vid,
          title: `YouTube Track #${idx + 2} (${vid})`,
          artist: "YouTube Playlist",
          platform: "youtube",
          album: track.title,
          duration: 210,
          time: "03:30",
          cover: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
          youtubeId: vid,
          permalinkUrl: `https://www.youtube.com/watch?v=${vid}`,
        }));
        setQueue(initialTracks);
        // Enrich first 10 tracks with real titles in background
        const enriched = await Promise.all(
          initialTracks.slice(0, 10).map(async (item) => {
            const info = await fetchYouTubeOEmbed(item.permalinkUrl!);
            return info
              ? {
                  ...item,
                  title: info.title || item.title,
                  artist: info.author_name || item.artist,
                  cover: info.thumbnail_url || item.cover,
                }
              : item;
          })
        );
        setQueue((prev) =>
          prev.map((p) => enriched.find((e) => e.id === p.id) || p)
        );
      };

      const mount = () => {
        if (!window.YT?.Player || !ytContainerRef.current) return;
        const loadTarget = (player: YTPlayer) => {
          if (track.youtubePlaylistId && !track.youtubeId) {
            player.loadPlaylist({ list: track.youtubePlaylistId, listType: "playlist", index: 0 });
          } else if (track.youtubeId) {
            player.loadVideoById(track.youtubeId);
          }
          player.setVolume(isMuted ? 0 : volume);
        };

        if (ytPlayerRef.current) {
          loadTarget(ytPlayerRef.current);
          return;
        }
        ytPlayerRef.current = new window.YT.Player(ytContainerRef.current, {
          height: "1",
          width: "1",
          videoId: track.youtubeId || "",
          playerVars: { autoplay: 1, controls: 0, playsinline: 1 },
          events: {
            onReady: (e) => {
              loadTarget(e.target);
              e.target.playVideo();
              setIsPlaying(true);
              setIsBuffering(false);
            },
            onStateChange: (e) => {
              const PS = window.YT?.PlayerState;
              if (!PS) return;
              if (e.data === PS.PLAYING) {
                setIsPlaying(true);
                setIsBuffering(false);
                if (ytPlayerRef.current) {
                  const vd = ytPlayerRef.current.getVideoData?.();
                  if (vd?.title && vd?.video_id) {
                    setCurrentTrack((prev) =>
                      prev && (prev.youtubePlaylistId || prev.youtubeId === vd.video_id)
                        ? {
                            ...prev,
                            title: vd.title || prev.title,
                            artist: vd.author || prev.artist,
                            youtubeId: vd.video_id,
                            cover: `https://i.ytimg.com/vi/${vd.video_id}/hqdefault.jpg`,
                          }
                        : prev
                    );
                  }
                  if (track.youtubePlaylistId) {
                    syncPlaylistQueue(ytPlayerRef.current);
                  }
                }
              } else if (e.data === PS.PAUSED) {
                setIsPlaying(false);
              }
            },
          },
        });
      };

      if (window.YT?.Player) {
        mount();
      } else {
        window.onYouTubeIframeAPIReady = mount;
        if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
          const s = document.createElement("script");
          s.src = "https://www.youtube.com/iframe_api";
          document.body.appendChild(s);
        }
      }
    },
    [isMuted, volume]
  );

  // Play a specific track (with optional contextList so Next/Prev stays inside the current list!)
  const playTrack = useCallback(
    async (track: Track, contextList?: Track[]) => {
      if (contextList && contextList.length > 0) {
        const idx = contextList.findIndex((t) => t.id === track.id);
        if (idx !== -1) {
          const nextQueue = [...contextList.slice(idx + 1), ...contextList.slice(0, idx)];
          setQueue(nextQueue);
        } else {
          setQueue(contextList.filter((t) => t.id !== track.id));
        }
      }
      let targetTrack = track;
      setCurrentTrack(targetTrack);
      setCurrentTime(0);
      setDuration(targetTrack.duration || 210);
      setIsBuffering(true);

      // Pause existing engines
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (ytPlayerRef.current && !targetTrack.youtubeId && !targetTrack.youtubePlaylistId) {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch {
          // ignore
        }
      }

      // Auto-resolve chart / non-YouTube tracks to full-length YouTube link
      if (!targetTrack.youtubeId && !targetTrack.youtubePlaylistId && !targetTrack.streamUrl) {
        showToast(`Đang phiên "${targetTrack.title}" sang YouTube...`);
        const ytResolved = await resolveTrackToYouTube(targetTrack);
        if (ytResolved.youtubeId) {
          targetTrack = ytResolved;
          setCurrentTrack(targetTrack);
        }
      }

      setHistory((prev) =>
        [targetTrack, ...prev.filter((t) => t.id !== targetTrack.id)].slice(0, 30)
      );

      if (targetTrack.youtubeId || targetTrack.youtubePlaylistId) {
        ensureYouTubePlayer(targetTrack);
        return;
      }

      const streamUrl = await resolveTrackPreviewUrl(targetTrack);
      if (streamUrl && audioRef.current) {
        setupAudioEq();
        if (audioCtxRef.current?.state === "suspended") {
          audioCtxRef.current.resume().catch(() => {});
        }
        audioRef.current.src = streamUrl;
        audioRef.current.volume = (isMuted ? 0 : volume) / 100;
        try {
          await audioRef.current.play();
          setIsPlaying(true);
          setIsBuffering(false);
        } catch {
          setIsPlaying(false);
          setIsBuffering(false);
          showToast("Trình duyệt đang chặn tự động phát — nhấn Play để nghe.");
        }
      } else {
        setIsBuffering(false);
        setIsPlaying(false);
        showToast("Không tìm thấy luồng audio trực tiếp cho bài này — hãy thử tìm kiếm hoặc dán link YouTube.");
      }
    },
    [ensureYouTubePlayer, isMuted, setupAudioEq, showToast, volume]
  );

  // Auto-update Explore Playlists by country & trending sources
  const refreshExplorePlaylists = useCallback(async (country = exploreCountry) => {
    setExploreLoading(true);
    try {
      const upper = country.toUpperCase();
      const [topAll, topPop, topHiphop, topEdm, audiusPls] = await Promise.all([
        fetchCountryChartTracks(country, undefined, 25),
        fetchCountryChartTracks(country, "14", 20),
        fetchCountryChartTracks(country, "18", 20),
        fetchCountryChartTracks(country, "17", 20),
        fetchAudiusTrendingPlaylists(6),
      ]);

      const chartPlaylists: Playlist[] = [];
      if (topAll.length > 0) {
        chartPlaylists.push({
          id: `chart_${country}_all`,
          title: `Top 25 Thịnh Hành · ${upper}`,
          subtitle: `Bảng xếp hạng ${upper} · Tự động cập nhật`,
          cover: topAll[0].cover,
          trackCount: topAll.length,
          platform: "youtube",
          category: "all",
          tracks: topAll,
        });
      }
      if (topPop.length > 0) {
        chartPlaylists.push({
          id: `chart_${country}_pop`,
          title: `Top Pop Hits · ${upper}`,
          subtitle: `Nhạc Pop phổ biến tại ${upper}`,
          cover: topPop[0].cover,
          trackCount: topPop.length,
          platform: "youtube",
          category: "pop",
          tracks: topPop,
        });
      }
      if (topHiphop.length > 0) {
        chartPlaylists.push({
          id: `chart_${country}_hiphop`,
          title: `Top Rap / Hip-Hop · ${upper}`,
          subtitle: `Bảng xếp hạng Hip-Hop ${upper}`,
          cover: topHiphop[0].cover,
          trackCount: topHiphop.length,
          platform: "youtube",
          category: "hiphop",
          tracks: topHiphop,
        });
      }
      if (topEdm.length > 0) {
        chartPlaylists.push({
          id: `chart_${country}_edm`,
          title: `Top Dance / EDM · ${upper}`,
          subtitle: `Nhạc điện tử thịnh hành ${upper}`,
          cover: topEdm[0].cover,
          trackCount: topEdm.length,
          platform: "youtube",
          category: "edm",
          tracks: topEdm,
        });
      }

      const combined = [...chartPlaylists, ...audiusPls];
      if (combined.length > 0) {
        setExplorePlaylists(combined);
      }
    } catch {
      // keep existing
    } finally {
      setExploreLoading(false);
    }
  }, [exploreCountry]);

  useEffect(() => {
    queueMicrotask(() => {
      refreshExplorePlaylists(exploreCountry);
    });
  }, [exploreCountry, refreshExplorePlaylists]);

  const handleNext = useCallback(() => {
    if (repeat === "one" && currentTrack) {
      playTrack(currentTrack);
      return;
    }
    if (queue.length > 0) {
      const nextIdx = shuffle ? Math.floor(Math.random() * queue.length) : 0;
      const nextTrack = queue[nextIdx];
      setQueue((prev) => prev.filter((_, i) => i !== nextIdx));
      playTrack(nextTrack);
    } else if (autoRadio && unifiedTracks.length > 0) {
      const rand = unifiedTracks[Math.floor(Math.random() * unifiedTracks.length)];
      playTrack(rand);
    } else {
      setIsPlaying(false);
    }
  }, [autoRadio, currentTrack, playTrack, queue, repeat, shuffle]);

  const handlePrev = useCallback(() => {
    if (currentTime > 3) {
      if (audioRef.current && !currentTrack?.youtubeId) {
        audioRef.current.currentTime = 0;
      }
      if (ytPlayerRef.current && currentTrack?.youtubeId) {
        ytPlayerRef.current.seekTo(0, true);
      }
      setCurrentTime(0);
      return;
    }
    if (history.length > 1) {
      const prevTrack = history[1];
      playTrack(prevTrack);
    }
  }, [currentTime, currentTrack, history, playTrack]);

  const togglePlay = useCallback(() => {
    if (!currentTrack) return;
    if (currentTrack.youtubeId && ytPlayerRef.current) {
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        ytPlayerRef.current.playVideo();
        setIsPlaying(true);
      }
      return;
    }
    if (!audioRef.current) return;
    if (!audioRef.current.src) {
      playTrack(currentTrack);
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (audioCtxRef.current?.state === "suspended") {
        audioCtxRef.current.resume().catch(() => {});
      }
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [currentTrack, isPlaying, playTrack]);

  const handleSeek = useCallback(
    (time: number) => {
      setCurrentTime(time);
      if (currentTrack?.youtubeId && ytPlayerRef.current) {
        ytPlayerRef.current.seekTo(time, true);
      } else if (audioRef.current) {
        audioRef.current.currentTime = time;
      }
    },
    [currentTrack]
  );

  // Sync volume
  useEffect(() => {
    const vol = isMuted ? 0 : volume;
    if (audioRef.current) audioRef.current.volume = vol / 100;
    if (ytPlayerRef.current) {
      try {
        ytPlayerRef.current.setVolume(vol);
      } catch {
        // ignore
      }
    }
  }, [volume, isMuted]);

  // Poll YouTube time when YT is active
  useEffect(() => {
    if (!currentTrack?.youtubeId || !isPlaying) return;
    const id = setInterval(() => {
      if (ytPlayerRef.current) {
        try {
          const t = ytPlayerRef.current.getCurrentTime();
          const d = ytPlayerRef.current.getDuration();
          if (Number.isFinite(t)) setCurrentTime(t);
          if (Number.isFinite(d) && d > 0) setDuration(d);
        } catch {
          // ignore
        }
      }
    }, 500);
    return () => clearInterval(id);
  }, [currentTrack, isPlaying]);

  // Load live trending, Top Mixes, Top Albums & Discover tracks from public charts on startup & region change
  const refreshTrending = useCallback(
    async (source = trendingSource, region = trendingRegion) => {
      setTrendingLoading(true);
      const cc = region.toLowerCase();
      try {
        const [trendingFetched, chartAll, chartPop, chartHip, chartEdm, topAlbs, audiusTracks] =
          await Promise.all([
            source === "youtube"
              ? fetchYouTubeTrending(region, 8)
              : source === "audius"
              ? fetchAudiusTrending("all", 8)
              : Promise.all([
                  fetchYouTubeTrending(region, 4),
                  fetchAudiusTrending("all", 4),
                ]).then(([yt, au]) => [...yt, ...au]),
            fetchCountryChartTracks(cc, undefined, 25),
            fetchCountryChartTracks(cc, "14", 12),
            fetchCountryChartTracks(cc, "18", 12),
            fetchCountryChartTracks(cc, "17", 12),
            fetchCountryTopAlbums(cc, 10),
            fetchAudiusTrending("all", 10),
          ]);

        if (trendingFetched.length > 0) {
          setLiveTrending(trendingFetched);
        } else if (chartAll.length > 0) {
          setLiveTrending(chartAll.slice(0, 8));
        } else {
          setLiveTrending(trendingTracks);
        }

        if (topAlbs.length > 0) {
          setLiveAlbums(topAlbs);
        }

        if (chartAll.length > 0) {
          const mixes = buildDynamicTopMixes(chartAll, chartPop, chartHip, chartEdm, region);
          if (mixes.length > 0) setLiveTopMixes(mixes);
          const mergedDiscover = [...chartAll.slice(0, 18), ...audiusTracks.slice(0, 6)];
          setLiveUnifiedTracks(mergedDiscover);
        }
      } catch {
        setLiveTrending(trendingTracks);
      } finally {
        setTrendingLoading(false);
      }
    },
    [trendingRegion, trendingSource]
  );

  useEffect(() => {
    queueMicrotask(() => {
      refreshTrending(trendingSource, trendingRegion);
    });
    const timer = setInterval(() => {
      refreshTrending(trendingSource, trendingRegion);
    }, 10 * 60 * 1000);
    return () => clearInterval(timer);
  }, [refreshTrending, trendingRegion, trendingSource]);

  // Background playback resilience + Media Session API
  useEffect(() => {
    if (!backgroundPlayback) return;
    const onVisibilityChange = () => {
      if (audioCtxRef.current?.state === "suspended" && isPlaying) {
        audioCtxRef.current.resume().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [backgroundPlayback, isPlaying]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowRight") {
        handleSeek(currentTime + 5);
      } else if (e.code === "ArrowLeft") {
        handleSeek(Math.max(0, currentTime - 5));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentTime, handleSeek, togglePlay]);

  // Media Session API for background playback & OS lock-screen controls
  useEffect(() => {
    if (!backgroundPlayback || typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }
    if (currentTrack && typeof MediaMetadata !== "undefined") {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album || "CrossTune",
        artwork: currentTrack.cover
          ? [{ src: currentTrack.cover, sizes: "512x512", type: "image/jpeg" }]
          : [],
      });
    }
    navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
    try {
      navigator.mediaSession.setActionHandler("play", togglePlay);
      navigator.mediaSession.setActionHandler("pause", togglePlay);
      navigator.mediaSession.setActionHandler("previoustrack", handlePrev);
      navigator.mediaSession.setActionHandler("nexttrack", handleNext);
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (typeof details.seekTime === "number") handleSeek(details.seekTime);
      });
    } catch {
      // ignore unsupported handlers
    }
  }, [backgroundPlayback, currentTrack, handleNext, handlePrev, handleSeek, isPlaying, togglePlay]);

  // Search handler
  const handleSearch = async (q: string) => {
    setSearchQuery(q);
    const trimmed = q.trim();
    if (!trimmed) {
      setSearchResults([]);
      return;
    }

    // Check if user pasted a URL directly
    const parsedUrl = parseImportedUrl(trimmed);
    if (parsedUrl) {
      setIsSearching(true);
      const enriched = await enrichImportedTrack(parsedUrl);
      setIsSearching(false);
      playTrack(enriched);
      setSearchQuery("");
      return;
    }

    setActiveTab("search");
    setSelectedUserPlaylistId(null);
    setActiveCollection(null);
    setIsSearching(true);
    try {
      const localMatches = unifiedTracks.filter(
        (t) =>
          t.title.toLowerCase().includes(trimmed.toLowerCase()) ||
          t.artist.toLowerCase().includes(trimmed.toLowerCase())
      );
      const [ytResults, audiusResults] = await Promise.all([
        searchYouTubeTracks(trimmed, 16),
        searchAudiusTracks(trimmed, 12),
      ]);
      const merged = [...localMatches, ...ytResults, ...audiusResults];
      const seen = new Set<string>();
      const unique = merged.filter((t) => {
        if (seen.has(t.id)) return false;
        seen.add(t.id);
        return true;
      });
      setSearchResults(unique);
    } catch {
      setSearchResults(
        unifiedTracks.filter(
          (t) =>
            t.title.toLowerCase().includes(trimmed.toLowerCase()) ||
            t.artist.toLowerCase().includes(trimmed.toLowerCase())
        )
      );
    } finally {
      setIsSearching(false);
    }
  };

  // Like / Playlist helpers
  const isTrackLiked = useCallback(
    (id?: string) => !!id && likedTracks.some((t) => t.id === id),
    [likedTracks]
  );

  const toggleLike = useCallback(
    (track: Track) => {
      setLikedTracks((prev) => {
        const exists = prev.some((t) => t.id === track.id);
        if (exists) {
          showToast(`Đã bỏ thích "${track.title}"`);
          return prev.filter((t) => t.id !== track.id);
        }
        showToast(`Đã thêm "${track.title}" vào Đã thích`);
        return [track, ...prev];
      });
    },
    [showToast]
  );

  const addToQueue = useCallback(
    (track: Track) => {
      setQueue((prev) => [...prev, track]);
      showToast(`Đã thêm "${track.title}" vào hàng đợi`);
    },
    [showToast]
  );

  const createPlaylist = () => {
    const name = window.prompt(lang === "vi" ? "Tên playlist mới:" : "New playlist name:");
    if (!name?.trim()) return;
    const newPl: UserPlaylist = {
      id: `pl_${Date.now()}`,
      name: name.trim(),
      tracks: [],
      createdAt: new Date().toISOString(),
    };
    setUserPlaylists((prev) => [newPl, ...prev]);
    setSelectedUserPlaylistId(newPl.id);
    setActiveTab("library");
    showToast(`Đã tạo playlist "${newPl.name}"`);
  };

  const addTrackToFirstOrNewPlaylist = (track: Track) => {
    setPickerTrack(track);
  };

  const handleToggleTrackInPlaylist = (playlistId: string, track: Track) => {
    const target = userPlaylists.find((p) => p.id === playlistId);
    if (!target) return;
    const exists = target.tracks.some((t) => t.id === track.id);
    setUserPlaylists((prev) =>
      prev.map((pl) =>
        pl.id === playlistId
          ? {
              ...pl,
              tracks: exists
                ? pl.tracks.filter((t) => t.id !== track.id)
                : [...pl.tracks, track],
            }
          : pl
      )
    );
    showToast(
      exists
        ? `Đã xóa "${track.title}" khỏi "${target.name}"`
        : `Đã thêm "${track.title}" vào "${target.name}"`
    );
  };

  const handleCreatePlaylistWithTrack = (name: string, track: Track) => {
    const newPl: UserPlaylist = {
      id: `pl_${Date.now()}`,
      name,
      tracks: [track],
      createdAt: new Date().toISOString(),
    };
    setUserPlaylists((prev) => [newPl, ...prev]);
    showToast(`Đã tạo "${name}" và thêm "${track.title}"`);
  };

  // Filtered tracks (updates live with public charts)
  const filteredTracks = useMemo(() => {
    return liveUnifiedTracks.filter((t) => {
      if (platformFilter !== "all" && t.platform !== platformFilter) return false;
      return true;
    });
  }, [liveUnifiedTracks, platformFilter]);

  const activeUserPlaylist = useMemo(
    () => userPlaylists.find((p) => p.id === selectedUserPlaylistId) || null,
    [userPlaylists, selectedUserPlaylistId]
  );

  const handleSaveTrack = (updated: Track) => {
    const patch = (t: Track) => (t.id === updated.id ? updated : t);
    if (currentTrack?.id === updated.id) setCurrentTrack(updated);
    setQueue((prev) => prev.map(patch));
    setLikedTracks((prev) => prev.map(patch));
    setHistory((prev) => prev.map(patch));
    setSearchResults((prev) => prev.map(patch));
    setUserPlaylists((prev) =>
      prev.map((pl) => ({ ...pl, tracks: pl.tracks.map(patch) }))
    );
    showToast(`Đã cập nhật thông tin "${updated.title}"`);
  };

  const renderTrackRow = (
    track: Track,
    idx: number,
    onRemoveFromList?: (trackId: string) => void,
    contextList?: Track[]
  ) => {
    const isCurrent = currentTrack?.id === track.id;
    const liked = isTrackLiked(track.id);
    return (
      <div
        key={`${track.id}-${idx}`}
        className={`group flex items-center gap-3 px-3 py-2 rounded-xl transition-colors ${
          isCurrent ? "bg-[#232325] border border-[#e5884b]/30" : "hover:bg-[#19191b]"
        }`}
      >
        <div className="w-6 text-center text-[12px] font-mono text-[#85858b] shrink-0">
          {isCurrent && isPlaying ? <EqPlayingBars active /> : idx + 1}
        </div>
        <button
          onClick={() => playTrack(track, contextList)}
          className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0 cursor-pointer"
        >
          <img src={track.cover} alt={track.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
            <Play className="w-4 h-4 text-white fill-current" />
          </div>
        </button>
        <button
          onClick={() => playTrack(track, contextList)}
          className="min-w-0 flex-1 text-left cursor-pointer"
        >
          <div
            className={`text-[13.5px] font-semibold truncate ${
              isCurrent ? "text-[#e5884b]" : "text-[#ededed]"
            }`}
          >
            {track.title}
          </div>
          <div className="text-[12px] text-[#a1a1a6] truncate">{track.artist}</div>
        </button>
        <div className="hidden md:block text-[12px] text-[#85858b] truncate max-w-[180px]">
          {track.album}
        </div>
        <div className="hidden sm:block">
          <PlatformBadge platform={track.platform} />
        </div>
        <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => toggleLike(track)}
            className={`p-1.5 rounded-lg cursor-pointer ${
              liked ? "text-[#e5884b]" : "text-[#85858b] hover:text-[#ededed]"
            }`}
            title="Thích"
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
          </button>
          <button
            onClick={() => addToQueue(track)}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] cursor-pointer"
            title="Thêm vào hàng đợi"
          >
            <ListPlus className="w-4 h-4" />
          </button>
          <button
            onClick={() => addTrackToFirstOrNewPlaylist(track)}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] cursor-pointer"
            title="Lưu vào Playlist"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setInspectedTrack(track)}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#e5884b] cursor-pointer"
            title="Kiểm tra / Sửa thông tin & link nhạc"
          >
            <Info className="w-4 h-4" />
          </button>
          <button
            onClick={() => setDownloadTrack(track)}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#e5884b] cursor-pointer"
            title="Tải nhạc về máy (Đa định dạng)"
          >
            <Download className="w-4 h-4" />
          </button>
          {onRemoveFromList && (
            <button
              onClick={() => onRemoveFromList(track.id)}
              className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ff5555] cursor-pointer"
              title="Xóa bài khỏi danh sách"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="text-[12px] font-mono text-[#85858b] w-11 text-right">{track.time}</div>
      </div>
    );
  };

  return (
    <div
      className="h-[100dvh] w-screen flex flex-col overflow-hidden text-[#ededed] relative"
      style={
        bgPreset === "custom" && customBgUrl
          ? {
              backgroundImage: `linear-gradient(rgba(15,15,16,0.72), rgba(15,15,16,0.82)), url(${customBgUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : { background: BG_THEMES[bgPreset].style }
      }
    >
      {christmasMode && <SnowfallOverlay />}
      {/* Hidden Audio & YouTube Engine */}
      <audio
        ref={audioRef}
        crossOrigin="anonymous"
        onTimeUpdate={() => {
          if (audioRef.current) setCurrentTime(audioRef.current.currentTime);
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
            setDuration(audioRef.current.duration);
          }
        }}
        onEnded={handleNext}
      />
      <div className="fixed -left-[9999px] -top-[9999px] w-px h-px overflow-hidden pointer-events-none">
        <div ref={ytContainerRef} />
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setSelectedUserPlaylistId(null);
            setActiveCollection(null);
          }}
          platformFilter={platformFilter}
          onSelectPlatform={setPlatformFilter}
          userPlaylists={userPlaylists}
          selectedPlaylistId={selectedUserPlaylistId}
          onSelectUserPlaylist={(id) => {
            setSelectedUserPlaylistId(id);
            setActiveCollection(null);
          }}
          onCreatePlaylist={createPlaylist}
          onOpenImport={() => setImportOpen(true)}
          onOpenNsnInfo={(tab = "about") => setNsnModal({ open: true, tab })}
          likedCount={likedTracks.length}
          lang={lang}
        />

        {/* Workspace */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* TopBar */}
          <header className="h-14 md:h-16 shrink-0 px-3 md:px-6 border-b border-[#ededed14] flex items-center justify-between gap-2 md:gap-3 bg-[#141415]/60 backdrop-blur-md">
            <div className="flex items-center gap-1.5 md:hidden">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 rounded-lg bg-[#19191b] border border-[#ededed14] text-[#ededed] cursor-pointer"
                title="Mở menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <CrossTuneLogo className="w-7 h-7" />
            </div>

            {/* Search input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch(searchQuery);
              }}
              className="relative flex-1 max-w-md"
            >
              <Search className="w-4 h-4 text-[#85858b] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  lang === "vi" ? "Tìm nhạc hoặc dán link YouTube/MP3..." : "Search music or paste URL..."
                }
                className="w-full pl-10 pr-4 py-2 rounded-full bg-[#19191b] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[13px] text-[#ededed] placeholder:text-[#85858b] transition-colors"
              />
            </form>

            {/* Right controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setImportOpen(true)}
                className="md:hidden p-2 rounded-lg bg-[#19191b] border border-[#ededed14] text-[#e5884b] cursor-pointer"
                title="Nhập link"
              >
                <Link2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setEqOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] text-[12px] font-medium text-[#a1a1a6] hover:text-[#ededed] cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-[#e5884b]" />
                <span>10-Band EQ</span>
              </button>
              <button
                onClick={() => setLang((l) => (l === "vi" ? "en" : "vi"))}
                className="px-2.5 py-1.5 rounded-full bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] text-[11.5px] font-bold text-[#a1a1a6] hover:text-[#ededed] cursor-pointer uppercase"
              >
                {lang}
              </button>
              <button
                onClick={() => setNsnModal({ open: true, tab: "about" })}
                className="p-2 rounded-full bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] text-[#a1a1a6] hover:text-[#ededed] cursor-pointer"
                title="Thông tin NSN & Mời cà phê"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
          </header>

          {christmasMode && <ChristmasGarland />}

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-4 md:px-7 py-5 space-y-8">
            {/* Collection Detail View */}
            {activeCollection ? (
              <div className="space-y-5">
                <button
                  onClick={() => setActiveCollection(null)}
                  className="text-[12.5px] text-[#e5884b] hover:underline cursor-pointer"
                >
                  ← Quay lại
                </button>
                <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5 p-5 rounded-2xl bg-[#19191b] border border-[#ededed14]">
                  <img
                    src={activeCollection.cover}
                    alt={activeCollection.title}
                    className="w-36 h-36 rounded-2xl object-cover shadow-xl"
                  />
                  <div className="space-y-2">
                    <div className="text-[11px] uppercase tracking-wider font-semibold text-[#e5884b]">
                      {activeCollection.subtitle}
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#ededed]">
                      {activeCollection.title}
                    </h1>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => {
                          if (activeCollection.tracks.length > 0) {
                            setQueue(activeCollection.tracks.slice(1));
                            playTrack(activeCollection.tracks[0], activeCollection.tracks);
                          }
                        }}
                        className="px-5 py-2 rounded-full bg-[#e5884b] hover:bg-[#f3a668] text-[#0f0f10] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        Phát tất cả ({activeCollection.tracks.length})
                      </button>
                      {activeCollection.tracks.some((t) => !t.youtubeId) && (
                        <button
                          disabled={convertingPlaylist}
                          onClick={async () => {
                            setConvertingPlaylist(true);
                            showToast("Đang phiên danh sách sang link YouTube...");
                            const resolved = await Promise.all(
                              activeCollection.tracks.map((t) => resolveTrackToYouTube(t))
                            );
                            setActiveCollection((prev) =>
                              prev ? { ...prev, tracks: resolved } : prev
                            );
                            setConvertingPlaylist(false);
                            const count = resolved.filter((t) => !!t.youtubeId).length;
                            showToast(`Đã phiên ${count}/${resolved.length} bài sang link YouTube!`);
                          }}
                          className="px-4 py-2 rounded-full bg-[#232325] hover:bg-[#2a2a2d] border border-[#ededed14] text-[#ededed] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 text-[#e5884b] ${convertingPlaylist ? "animate-spin" : ""}`} />
                          {convertingPlaylist ? "Đang phiên sang YT..." : "Phiên tất cả sang YouTube"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  {activeCollection.tracks.map((t, i) =>
                    renderTrackRow(t, i, undefined, activeCollection.tracks)
                  )}
                </div>
              </div>
            ) : activeUserPlaylist ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-[#e5884b] font-semibold">
                      Playlist cá nhân
                    </span>
                    <h1 className="text-2xl font-extrabold text-[#ededed]">
                      {activeUserPlaylist.name}
                    </h1>
                  </div>
                  <div className="flex items-center gap-2">
                    {activeUserPlaylist.tracks.length > 0 && (
                      <button
                        onClick={() => {
                          setQueue(activeUserPlaylist.tracks.slice(1));
                          playTrack(activeUserPlaylist.tracks[0]);
                        }}
                        className="px-4 py-2 rounded-full bg-[#e5884b] text-[#0f0f10] text-[12.5px] font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Phát tất cả
                      </button>
                    )}
                    <button
                      onClick={() => {
                        const newName = window.prompt("Đổi tên playlist:", activeUserPlaylist.name);
                        if (newName?.trim()) {
                          setUserPlaylists((prev) =>
                            prev.map((p) =>
                              p.id === activeUserPlaylist.id ? { ...p, name: newName.trim() } : p
                            )
                          );
                          showToast(`Đã đổi tên thành "${newName.trim()}"`);
                        }
                      }}
                      className="p-2 rounded-xl bg-[#19191b] text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
                      title="Đổi tên playlist"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        setUserPlaylists((prev) =>
                          prev.filter((p) => p.id !== activeUserPlaylist.id)
                        );
                        setSelectedUserPlaylistId(null);
                        showToast(`Đã xóa playlist "${activeUserPlaylist.name}"`);
                      }}
                      className="p-2 rounded-xl bg-[#19191b] text-[#ff5555] hover:bg-[#232325] cursor-pointer"
                      title="Xóa playlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {activeUserPlaylist.tracks.length === 0 ? (
                  <div className="py-12 text-center text-[#85858b] text-sm">
                    Playlist chưa có bài hát nào. Nhấn dấu + ở bất kỳ bài hát nào để thêm!
                  </div>
                ) : (
                  <div className="space-y-1">
                    {activeUserPlaylist.tracks.map((t, i) =>
                      renderTrackRow(
                        t,
                        i,
                        (trackId) => {
                          setUserPlaylists((prev) =>
                            prev.map((p) =>
                              p.id === activeUserPlaylist.id
                                ? { ...p, tracks: p.tracks.filter((x) => x.id !== trackId) }
                                : p
                            )
                          );
                          showToast("Đã xóa bài hát khỏi playlist");
                        },
                        activeUserPlaylist.tracks
                      )
                    )}
                  </div>
                )}
              </div>
            ) : activeTab === "home" ? (
              <>
                {/* Category Pills */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {categories.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                          active
                            ? "bg-[#ededed] text-[#0f0f10] border-transparent"
                            : "bg-[#19191b] text-[#a1a1a6] border-[#ededed14] hover:text-[#ededed]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {/* Featured Hero */}
                <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#232325] via-[#19191b] to-[#141415] border border-[#ededed14] p-5 md:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-2.5 max-w-xl">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#e5884b]/15 text-[#e5884b] text-[11px] font-semibold border border-[#e5884b]/25">
                      <Sparkles className="w-3.5 h-3.5" />
                      Âm nhạc đa nền tảng · Không quảng cáo
                    </div>
                    <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-[#ededed]">
                      YouTube · Audius · Direct Stream
                    </h1>
                    <p className="text-[13px] text-[#a1a1a6] leading-relaxed">
                      Nghe nhạc chất lượng cao với 10-Band AI Equalizer, chuyển bài mượt Mixup và lời
                      bài hát đồng bộ thời gian thực.
                    </p>
                    <div className="pt-1 flex flex-wrap items-center gap-2.5">
                      <button
                        onClick={() => {
                          if (trendingTracks[0]) {
                            setQueue(trendingTracks.slice(1));
                            playTrack(trendingTracks[0]);
                          }
                        }}
                        className="px-5 py-2.5 rounded-full bg-[#e5884b] hover:bg-[#f3a668] text-[#0f0f10] text-[13px] font-bold flex items-center gap-2 transition-transform hover:scale-[1.02] cursor-pointer"
                      >
                        <Radio className="w-4 h-4" />
                        Phát Radio ngay
                      </button>
                      <button
                        onClick={() => setImportOpen(true)}
                        className="px-4 py-2.5 rounded-full bg-[#232325] hover:bg-[#2a2a2d] text-[#ededed] text-[13px] font-semibold border border-[#ededed14] cursor-pointer"
                      >
                        Dán link YouTube / MP3
                      </button>
                    </div>
                  </div>
                  {trendingTracks[0] && (
                    <button
                      onClick={() => playTrack(trendingTracks[0])}
                      className="hidden sm:flex items-center gap-3.5 p-3 rounded-2xl bg-[#0f0f10]/80 border border-[#ededed14] hover:border-[#e5884b]/50 transition-all cursor-pointer shrink-0 group"
                    >
                      <img
                        src={trendingTracks[0].cover}
                        alt={trendingTracks[0].title}
                        className="w-16 h-16 rounded-xl object-cover"
                      />
                      <div className="text-left pr-2">
                        <div className="text-[10.5px] uppercase tracking-wider text-[#e5884b] font-semibold">
                          Đang thịnh hành #1
                        </div>
                        <div className="text-[14px] font-bold text-[#ededed] group-hover:text-[#e5884b] transition-colors">
                          {trendingTracks[0].title}
                        </div>
                        <div className="text-[12px] text-[#a1a1a6]">{trendingTracks[0].artist}</div>
                      </div>
                    </button>
                  )}
                </section>

                {/* Trending Grid */}
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold text-[#ededed]">Thịnh hành</h2>
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#e5884b]/15 text-[#e5884b] border border-[#e5884b]/25 font-semibold">
                        Tự động cập nhật
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        value={trendingSource}
                        onChange={(e) =>
                          setTrendingSource(e.target.value as "youtube" | "audius" | "mixed")
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#19191b] border border-[#ededed14] text-[12px] text-[#ededed] outline-none cursor-pointer"
                      >
                        <option value="youtube">YouTube Music</option>
                        <option value="audius">Audius Trending</option>
                        <option value="mixed">Kết hợp YouTube + Audius</option>
                      </select>
                      {trendingSource !== "audius" && (
                        <select
                          value={trendingRegion}
                          onChange={(e) =>
                            setTrendingRegion(
                              e.target.value as "VN" | "US" | "KR" | "JP" | "GB"
                            )
                          }
                          className="px-2.5 py-1 rounded-lg bg-[#19191b] border border-[#ededed14] text-[12px] text-[#ededed] outline-none cursor-pointer"
                        >
                          <option value="VN">Việt Nam (VN)</option>
                          <option value="US">Hoa Kỳ (US)</option>
                          <option value="KR">Hàn Quốc (KR)</option>
                          <option value="JP">Nhật Bản (JP)</option>
                          <option value="GB">Anh (GB)</option>
                        </select>
                      )}
                      <button
                        onClick={() => refreshTrending(trendingSource, trendingRegion)}
                        disabled={trendingLoading}
                        className="p-1.5 rounded-lg bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] text-[#a1a1a6] hover:text-[#ededed] cursor-pointer disabled:opacity-50"
                        title="Làm mới bảng xếp hạng thịnh hành"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${trendingLoading ? "animate-spin text-[#e5884b]" : ""}`}
                        />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {liveTrending.map((t) => {
                      const active = currentTrack?.id === t.id;
                      const liked = isTrackLiked(t.id);
                      return (
                        <div
                          key={t.id}
                          className={`group p-3 rounded-2xl bg-[#19191b] hover:bg-[#232325] border transition-all text-left flex flex-col ${
                            active ? "border-[#e5884b]/60" : "border-[#ededed14]"
                          }`}
                        >
                          <div className="relative aspect-square rounded-xl overflow-hidden mb-2.5 w-full">
                            <button
                              onClick={() => playTrack(t, liveTrending)}
                              className="w-full h-full block cursor-pointer"
                            >
                              <img
                                src={t.cover}
                                alt={t.title}
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            </button>
                            {/* Play button top-right */}
                            <button
                              onClick={() => playTrack(t, liveTrending)}
                              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-[#e5884b] text-[#0f0f10] flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105"
                              title={active && isPlaying ? "Tạm dừng" : "Phát ngay"}
                            >
                              {active && isPlaying ? (
                                <Pause className="w-3.5 h-3.5 fill-current" />
                              ) : (
                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                              )}
                            </button>
                            {/* Quick Action Buttons inside cover bottom overlay */}
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-1.5 pb-1.5 pt-5 flex items-center justify-between gap-0.5">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleLike(t);
                                }}
                                className={`p-1.5 rounded-lg bg-black/40 hover:bg-black/70 backdrop-blur-sm cursor-pointer ${
                                  liked ? "text-[#e5884b]" : "text-white/85 hover:text-white"
                                }`}
                                title={liked ? "Bỏ thích" : "Ưa thích"}
                              >
                                <Heart className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addTrackToFirstOrNewPlaylist(t);
                                }}
                                className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 backdrop-blur-sm text-white/85 hover:text-white cursor-pointer"
                                title="Thêm vào Playlist"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addToQueue(t);
                                }}
                                className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 backdrop-blur-sm text-white/85 hover:text-white cursor-pointer"
                                title="Thêm vào hàng đợi"
                              >
                                <ListPlus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDownloadTrack(t);
                                }}
                                className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 backdrop-blur-sm text-white/85 hover:text-[#e5884b] cursor-pointer"
                                title="Tải về máy"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInspectedTrack(t);
                                }}
                                className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 backdrop-blur-sm text-white/85 hover:text-white cursor-pointer"
                                title="Thông tin bài hát"
                              >
                                <Info className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => playTrack(t, liveTrending)}
                            className="text-left cursor-pointer"
                          >
                            <div className="text-[13px] md:text-[13.5px] font-bold text-[#ededed] truncate">
                              {t.title}
                            </div>
                            <div className="text-[11.5px] md:text-[12px] text-[#a1a1a6] truncate mt-0.5">{t.artist}</div>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Top Mixes */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold text-[#ededed]">Dành cho bạn · Top Mixes</h2>
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#e5884b]/15 text-[#e5884b] border border-[#e5884b]/25 font-semibold">
                        Theo BXH {trendingRegion}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                    {liveTopMixes.slice(0, 8).map((mix) => (
                      <button
                        key={mix.id}
                        onClick={() =>
                          setActiveCollection({
                            title: mix.title,
                            subtitle: mix.artistsText,
                            cover: mix.cover,
                            tracks: mix.tracks,
                          })
                        }
                        className="group p-3 rounded-2xl bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] text-left transition-all cursor-pointer"
                      >
                        <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
                          <img
                            src={mix.cover}
                            alt={mix.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div
                            className="absolute inset-x-0 bottom-0 h-1.5"
                            style={{ backgroundColor: mix.accent }}
                          />
                        </div>
                        <div className="text-[13.5px] font-bold text-[#ededed] truncate">
                          {mix.title}
                        </div>
                        <div className="text-[11.5px] text-[#85858b] truncate mt-0.5">
                          {mix.artistsText}
                        </div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Albums */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold text-[#ededed]">Album nổi bật</h2>
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#e5884b]/15 text-[#e5884b] border border-[#e5884b]/25 font-semibold">
                        Top Albums · {trendingRegion}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                    {liveAlbums.map((alb) => (
                      <button
                        key={alb.id}
                        onClick={async () => {
                          let tracks = alb.tracks;
                          if (!tracks || tracks.length === 0) {
                            showToast(`Đang tải danh sách bài hát trong "${alb.title}"...`);
                            tracks = await fetchAlbumTracks(alb.id);
                          }
                          setActiveCollection({
                            title: alb.title,
                            subtitle: `${alb.artist} · ${alb.releaseYear}`,
                            cover: alb.cover,
                            tracks: tracks.length > 0 ? tracks : liveUnifiedTracks.slice(0, 8),
                          });
                        }}
                        className="group p-3 rounded-2xl bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] text-left transition-all cursor-pointer"
                      >
                        <div className="aspect-square rounded-xl overflow-hidden mb-2.5">
                          <img
                            src={alb.cover}
                            alt={alb.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="text-[13px] font-bold text-[#ededed] truncate">
                          {alb.title}
                        </div>
                        <div className="text-[11.5px] text-[#a1a1a6] truncate">{alb.artist}</div>
                      </button>
                    ))}
                  </div>
                </section>

                {/* Unified Tracks */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-lg font-bold text-[#ededed]">Khám phá thêm</h2>
                      <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#e5884b]/15 text-[#e5884b] border border-[#e5884b]/25 font-semibold">
                        Tự động cập nhật · {trendingRegion}
                      </span>
                    </div>
                    <span className="text-[12px] text-[#85858b]">
                      {filteredTracks.length} bài hát
                    </span>
                  </div>
                  <div className="space-y-1">
                    {filteredTracks.map((t, i) =>
                      renderTrackRow(t, i, undefined, filteredTracks)
                    )}
                  </div>
                </section>
              </>
            ) : activeTab === "explore" ? (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-extrabold text-[#ededed]">Khám phá & Playlist</h1>
                    <p className="text-[12px] text-[#85858b] mt-0.5">
                      Tự động cập nhật bảng xếp hạng theo quốc gia & tự động phiên sang link YouTube khi phát
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={exploreCountry}
                      onChange={(e) =>
                        setExploreCountry(e.target.value as "vn" | "us" | "kr" | "jp" | "gb")
                      }
                      className="px-3 py-1.5 rounded-xl bg-[#19191b] border border-[#ededed14] text-[12.5px] text-[#ededed] outline-none cursor-pointer"
                    >
                      <option value="vn">Việt Nam (VN)</option>
                      <option value="us">Hoa Kỳ (US)</option>
                      <option value="kr">Hàn Quốc (KR)</option>
                      <option value="jp">Nhật Bản (JP)</option>
                      <option value="gb">Anh (GB)</option>
                    </select>
                    <button
                      onClick={() => refreshExplorePlaylists(exploreCountry)}
                      disabled={exploreLoading}
                      className="p-2 rounded-xl bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] text-[#a1a1a6] hover:text-[#ededed] cursor-pointer disabled:opacity-50"
                      title="Làm mới Playlist thịnh hành"
                    >
                      <RefreshCw
                        className={`w-4 h-4 ${exploreLoading ? "animate-spin text-[#e5884b]" : ""}`}
                      />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {explorePlaylists.map((pl) => (
                    <button
                      key={pl.id}
                      onClick={() =>
                        setActiveCollection({
                          title: pl.title,
                          subtitle: `${pl.subtitle} · ${pl.trackCount} bài hát`,
                          cover: pl.cover,
                          tracks: pl.tracks && pl.tracks.length > 0 ? pl.tracks : unifiedTracks.slice(0, 12),
                        })
                      }
                      className="group p-3.5 rounded-2xl bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] text-left transition-all cursor-pointer"
                    >
                      <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
                        <img
                          src={pl.cover}
                          alt={pl.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/75 text-[10px] font-bold text-[#ededed]">
                          {pl.trackCount} bài
                        </span>
                      </div>
                      <div className="text-[14px] font-bold text-[#ededed] truncate">{pl.title}</div>
                      <div className="text-[12px] text-[#85858b] truncate">{pl.subtitle}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : activeTab === "search" ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h1 className="text-xl font-bold text-[#ededed]">
                    {searchQuery ? `Kết quả tìm kiếm: "${searchQuery}"` : "Tìm kiếm bài hát"}
                  </h1>
                  {isSearching && <Loader2 className="w-5 h-5 animate-spin text-[#e5884b]" />}
                </div>
                {searchResults.length > 0 ? (
                  <div className="space-y-1">
                    {searchResults.map((t, i) =>
                      renderTrackRow(t, i, undefined, searchResults)
                    )}
                  </div>
                ) : (
                  <div className="py-14 text-center space-y-3 text-[#85858b]">
                    <Search className="w-10 h-10 mx-auto opacity-40" />
                    <p className="text-sm">
                      Nhập tên bài hát, nghệ sĩ (VD: Sơn Tùng, SOOBIN, Đen...) hoặc dán link YouTube
                      vào ô tìm kiếm phía trên.
                    </p>
                  </div>
                )}
              </div>
            ) : activeTab === "library" || activeTab === "liked" ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-extrabold text-[#ededed]">
                    {activeTab === "liked" ? "Bài hát đã thích" : "Thư viện của bạn"}
                  </h1>
                  <button
                    onClick={createPlaylist}
                    className="px-3.5 py-2 rounded-xl bg-[#e5884b] text-[#0f0f10] text-[12.5px] font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Tạo Playlist
                  </button>
                </div>

                {activeTab === "library" && userPlaylists.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {userPlaylists.map((pl) => (
                      <div
                        key={pl.id}
                        className="p-4 rounded-2xl bg-[#19191b] hover:bg-[#232325] border border-[#ededed14] flex items-center justify-between gap-3 transition-colors"
                      >
                        <button
                          onClick={() => setSelectedUserPlaylistId(pl.id)}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <Disc3 className="w-7 h-7 text-[#e5884b] mb-2" />
                          <div className="text-[14px] font-bold text-[#ededed] truncate">{pl.name}</div>
                          <div className="text-[12px] text-[#85858b]">{pl.tracks.length} bài hát</div>
                        </button>
                        {pl.tracks.length > 0 && (
                          <button
                            onClick={() => playTrack(pl.tracks[0], pl.tracks)}
                            className="px-3 py-2 rounded-full bg-[#e5884b] hover:bg-[#f3a668] text-[#0f0f10] text-[11.5px] font-bold flex items-center gap-1 shrink-0 cursor-pointer shadow-md"
                            title={`Phát tất cả "${pl.name}"`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Phát tất cả
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-bold text-[#ededed]">
                      Đã thích ({likedTracks.length})
                    </h2>
                    {likedTracks.length > 0 && (
                      <button
                        onClick={() => playTrack(likedTracks[0], likedTracks)}
                        className="px-3.5 py-1.5 rounded-full bg-[#e5884b]/15 hover:bg-[#e5884b]/25 text-[#e5884b] border border-[#e5884b]/30 text-[12px] font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Phát tất cả
                      </button>
                    )}
                  </div>
                  {likedTracks.length === 0 ? (
                    <p className="text-sm text-[#85858b] py-6">
                      Chưa có bài hát nào được thích. Nhấn biểu tượng ❤️ để lưu bài hát yêu thích!
                    </p>
                  ) : (
                    <div className="space-y-1">
                      {likedTracks.map((t, i) =>
                        renderTrackRow(t, i, undefined, likedTracks)
                      )}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Settings */
              <div className="max-w-2xl space-y-6">
                <h1 className="text-2xl font-extrabold text-[#ededed]">Cài đặt CrossTune</h1>

                <div className="rounded-2xl bg-[#19191b] border border-[#ededed14] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Snowflake className="w-4 h-4 text-[#e5884b]" />
                      <div>
                        <div className="text-[13.5px] font-bold text-[#ededed]">
                          Chế độ Giáng Sinh
                        </div>
                        <div className="text-[11.5px] text-[#85858b]">
                          Dây đèn thông Noel, tuyết rơi & thanh seekbar ông già Noel cưỡi tuần lộc
                        </div>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={christmasMode}
                      onChange={(e) => setChristmasMode(e.target.checked)}
                      className="accent-[#ef4444] w-4 h-4 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="rounded-2xl bg-[#19191b] border border-[#ededed14] p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[14px] font-bold text-[#ededed]">Hình nền & Giao diện</h2>
                    {bgPreset !== "christmas" && (
                      <button
                        onClick={() => {
                          setBgPreset("christmas");
                          setCustomBgUrl("");
                          setBgUrlInput("");
                          showToast("Đã đặt lại giao diện mặc định");
                        }}
                        className="text-[11.5px] text-[#e5884b] hover:underline cursor-pointer"
                      >
                        Đặt lại mặc định
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(Object.keys(BG_THEMES) as BackgroundPreset[]).map((key) => (
                      <button
                        key={key}
                        onClick={() => setBgPreset(key)}
                        className={`p-3 rounded-xl border text-left text-[13px] font-medium transition-all cursor-pointer ${
                          bgPreset === key
                            ? "border-[#e5884b] bg-[#e5884b]/10 text-[#ededed]"
                            : "border-[#ededed14] bg-[#0f0f10] text-[#a1a1a6] hover:text-[#ededed]"
                        }`}
                      >
                        {BG_THEMES[key].label}
                      </button>
                    ))}
                  </div>

                  {/* Custom Background URL / Upload / Delete */}
                  <div className="pt-2 border-t border-[#ededed14] flex flex-wrap items-center gap-2">
                    <label className="px-3 py-2 rounded-xl bg-[#ededed] text-[#0f0f10] text-[12px] font-bold flex items-center gap-1.5 cursor-pointer hover:bg-white">
                      <Upload className="w-3.5 h-3.5" />
                      Tải ảnh lên
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === "string") {
                              setCustomBgUrl(reader.result);
                              setBgPreset("custom");
                              showToast("Đã áp dụng ảnh nền tùy chọn");
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      value={bgUrlInput}
                      onChange={(e) => setBgUrlInput(e.target.value)}
                      placeholder="Dán URL ảnh (https://...)"
                      className="flex-1 min-w-[160px] px-3 py-2 rounded-xl bg-[#0f0f10] border border-[#ededed14] focus:border-[#e5884b] outline-none text-[12.5px] text-[#ededed] placeholder:text-[#85858b]"
                    />
                    <button
                      onClick={() => {
                        if (!bgUrlInput.trim()) return;
                        setCustomBgUrl(bgUrlInput.trim());
                        setBgPreset("custom");
                        showToast("Đã áp dụng URL ảnh nền");
                      }}
                      className="px-3.5 py-2 rounded-xl bg-[#232325] hover:bg-[#2a2a2d] text-[12px] font-semibold text-[#ededed] cursor-pointer"
                    >
                      Áp dụng
                    </button>
                    {customBgUrl && (
                      <button
                        onClick={() => {
                          setCustomBgUrl("");
                          setBgUrlInput("");
                          setBgPreset("christmas");
                          showToast("Đã xóa ảnh nền tùy chọn");
                        }}
                        className="px-3 py-2 rounded-xl bg-[#ff5555]/15 text-[#ff5555] hover:bg-[#ff5555]/25 text-[12px] font-semibold cursor-pointer"
                      >
                        Xóa ảnh
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#19191b] border border-[#ededed14] p-5 space-y-4">
                  <h2 className="text-[14px] font-bold text-[#ededed]">Phát nhạc & Âm thanh</h2>
                  <label className="flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-[13px] font-medium text-[#ededed]">
                        Tự động phát nhạc liên quan (Auto Radio)
                      </div>
                      <div className="text-[11.5px] text-[#85858b]">
                        Tự động chọn bài tiếp theo khi hết hàng đợi
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={autoRadio}
                      onChange={(e) => setAutoRadio(e.target.checked)}
                      className="accent-[#e5884b] w-4 h-4"
                    />
                  </label>

                  <label className="pt-2 border-t border-[#ededed14] flex items-center justify-between cursor-pointer">
                    <div>
                      <div className="text-[13px] font-medium text-[#ededed]">
                        Phát nhạc chạy nền & Điều khiển Media hệ thống
                      </div>
                      <div className="text-[11.5px] text-[#85858b]">
                        Giữ phát nhạc khi chuyển tab / khóa màn hình & hỗ trợ phím media (Media Session)
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={backgroundPlayback}
                      onChange={(e) => setBackgroundPlayback(e.target.checked)}
                      className="accent-[#e5884b] w-4 h-4"
                    />
                  </label>

                  <div className="pt-2 border-t border-[#ededed14] flex items-center justify-between">
                    <span className="text-[13px] text-[#ededed]">Ngôn ngữ giao diện</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setLang("vi")}
                        className={`px-3 py-1 rounded-lg text-[12px] font-semibold cursor-pointer ${
                          lang === "vi" ? "bg-[#e5884b] text-[#0f0f10]" : "bg-[#0f0f10] text-[#a1a1a6]"
                        }`}
                      >
                        Tiếng Việt
                      </button>
                      <button
                        onClick={() => setLang("en")}
                        className={`px-3 py-1 rounded-lg text-[12px] font-semibold cursor-pointer ${
                          lang === "en" ? "bg-[#e5884b] text-[#0f0f10]" : "bg-[#0f0f10] text-[#a1a1a6]"
                        }`}
                      >
                        English
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Bottom Player Bar */}
      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        isBuffering={isBuffering}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        shuffle={shuffle}
        repeat={repeat}
        isLiked={isTrackLiked(currentTrack?.id)}
        eqEnabled={eqState.enabled}
        christmasMode={christmasMode}
        onTogglePlay={togglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={handleSeek}
        onVolumeChange={(v) => {
          setVolume(v);
          if (v > 0 && isMuted) setIsMuted(false);
        }}
        onToggleMute={() => setIsMuted((m) => !m)}
        onToggleShuffle={() => setShuffle((s) => !s)}
        onCycleRepeat={() =>
          setRepeat((r) => (r === "off" ? "all" : r === "all" ? "one" : "off"))
        }
        onToggleLike={() => currentTrack && toggleLike(currentTrack)}
        onOpenEq={() => setEqOpen(true)}
        onOpenQueue={() => setQueueOpen(true)}
        onOpenLyricsMv={() => setLyricsOpen(true)}
        onOpenTrackInfo={() => currentTrack && setInspectedTrack(currentTrack)}
        onOpenDownload={() => currentTrack && setDownloadTrack(currentTrack)}
      />

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden h-12 bg-[#0f0f10] border-t border-[#ededed14] flex items-center justify-around px-2 shrink-0">
        {(
          [
            { id: "home", icon: Home, label: "Trang chủ" },
            { id: "explore", icon: Compass, label: "Khám phá" },
            { id: "search", icon: Search, label: "Tìm kiếm" },
            { id: "library", icon: Library, label: "Thư viện" },
            { id: "settings", icon: Settings, label: "Cài đặt" },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSelectedUserPlaylistId(null);
                setActiveCollection(null);
              }}
              className={`flex flex-col items-center gap-0.5 text-[10px] cursor-pointer ${
                active ? "text-[#e5884b]" : "text-[#85858b]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">
            <Sidebar
              isMobileDrawer
              onCloseDrawer={() => setMobileMenuOpen(false)}
              activeTab={activeTab}
              onSelectTab={(tab) => {
                setActiveTab(tab);
                setSelectedUserPlaylistId(null);
                setActiveCollection(null);
                setMobileMenuOpen(false);
              }}
              platformFilter={platformFilter}
              onSelectPlatform={(p) => {
                setPlatformFilter(p);
                setMobileMenuOpen(false);
              }}
              userPlaylists={userPlaylists}
              selectedPlaylistId={selectedUserPlaylistId}
              onSelectUserPlaylist={(id) => {
                setSelectedUserPlaylistId(id);
                setActiveCollection(null);
                setMobileMenuOpen(false);
              }}
              onCreatePlaylist={() => {
                setMobileMenuOpen(false);
                createPlaylist();
              }}
              onOpenImport={() => {
                setMobileMenuOpen(false);
                setImportOpen(true);
              }}
              onOpenNsnInfo={(tab = "about") => {
                setMobileMenuOpen(false);
                setNsnModal({ open: true, tab });
              }}
              likedCount={likedTracks.length}
              lang={lang}
            />
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <EqModal
        open={eqOpen}
        onClose={() => setEqOpen(false)}
        eqState={effectiveEqState}
        onChangeEq={setEqState}
        mixupSeconds={mixupSeconds}
        onChangeMixup={setMixupSeconds}
        currentTrack={currentTrack}
      />

      <LyricsMvModal
        open={lyricsOpen}
        onClose={() => setLyricsOpen(false)}
        track={currentTrack}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        syncedLyrics={syncedLyrics}
        plainLyrics={plainLyrics}
        loadingLyrics={loadingLyrics}
        isLiked={isTrackLiked(currentTrack?.id)}
        onTogglePlay={togglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={handleSeek}
        onToggleLike={() => currentTrack && toggleLike(currentTrack)}
        onSelectCustomLyrics={(synced, plain) => {
          setSyncedLyrics(synced);
          setPlainLyrics(plain);
          if (currentTrack) {
            setLyricsCache((prev) => ({
              ...prev,
              [currentTrack.id]: { synced, plain },
            }));
          }
          showToast("Đã cập nhật và lưu lời bài hát vào bộ nhớ máy!");
        }}
      />

      <QueueDrawer
        open={queueOpen}
        onClose={() => setQueueOpen(false)}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        queue={queue}
        history={history}
        onPlayTrack={playTrack}
        onRemoveFromQueue={(id) => setQueue((prev) => prev.filter((t) => t.id !== id))}
        onClearQueue={() => setQueue([])}
      />

      <ImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImportAndPlay={playTrack}
      />

      <NsnInfoModal
        key={nsnModal.tab}
        open={nsnModal.open}
        onClose={() => setNsnModal((prev) => ({ ...prev, open: false }))}
        initialTab={nsnModal.tab}
      />

      <TrackInfoModal
        key={inspectedTrack?.id || "none"}
        track={inspectedTrack}
        onClose={() => setInspectedTrack(null)}
        onSaveTrack={handleSaveTrack}
      />

      <DownloadModal
        key={downloadTrack?.id || "dl-none"}
        track={downloadTrack}
        syncedLyrics={downloadTrack?.id === currentTrack?.id ? syncedLyrics : []}
        plainLyrics={downloadTrack?.id === currentTrack?.id ? plainLyrics : []}
        onClose={() => setDownloadTrack(null)}
        onNotify={showToast}
      />

      <PlaylistPickerModal
        key={pickerTrack?.id || "picker-none"}
        track={pickerTrack}
        playlists={userPlaylists}
        onClose={() => setPickerTrack(null)}
        onToggleTrackInPlaylist={handleToggleTrackInPlaylist}
        onCreatePlaylistWithTrack={handleCreatePlaylistWithTrack}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-24 right-4 z-50 px-4 py-2.5 rounded-xl bg-[#232325] border border-[#e5884b]/40 text-[12.5px] font-medium text-[#ededed] shadow-2xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
