import type { Metadata } from "next";

import { JsonLd } from "@/components/site/json-ld";
import { PageHero } from "@/components/site/page-hero";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy",
  description: `How ${site.name} handles information on this website, including admission enquiries and staff sign-in with Google or Facebook.`,
  path: "/privacy-policy/",
});

// Only what the site and its staff dashboard actually do. Change this page when that changes.
const sections: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "visitors",
    title: "Visiting this website",
    body: (
      <>
        <p>You can read every page of this website without giving us any personal information. We do not use advertising or analytics trackers, and this website sets no cookies on its public pages.</p>
        <p>Like most websites, our web server keeps standard technical logs, such as your device&apos;s IP address, browser type and the pages requested, to keep the site running and secure.</p>
      </>
    ),
  },
  {
    id: "enquiries",
    title: "Admission enquiries",
    body: (
      <>
        <p>The enquiry form on the Admissions and Contact pages does not send anything to this website. When you press <b>Send Enquiry on WhatsApp</b>, it opens WhatsApp with your details filled in, and nothing goes to us until you press Send there yourself.</p>
        <p>If you contact us by WhatsApp, phone or email, we use what you tell us (such as your name, your child&apos;s name and age, and your phone number) only to answer your enquiry about admissions. WhatsApp&apos;s own privacy policy applies to messages sent through WhatsApp.</p>
      </>
    ),
  },
  {
    id: "maps",
    title: "Google Maps",
    body: <p>The Contact page shows a map from Google Maps, and the page also offers a directions link. The map loads from Google when you scroll near it. Google may set its own cookies in the map, and Google&apos;s privacy policy applies to it.</p>,
  },
  {
    id: "staff-sign-in",
    title: "Staff sign-in (Google and Facebook)",
    body: (
      <>
        <p>The school&apos;s staff dashboard is only for people the school has added. Staff can sign in with a username and password, or with <b>Sign in with Google</b> or <b>Continue with Facebook</b>.</p>
        <p>When a staff member signs in with Google or Facebook, we receive only their account&apos;s ID number and email address. We use them only to check that the account belongs to someone the school has added, and to sign them in. We do not receive their password, friends list, posts or photos, and we never post anything to their account.</p>
        <p>The dashboard keeps each staff member&apos;s username, email address, linked Google or Facebook account ID, an encrypted password if they use one, and a log of the changes they make to the website. A sign-in cookie keeps them signed in for up to 12 hours.</p>
        <p>This information is stored on the school&apos;s own server and is not sold or shared with anyone else.</p>
      </>
    ),
  },
  {
    id: "delete-your-data",
    title: "Deleting your data",
    body: (
      <>
        <p>
          You can ask us to delete the information we hold about you at any time. Email{" "}
          <a href={`mailto:${site.email}`} className="font-bold text-brand-purple underline underline-offset-4">{site.email}</a> or call{" "}
          <a href={site.phoneHref} className="font-bold text-brand-purple underline underline-offset-4">{site.phone}</a> and tell us your name and the email address you used.
        </p>
        <p>For staff who signed in with Google or Facebook, we remove their dashboard login together with the linked account ID and email address. Staff can also disconnect Google or Facebook themselves on the <b>My account</b> page of the dashboard, and can remove this website&apos;s access in their Google or Facebook account settings.</p>
      </>
    ),
  },
  {
    id: "contact",
    title: "Questions",
    body: (
      <p>
        If you have a question about this policy, contact {site.name} at{" "}
        <a href={`mailto:${site.email}`} className="font-bold text-brand-purple underline underline-offset-4">{site.email}</a> or{" "}
        <a href={site.phoneHref} className="font-bold text-brand-purple underline underline-offset-4">{site.phone}</a>.
      </p>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("Privacy Policy", "/privacy-policy/")} />
      <PageHero title="Privacy" highlight="Policy" text="How we look after the information you share with us." />
      <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <p className="text-sm font-semibold text-brand-ink/60">Last updated: 30 December 2026</p>
        <p className="mt-4 text-lg text-brand-ink/80">
          This policy explains what information the {site.name} website (blueberryschool.in) collects, and how it is used.
        </p>
        <nav aria-label="On this page" className="mt-8 rounded-3xl border border-brand-purple/10 bg-brand-purple/5 p-5">
          <ul className="grid gap-1 sm:grid-cols-2">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="inline-block py-1 font-semibold text-brand-purple hover:underline">{s.title}</a>
              </li>
            ))}
          </ul>
        </nav>
        {sections.map((s) => (
          <div key={s.id} id={s.id} className="mt-10 scroll-mt-28">
            <h2 className="font-display text-2xl font-bold text-brand-ink">{s.title}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-brand-ink/80">{s.body}</div>
          </div>
        ))}
      </section>
    </>
  );
}
