// School details. Items marked "to be added" are placeholders: replace them with the real details.
export const site = {
  name: "Blueberry Kids School",
  tagline: "Learn • Play • Grow",
  phone: "+91 93847 40631",
  phoneHref: "tel:+919384740631",
  whatsapp: "919384740631",
  email: "admission@blueberryschool.in",
  address: "", // to be added
  hours: "", // to be added, e.g. "Mon – Sat, 9:00 AM – 1:00 PM"
  // Town or area for search results, e.g. "Nagercoil". Leave empty until the school confirms it.
  area: "Ammandivilai",
};

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

export const nav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about/" },
  {
    label: "Programs",
    href: "/programs/",
    children: [
      { label: "Playgroup (2 – 3 yrs)", href: "/programs/#playgroup" },
      { label: "Pre-KG (3 – 4 yrs)", href: "/programs/#pre-kg" },
      { label: "LKG (4 – 5 yrs)", href: "/programs/#lkg" },
      { label: "UKG (5 – 6 yrs)", href: "/programs/#ukg" },
    ],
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
