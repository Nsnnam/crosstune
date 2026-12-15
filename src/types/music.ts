export type Platform = "youtube" | "audius" | "direct";

export type NavTab = "home" | "explore" | "search" | "library" | "liked" | "settings";

export type RepeatMode = "off" | "all" | "one";

export type BackgroundPreset =
  | "christmas"
  | "graphite"
  | "midnight"
  | "warm-studio"
  | "emerald-forest"
  | "purple-sunset"
  | "cover-ambient"
  | "custom";

export interface Track {
  id: string;
  rawId: string;
  title: string;
  artist: string;
  platform: Platform;
  album: string;
  duration: number;
  time: string;
  cover: string;
  category?: string;
  permalinkUrl?: string;
  previewUrl?: string;
  youtubeId?: string;
  youtubePlaylistId?: string;
  streamUrl?: string;
}

export interface Playlist {
  id: string;
  title: string;
  subtitle: string;
  cover: string;
  trackCount: number;
  platform: Platform;
  category: string;
  tracks?: Track[];
}

export interface Album {
  id: string;
  title: string;
  artist: string;
  cover: string;
  trackCount: number;
  releaseYear: string;
  platform: Platform;
  tracks: Track[];
}

export interface TopMix {
  id: string;
  title: string;
  accent: string;
  bg: string;
  cover: string;
  artistsText: string;
  tracks: Track[];
}

export interface Category {
  id: string;
  label: string;
  description: string;
}

export interface UserPlaylist {
  id: string;
  name: string;
  tracks: Track[];
  createdAt: string;
}

export interface LyricLine {
  time: number; // seconds
  text: string;
}

export interface EqState {
  enabled: boolean;
  mode: "ai" | "preset" | "custom";
  presetName: string;
  bands: number[]; // 10 bands in dB (-12 to +12)
}
