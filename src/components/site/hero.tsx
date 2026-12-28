"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Phone, Send, Star } from "lucide-react";

import { site } from "@/lib/site";
import { asset, srcSet } from "@/lib/utils";

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-gradient-to-b from-[#f4f0ff] to-[#faf8ff]">
      {/* Phones and tablets: text first, then the photo */}
      <div className="px-4 pb-20 pt-8 sm:px-6 lg:hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-xl text-center"
        >
          <HeroText />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="relative mx-auto mt-8 max-w-xl"
        >
          <div className="absolute -inset-2 -rotate-2 rounded-[2rem] bg-gradient-to-br from-brand-pink/30 to-brand-purple/30" />
          <img
            src={asset("/images/school/classroom-teacher-800.webp")}
            srcSet={srcSet("/images/school/classroom-teacher-1600.webp")}
            sizes="(min-width: 640px) 576px, 100vw"
            alt="A teacher working with children at a classroom table"
            className="relative aspect-[16/10] w-full rounded-[1.75rem] border-4 border-white object-cover object-center shadow-xl"
          />
        </motion.div>
      </div>

      {/* Laptops and desktops: photo with the cloud on top */}
      <div className="relative hidden min-h-[600px] lg:block">
        <motion.img
          src={asset("/images/school/classroom-teacher-1600.webp")}
          alt="A teacher working with children at a classroom table"
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="absolute inset-y-0 right-0 h-full w-[78%] object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#f4f0ff] via-[#f4f0ff]/70 via-30% to-transparent to-50%" />
        <div className="relative mx-auto flex max-w-7xl items-center px-6 py-20">
          <motion.div
            initial={{ opacity: 0, x: -40, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg"
          >
            <Cloud />
            <div className="relative px-12 py-14">
              <motion.span
                aria-hidden
                animate={{ rotate: [0, 15, 0], scale: [1, 1.15, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute right-16 top-10 text-brand-yellow"
              >
                <Star className="size-6 fill-brand-yellow" />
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
      <h1 className="mt-1 font-display text-[2.6rem] font-bold leading-[1.05] sm:text-5xl lg:text-6xl">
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
      className="absolute -inset-x-6 -inset-y-4 h-[calc(100%+2rem)] w-[calc(100%+3rem)] drop-shadow-[0_20px_40px_rgba(91,43,181,0.18)]"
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
