import Link from "next/link";

import { asset, cn } from "@/lib/utils";
import { site } from "@/lib/site";

// The school badge. Small files only: the full-size artwork is about 3 MB.
export function LogoBadge({ className }: { className?: string }) {
  const f = (w: number, ext = "webp") => asset(`/images/logo/blueberry-kids-${w}.${ext}`);
  return (
    <picture className="shrink-0">
      <source type="image/webp" srcSet={`${f(64)} 1x, ${f(128)} 2x, ${f(192)} 3x`} />
      <img src={f(128, "png")} alt="" width={64} height={61} decoding="async" className={cn("h-auto w-14", className)} />
    </picture>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5" aria-label={`${site.name} home`}>
      <LogoBadge className="w-[3.25rem] sm:w-16" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-xl font-bold sm:text-2xl", light ? "text-white" : "text-brand-purple")}>
          Blueberry
        </span>
        <span className={cn("font-display text-lg font-bold sm:text-xl", light ? "text-[#ff7eb6]" : "text-brand-pink")}>Kids School</span>
        <span className={cn("mt-0.5 text-[11px] font-semibold tracking-wide", light ? "text-white/80" : "text-brand-ink")}>
          {site.tagline}
        </span>
      </span>
    </Link>
  );
}
