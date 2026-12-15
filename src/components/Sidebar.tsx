"use client";

import React from "react";
import {
  Home,
  Compass,
  Search,
  Library,
  Heart,
  Settings,
  Link2,
  Plus,
  Coffee,
  Radio,
  ListMusic,
  X,
} from "lucide-react";
import { CrossTuneLogo } from "./icons";
import type { NavTab, Platform, UserPlaylist } from "@/types/music";

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  platformFilter: Platform | "all";
  onSelectPlatform: (platform: Platform | "all") => void;
  userPlaylists: UserPlaylist[];
  selectedPlaylistId: string | null;
  onSelectUserPlaylist: (id: string) => void;
  onCreatePlaylist: () => void;
  onOpenImport: () => void;
  onOpenNsnInfo: (tab?: "about" | "coffee" | "changelog") => void;
  likedCount: number;
  lang: "vi" | "en";
  isMobileDrawer?: boolean;
  onCloseDrawer?: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  platformFilter,
  onSelectPlatform,
  userPlaylists,
  selectedPlaylistId,
  onSelectUserPlaylist,
  onCreatePlaylist,
  onOpenImport,
  onOpenNsnInfo,
  likedCount,
  lang,
  isMobileDrawer = false,
  onCloseDrawer,
}: SidebarProps) {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "home", label: lang === "vi" ? "Trang chủ" : "Home", icon: <Home className="w-4 h-4" /> },
    { id: "explore", label: lang === "vi" ? "Khám phá" : "Explore", icon: <Compass className="w-4 h-4" /> },
    { id: "search", label: lang === "vi" ? "Tìm kiếm" : "Search", icon: <Search className="w-4 h-4" /> },
    { id: "library", label: lang === "vi" ? "Thư viện" : "Library", icon: <Library className="w-4 h-4" /> },
    {
      id: "liked",
      label: lang === "vi" ? "Đã thích" : "Liked Songs",
      icon: <Heart className="w-4 h-4" />,
      badge: likedCount > 0 ? likedCount : undefined,
    },
    { id: "settings", label: lang === "vi" ? "Cài đặt" : "Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  const platforms: { id: Platform | "all"; label: string; dot?: string }[] = [
    { id: "all", label: lang === "vi" ? "Tất cả" : "All" },
    { id: "youtube", label: "YouTube", dot: "#ff4444" },
    { id: "audius", label: "Audius", dot: "#e879f9" },
    { id: "direct", label: "Stream", dot: "#e5884b" },
  ];

  return (
    <aside
      className={
        isMobileDrawer
          ? "flex w-72 max-w-[85vw] flex-col bg-[#0f0f10] border-r border-[#ededed14] select-none h-full overflow-hidden shadow-2xl"
          : "hidden md:flex w-60 shrink-0 flex-col bg-[#0f0f10] border-r border-[#ededed14] select-none h-full overflow-hidden"
      }
    >
      {/* Brand */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between border-b border-[#ededed14]">
        <button
          onClick={() => {
            onSelectTab("home");
            onCloseDrawer?.();
          }}
          className="flex items-center gap-2.5 group text-left cursor-pointer"
        >
          <CrossTuneLogo className="w-8 h-8 transition-transform duration-200 group-hover:scale-105" />
          <div>
            <div className="text-[15px] font-bold tracking-tight text-[#ededed] flex items-center gap-1.5">
              CrossTune
              <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#e5884b]/15 text-[#e5884b] border border-[#e5884b]/25">
                NSN
              </span>
            </div>
            <div className="text-[11px] text-[#85858b]">YouTube · Audius · Stream</div>
          </div>
        </button>
        {isMobileDrawer && onCloseDrawer && (
          <button
            onClick={onCloseDrawer}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Scrollable menu */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {/* Navigation */}
        <div>
          <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#85858b]">
            {lang === "vi" ? "Điều hướng" : "Navigation"}
          </div>
          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id && !selectedPlaylistId;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#232325] text-[#ededed] border border-[#ededed14]"
                      : "text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b]"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={isActive ? "text-[#e5884b]" : "text-[#85858b]"}>{item.icon}</span>
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-[#e5884b]/15 text-[#e5884b] font-semibold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Platform Filter */}
        <div>
          <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#85858b] flex items-center gap-1.5">
            <Radio className="w-3 h-3" />
            {lang === "vi" ? "Nguồn nhạc" : "Sources"}
          </div>
          <div className="grid grid-cols-2 gap-1.5 px-1">
            {platforms.map((p) => {
              const active = platformFilter === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => onSelectPlatform(p.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer border ${
                    active
                      ? "bg-[#232325] text-[#ededed] border-[#e5884b]/50"
                      : "bg-[#19191b]/70 text-[#a1a1a6] border-[#ededed14] hover:text-[#ededed] hover:bg-[#232325]"
                  }`}
                >
                  {p.dot && (
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.dot }} />
                  )}
                  <span className="truncate">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Import */}
        <div className="px-1">
          <button
            onClick={onOpenImport}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-[#e5884b]/15 hover:bg-[#e5884b]/25 text-[#e5884b] border border-[#e5884b]/30 text-[12.5px] font-semibold transition-colors cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" />
            {lang === "vi" ? "Nhập link nhạc" : "Import URL"}
          </button>
        </div>

        {/* Playlists */}
        <div>
          <div className="px-2 mb-1.5 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#85858b]">
              {lang === "vi" ? "Danh sách phát" : "Playlists"}
            </span>
            <button
              onClick={onCreatePlaylist}
              title={lang === "vi" ? "Tạo playlist mới" : "Create playlist"}
              className="p-1 rounded hover:bg-[#232325] text-[#a1a1a6] hover:text-[#ededed] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          {userPlaylists.length === 0 ? (
            <p className="px-2 text-[11.5px] text-[#85858b] italic">
              {lang === "vi" ? "Chưa có playlist cá nhân" : "No custom playlists yet"}
            </p>
          ) : (
            <div className="space-y-0.5">
              {userPlaylists.map((pl) => {
                const active = selectedPlaylistId === pl.id;
                return (
                  <button
                    key={pl.id}
                    onClick={() => onSelectUserPlaylist(pl.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[12.5px] transition-colors cursor-pointer ${
                      active
                        ? "bg-[#232325] text-[#ededed]"
                        : "text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#19191b]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ListMusic className="w-3.5 h-3.5 shrink-0 text-[#e5884b]" />
                      <span className="truncate">{pl.name}</span>
                    </span>
                    <span className="text-[10.5px] text-[#85858b]">{pl.tracks.length}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer NSN Supporter / Coffee */}
      <div className="p-3 border-t border-[#ededed14]">
        <button
          onClick={() => onOpenNsnInfo("coffee")}
          className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-gradient-to-r from-[#232325] to-[#19191b] hover:from-[#2a2a2d] hover:to-[#232325] border border-[#e5884b]/25 transition-all cursor-pointer text-left"
        >
          <div className="w-8 h-8 rounded-lg bg-[#e5884b]/15 flex items-center justify-center text-[#e5884b] shrink-0">
            <Coffee className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold text-[#ededed] truncate">
              {lang === "vi" ? "Mời cà phê NSN" : "Buy NSN a Coffee"}
            </div>
            <div className="text-[10.5px] text-[#85858b] truncate">BIDV · 8855989777</div>
          </div>
        </button>
      </div>
    </aside>
  );
}
