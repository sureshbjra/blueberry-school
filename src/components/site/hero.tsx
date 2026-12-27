"use client";

import { motion } from "motion/react";
import { Star } from "lucide-react";

import { asset } from "@/lib/utils";

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden">
      <div className="relative min-h-[560px] lg:min-h-[600px]">
        {/* Photo placeholder cut from the design. Replace with the school's own photo. */}
        <motion.img
          src={asset("/images/hero-kids.jpg")}
          alt="Smiling children in Blueberry Kids School uniforms at a classroom table"
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="absolute inset-0 h-full w-full object-cover object-[70%_center] lg:left-[22%] lg:w-[78%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-white/10 to-transparent lg:bg-gradient-to-r lg:from-[#f4f0ff] lg:via-[#f4f0ff]/70 lg:via-30% lg:to-transparent lg:to-55%" />

        <div className="relative mx-auto flex max-w-7xl items-end px-4 pb-24 pt-64 sm:px-6 lg:items-center lg:py-20">
          <motion.div
            initial={{ opacity: 0, x: -40, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg"
          >
            <Cloud />
            <div className="relative px-8 py-12 sm:px-12 sm:py-14">
              <motion.span
                aria-hidden
                animate={{ rotate: [0, 15, 0], scale: [1, 1.15, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute right-16 top-10 text-brand-yellow"
              >
                <Star className="size-6 fill-brand-yellow" />
              </motion.span>
              <p className="font-display text-2xl font-semibold text-brand-purple-light sm:text-3xl">Welcome to</p>
              <h1 className="mt-1 font-display text-5xl font-bold leading-[1.05] sm:text-6xl">
                <span className="text-brand-purple">Blueberry</span>
                <br />
                <span className="text-brand-pink">Kids School</span>
              </h1>
              <p className="mt-5 text-lg font-medium text-brand-ink sm:text-xl">
                A joyful and safe learning space for your child to{" "}
                <span className="font-bold text-brand-purple">Learn</span>,{" "}
                <span className="font-bold text-brand-purple">Play</span> and{" "}
                <span className="font-bold text-brand-purple">Grow</span>.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Cloud() {
  return (
    <svg
      viewBox="0 0 500 380"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full drop-shadow-[0_20px_40px_rgba(91,43,181,0.18)]"
      aria-hidden="true"
    >
      <path
        fill="white"
        fillOpacity="0.94"
        d="M90 60c20-45 85-55 120-25 30-35 105-30 125 15 50-10 95 25 90 75 45 20 55 80 25 115 20 45-15 100-70 95-25 40-95 50-130 15-40 30-110 25-135-20-55 5-95-45-75-95-40-30-30-100 25-115 5-25 20-50 45-60z"
      />
    </svg>
  );
}
