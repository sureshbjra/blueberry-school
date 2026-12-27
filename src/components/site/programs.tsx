"use client";

import { motion } from "motion/react";
import { BookOpen, CheckCircle2, GraduationCap, Shapes, ToyBrick } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { asset } from "@/lib/utils";

const programs = [
  { name: "Playgroup", age: "2 – 3 Years", icon: ToyBrick, color: "from-rose-400 to-orange-300" },
  { name: "Pre-KG", age: "3 – 4 Years", icon: Shapes, color: "from-sky-400 to-emerald-300" },
  { name: "LKG", age: "4 – 5 Years", icon: BookOpen, color: "from-amber-400 to-yellow-300" },
  { name: "UKG", age: "5 – 6 Years", icon: GraduationCap, color: "from-brand-purple to-brand-purple-light" },
];

const reasons = [
  "Child-centric, activity-based curriculum",
  "Qualified & caring faculty",
  "Low teacher–student ratio",
  "Safe, clean and child-friendly environment",
  "Regular parent communication & progress updates",
];

export function ProgramsAndWhy() {
  return (
    <section className="mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-10">
      <div id="programs">
        <Reveal>
          <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">Our Programs</h2>
        </Reveal>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {programs.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -8, rotate: i % 2 ? 1.5 : -1.5 }}
                transition={{ type: "spring", stiffness: 300, damping: 18 }}
                className="flex h-full flex-col items-center rounded-3xl border border-brand-purple/10 bg-white px-3 py-6 text-center shadow-lg shadow-brand-purple/5"
              >
                <span className={`grid size-16 place-items-center rounded-2xl bg-gradient-to-br ${p.color} text-white shadow-md`}>
                  <p.icon className="size-8" strokeWidth={2.2} />
                </span>
                <span className="mt-4 font-display text-xl font-bold text-brand-ink">{p.name}</span>
                <span className="mt-1 text-sm font-medium text-brand-ink/70">({p.age})</span>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>

      <div id="about" className="grid items-center gap-8 sm:grid-cols-[1fr_auto] lg:grid-cols-1 xl:grid-cols-[1fr_auto]">
        <div>
          <Reveal>
            <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              Why Choose <span className="text-brand-pink">Blueberry?</span>
            </h2>
          </Reveal>
          <ul className="mt-6 space-y-3">
            {reasons.map((r, i) => (
              <Reveal key={r} delay={i * 0.08} y={12}>
                <li className="flex items-start gap-3 text-[17px] font-medium text-brand-ink">
                  <CheckCircle2 className="mt-0.5 size-6 shrink-0 fill-brand-purple text-white" />
                  {r}
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
        <Reveal delay={0.2}>
          {/* Photo placeholder cut from the design. Replace with the school's own photo. */}
          <motion.img
            src={asset("/images/playground.jpg")}
            alt="Children playing on the school playground slide"
            whileHover={{ rotate: 0, scale: 1.03 }}
            className="w-full max-w-sm rotate-2 rounded-3xl border-4 border-white object-cover shadow-xl sm:w-72"
          />
        </Reveal>
      </div>
    </section>
  );
}
