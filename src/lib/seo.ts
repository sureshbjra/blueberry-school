import type { Metadata } from "next";

import { site } from "@/lib/site";

// Public address of the live site (GitHub Pages). Change this when the school gets its own domain.
export const SITE_URL = "https://sureshbjra.github.io/blueberry-school";

export const url = (path = "/") => `${SITE_URL}${path}`;

const shareImage = {
  url: url("/images/school/school-entrance-1600.webp"),
  width: 1600,
  height: 900,
  alt: "Children walking hand in hand outside Blueberry Kids School",
};

export function pageMeta({
  title,
  description,
  path,
  image,
  absolute = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: { url: string; alt: string };
  absolute?: boolean;
}): Metadata {
  const img = image ? { url: url(image.url), width: 1600, height: 900, alt: image.alt } : shareImage;
  const fullTitle = absolute ? title : `${title} | ${site.name}`;
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: url(path) },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: site.name,
      url: url(path),
      title: fullTitle,
      description,
      images: [img],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [img.url] },
  };
}

const phone = site.phone.replace(/\s/g, "");

// schema.org details that search engines read. Only facts the school has confirmed go here.
export function schoolJsonLd() {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["Preschool", "LocalBusiness"],
    "@id": url("/#school"),
    name: site.name,
    alternateName: ["Blueberry School", "Blueberry Play School", "Blueberry Kindergarten"],
    slogan: "Learn, Play and Grow",
    description:
      "Blueberry Kids School is a play school and preschool for children aged 2 to 6, with Playgroup, Pre-KG, LKG and UKG classes and play-based learning.",
    url: url("/"),
    logo: url("/icon-512.png"),
    image: [
      url("/images/school/school-entrance-1600.webp"),
      url("/images/school/classroom-teacher-1600.webp"),
      url("/images/school/playground-seesaw-1600.webp"),
    ],
    telephone: phone,
    email: site.email,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: phone,
      email: site.email,
      contactType: "admissions",
      availableLanguage: ["English", "Tamil"],
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Programs",
      itemListElement: [
        ["Playgroup", "2 – 3 years"],
        ["Pre-KG", "3 – 4 years"],
        ["LKG", "4 – 5 years"],
        ["UKG", "5 – 6 years"],
      ].map(([name, age]) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Course", name: `${name} (${age})`, provider: { "@id": url("/#school") } },
      })),
    },
  };
  if (site.address) data.address = { "@type": "PostalAddress", streetAddress: site.address, addressCountry: "IN" };
  if (site.area) data.areaServed = site.area;
  return data;
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: url("/"),
    inLanguage: "en-IN",
    publisher: { "@id": url("/#school") },
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function breadcrumbJsonLd(name: string, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: url("/") },
      { "@type": "ListItem", position: 2, name, item: url(path) },
    ],
  };
}
