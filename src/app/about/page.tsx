import type { Metadata } from "next";

import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { BookHeart, Eye, HeartHandshake, Lightbulb, Smile, Sprout, Target } from "lucide-react";

import { AdmissionCta } from "@/components/site/cta";
import { PageHero } from "@/components/site/page-hero";
import { WhyList } from "@/components/site/programs";
import { Reveal } from "@/components/site/reveal";
import { asset, srcSet } from "@/lib/utils";

export const metadata: Metadata = pageMeta({
  title: "About Our Play School",
  description: "Meet Blueberry Kids School in Ammandivilai, Kanyakumari: our mission, our caring teachers and the play-based way we help children aged 2 to 6 learn, play and grow with confidence.",
  path: "/about/", image: { url: "/images/school/classroom-teacher-1600.webp", alt: "A teacher with children in a Blueberry classroom" },
});

const pillars = [
  { icon: Lightbulb, title: "Learn", text: "Activity-based lessons that build language, numbers and thinking skills step by step.", color: "from-brand-purple to-brand-purple-light" },
  { icon: Smile, title: "Play", text: "Games, music, art and outdoor play, because children learn best when they are having fun.", color: "from-brand-pink to-rose-400" },
  { icon: Sprout, title: "Grow", text: "Confidence, kindness, good habits and independence that stay with them for life.", color: "from-emerald-500 to-lime-400" },
];

const values = [
  { icon: HeartHandshake, title: "Care", text: "Every child is known, loved and looked after." },
  { icon: BookHeart, title: "Joy of learning", text: "Curiosity first, so learning never feels like a burden." },
  { icon: Smile, title: "Respect", text: "Children learn to share, listen and be kind to others." },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("About", "/about/")} />
      <PageHero title="About" highlight="Us" text="A joyful and safe learning space where little ones learn, play and grow with care." image="/images/school/classroom-teacher-1600.webp" />

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
            Welcome to <span className="text-brand-pink">Blueberry</span>
          </h2>
          <div className="mt-5 space-y-4 text-base leading-relaxed text-brand-ink/80 sm:text-lg">
            <p>
              Blueberry Kids School is a preschool for children aged 2 to 6 years. We believe the early years are the
              most important years of learning, and every child deserves a happy, safe and loving start.
            </p>
            <p>
              Our classrooms are full of colour, stories, songs and hands-on activities. Children learn by doing:
              they explore, ask questions, make friends and discover what they love.
            </p>
            <p>
              We work closely with parents, sharing regular updates so you always know how your child is growing.
            </p>
          </div>
        </Reveal>
        <Reveal delay={0.15} className="relative">
          <div className="absolute -inset-3 rotate-2 rounded-[2rem] bg-gradient-to-br from-brand-yellow/40 to-brand-pink/30" />
          <img
            src={asset("/images/school/school-entrance-1600.webp")}
            srcSet={srcSet("/images/school/school-entrance-1600.webp")}
            sizes="(min-width: 1024px) 50vw, 100vw"
            alt="Children walking outside the Blueberry Kids School building"
            className="relative aspect-video w-full rounded-[1.75rem] border-4 border-white object-cover shadow-xl"
          />
        </Reveal>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal className="text-center">
            <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">Learn • Play • Grow</h2>
            <p className="mx-auto mt-3 max-w-2xl text-brand-ink/70">The three ideas behind everything we do.</p>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.1} className="rounded-3xl border border-brand-purple/10 bg-[#faf8ff] p-7 text-center shadow-sm">
                <span className={`mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-to-br ${p.color} text-white shadow-md`}>
                  <p.icon className="size-8" />
                </span>
                <h3 className="mt-4 font-display text-2xl font-bold text-brand-ink">{p.title}</h3>
                <p className="mt-2 text-brand-ink/75">{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2">
        <Reveal className="rounded-3xl bg-brand-lilac p-7 sm:p-9">
          <Target className="size-10 text-brand-purple" />
          <h3 className="mt-4 font-display text-2xl font-bold text-brand-ink">Our Mission</h3>
          <p className="mt-2 text-brand-ink/80">
            To give every child a joyful, safe and caring start to school life, building strong foundations in
            learning, good habits and confidence through play-based teaching.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="rounded-3xl bg-pink-50 p-7 sm:p-9">
          <Eye className="size-10 text-brand-pink" />
          <h3 className="mt-4 font-display text-2xl font-bold text-brand-ink">Our Vision</h3>
          <p className="mt-2 text-brand-ink/80">
            To raise happy, curious and kind children who love learning and are ready for the world beyond the
            classroom.
          </p>
        </Reveal>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-16 sm:px-6 lg:grid-cols-2">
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
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08} className="flex items-start gap-4 rounded-2xl border border-brand-purple/10 bg-white p-5 shadow-sm">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-lilac text-brand-purple">
                <v.icon className="size-6" />
              </span>
              <div>
                <h3 className="font-display text-xl font-bold text-brand-ink">{v.title}</h3>
                <p className="text-brand-ink/75">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <AdmissionCta />
    </>
  );
}
