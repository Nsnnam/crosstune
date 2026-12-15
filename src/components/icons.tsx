import React from "react";
import type { Platform } from "@/types/music";

export function CrossTuneLogo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ctBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e1e22" />
          <stop offset="100%" stopColor="#0f0f11" />
        </linearGradient>
        <linearGradient id="ctAmber" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f3a668" />
          <stop offset="55%" stopColor="#e5884b" />
          <stop offset="100%" stopColor="#c96528" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="15"
        fill="url(#ctBg)"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="2"
      />
      <circle cx="32" cy="32" r="20" stroke="url(#ctAmber)" strokeWidth="4.2" />
      <circle
        cx="32"
        cy="32"
        r="12.5"
        stroke="rgba(237,237,237,0.28)"
        strokeWidth="1.8"
        strokeDasharray="14 6"
      />
      <circle cx="32" cy="32" r="5.5" fill="url(#ctAmber)" />
      <circle cx="32" cy="32" r="2" fill="#141416" />
    </svg>
  );
}

export function PlatformBadge({ platform }: { platform: Platform }) {
  if (platform === "spotify") {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-[#1DB954]/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#1DB954] border border-[#1DB954]/25"
        title="Spotify"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
        Spotify
      </span>
    );
  }
  if (platform === "youtube") {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-[#FF0000]/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#ff5555] border border-[#FF0000]/25"
        title="YouTube"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#ff5555]" />
        YouTube
      </span>
    );
  }
  if (platform === "soundcloud") {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-[#ff5500]/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#ff7733] border border-[#ff5500]/25"
        title="SoundCloud"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#ff7733]" />
        SoundCloud
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-[#e5884b]/15 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#e5884b] border border-[#e5884b]/25"
      title="Direct Stream"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#e5884b]" />
      Stream
    </span>
  );
}

export function EqPlayingBars({ active = true }: { active?: boolean }) {
  return (
    <span className="inline-flex items-end gap-[2px] h-3.5 w-4 justify-center" aria-hidden="true">
      <span
        className={`w-[2.5px] rounded-full bg-[#e5884b] ${
          active ? "animate-[eqBar_0.8s_ease-in-out_infinite]" : "h-1.5"
        }`}
        style={{ height: active ? "100%" : "40%" }}
      />
      <span
        className={`w-[2.5px] rounded-full bg-[#e5884b] ${
          active ? "animate-[eqBar_0.6s_ease-in-out_0.2s_infinite]" : "h-2.5"
        }`}
        style={{ height: active ? "70%" : "65%" }}
      />
      <span
        className={`w-[2.5px] rounded-full bg-[#e5884b] ${
          active ? "animate-[eqBar_0.9s_ease-in-out_0.35s_infinite]" : "h-1"
        }`}
        style={{ height: active ? "90%" : "30%" }}
      />
    </span>
  );
}
