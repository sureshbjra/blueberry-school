import Link from "next/link";

import { cn } from "@/lib/utils";
import { site } from "@/lib/site";

export function BerryMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-12", className)} aria-hidden="true">
      <path d="M30 12c-2-6 2-10 8-10-1 5-3 8-8 10z" fill="#3fa34d" />
      <path d="M32 13c-4-5-10-5-13-2 4 3 8 4 13 2z" fill="#5cc067" />
      <circle cx="32" cy="38" r="22" fill="#5b2bb5" />
      <circle cx="25" cy="31" r="6" fill="#7a4bd6" opacity=".6" />
      <circle cx="24" cy="36" r="4.2" fill="#fff" />
      <circle cx="40" cy="36" r="4.2" fill="#fff" />
      <circle cx="25" cy="37" r="2" fill="#1f0d47" />
      <circle cx="39" cy="37" r="2" fill="#1f0d47" />
      <path d="M26 45c3 4 9 4 12 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="19" cy="43" r="2.4" fill="#ff7eb6" opacity=".8" />
      <circle cx="45" cy="43" r="2.4" fill="#ff7eb6" opacity=".8" />
    </svg>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label={site.name}>
      <BerryMark className="size-11 sm:size-12" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-xl font-bold sm:text-2xl", light ? "text-white" : "text-brand-purple")}>
          Blueberry
        </span>
        <span className="font-display text-lg font-bold text-brand-pink sm:text-xl">Kids School</span>
        <span className={cn("mt-0.5 text-[10px] font-semibold tracking-wide", light ? "text-white/80" : "text-brand-ink")}>
          {site.tagline}
        </span>
      </span>
    </Link>
  );
}
