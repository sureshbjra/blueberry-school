import { content } from "@/lib/saved";

const { school } = content;
const digits = (s: string) => s.replace(/\D/g, "");

// School details. The dashboard edits them (src/content/site-content.json).
export const site = {
  name: "Blueberry Kids School",
  tagline: "Learn • Play • Grow",
  phone: school.phone,
  phoneHref: `tel:+${digits(school.phone)}`,
  whatsapp: digits(school.whatsapp),
  email: school.email,
  address: school.address,
  hours: school.hours,
  year: school.year,
  area: "Ammandivilai",
};

// The school's Google Maps listing. The place ID makes directions go to exactly this school.
export const schoolMap = {
  name: "BlueBerry Kids School",
  area: "Ammandivilai, Tamil Nadu 629204",
  embedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15798.321902564321!2d77.30041623115538!3d8.144118703803358!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b04fb3d3b900d71%3A0x6f6dfb4d9034e719!2sBlueBerry%20Kids%20School!5e0!3m2!1sen!2sin!4v1798572154038!5m2!1sen!2sin",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=BlueBerry%20Kids%20School%2C%20Ammandivilai&destination_place_id=ChIJcQ2QOz37BDsRGec0kE37bW8",
};

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about/" },
  {
    label: "Programs",
    href: "/programs/",
    children: content.programs.items.map((p) => ({ label: `${p.name} (${p.age.replace("Years", "yrs")})`, href: `/programs/#${p.id}` })),
  },
  { label: "Facilities", href: "/facilities/" },
  { label: "Gallery", href: "/gallery/" },
  { label: "Admissions", href: "/admissions/" },
  { label: "Contact", href: "/contact/" },
];

export function isActive(pathname: string, href: string) {
  const p = pathname.replace(/\/+$/, "") || "/";
  const h = href.replace(/\/+$/, "") || "/";
  return h === "/" ? p === "/" : p.startsWith(h);
}

export function whatsappLink(text: string) {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}
