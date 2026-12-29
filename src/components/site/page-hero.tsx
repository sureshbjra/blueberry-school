import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { KeepYear } from "@/components/site/keep-year";
import { asset, srcSet } from "@/lib/utils";

export function PageHero({ title, highlight, text, image }: { title: string; highlight?: string; text: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-purple to-brand-purple-light text-white">
      {image && (
        <>
          {/* Sits under a strong purple tint, so phones can use a small file */}
          <img
            src={asset(image.replace("-1600.webp", "-800.webp"))}
            srcSet={srcSet(image)}
            sizes="(min-width: 1024px) 75vw, 45vw"
            alt=""
            aria-hidden
            fetchPriority="high"
            decoding="async"
            className="hero-zoom absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/90 via-brand-purple/80 to-brand-pink/60" />
        </>
      )}
      <Bubbles />
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14">
        <nav className="flex flex-wrap items-center gap-1 text-sm font-semibold text-white/90" aria-label="Breadcrumb">
          <Link href="/" className="-my-2 py-2 hover:text-white">Home</Link>
          <ChevronRight className="size-4" />
          <span className="text-white">{highlight ? `${title} ${highlight}` : title}</span>
        </nav>
        <h1 className="rise mt-3 font-display text-4xl font-bold sm:text-5xl">
          {title} {highlight && <span className="inline-block whitespace-nowrap text-brand-yellow">{highlight}</span>}
        </h1>
        <p className="rise mt-3 max-w-2xl text-base text-white/95 sm:text-lg"><KeepYear>{text}</KeepYear></p>
      </div>
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px block h-8 w-full sm:h-12" aria-hidden="true">
        <path d="M0 30C240 60 480 60 720 30S1200 0 1440 30v30H0z" fill="#faf8ff" />
      </svg>
    </section>
  );
}

// On phones the coloured dots sit below the text so they never cover a word.
function Bubbles() {
  const dots = [
    { c: "bg-brand-yellow", s: "size-4", p: "bottom-14 right-[24%] sm:bottom-auto sm:right-[46%] sm:top-[14%]", d: 0 },
    { c: "bg-brand-pink", s: "size-6", p: "bottom-10 right-[8%] sm:bottom-auto sm:right-[12%] sm:top-[25%]", d: 0.6 },
    { c: "bg-white/40", s: "size-24", p: "-right-6 -top-6", d: 1.2 },
    { c: "bg-white/20", s: "size-16", p: "right-[30%] bottom-[22%]", d: 0.3 },
  ];
  return (
    <div aria-hidden>
      {dots.map((d, i) => (
        <span key={i} style={{ animationDelay: `${d.d}s` }} className={`float absolute rounded-full ${d.c} ${d.s} ${d.p}`} />
      ))}
    </div>
  );
}
