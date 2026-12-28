"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles } from "lucide-react";
import Link from "next/link";

import { programs } from "@/lib/content";

// Rough guide only: age on 1 June of the coming school year, using the age bands shown on the site.
const bands = [
  { id: "playgroup", min: 2, max: 3 },
  { id: "pre-kg", min: 3, max: 4 },
  { id: "lkg", min: 4, max: 5 },
  { id: "ukg", min: 5, max: 6 },
];

function schoolYearStart() {
  const now = new Date();
  const y = now.getMonth() >= 5 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(y, 5, 1);
}

export function ClassFinder() {
  const [dob, setDob] = useState("");
  const result = useMemo(() => {
    if (!dob) return null;
    const birth = new Date(dob);
    if (Number.isNaN(birth.getTime())) return null;
    const start = schoolYearStart();
    const years = (start.getTime() - birth.getTime()) / (365.25 * 24 * 3600 * 1000);
    const band = bands.find((b) => years >= b.min && years < b.max);
    return { years: Math.floor(years * 10) / 10, start, program: programs.find((p) => p.id === band?.id) };
  }, [dob]);

  return (
    <div className="rounded-3xl bg-gradient-to-br from-brand-purple to-brand-purple-light p-6 text-white shadow-xl sm:p-8">
      <div className="flex items-center gap-2 font-display text-2xl font-bold">
        <Sparkles className="size-6 text-brand-yellow" /> Which class is right?
      </div>
      <p className="mt-2 text-white/85">Enter your child&apos;s date of birth to see the suggested class.</p>
      <label className="mt-5 block text-sm font-bold" htmlFor="dob">
        Child&apos;s date of birth
      </label>
      <input
        id="dob"
        type="date"
        value={dob}
        onChange={(e) => setDob(e.target.value)}
        className="mt-1.5 w-full rounded-xl border-0 bg-white px-4 py-3 text-brand-ink outline-none ring-brand-yellow focus:ring-4"
      />
      <AnimatePresence mode="wait">
        {result && (
          <motion.div key={result.program?.id ?? "none"} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mt-5 rounded-2xl bg-white p-5 text-brand-ink">
            {result.program ? (
              <>
                <p className="text-sm text-brand-ink/70">
                  Age about {result.years} years on {result.start.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-brand-purple">{result.program.name}</p>
                <p className="text-sm text-brand-ink/70">For age {result.program.age}</p>
                <Link href={`/programs/#${result.program.id}`} className="mt-3 inline-block font-bold text-brand-pink underline-offset-4 hover:underline">
                  See what {result.program.name} children learn
                </Link>
              </>
            ) : (
              <p className="text-brand-ink/80">Our classes are for children aged 2 to 6. Please call us and we&apos;ll guide you.</p>
            )}
            <p className="mt-3 text-xs text-brand-ink/60">This is a rough guide. The school will confirm the class at admission.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
