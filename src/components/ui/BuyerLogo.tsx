import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Logo badge for a buyer organisation. Uses a logo file when the project
 * owner has supplied one; otherwise a monogram whose colour is derived from
 * the name so each buyer keeps a stable, distinct badge.
 */
/** Logo files supplied by the project owner, matched by a keyword in the company name. */
const BUYER_LOGOS: Array<{ match: string; src: string }> = [
  { match: "cargills", src: "/images/buyers/cargills.png" },
];

function logoFor(name: string): string | null {
  const lower = name.toLowerCase();
  return BUYER_LOGOS.find((l) => lower.includes(l.match))?.src ?? null;
}

const PALETTES = [
  "from-emerald-500 to-teal-600",
  "from-sky-500 to-indigo-600",
  "from-amber-500 to-orange-600",
  "from-violet-500 to-fuchsia-600",
  "from-rose-500 to-red-600",
  "from-lime-500 to-green-600",
];

function initials(name: string): string {
  const words = name
    .replace(/\b(PLC|Ltd|Limited|Pvt|\(Pvt\)|Inc|Co)\b\.?/gi, "")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  return (words[0][0] + (words[1]?.[0] ?? "")).toUpperCase();
}

function paletteFor(name: string): string {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTES[hash % PALETTES.length];
}

export function BuyerLogo({ name, className }: { name: string; className?: string }) {
  const logo = logoFor(name);
  if (logo) {
    return (
      <span
        className={cn(
          "relative flex h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-200",
          className
        )}
      >
        <Image src={logo} alt={name} fill sizes="56px" className="object-contain p-1" />
      </span>
    );
  }
  return (
    <span
      role="img"
      aria-label={name}
      className={cn(
        "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-bold tracking-tight text-white shadow-md ring-2 ring-white",
        paletteFor(name),
        className
      )}
    >
      {initials(name)}
    </span>
  );
}
