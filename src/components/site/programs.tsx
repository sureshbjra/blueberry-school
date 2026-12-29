import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { programs, reasons } from "@/lib/content";
import { asset, srcSet } from "@/lib/utils";

export function ProgramCards() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
      {programs.map((p, i) => (
        <Reveal key={p.name} delay={i * 0.08}>
          <Link href={`/programs/#${p.id}`} className="block h-full">
            <div
              className={`transition-[translate,rotate,scale] duration-300 hover:-translate-y-2 active:scale-95 ${i % 2 ? "hover:rotate-[1.5deg]" : "hover:-rotate-[1.5deg]"} flex h-full flex-col items-center rounded-3xl border border-brand-purple/10 bg-white px-3 py-5 text-center shadow-lg shadow-brand-purple/5 sm:py-6`}
            >
              <span className={`grid size-14 place-items-center rounded-2xl bg-gradient-to-br sm:size-16 ${p.color} text-white shadow-md`}>
                <p.icon className="size-7 sm:size-8" strokeWidth={2.2} />
              </span>
              <span className="mt-3 font-display text-lg font-bold text-brand-ink sm:mt-4 sm:text-xl">{p.name}</span>
              <span className="mt-1 text-sm font-medium text-brand-ink/70">({p.age})</span>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export function WhyList() {
  return (
    <ul className="space-y-3">
      {reasons.map((r, i) => (
        <Reveal as="li" key={r} delay={i * 0.06} y={12} className="flex items-start gap-3 text-base font-medium text-brand-ink sm:text-[17px]">
            <CheckCircle2 className="mt-0.5 size-6 shrink-0 fill-brand-purple text-white" />
            {r}
          </Reveal>
      ))}
    </ul>
  );
}

export function ProgramsAndWhy() {
  return (
    <section className="mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-10">
      <div>
        <Reveal className="flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">Our Programs</h2>
          <Link href="/programs/" className="-my-2 flex shrink-0 items-center gap-1 py-2 text-sm font-bold text-brand-purple hover:underline">
            View all <ArrowRight className="size-4" />
          </Link>
        </Reveal>
        <div className="mt-6 sm:mt-8">
          <ProgramCards />
        </div>
      </div>

      <div className="grid items-center gap-8 sm:grid-cols-[1fr_auto] lg:grid-cols-1 xl:grid-cols-[1fr_auto]">
        <div>
          <Reveal>
            <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              Why Choose <span className="text-brand-pink">Blueberry?</span>
            </h2>
          </Reveal>
          <div className="mt-6">
            <WhyList />
          </div>
        </div>
        <Reveal delay={0.2} className="mx-auto w-full max-w-sm sm:w-72">
          <img
            src={asset("/images/school/playground-seesaw-800.webp")}
            srcSet={srcSet("/images/school/playground-seesaw-1600.webp")}
            sizes="(min-width: 640px) 288px, 384px"
            loading="lazy"
            decoding="async"
            alt="Children playing on the see-saw in the school playground"
            className="aspect-[4/3] w-full rotate-2 rounded-3xl border-4 border-white object-cover shadow-xl transition-[rotate,scale] duration-300 hover:rotate-0 hover:scale-[1.03]"
          />
        </Reveal>
      </div>
    </section>
  );
}
