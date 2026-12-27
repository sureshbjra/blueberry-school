import { Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { Reveal } from "@/components/site/reveal";
import { site } from "@/lib/site";
import { asset } from "@/lib/utils";

export function Gallery() {
  // Placeholder photos cut from the design. Replace with the school's own photos.
  const photos = [
    { src: "/images/hero-kids.jpg", alt: "Children at a classroom table" },
    { src: "/images/playground.jpg", alt: "Children on the playground" },
  ];
  return (
    <section id="gallery" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <Reveal>
        <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">Gallery</h2>
      </Reveal>
      <div className="mt-8 grid gap-4 sm:grid-cols-[2fr_1fr]">
        {photos.map((p, i) => (
          <Reveal key={p.src} delay={i * 0.1}>
            <img src={asset(p.src)} alt={p.alt} className="h-64 w-full rounded-3xl object-cover shadow-lg sm:h-80" />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer id="contact" className="bg-brand-ink text-white">
      <div id="admissions" className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-white/75">
            Admissions are open for Playgroup, Pre-KG, LKG and UKG. Call us to book a school visit.
          </p>
        </div>
        <div>
          <h3 className="font-display text-xl font-bold">Contact</h3>
          <ul className="mt-4 space-y-3 text-white/80">
            <li className="flex items-center gap-3">
              <Phone className="size-5 text-brand-yellow" />
              <a href={site.phoneHref} className="hover:text-white">{site.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="size-5 text-brand-yellow" /> Email address to be added
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="size-5 text-brand-yellow" /> School address to be added
            </li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-xl font-bold">Programs</h3>
          <ul className="mt-4 space-y-2 text-white/80">
            <li>Playgroup (2 – 3 Years)</li>
            <li>Pre-KG (3 – 4 Years)</li>
            <li>LKG (4 – 5 Years)</li>
            <li>UKG (5 – 6 Years)</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-sm text-white/60">
        © {new Date().getFullYear()} {site.name}. All rights reserved.
      </div>
    </footer>
  );
}
