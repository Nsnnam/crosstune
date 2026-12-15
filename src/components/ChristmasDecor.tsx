"use client";

import React from "react";

export function ChristmasGarland() {
  return (
    <div
      className="relative w-full h-7 shrink-0 overflow-hidden pointer-events-none select-none z-20"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1200 36"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          <filter id="xmasGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Pine garland swags */}
        {Array.from({ length: 12 }).map((_, i) => {
          const x1 = i * 100;
          const x2 = (i + 1) * 100;
          const cx = x1 + 50;
          return (
            <g key={i}>
              <path
                d={`M ${x1} 2 Q ${cx} 26 ${x2} 2`}
                fill="none"
                stroke="#184d31"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d={`M ${x1} 2 Q ${cx} 24 ${x2} 2`}
                fill="none"
                stroke="#226842"
                strokeWidth="3.5"
                strokeDasharray="3 5"
                strokeLinecap="round"
              />
              {/* Lights along the swag */}
              <circle
                cx={x1 + 22}
                cy={12}
                r="3.2"
                fill={i % 2 === 0 ? "#ef4444" : "#facc15"}
                filter="url(#xmasGlow)"
              />
              <circle
                cx={cx}
                cy={16}
                r="3.5"
                fill={i % 3 === 0 ? "#22c55e" : i % 3 === 1 ? "#f59e0b" : "#38bdf8"}
                filter="url(#xmasGlow)"
              />
              <circle
                cx={x1 + 78}
                cy={12}
                r="3.2"
                fill={i % 2 === 0 ? "#38bdf8" : "#ef4444"}
                filter="url(#xmasGlow)"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const FLAKES = Array.from({ length: 28 }).map((_, i) => ({
  id: i,
  left: `${(i * 37) % 100}%`,
  size: 10 + (i % 4) * 3,
  duration: 9 + (i % 6) * 2.2,
  delay: -((i * 1.7) % 10),
  opacity: 0.25 + (i % 5) * 0.1,
}));

export function SnowfallOverlay() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden z-10 select-none"
      aria-hidden="true"
    >
      {FLAKES.map((f) => (
        <span
          key={f.id}
          className="absolute -top-6 text-white animate-[snowFall_linear_infinite]"
          style={{
            left: f.left,
            fontSize: `${f.size}px`,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}

export function SantaSleighThumb({ className = "w-9 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Sleigh runners */}
      <path d="M4 30 H28 C32 30 34 26 31 24" stroke="#facc15" strokeWidth="2.2" strokeLinecap="round" />
      {/* Sleigh body */}
      <path d="M6 20 H27 L25 27 H8 Z" fill="#dc2626" stroke="#facc15" strokeWidth="1.2" />
      {/* Santa */}
      <circle cx="15" cy="14" r="4.2" fill="#fde68a" />
      <path d="M10.5 13 C11 8 18 8 19.5 13 Z" fill="#dc2626" />
      <circle cx="19.5" cy="9.5" r="1.5" fill="#ffffff" />
      <path d="M12 16 Q15 20 18 16" fill="#ffffff" />
      {/* Reins */}
      <path d="M27 21 L42 19" stroke="#facc15" strokeWidth="1" strokeDasharray="2 1" />
      {/* Reindeer */}
      <ellipse cx="48" cy="22" rx="7" ry="4.5" fill="#92400e" />
      <circle cx="55" cy="17" r="3.5" fill="#92400e" />
      {/* Red nose */}
      <circle cx="58.5" cy="17" r="1.6" fill="#ef4444" />
      {/* Antlers */}
      <path d="M54 14 L52 9 M54 14 L56 9 M53 11 L50 10" stroke="#fbbf24" strokeWidth="1.3" strokeLinecap="round" />
      {/* Legs */}
      <path d="M43 26 L41 31 M52 26 L55 31" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
