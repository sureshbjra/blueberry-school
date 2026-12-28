"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Phone, Send, Star } from "lucide-react";

import { site } from "@/lib/site";
import { asset, srcSet } from "@/lib/utils";

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-gradient-to-b from-[#f4f0ff] to-[#faf8ff]">
      {/* Same look on every screen: the photo with the white cloud on top */}
      <div className="relative min-h-[620px] sm:min-h-[600px]">
        <motion.img
          src={asset("/images/school/classroom-teacher-1600.webp")}
          srcSet={srcSet("/images/school/classroom-teacher-1600.webp")}
          sizes="(min-width: 1024px) 78vw, 100vw"
          alt="A teacher working with children at a classroom table"
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="absolute inset-0 h-full w-full object-cover object-[70%_center] lg:left-auto lg:w-[78%] lg:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#f4f0ff]/20 via-transparent to-[#f4f0ff]/60 lg:bg-gradient-to-r lg:from-[#f4f0ff] lg:via-[#f4f0ff]/70 lg:via-30% lg:to-transparent lg:to-50%" />
        <div className="relative mx-auto flex min-h-[620px] max-w-7xl items-center px-5 py-12 sm:min-h-[600px] sm:px-6 lg:py-20">
          <motion.div
            initial={{ opacity: 0, x: -40, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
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
