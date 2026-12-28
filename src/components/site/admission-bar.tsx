"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { MessageCircle, Phone, Sparkles } from "lucide-react";

import { site, whatsappLink } from "@/lib/site";

// Notice at the very top of every page for the 2026-27 admissions.
export function AdmissionBar() {
  const whatsapp = whatsappLink("Hello Blueberry Kids School, I would like to know about admissions for 2026-27.");
  return (
    <div className="relative z-[51] overflow-hidden bg-gradient-to-r from-brand-pink via-brand-purple to-brand-purple-light text-white">
      <motion.div
        aria-hidden
        className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent"
        animate={{ x: ["0%", "400%"] }}
        transition={{ duration: 3.5, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
      />
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:justify-center sm:gap-4 sm:px-6">
        <Link href="/admissions/" className="flex min-w-0 items-center gap-2 font-display text-[0.95rem] font-bold sm:text-base">
          <motion.span
            animate={{ rotate: [0, 18, -10, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1 }}
            className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-yellow text-brand-ink"
          >
            <Sparkles className="size-4" />
          </motion.span>
          <span className="truncate">
            Admissions Open <span className="text-brand-yellow">2026-27</span>
          </span>
          <span className="hidden font-sans text-sm font-semibold text-white/85 md:inline">
            · Playgroup, Pre-KG, LKG &amp; UKG
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <a
            href={site.phoneHref}
            aria-label={`Call ${site.phone}`}
            className="flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1.5 text-sm font-bold ring-1 ring-white/30 transition hover:bg-white/25"
          >
            <Phone className="size-4" />
            <span className="hidden sm:inline">{site.phone}</span>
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
            className="rounded-full bg-brand-yellow px-3 py-1.5 text-sm font-bold text-brand-ink shadow transition hover:scale-105"
          >
            Apply Now
          </Link>
        </div>
      </div>
    </div>
  );
}
