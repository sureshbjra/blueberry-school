import type { Metadata } from "next";

import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { CheckCircle2, Send } from "lucide-react";

import { AdmissionCta } from "@/components/site/cta";
import { PageHero } from "@/components/site/page-hero";
import { ProgramCards } from "@/components/site/programs";
import { Reveal } from "@/components/site/reveal";
import { programs } from "@/lib/content";

export const metadata: Metadata = pageMeta({
  title: "Playgroup, Pre-KG, LKG & UKG Programs",
  description: "Preschool programs in Ammandivilai for every age: Playgroup (2 to 3), Pre-KG (3 to 4), LKG (4 to 5) and UKG (5 to 6). See what children learn each year and a typical day at Blueberry.",
  path: "/programs/", image: { url: "/images/school/classroom-teacher-1600.webp", alt: "Children learning with their teacher at Blueberry Kids School" },
});

const day = [
  { time: "Arrival", text: "Warm welcome, free play and settling in" },
  { time: "Circle time", text: "Prayer, rhymes, the day's theme and talking time" },
  { time: "Learning", text: "Language, numbers and concepts through activities" },
  { time: "Snack break", text: "Healthy snack and handwashing habits" },
  { time: "Play & create", text: "Outdoor play, art, craft, music and movement" },
  { time: "Story time", text: "Stories, picture books and a calm goodbye" },
];

export default function ProgramsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("Programs", "/programs/")} />
      <PageHero title="Our" highlight="Programs" text="Age-appropriate programs for children from 2 to 6 years, built around play, care and joyful learning." image="/images/school/classroom-teacher-1600.webp" />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <ProgramCards />
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 pb-16 sm:px-6">
        {programs.map((p, i) => (
          <Reveal key={p.id}>
            <article id={p.id} className={`overflow-hidden rounded-3xl border border-brand-purple/10 ${p.soft} shadow-sm`}>
              <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[auto_1fr_1fr] lg:items-start">
                <span className={`grid size-20 place-items-center rounded-3xl bg-gradient-to-br ${p.color} text-white shadow-lg`}>
                  <p.icon className="size-10" />
                </span>
                <div>
                  <p className="text-sm font-bold uppercase tracking-wider text-brand-purple">Program {i + 1}</p>
                  <h2 className="mt-1 font-display text-3xl font-bold text-brand-ink sm:text-4xl">{p.name}</h2>
                  <p className="mt-1 inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-brand-pink shadow-sm">
                    Age {p.age}
                  </p>
                  <p className="mt-4 text-base leading-relaxed text-brand-ink/80 sm:text-lg">{p.intro}</p>
                  <Link
                    href="/admissions/#enquire"
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-purple px-5 py-2.5 font-bold text-white shadow-md transition hover:scale-[1.03]"
                  >
                    <Send className="size-4" /> Enquire for {p.name}
                  </Link>
                </div>
                <div className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
                  <h3 className="font-display text-xl font-bold text-brand-ink">What your child learns</h3>
                  <ul className="mt-3 space-y-2.5">
                    {p.focus.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-brand-ink/85">
                        <CheckCircle2 className="mt-0.5 size-5 shrink-0 fill-brand-purple text-white" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <Reveal className="text-center">
            <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
              A Day at <span className="text-brand-pink">Blueberry</span>
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-brand-ink/70">
              A simple, happy routine that helps children feel secure. School timings will be shared at the time of admission.
            </p>
          </Reveal>
          <ol className="relative mt-10 space-y-4 before:absolute before:bottom-4 before:left-5 before:top-4 before:w-0.5 before:bg-brand-lilac sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0 sm:before:hidden lg:grid-cols-3">
            {day.map((d, i) => (
              <Reveal key={d.time} delay={i * 0.06}>
                <li className="relative flex items-start gap-4 rounded-2xl border border-brand-purple/10 bg-[#faf8ff] p-4">
                  <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full bg-brand-purple font-display font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold text-brand-ink">{d.time}</h3>
                    <p className="text-sm text-brand-ink/75">{d.text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <div className="pt-14 sm:pt-20">
        <AdmissionCta />
      </div>
    </>
  );
}
