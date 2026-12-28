import type { Metadata } from "next";

import { site } from "@/lib/site";

// Public address of the live site (GitHub Pages). Change this when the school gets its own domain.
export const SITE_URL = "https://sureshbjra.github.io/blueberry-school";

export const url = (path = "/") => `${SITE_URL}${path}`;

// Places near the school, used only in search details (meta tags and structured data), never as page text.
export const nearbyPlaces = [
  "Ammandivilai",
  "Vellimalai",
  "Kalpadi",
  "Kadiapattinam",
  "Manavalakurichi",
  "Mandaikadu",
  "Colachel",
  "Muttom",
  "Eraniel",
  "Thuckalay",
  "Padmanabhapuram",
  "Nagercoil",
];

const kinds = ["play school", "preschool", "kindergarten", "nursery school", "LKG UKG admission"];

export const searchKeywords = [
  ...nearbyPlaces.flatMap((place) => kinds.map((k) => `${k} in ${place}`)),
  "play school in Kanyakumari district",
  "preschool in Kalkulam taluk",
  "best play school near me",
];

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
      "Blueberry Kids School is a play school and preschool in Ammandivilai, Kanyakumari, for children aged 2 to 6, with Playgroup, Pre-KG, LKG and UKG classes and play-based learning.",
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
  data.address = {
    "@type": "PostalAddress",
    ...(site.address ? { streetAddress: site.address } : {}),
    addressLocality: "Ammandivilai",
    addressRegion: "Tamil Nadu",
    postalCode: "629204",
    addressCountry: "IN",
  };
  data.areaServed = [
    ...nearbyPlaces.map((name) => ({ "@type": "Place", name: `${name}, Kanyakumari` })),
    { "@type": "AdministrativeArea", name: "Kanyakumari district, Tamil Nadu" },
  ];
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
