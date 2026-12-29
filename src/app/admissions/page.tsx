import type { Metadata } from "next";

import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbJsonLd, faqJsonLd, pageMeta } from "@/lib/seo";
import { ClipboardList, FileCheck2, PhoneCall, School } from "lucide-react";

import { ClassFinder } from "@/components/site/class-finder";
import { EnquiryForm } from "@/components/site/enquiry-form";
import { Faq } from "@/components/site/faq";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/site/reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Admissions Open 2027-2028: Playgroup, Pre-KG, LKG, UKG",
  description: "Admissions are open for 2027-2028 at Blueberry Kids School, Ammandivilai, Kanyakumari. See the 4 easy steps, which class suits your child's age, answers to common questions, and send an enquiry on WhatsApp.",
  path: "/admissions/",
});

const steps = [
  { icon: PhoneCall, title: "Enquire", text: "Fill the enquiry form, WhatsApp us or call the school." },
  { icon: School, title: "Visit", text: "Come and see our classrooms, meet the teachers and ask questions." },
  { icon: ClipboardList, title: "Apply", text: "Collect and fill the admission form at the school office." },
  { icon: FileCheck2, title: "Join", text: "Submit the documents, complete admission and welcome to Blueberry!" },
];

const documents = [
  "Child's birth certificate (copy)",
  "Recent passport-size photos of the child",
  "Parent / guardian ID proof (copy)",
  "Address proof (copy)",
];

const faqs = [
  { q: "What age can my child join?", a: "We take children from 2 to 6 years: Playgroup (2–3), Pre-KG (3–4), LKG (4–5) and UKG (5–6). Use the class finder on this page for a quick guide." },
  { q: "Can we visit the school before joining?", a: "Yes, you are welcome. Please call or WhatsApp us to fix a convenient time." },
  { q: "What are the school timings and fees?", a: "Timings and fees are shared by the school office. Call us or send an enquiry and we will share the details." },
  { q: "Is transport available?", a: "Please ask the school office about transport for your area." },
  { q: "How will I know how my child is doing?", a: "Teachers share regular updates and progress with parents, and you can always speak to the class teacher." },
];

export default function AdmissionsPage() {
  return (
    <>
      <JsonLd data={[faqJsonLd(faqs), breadcrumbJsonLd("Admissions", "/admissions/")]} />
      <PageHero title="Admissions Open" highlight="2027-2028" text="Admissions are now open for the 2027-2028 school year for Playgroup, Pre-KG, LKG and UKG. Give your child a joyful start at Blueberry Kids School." image="/images/school/school-entrance-1600.webp" />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <Reveal className="text-center">
          <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
            4 easy <span className="text-brand-pink">steps</span>
          </h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.1} className="group relative rounded-3xl border border-brand-purple/10 bg-white p-6 shadow-sm transition hover:-translate-y-1.5 hover:shadow-xl hover:shadow-brand-purple/10">
              <span className="absolute right-5 top-4 font-display text-5xl font-bold text-brand-lilac transition group-hover:text-brand-yellow/60">{i + 1}</span>
              <span className="relative grid size-14 place-items-center rounded-2xl bg-brand-purple text-white transition group-hover:rotate-6 group-hover:scale-110">
                <s.icon className="size-7" />
              </span>
              <h3 className="relative mt-4 font-display text-xl font-bold text-brand-ink">{s.title}</h3>
              <p className="relative mt-1 text-brand-ink/75">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 pb-14 sm:px-6 lg:grid-cols-2">
        <Reveal>
          <ClassFinder />
        </Reveal>
        <Reveal delay={0.1} className="rounded-3xl bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-display text-2xl font-bold text-brand-ink">Documents to bring</h2>
          <ul className="mt-4 space-y-3">
            {documents.map((d) => (
              <li key={d} className="flex items-start gap-3 text-brand-ink/85">
                <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-brand-pink" />
                {d}
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-2xl bg-brand-lilac p-4 text-sm text-brand-ink/80">
            The school office will confirm the full list at admission. Questions? Call{" "}
            <a href={site.phoneHref} className="whitespace-nowrap font-bold text-brand-purple">{site.phone}</a>.
          </p>
        </Reveal>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div id="enquire">
            <Reveal>
              <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
                Admission <span className="text-brand-pink">Enquiry</span>
              </h2>
              <p className="mt-2 text-brand-ink/70">Send us your details on WhatsApp and we&apos;ll get back to you.</p>
            </Reveal>
            <div className="mt-6">
              <EnquiryForm />
            </div>
          </div>
          <div>
            <Reveal>
              <h2 className="font-display text-3xl font-bold text-brand-ink sm:text-4xl">
                Parents <span className="text-brand-pink">ask</span>
              </h2>
            </Reveal>
            <div className="mt-6">
              <Faq items={faqs} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
