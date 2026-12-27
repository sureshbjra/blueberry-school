// Placeholder details taken from the design. Replace with the school's real details.
export const site = {
  name: "Blueberry Kids School",
  tagline: "Learn • Play • Grow",
  phone: "+91 98765 43210",
  phoneHref: "tel:+919876543210",
};

export const nav = [
  { label: "Home", href: "#home" },
  { label: "About Us", href: "#about" },
  {
    label: "Programs",
    href: "#programs",
    children: [
      { label: "Playgroup", href: "#programs" },
      { label: "Pre-KG", href: "#programs" },
      { label: "LKG", href: "#programs" },
      { label: "UKG", href: "#programs" },
    ],
  },
  { label: "Facilities", href: "#facilities" },
  { label: "Gallery", href: "#gallery" },
  { label: "Admissions", href: "#admissions" },
  { label: "Contact", href: "#contact" },
];
