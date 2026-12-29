"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Hand } from "lucide-react";

import { ArtCard } from "@/components/site/art-card";
import { galleryItems, type GalleryItem } from "@/lib/content";
import { useSwipe } from "@/lib/use-swipe";
import { asset, srcSet } from "@/lib/utils";

function Face({ item, still }: { item: GalleryItem; still?: boolean }) {
  return item.kind === "photo" ? (
    <img src={asset(item.src.replace("-1600.webp", "-800.webp"))} srcSet={srcSet(item.src)} sizes="(min-width: 640px) 560px, 480px" alt={still ? "" : item.alt} draggable={false} decoding="async" className="size-full object-cover" />
  ) : (
    <ArtCard item={item} still={still} />
  );
}

export function SwipeStack() {
  const [index, setIndex] = useState(0);
  const n = galleryItems.length;
  const at = (k: number) => galleryItems[(index + k) % n];
  const step = (d: number) => setIndex((i) => (i + d + n) % n);
  const swipe = useSwipe(() => step(1), 0.06);
  const top = at(0);

  return (
    <section className="mx-auto max-w-5xl overflow-x-clip px-4 pt-10 sm:px-6 sm:pt-14">
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div className="text-center md:text-left">
          <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
            Swipe through <span className="text-brand-pink">our day</span>
          </h2>
          <p className="mt-2 text-brand-ink/75">Drag the card left or right to see the next one.</p>
          <div className="mt-5 hidden items-center gap-3 md:flex">
            <button onClick={() => step(-1)} className="grid size-12 place-items-center rounded-full bg-white text-brand-purple shadow-md transition-[scale] hover:scale-110 active:scale-90" aria-label="Previous card">
              <ChevronLeft className="size-6" />
            </button>
            <button onClick={() => step(1)} className="grid size-12 place-items-center rounded-full bg-brand-purple text-white shadow-md transition-[scale] hover:scale-110 active:scale-90" aria-label="Next card">
              <ChevronRight className="size-6" />
            </button>
            <span className="text-sm font-bold text-brand-ink/70">
              {index + 1} / {n}
            </span>
          </div>
        </div>

        <div className="relative mx-auto mb-14 aspect-[4/5] w-[78%] max-w-[320px] md:mb-6 md:w-full">
          {[2, 1].map((k) => (
            <div
              key={k}
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden rounded-[2rem] border-[6px] border-white bg-white shadow-lg"
              style={{ transform: `translateY(${k * 18}px) scale(${1 - k * 0.06}) rotate(${k === 1 ? 4 : -5}deg)`, opacity: 1 - k * 0.2 }}
            >
              <Face item={at(k)} still />
            </div>
          ))}
          <div
            key={index}
            {...swipe}
            className="card-in absolute inset-0 cursor-grab touch-pan-y select-none overflow-hidden rounded-[2rem] border-[6px] border-white bg-white shadow-xl shadow-brand-purple/25 will-change-transform active:cursor-grabbing"
          >
            <Face item={top} />
            {top.kind === "photo" && (
              <span className="absolute bottom-4 left-4 right-4 rounded-2xl bg-white/95 px-4 py-2 text-center text-sm font-bold text-brand-ink">{top.alt}</span>
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-0 -bottom-14 flex justify-center md:hidden">
            <span className="nudge flex items-center gap-2 text-sm font-bold text-brand-purple">
              <Hand className="size-5" /> Swipe
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
