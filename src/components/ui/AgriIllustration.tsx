import React from "react";
import { cn } from "@/lib/utils";

/**
 * Decorative, self-contained SVG scenes inspired by Sri Lankan landscapes
 * (terraced tea hills, paddy fields, sun). Purely visual: aria-hidden and
 * coloured through the portal accent CSS variables so every portal matches.
 */

export function TerraceScene({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 480 160"
      preserveAspectRatio="xMaxYMax slice"
      className={cn("pointer-events-none select-none", className)}
    >
      <defs>
        <linearGradient id="agri-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent-bg)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--accent-bg)" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="agri-hill-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent-solid)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--accent-solid)" stopOpacity="0.08" />
        </linearGradient>
        <linearGradient id="agri-hill-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent-solid)" stopOpacity="0.4" />
          <stop offset="1" stopColor="var(--accent-solid)" stopOpacity="0.16" />
        </linearGradient>
      </defs>
      <rect width="480" height="160" fill="url(#agri-sky)" />
      <g className="agri-sun">
        <circle cx="400" cy="46" r="20" fill="#fbbf24" opacity="0.55" />
        <circle cx="400" cy="46" r="32" fill="#fbbf24" opacity="0.14" />
      </g>
      <g className="agri-cloud" fill="#fff" opacity="0.85">
        <ellipse cx="300" cy="38" rx="26" ry="8" />
        <ellipse cx="318" cy="32" rx="16" ry="8" />
      </g>
      <path d="M0 112 C80 70 150 86 220 96 S360 60 480 78 V160 H0 Z" fill="url(#agri-hill-a)" />
      <path d="M120 160 C190 104 260 100 330 112 S440 96 480 104 V160 Z" fill="url(#agri-hill-b)" />
      <g stroke="var(--accent-solid)" strokeOpacity="0.35" strokeWidth="1.4" fill="none" strokeLinecap="round">
        <path d="M200 132 C260 116 320 118 380 124" />
        <path d="M180 144 C250 128 330 130 420 134" />
        <path d="M230 122 C280 110 330 110 372 114" />
      </g>
      <g className="agri-sway" style={{ transformOrigin: "452px 140px" }}>
        <path d="M452 160 V118" stroke="var(--accent-fg)" strokeOpacity="0.5" strokeWidth="2" />
        <path d="M452 126 C440 118 436 108 438 100 C448 104 454 114 452 126 Z" fill="var(--accent-solid)" fillOpacity="0.55" />
        <path d="M452 134 C464 126 470 116 468 108 C458 112 452 122 452 134 Z" fill="var(--accent-solid)" fillOpacity="0.45" />
      </g>
    </svg>
  );
}

export function SproutIllustration({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 96"
      className={cn("pointer-events-none select-none", className)}
    >
      <ellipse cx="60" cy="84" rx="40" ry="8" fill="var(--accent-bg)" />
      <path d="M34 84 Q60 70 86 84 Z" fill="#a16207" opacity="0.35" />
      <g className="agri-sway" style={{ transformOrigin: "60px 80px" }}>
        <path d="M60 80 V42" stroke="var(--accent-fg)" strokeWidth="3" strokeLinecap="round" />
        <path d="M60 54 C44 52 34 40 34 28 C48 28 60 38 60 54 Z" fill="var(--accent-solid)" opacity="0.85" />
        <path d="M60 46 C74 42 84 30 84 18 C70 20 60 30 60 46 Z" fill="var(--accent-solid)" opacity="0.6" />
      </g>
      <circle cx="96" cy="20" r="4" fill="#fbbf24" opacity="0.6" className="agri-twinkle" />
      <circle cx="22" cy="46" r="2.5" fill="var(--accent-solid)" opacity="0.4" className="agri-twinkle" />
    </svg>
  );
}
