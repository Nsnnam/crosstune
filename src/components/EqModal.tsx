"use client";

import React from "react";
import { X, Sparkles, RotateCcw, Sliders } from "lucide-react";
import type { EqState, Track } from "@/types/music";
import { EQ_LABELS, EQ_PRESETS, detectAiEqPreset } from "@/lib/audio-engine";

interface EqModalProps {
  open: boolean;
  onClose: () => void;
  eqState: EqState;
  onChangeEq: (next: EqState) => void;
  mixupSeconds: number;
  onChangeMixup: (sec: number) => void;
  currentTrack: Track | null;
}

export function EqModal({
  open,
  onClose,
  eqState,
  onChangeEq,
  mixupSeconds,
  onChangeMixup,
  currentTrack,
}: EqModalProps) {
  if (!open) return null;

  const aiInfo = detectAiEqPreset(currentTrack);

  const handleSelectMode = (mode: EqState["mode"]) => {
    if (mode === "ai") {
      const preset = EQ_PRESETS[aiInfo.presetKey] || EQ_PRESETS.pop;
      onChangeEq({
        ...eqState,
        enabled: true,
        mode: "ai",
        presetName: aiInfo.presetKey,
        bands: [...preset.bands],
      });
    } else {
      onChangeEq({ ...eqState, mode });
    }
  };

  const handleSelectPreset = (key: string) => {
    const preset = EQ_PRESETS[key];
    if (!preset) return;
    onChangeEq({
      enabled: true,
      mode: "preset",
      presetName: key,
      bands: [...preset.bands],
    });
  };

  const handleBandChange = (idx: number, val: number) => {
    const nextBands = [...eqState.bands];
    nextBands[idx] = val;
    onChangeEq({
      enabled: true,
      mode: "custom",
      presetName: "custom",
      bands: nextBands,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#19191b] border border-[#ededed14] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#ededed14] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#e5884b]/15 text-[#e5884b] flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-[#ededed]">10-Band AI Equalizer & Mixup</h2>
              <p className="text-[11.5px] text-[#85858b]">
                Tinh chỉnh 10 dải tần phòng thu & chuyển bài mượt
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-[12px] font-medium text-[#a1a1a6] cursor-pointer">
              <input
                type="checkbox"
                checked={eqState.enabled}
                onChange={(e) => onChangeEq({ ...eqState, enabled: e.target.checked })}
                className="accent-[#e5884b] w-4 h-4"
              />
              Bật EQ
            </label>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* Mode tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 bg-[#0f0f10] p-1 rounded-xl border border-[#ededed14]">
              <button
                onClick={() => handleSelectMode("ai")}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  eqState.mode === "ai"
                    ? "bg-[#e5884b] text-[#0f0f10]"
                    : "text-[#a1a1a6] hover:text-[#ededed]"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                AI Tự động
              </button>
              <button
                onClick={() => handleSelectMode("preset")}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  eqState.mode === "preset"
                    ? "bg-[#232325] text-[#ededed]"
                    : "text-[#a1a1a6] hover:text-[#ededed]"
                }`}
              >
                Theo thể loại
              </button>
              <button
                onClick={() => handleSelectMode("custom")}
                className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                  eqState.mode === "custom"
                    ? "bg-[#232325] text-[#ededed]"
                    : "text-[#a1a1a6] hover:text-[#ededed]"
                }`}
              >
                Tùy chỉnh
              </button>
            </div>

            <button
              onClick={() => handleSelectPreset("flat")}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#232325] hover:bg-[#2a2a2d] text-[12px] text-[#a1a1a6] hover:text-[#ededed] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Đặt lại 0dB
            </button>
          </div>

          {eqState.mode === "ai" && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#e5884b]/10 border border-[#e5884b]/25 flex items-center justify-between text-[12px]">
              <span className="text-[#ededed]">
                <span className="font-semibold text-[#e5884b]">AI đang tối ưu:</span> {aiInfo.reason}
              </span>
              <span className="text-[11px] font-mono text-[#e5884b] uppercase">{aiInfo.presetKey}</span>
            </div>
          )}

          {/* Presets row */}
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(EQ_PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => handleSelectPreset(key)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium border transition-colors cursor-pointer ${
                  eqState.presetName === key
                    ? "bg-[#e5884b]/15 text-[#e5884b] border-[#e5884b]/40"
                    : "bg-[#232325]/60 text-[#a1a1a6] border-[#ededed14] hover:text-[#ededed]"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* 10-band sliders */}
          <div className="bg-[#0f0f10] rounded-xl p-4 border border-[#ededed14]">
            <div className="grid grid-cols-10 gap-2 h-44 items-end">
              {eqState.bands.map((val, idx) => (
                <div key={EQ_LABELS[idx]} className="flex flex-col items-center h-full justify-between">
                  <span className="text-[10px] font-mono text-[#e5884b]">
                    {val > 0 ? `+${val}` : val}
                  </span>
                  <div className="flex-1 flex items-center justify-center py-1">
                    <input
                      type="range"
                      min={-12}
                      max={12}
                      step={1}
                      value={val}
                      onChange={(e) => handleBandChange(idx, Number(e.target.value))}
                      className="accent-[#e5884b] cursor-pointer"
                      style={{
                        writingMode: "vertical-lr",
                        direction: "rtl",
                        height: "110px",
                        width: "18px",
                      }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-[#85858b]">{EQ_LABELS[idx]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mixup Crossfade */}
          <div className="bg-[#0f0f10] rounded-xl p-3.5 border border-[#ededed14] flex items-center justify-between gap-4">
            <div>
              <div className="text-[13px] font-semibold text-[#ededed]">
                Chuyển bài mượt (Mixup)
              </div>
              <div className="text-[11px] text-[#85858b]">
                Hòa trộn âm lượng chuyển tiếp giữa hai bài hát (0–20 giây)
              </div>
            </div>
            <div className="flex items-center gap-3 w-48 shrink-0">
              <input
                type="range"
                min={0}
                max={20}
                step={1}
                value={mixupSeconds}
                onChange={(e) => onChangeMixup(Number(e.target.value))}
                className="ct-slider flex-1"
                style={{
                  background: `linear-gradient(to right, #e5884b ${(mixupSeconds / 20) * 100}%, rgba(255,255,255,0.14) ${
                    (mixupSeconds / 20) * 100
                  }%)`,
                  borderRadius: "9999px",
                  height: "4px",
                }}
              />
              <span className="text-[12px] font-mono font-semibold text-[#e5884b] w-8 text-right">
                {mixupSeconds}s
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
