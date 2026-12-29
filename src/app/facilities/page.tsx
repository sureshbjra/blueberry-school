import type { Metadata } from "next";

import { content } from "@/lib/saved";

import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

import { AdmissionCta } from "@/components/site/cta";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { facilities } from "@/lib/content";
import { asset, srcSet } from "@/lib/utils";

export const metadata: Metadata = pageMeta({
  ...content.seo.facilities,
  path: "/facilities/",
});

export default function FacilitiesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("Facilities", "/facilities/")} />
      <PageHero title="Our" highlight="Facilities" text="Everything your child needs to feel safe, happy and ready to learn every day." image="/images/school/playground-seesaw-1600.webp" />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {facilities.map((f, i) => (
            <Reveal
              key={f.title}
              delay={(i % 4) * 0.08}
              className="group rounded-3xl border border-brand-purple/10 bg-white p-6 shadow-sm transition hover:-translate-y-1.5 hover:shadow-xl hover:shadow-brand-purple/10"
            >
              <span className={`grid size-14 place-items-center rounded-2xl transition group-hover:scale-110 ${f.color}`}>
                <f.icon className="size-7" strokeWidth={2.2} />
              </span>
              <h2 className="mt-4 font-display text-xl font-bold text-brand-ink">{f.title}</h2>
              <p className="mt-2 text-brand-ink/75">{f.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-16 sm:px-6 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="absolute -inset-3 -rotate-2 rounded-[2rem] bg-gradient-to-br from-green-200 to-brand-lilac" />
          <img
            src={asset("/images/school/playground-seesaw-1600.webp")}
            srcSet={srcSet("/images/school/playground-seesaw-1600.webp")}
            sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 100vw"
            loading="lazy"
            decoding="async"
            alt="Children playing on the school playground"
            className="relative aspect-[4/3] w-full rounded-[1.75rem] border-4 border-white object-cover shadow-xl"
          />
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
            Safety comes <span className="text-brand-pink">first</span>
          </h2>
          {content.facilities.safety.map((p) => (
            <p key={p} className="mt-4 text-base leading-relaxed text-brand-ink/80 sm:text-lg">{p}</p>
          ))}
        </Reveal>
      </section>

      <AdmissionCta />
    </>
  );
}
