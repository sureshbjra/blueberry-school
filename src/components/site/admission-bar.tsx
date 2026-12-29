"use client";

import Link from "next/link";
import { Fragment } from "react";
import { MessageCircle, Phone, Sparkles, Star } from "lucide-react";

import { site, whatsappLink } from "@/lib/site";

// Moving notice at the very top of every page for the coming admissions.
// The text runs right to left in a seamless loop; it pauses on hover or touch
// and stays still for visitors who ask for reduced motion.
const items = [
  { strong: "Admissions Open", accent: site.year },
  { strong: "Playgroup · Pre-KG · LKG · UKG" },
  { strong: "Call", accent: site.phone },
  { strong: "Book a school visit today" },
];

function Run({ hidden = false }: { hidden?: boolean }) {
  return (
    <div aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-6 pr-6 sm:gap-10 sm:pr-10">
      {items.map((it, i) => (
        <Fragment key={i}>
          <span className="flex items-center gap-2 whitespace-nowrap">
            {i === 0 ? (
              <span className="grid size-6 place-items-center rounded-full bg-brand-yellow text-brand-ink">
                <Sparkles className="size-3.5" />
              </span>
            ) : null}
            <span className="font-display font-bold">{it.strong}</span>
            {it.accent ? <span className="font-display font-bold text-brand-yellow">{it.accent}</span> : null}
          </span>
          <Star className="size-3 shrink-0 fill-brand-yellow text-brand-yellow" />
        </Fragment>
      ))}
    </div>
  );
}

export function AdmissionBar() {
  const whatsapp = whatsappLink(`Hello Blueberry Kids School, I would like to know about admissions for ${site.year}.`);
  return (
    <div className="relative z-[51] bg-gradient-to-r from-brand-pink via-brand-purple to-brand-purple-light text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-2 py-1.5 sm:gap-3 sm:px-6 sm:py-2">
        <Link
          href="/admissions/"
          aria-label={`Admissions open for ${site.year}. See admissions`}
          className="group relative min-w-0 flex-1 overflow-hidden text-sm [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] sm:text-base"
        >
          <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-active:[animation-play-state:paused] motion-reduce:animate-none">
            <Run />
            <Run hidden />
          </div>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href={site.phoneHref}
            aria-label={`Call ${site.phone}`}
            className="grid size-8 place-items-center rounded-full bg-white/15 ring-1 ring-white/30 transition hover:bg-white/25"
          >
            <Phone className="size-4" />
          </a>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp us about admissions"
            className="hidden items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1.5 text-sm font-bold ring-1 ring-white/30 transition hover:bg-white/25 sm:flex"
          >
            <MessageCircle className="size-4" />
            WhatsApp
          </a>
          <Link
            href="/admissions/#enquire"
            className="whitespace-nowrap rounded-full bg-brand-yellow px-3 py-1.5 text-xs font-bold text-brand-ink shadow transition hover:scale-105 sm:text-sm"
          >
            Apply Now
          </Link>
        </div>
      </div>
    </div>
  );
}
