import Link from "next/link";
import { Phone, Send } from "lucide-react";

import { KeepYear } from "@/components/site/keep-year";
import { Reveal } from "@/components/site/reveal";
import { site } from "@/lib/site";

export function AdmissionCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 sm:pb-20">
      <Reveal className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-pink to-brand-purple-light px-6 py-10 text-center text-white sm:px-12 sm:py-12 lg:flex lg:items-center lg:justify-between lg:text-left">
        <div>
          <h2 className="font-display text-2xl font-bold sm:text-3xl"><KeepYear>{`Admissions are open for ${site.year}!`}</KeepYear></h2>
          <p className="mt-2 text-white/90">Come and see Blueberry for yourself. Book a school visit today.</p>
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row lg:mt-0">
          <Link
            href="/admissions/#enquire"
            className="flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-brand-purple shadow-lg transition hover:scale-[1.03]"
          >
            <Send className="size-4" /> Enquire Now
          </Link>
          <a
            href={site.phoneHref}
            className="flex items-center justify-center gap-2 rounded-full bg-brand-yellow px-6 py-3 font-bold text-brand-ink shadow-lg transition hover:scale-[1.03]"
          >
            <Phone className="size-4 fill-brand-purple text-brand-purple" /> {site.phone}
          </a>
        </div>
      </Reveal>
    </section>
  );
}
