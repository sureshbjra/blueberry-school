"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { useVisible } from "@/lib/use-visible";
import { asset, cn, srcSet } from "@/lib/utils";

// To use other photos, add them to public/images/school/ and list them here.
const slides = [
  { src: "/images/school/school-entrance-1600.webp", caption: "Welcome to our school", alt: "Children walking hand in hand outside the school building" },
  { src: "/images/school/classroom-teacher-1600.webp", caption: "Learning together in class", alt: "A teacher working with children at the classroom table" },
  { src: "/images/school/playground-seesaw-1600.webp", caption: "Fun in the playground", alt: "Children on the see-saw and slide in the school playground" },
  { src: "/images/school/chess-1600.webp", caption: "Thinking games every week", alt: "Children playing chess in class" },
];

const AUTOPLAY_MS = 5000; // keep in step with .autoplay-bar in globals.css

// Uses the phone's own sideways scrolling, so swiping feels native and never lags.
export function Slider({ title = true }: { title?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const resume = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const visible = useVisible(box);
  const playing = visible && !paused;

  const go = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: ((i + slides.length) % slides.length) * el.clientWidth, behavior: "smooth" });
  };

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => go(index + 1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, playing]);

  useEffect(() => () => clearTimeout(resume.current), []);

  const hold = () => {
    clearTimeout(resume.current);
    setPaused(true);
  };
  const release = () => {
    clearTimeout(resume.current);
    resume.current = setTimeout(() => setPaused(false), 3000);
  };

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
          ref={box}
          className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-brand-lilac shadow-xl shadow-brand-purple/15 sm:aspect-video"
          onPointerEnter={(e) => e.pointerType === "mouse" && hold()}
          onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
          onTouchStart={hold}
          onTouchEnd={release}
          onTouchCancel={release}
          role="group"
          aria-roledescription="carousel"
          aria-label="Life at Blueberry photos"
        >
          <div
            ref={track}
            onScroll={(e) => {
              const el = e.currentTarget;
              const i = Math.round(el.scrollLeft / el.clientWidth);
              if (i !== index) setIndex(i);
            }}
            className="flex size-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {slides.map((s) => (
              <figure key={s.src} className="relative size-full shrink-0 snap-center snap-always">
                <img
                  src={asset(s.src.replace("-1600.webp", "-800.webp"))}
                  srcSet={srcSet(s.src)}
                  sizes="(min-width: 1024px) 976px, 100vw"
                  alt={s.alt}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="size-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-ink/80 to-transparent px-5 pb-12 pt-16 font-display text-lg font-bold text-white sm:px-8 sm:pb-14 sm:text-3xl">
                  {s.caption}
                </figcaption>
              </figure>
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous slide"
            className="absolute left-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-purple shadow-lg transition-[scale] hover:scale-110 active:scale-95 sm:left-3"
          >
            <ChevronLeft className="size-6" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next slide"
            className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-purple shadow-lg transition-[scale] hover:scale-110 active:scale-95 sm:right-3"
          >
            <ChevronRight className="size-6" />
          </button>

          {playing && <div key={index} aria-hidden="true" className="autoplay-bar absolute inset-x-0 top-0 h-1 origin-left bg-brand-yellow" />}
          <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 sm:bottom-3">
            {slides.map((s, i) => (
              <button key={s.src} type="button" onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === index} className="grid h-8 min-w-6 place-items-center px-1">
                <span className={cn("block h-2.5 rounded-full transition-colors duration-300", i === index ? "w-8 bg-brand-yellow" : "w-2.5 bg-white/80")} />
              </button>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
