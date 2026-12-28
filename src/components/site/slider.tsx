"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { asset, cn } from "@/lib/utils";

// To use real photos, replace the files in public/images/slider/ with the same names
// (16:9 landscape works best, e.g. 1600 x 900). No code change needed.
const slides = [
  { src: "/images/slider/slide-1.jpg", caption: "Drawing with crayons" },
  { src: "/images/slider/slide-2.jpg", caption: "Reading picture books together" },
  { src: "/images/slider/slide-3.jpg", caption: "Outdoor play time" },
  { src: "/images/slider/slide-4.jpg", caption: "Building with blocks" },
];

const AUTOPLAY_MS = 5000;

export function Slider({ title = true }: { title?: boolean }) {
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);

  const go = useCallback((step: number) => {
    setState(([i]) => [(i + step + slides.length) % slides.length, step]);
  }, []);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, go]);

  const slide = slides[index];

  return (
    <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-6 sm:pb-20">
      {title && (
        <Reveal className="mb-6 text-center sm:mb-8">
          <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
            Life at <span className="text-brand-pink">Blueberry</span>
          </h2>
        </Reveal>
      )}

      <Reveal delay={0.1}>
        <div
          className="relative aspect-[4/3] overflow-hidden rounded-3xl sm:aspect-video bg-brand-lilac shadow-xl shadow-brand-purple/15"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          aria-roledescription="carousel"
        >
          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.img
              key={slide.src}
              src={asset(slide.src)}
              alt={slide.caption}
              custom={dir}
              variants={{
                enter: (d: number) => ({ x: d > 0 ? "100%" : "-100%", opacity: 0.6, scale: 1.05 }),
                center: { x: 0, opacity: 1, scale: 1 },
                exit: (d: number) => ({ x: d > 0 ? "-30%" : "30%", opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60 || info.velocity.x < -400) go(1);
                else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
              }}
              draggable={false}
              className="absolute inset-0 h-full w-full cursor-grab select-none object-cover active:cursor-grabbing"
            />
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-ink/70 to-transparent" />
          <AnimatePresence mode="wait">
            <motion.p
              key={slide.caption}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-none absolute bottom-11 left-5 right-16 font-display text-lg font-bold text-white sm:bottom-14 sm:left-8 sm:text-3xl"
            >
              {slide.caption}
            </motion.p>
          </AnimatePresence>

          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 grid size-10 sm:left-3 sm:size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-brand-purple shadow-lg transition hover:scale-110 hover:bg-white"
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 grid size-10 sm:right-3 sm:size-11 -translate-y-1/2 place-items-center rounded-full bg-white/85 text-brand-purple shadow-lg transition hover:scale-110 hover:bg-white"
          >
            <ChevronRight className="size-6" />
          </button>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2 sm:bottom-5">
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setState([i, i > index ? 1 : -1])}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300",
                  i === index ? "w-8 bg-brand-yellow" : "w-2.5 bg-white/70 hover:bg-white"
                )}
              />
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
