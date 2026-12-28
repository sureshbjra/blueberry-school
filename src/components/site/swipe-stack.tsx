"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight, Hand } from "lucide-react";

import { ArtCard } from "@/components/site/art-card";
import { galleryItems, type GalleryItem } from "@/lib/content";
import { asset, srcSet } from "@/lib/utils";

function Face({ item }: { item: GalleryItem }) {
  return item.kind === "photo" ? (
    <img src={asset(item.src)} srcSet={srcSet(item.src)} sizes="320px" alt={item.alt} draggable={false} className="size-full object-cover" />
  ) : (
    <ArtCard item={item} />
  );
}

function TopCard({ item, onSwipe }: { item: GalleryItem; onSwipe: (d: number) => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-14, 14]);
  return (
    <motion.div
      className="absolute inset-0 cursor-grab touch-pan-y overflow-hidden rounded-[2rem] border-[6px] border-white bg-white shadow-2xl shadow-brand-purple/25 active:cursor-grabbing"
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) onSwipe(info.offset.x > 0 ? 1 : -1);
      }}
      variants={{
        enter: { scale: 0.9, y: 20, opacity: 0 },
        center: { scale: 1, y: 0, opacity: 1 },
        exit: (d: number) => ({ x: d * 420, rotate: d * 25, opacity: 0, transition: { duration: 0.35 } }),
      }}
      initial="enter"
      animate="center"
      exit="exit"
      whileTap={{ scale: 1.02 }}
    >
      <Face item={item} />
      {item.kind === "photo" && (
        <span className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/90 px-4 py-2 text-center text-sm font-bold text-brand-ink">{item.alt}</span>
      )}
    </motion.div>
  );
}

export function SwipeStack() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const n = galleryItems.length;
  const at = (k: number) => galleryItems[(index + k) % n];
  const swipe = (d: number) => {
    setDir(d);
    setIndex((i) => (i + 1) % n);
  };
  const back = () => {
    setDir(-1);
    setIndex((i) => (i - 1 + n) % n);
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className="text-center md:text-left">
          <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
            Swipe through <span className="text-brand-pink">our day</span>
          </h2>
          <p className="mt-2 text-brand-ink/70">Drag the card left or right to see the next one.</p>
          <div className="mt-5 hidden items-center gap-3 md:flex">
            <button onClick={back} className="grid size-12 place-items-center rounded-full bg-white text-brand-purple shadow-md transition hover:scale-110 active:scale-90" aria-label="Previous card">
              <ChevronLeft className="size-6" />
            </button>
            <button onClick={() => swipe(1)} className="grid size-12 place-items-center rounded-full bg-brand-purple text-white shadow-md transition hover:scale-110 active:scale-90" aria-label="Next card">
              <ChevronRight className="size-6" />
            </button>
            <span className="text-sm font-bold text-brand-ink/60">
              {index + 1} / {n}
            </span>
          </div>
        </div>

        <div className="relative mx-auto aspect-[4/5] w-full max-w-[320px]">
          {[2, 1].map((k) => (
            <motion.div
              key={`${(index + k) % n}-${k}`}
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden rounded-[2rem] border-[6px] border-white bg-white shadow-lg"
              initial={false}
              animate={{ scale: 1 - k * 0.06, y: k * 18, rotate: k === 1 ? 4 : -5, opacity: 1 - k * 0.2 }}
              transition={{ type: "spring", stiffness: 220, damping: 22 }}
            >
              <Face item={at(k)} />
            </motion.div>
          ))}
          <AnimatePresence custom={dir} initial={false}>
            <TopCard key={index} item={at(0)} onSwipe={swipe} />
          </AnimatePresence>
          <motion.div
            className="pointer-events-none absolute -bottom-12 left-1/2 flex -translate-x-1/2 items-center gap-2 text-sm font-bold text-brand-purple md:hidden"
            animate={{ x: [-10, 10, -10] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          >
            <Hand className="size-5" /> Swipe
          </motion.div>
        </div>
      </div>
    </section>
  );
}
