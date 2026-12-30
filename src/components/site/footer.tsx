import Link from "next/link";
import { Clock, LogIn, Mail, MapPin, Phone } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { programs } from "@/lib/content";
import { nav, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="bg-brand-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-white/75">
            Admissions are open for Playgroup, Pre-KG, LKG and UKG. Call us to book a school visit.
          </p>
        </div>
        <div>
          <h3 className="font-display text-xl font-bold">Quick Links</h3>
          <ul className="mt-4 grid grid-cols-2 gap-x-2 text-white/80 sm:grid-cols-1">
            {nav.map((n) => (
              <li key={n.label}>
                <Link href={n.href} className="inline-block py-1 hover:text-white">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-xl font-bold">Programs</h3>
          <ul className="mt-4 text-white/80">
            {programs.map((p) => (
              <li key={p.id}>
                <Link href={`/programs/#${p.id}`} className="inline-block py-1 hover:text-white">
                  {p.name} ({p.age})
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-display text-xl font-bold">Contact</h3>
          <ul className="mt-4 space-y-1.5 text-white/80">
            <li className="flex items-center gap-3">
              <Phone className="size-5 shrink-0 text-brand-yellow" />
              <a href={site.phoneHref} className="inline-block py-1 hover:text-white">{site.phone}</a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="size-5 shrink-0 text-brand-yellow" />
              <a href={`mailto:${site.email}`} className="inline-block break-all py-1 hover:text-white">{site.email}</a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-brand-yellow" />
              {site.address || "School address to be added"}
            </li>
            {site.hours && (
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 size-5 shrink-0 text-brand-yellow" />
                {site.hours}
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 pb-24 pt-5 text-center text-sm md:pb-5 text-white/60">
        © {new Date().getFullYear()} {site.name}. All rights reserved.{" "}
        <span aria-hidden="true">·</span>{" "}
        <Link href="/privacy-policy/" className="inline-block py-1 underline-offset-4 hover:text-white hover:underline">
          Privacy Policy
        </Link>
        {/* The dashboard runs only on the school's own server, not on the GitHub Pages copy. */}
        {!process.env.NEXT_PUBLIC_BASE_PATH && (
          <>
            {" "}
            <span aria-hidden="true">·</span>{" "}
            <a href="/admin/login" rel="nofollow" className="inline-flex items-center gap-1 py-1 underline-offset-4 hover:text-white hover:underline">
              <LogIn className="size-3.5" />
              Staff login
            </a>
          </>
        )}
      </div>
    </footer>
  );
}
