"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";

import { asset, srcSet } from "@/lib/utils";

export function PageHero({ title, highlight, text, image }: { title: string; highlight?: string; text: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-purple to-brand-purple-light text-white">
      {image && (
        <>
          <motion.img
            src={asset(image.replace("-1600.webp", "-800.webp"))}
            srcSet={srcSet(image)}
            sizes="100vw"
            alt=""
            aria-hidden
            initial={{ scale: 1.15 }}
            animate={{ scale: 1 }}
            transition={{ duration: 6, ease: "easeOut" }}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-brand-purple/90 via-brand-purple/80 to-brand-pink/60" />
        </>
      )}
      <Bubbles />
      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14">
        <motion.nav
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-1 text-sm font-semibold text-white/75"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-white">Home</Link>
          <ChevronRight className="size-4" />
          <span className="text-white">{highlight ? `${title} ${highlight}` : title}</span>
        </motion.nav>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 font-display text-4xl font-bold sm:text-5xl"
        >
          {title} {highlight && <span className="text-brand-yellow">{highlight}</span>}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-3 max-w-2xl text-base text-white/85 sm:text-lg"
        >
          {text}
        </motion.p>
      </div>
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 block h-8 w-full sm:h-12" aria-hidden="true">
        <path d="M0 30C240 60 480 60 720 30S1200 0 1440 30v30H0z" fill="#faf8ff" />
      </svg>
    </section>
  );
}

function Bubbles() {
  const dots = [
    { c: "bg-brand-yellow", s: "size-4", p: "left-[8%] top-[20%]", d: 0 },
    { c: "bg-brand-pink", s: "size-6", p: "right-[12%] top-[25%]", d: 0.6 },
    { c: "bg-white/40", s: "size-24", p: "-right-6 -top-6", d: 1.2 },
    { c: "bg-white/20", s: "size-16", p: "right-[30%] bottom-[22%]", d: 0.3 },
  ];
  return (
    <div aria-hidden>
      {dots.map((d, i) => (
        <motion.span
          key={i}
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, delay: d.d }}
          className={`absolute rounded-full ${d.c} ${d.s} ${d.p}`}
        />
      ))}
    </div>
  );
}
