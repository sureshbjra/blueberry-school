import { Fragment } from "react";
import type { Metadata } from "next";

import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { EnquiryForm } from "@/components/site/enquiry-form";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { SchoolMap } from "@/components/site/school-map";
import { site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Contact Us & Book a School Visit in Ammandivilai",
  description: "Call or WhatsApp Blueberry Kids School, Ammandivilai, on +91 93847 40631, or email admission@blueberryschool.in, to ask about admissions or book a school visit.",
  path: "/contact/",
});

export default function ContactPage() {
  const cards = [
    { icon: Phone, title: "Call us", value: site.phone, href: site.phoneHref, color: "bg-brand-purple" },
    { icon: MessageCircle, title: "WhatsApp", value: site.phone, href: whatsappLink("Hello Blueberry Kids School, I'd like to know more."), color: "bg-green-500", external: true },
    { icon: Mail, title: "Email", value: site.email, href: `mailto:${site.email}`, color: "bg-brand-pink" },
  ];
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("Contact", "/contact/")} />
      <PageHero title="Contact" highlight="Us" text="We'd love to hear from you. Call, WhatsApp or email us anytime." image="/images/school/school-entrance-1600.webp" />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.1}>
              <a
                href={c.href}
                target={c.external ? "_blank" : undefined}
                rel={c.external ? "noopener noreferrer" : undefined}
                className="group flex items-center gap-3 rounded-3xl sm:gap-4 border border-brand-purple/10 bg-white p-5 shadow-sm sm:p-6 transition hover:-translate-y-1.5 hover:shadow-xl hover:shadow-brand-purple/10 active:scale-[0.98]"
              >
                <span className={`grid size-12 shrink-0 place-items-center sm:size-14 rounded-2xl text-white transition group-hover:scale-110 group-hover:rotate-6 ${c.color}`}>
                  <c.icon className="size-7" />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-xl font-bold text-brand-ink">{c.title}</span>
                  <span className="block break-words text-brand-ink/75">
                    {/* On the narrowest phones a long email wraps after the @, not mid-word. */}
                    {c.value.split("@").map((part, n) => (n ? <Fragment key={part}>@<wbr />{part}</Fragment> : part))}
                  </span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div>
            <Reveal>
              <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
                Send an <span className="text-brand-pink">enquiry</span>
              </h2>
            </Reveal>
            <div className="mt-6">
              <EnquiryForm />
            </div>
          </div>
          <Reveal delay={0.1} className="space-y-5">
            <div className="rounded-3xl bg-brand-lilac p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <MapPin className="mt-1 size-7 shrink-0 text-brand-purple" />
                <div>
                  <h3 className="font-display text-xl font-bold text-brand-ink">Visit us</h3>
                  <p className="mt-1 text-brand-ink/80">{site.address || "School address will be added soon. Call us for directions."}</p>
                </div>
              </div>
              <div className="mt-5 flex items-start gap-4">
                <Clock className="mt-1 size-7 shrink-0 text-brand-purple" />
                <div>
                  <h3 className="font-display text-xl font-bold text-brand-ink">Office hours</h3>
                  <p className="mt-1 text-brand-ink/80">{site.hours || "Please call to check office timings."}</p>
                </div>
              </div>
            </div>
            <SchoolMap />
          </Reveal>
        </div>
      </section>
    </>
  );
}
