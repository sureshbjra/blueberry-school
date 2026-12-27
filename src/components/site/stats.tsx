"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView } from "motion/react";
import { GraduationCap, HeartHandshake, Phone, Trophy, Users } from "lucide-react";

import { site } from "@/lib/site";

// Figures from the design. Confirm the real numbers with the school.
const stats = [
  { icon: HeartHandshake, value: 10, suffix: "+", label: "Years of Care" },
  { icon: GraduationCap, value: 500, suffix: "+", label: "Happy Learners" },
  { icon: Users, value: 25, suffix: "+", label: "Expert Teachers" },
  { icon: Trophy, value: 100, suffix: "%", label: "Parent Satisfaction" },
];

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.6, ease: "easeOut", onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, to]);
  return (
    <span ref={ref}>
      {n}
      {suffix}
    </span>
  );
}

export function Stats() {
  return (
    <section className="relative mt-6">
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="block h-12 w-full sm:h-16" aria-hidden="true">
        <path d="M0 50C240 0 480 0 720 30s480 50 720 0v50H0z" fill="#5b2bb5" />
      </svg>
      <div className="bg-gradient-to-r from-brand-purple to-brand-purple-light">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:justify-between">
          <div className="grid w-full grid-cols-2 gap-6 md:grid-cols-4 lg:w-auto lg:gap-10">
            {stats.map((s) => (
              <div key={s.label} className="flex items-center gap-3 text-white">
                <s.icon className="size-9 shrink-0 text-white/90" />
                <div>
                  <div className="font-display text-3xl font-bold leading-none">
                    <Counter to={s.value} suffix={s.suffix} />
                  </div>
                  <div className="mt-1 text-sm font-medium text-white/85">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
          <motion.a
            href={site.phoneHref}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            animate={{ boxShadow: ["0 0 0 0 rgba(255,214,0,.6)", "0 0 0 14px rgba(255,214,0,0)"] }}
            transition={{ boxShadow: { duration: 1.8, repeat: Infinity } }}
            className="flex shrink-0 items-center gap-3 rounded-full bg-brand-yellow px-7 py-4 font-display text-xl font-bold text-brand-ink"
          >
            <Phone className="size-6 fill-brand-purple text-brand-purple" />
            Call Now <span className="text-brand-ink">{site.phone}</span>
          </motion.a>
        </div>
      </div>
    </section>
  );
}
