"use client";

import { motion } from "motion/react";

import type { GalleryItem } from "@/lib/content";
import { cn } from "@/lib/utils";

type Art = Extract<GalleryItem, { kind: "art" }>;

const bubbles = [
  { s: 56, x: "8%", y: "12%", d: 0 },
  { s: 28, x: "78%", y: "18%", d: 0.6 },
  { s: 40, x: "70%", y: "72%", d: 1.2 },
  { s: 18, x: "18%", y: "78%", d: 0.3 },
];

export function ArtCard({ item, big = false, className }: { item: Art; big?: boolean; className?: string }) {
  const Icon = item.icon;
  const light = item.color.includes("amber");
  return (
    <div className={cn("relative isolate flex size-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br p-5 text-center", light ? "text-brand-ink" : "text-white", item.color, className)}>
      {bubbles.map((b, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="absolute -z-10 rounded-full bg-white/25"
          style={{ width: b.s, height: b.s, left: b.x, top: b.y }}
          animate={{ y: [0, -12, 0], scale: [1, 1.12, 1] }}
          transition={{ duration: 3.2, delay: b.d, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <motion.span
        className={cn("grid place-items-center rounded-3xl bg-white/90 shadow-lg", big ? "size-28" : "size-16 sm:size-20")}
        animate={{ y: [0, -6, 0], rotate: [0, -4, 4, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      >
        <Icon className={cn("text-brand-purple", big ? "size-14" : "size-8 sm:size-10")} strokeWidth={2.2} />
      </motion.span>
      <span className={cn("mt-3 font-display font-bold drop-shadow-sm", big ? "text-4xl" : "text-lg sm:text-2xl")}>{item.title}</span>
      <span className={cn("mt-1", light ? "text-brand-ink/80" : "text-white/95", big ? "text-lg" : "text-xs sm:text-sm")}>{item.text}</span>
    </div>
  );
}
