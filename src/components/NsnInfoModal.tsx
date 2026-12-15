"use client";

import React from "react";
import { X, Coffee, History, Info, ExternalLink, Copy, Check } from "lucide-react";
import { NSN_APP_META, withBasePath } from "@/lib/meta";
import { CrossTuneLogo } from "./icons";

interface NsnInfoModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: "about" | "coffee" | "changelog";
}

export function NsnInfoModal({ open, onClose, initialTab = "about" }: NsnInfoModalProps) {
  const [tab, setTab] = React.useState<"about" | "coffee" | "changelog">(initialTab);
  const [copied, setCopied] = React.useState(false);

  if (!open) return null;

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(NSN_APP_META.coffee.accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#19191b] border border-[#ededed14] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#ededed14] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <CrossTuneLogo className="w-8 h-8" />
            <div>
              <h2 className="text-[15px] font-bold text-[#ededed]">
                {NSN_APP_META.shortName} · v{NSN_APP_META.version}
              </h2>
              <p className="text-[11.5px] text-[#85858b]">{NSN_APP_META.author}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex items-center gap-2 border-b border-[#ededed14]">
          <button
            onClick={() => setTab("about")}
            className={`pb-2.5 px-2 text-[12.5px] font-semibold flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              tab === "about"
                ? "border-[#e5884b] text-[#e5884b]"
                : "border-transparent text-[#85858b] hover:text-[#ededed]"
            }`}
          >
            <Info className="w-3.5 h-3.5" />
            Giới thiệu
          </button>
          <button
            onClick={() => setTab("coffee")}
            className={`pb-2.5 px-2 text-[12.5px] font-semibold flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              tab === "coffee"
                ? "border-[#e5884b] text-[#e5884b]"
                : "border-transparent text-[#85858b] hover:text-[#ededed]"
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            Mời cà phê
          </button>
          <button
            onClick={() => setTab("changelog")}
            className={`pb-2.5 px-2 text-[12.5px] font-semibold flex items-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
              tab === "changelog"
                ? "border-[#e5884b] text-[#e5884b]"
                : "border-transparent text-[#85858b] hover:text-[#ededed]"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Lịch sử phiên bản
          </button>
        </div>

        {/* Content */}
        <div className="p-5 max-h-[65vh] overflow-y-auto">
          {tab === "about" && (
            <div className="space-y-4 text-[13px] text-[#a1a1a6]">
              <p className="text-[#ededed] leading-relaxed">
                <strong className="text-[#e5884b]">CrossTune</strong> là trình phát nhạc đa nền tảng
                hiện đại (YouTube, Audius & Direct Stream), tích hợp 10-Band AI Equalizer, Mixup chuyển
                bài mượt 0–20s, lời bài hát đồng bộ LRCLIB và giao diện phòng thu Obsidian Dark.
              </p>
              <div className="rounded-xl bg-[#0f0f10] border border-[#ededed14] p-3.5 space-y-2 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-[#85858b]">Tác giả chuẩn NSN:</span>
                  <span className="text-[#ededed] font-semibold">{NSN_APP_META.author}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#85858b]">Phiên bản:</span>
                  <span className="text-[#ededed] font-mono">v{NSN_APP_META.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#85858b]">Múi giờ:</span>
                  <span className="text-[#ededed]">{NSN_APP_META.timezone} (GMT+7)</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#85858b]">Mã nguồn GitHub:</span>
                  <a
                    href={NSN_APP_META.github}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#e5884b] hover:underline flex items-center gap-1"
                  >
                    Nsnnam/crosstune
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {tab === "coffee" && (
            <div className="space-y-4 text-center">
              <p className="text-[13px] text-[#a1a1a6] leading-relaxed">
                {NSN_APP_META.coffee.blurb}
              </p>
              <div className="mx-auto w-48 h-48 rounded-2xl overflow-hidden border border-[#ededed14] bg-white p-1.5 shadow-lg">
                <img
                  src={withBasePath(NSN_APP_META.coffee.qrPath)}
                  alt={NSN_APP_META.coffee.qrAlt}
                  className="w-full h-full object-contain rounded-xl"
                />
              </div>
              <div className="rounded-xl bg-[#0f0f10] border border-[#ededed14] p-3.5 text-left space-y-1.5 text-[12.5px]">
                <div className="text-[#85858b] text-[11px] uppercase tracking-wider font-semibold">
                  Thông tin chuyển khoản VietQR
                </div>
                <div className="text-[#ededed] font-bold">{NSN_APP_META.coffee.accountName}</div>
                <div className="text-[#a1a1a6]">{NSN_APP_META.coffee.bank}</div>
                <div className="flex items-center justify-between pt-1">
                  <span className="font-mono text-[#e5884b] font-bold text-[14px]">
                    {NSN_APP_META.coffee.accountNumber}
                  </span>
                  <button
                    onClick={handleCopyAccount}
                    className="px-2.5 py-1 rounded-lg bg-[#232325] hover:bg-[#2a2a2d] text-[11.5px] text-[#ededed] flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#1DB954]" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Đã chép" : "Sao chép STK"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "changelog" && (
            <div className="space-y-4">
              {NSN_APP_META.changelog.map((item) => (
                <div
                  key={item.version}
                  className="rounded-xl bg-[#0f0f10] border border-[#ededed14] p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-[#e5884b]">v{item.version}</span>
                    <span className="text-[11.5px] font-mono text-[#85858b]">{item.date}</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-[12.5px] text-[#a1a1a6]">
                    {item.changes.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
