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
