"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Phone, Send, Star } from "lucide-react";

import { site } from "@/lib/site";
import { asset, srcSet } from "@/lib/utils";

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-gradient-to-b from-[#f4f0ff] to-[#faf8ff]">
      {/* Phones: the full photo on top and the white cloud overlapping its lower edge.
          Laptops: the photo on the right with the cloud on top of it. */}
      <div className="relative lg:min-h-[600px]">
        <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[78%]">
          <HeroPhotos />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#f4f0ff] to-transparent lg:hidden" />
        </div>
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#f4f0ff] via-[#f4f0ff]/70 via-30% to-transparent to-50% lg:block" />
        <div className="relative mx-auto -mt-14 flex max-w-7xl items-center px-5 pb-14 sm:-mt-24 sm:px-6 lg:mt-0 lg:min-h-[600px] lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-[26rem] sm:max-w-lg lg:mx-0"
          >
            <Cloud />
            <div className="relative px-7 py-10 text-center sm:px-12 sm:py-14 lg:text-left">
              <motion.span
                aria-hidden
                animate={{ rotate: [0, 15, 0], scale: [1, 1.15, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute right-8 top-6 text-brand-yellow sm:right-16 sm:top-10"
              >
                <Star className="size-5 fill-brand-yellow sm:size-6" />
              </motion.span>
              <HeroText />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function HeroText() {
  return (
    <>
      <p className="font-display text-xl font-semibold text-brand-purple-light sm:text-2xl lg:text-3xl">Welcome to</p>
      <h1 className="mt-1 font-display text-[2.4rem] font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
        <span className="text-brand-purple">Blueberry</span>
        <br />
        <span className="text-brand-pink">Kids School</span>
      </h1>
      <p className="mt-4 text-base font-medium text-brand-ink sm:text-lg lg:mt-5 lg:text-xl">
        A joyful and safe learning space for your child to{" "}
        <span className="font-bold text-brand-purple">Learn</span>,{" "}
        <span className="font-bold text-brand-purple">Play</span> and{" "}
        <span className="font-bold text-brand-purple">Grow</span>.
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
        <Link
          href="/admissions/#enquire"
          className="flex items-center justify-center gap-2 rounded-full bg-brand-purple px-6 py-3 font-bold text-white shadow-lg shadow-brand-purple/30 transition hover:scale-[1.03]"
        >
          <Send className="size-4 fill-white" /> Admission Enquiry
        </Link>
        <a
          href={site.phoneHref}
          className="flex items-center justify-center gap-2 rounded-full border-2 border-brand-purple/30 bg-white px-6 py-3 font-bold text-brand-ink transition hover:border-brand-purple"
        >
          <Phone className="size-4 fill-brand-purple text-brand-purple" /> Call Us
        </a>
      </div>
    </>
  );
}

function Cloud() {
  return (
    <svg
      viewBox="0 0 500 380"
      preserveAspectRatio="none"
      className="absolute -inset-x-3 -inset-y-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] sm:-inset-x-6 sm:-inset-y-4 sm:h-[calc(100%+2rem)] sm:w-[calc(100%+3rem)] drop-shadow-[0_20px_40px_rgba(91,43,181,0.18)]"
      aria-hidden="true"
    >
      <path
        fill="white"
        fillOpacity="0.95"
        d="M90 60c20-45 85-55 120-25 30-35 105-30 125 15 50-10 95 25 90 75 45 20 55 80 25 115 20 45-15 100-70 95-25 40-95 50-130 15-40 30-110 25-135-20-55 5-95-45-75-95-40-30-30-100 25-115 5-25 20-50 45-60z"
      />
    </svg>
  );
}

const heroPhotos = [
  { src: "/images/school/classroom-teacher-1600.webp", alt: "A teacher working with children at a classroom table" },
  { src: "/images/school/playground-seesaw-1600.webp", alt: "Children playing on the see-saw in the school playground" },
  { src: "/images/school/school-entrance-1600.webp", alt: "Children walking hand in hand outside the school building" },
  { src: "/images/school/chess-1600.webp", alt: "Children playing chess in the classroom" },
];

// The 4 school photos take turns in the banner, changing every 2 seconds.
// It pauses while a finger or mouse is on the photo, and stays still for people who turn off motion.
function HeroPhotos() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % heroPhotos.length), 2000);
    return () => clearInterval(timer);
  }, [paused, reduce]);

  const photo = heroPhotos[index];

  return (
    <div
      className="absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      {/* Load every photo once so each change is instant */}
      <div aria-hidden className="hidden">
        {heroPhotos.map((p) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.src} src={asset(p.src)} srcSet={srcSet(p.src)} sizes="(min-width: 1024px) 78vw, 100vw" alt="" />
        ))}
      </div>
      <AnimatePresence initial={false}>
        <motion.img
          key={photo.src}
          src={asset(photo.src)}
          srcSet={srcSet(photo.src)}
          sizes="(min-width: 1024px) 78vw, 100vw"
          alt={photo.alt}
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 0.7 }, scale: { duration: 2.2, ease: "easeOut" } }}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      </AnimatePresence>
      <div className="absolute bottom-16 right-4 z-10 flex gap-1.5 sm:bottom-28 lg:bottom-6 lg:right-6">
        {heroPhotos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            aria-label={`Show photo ${i + 1}`}
            onClick={() => setIndex(i)}
            className={`h-2.5 rounded-full shadow transition-all ${i === index ? "w-7 bg-brand-yellow" : "w-2.5 bg-white/80 hover:bg-white"}`}
          />
        ))}
      </div>
    </div>
  );
}
