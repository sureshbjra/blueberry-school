import {
  Award,
  BookOpen,
  BusFront,
  Camera,
  GraduationCap,
  HeartPulse,
  Music,
  Palette,
  PartyPopper,
  School,
  Shapes,
  ShieldCheck,
  Sprout,
  Sun,
  ToyBrick,
  Trees,
  Users,
} from "lucide-react";

import { content } from "@/lib/saved";

// The words come from src/content/site-content.json (edited in the dashboard).
// Icons and colours are the design, so they stay here.
const programLooks = {
  "playgroup": { icon: ToyBrick, color: "from-rose-400 to-orange-300", soft: "bg-rose-50" },
  "pre-kg": { icon: Shapes, color: "from-sky-400 to-emerald-300", soft: "bg-sky-50" },
  "lkg": { icon: BookOpen, color: "from-amber-400 to-yellow-300", soft: "bg-amber-50" },
  "ukg": { icon: GraduationCap, color: "from-brand-purple to-brand-purple-light", soft: "bg-brand-lilac" },
};
export const programs = content.programs.items.map((p) => ({ ...p, ...programLooks[p.id as keyof typeof programLooks] }));

const featureLooks = [
  { icon: Award, color: "text-amber-500 bg-amber-100" },
  { icon: Users, color: "text-brand-purple bg-brand-lilac" },
  { icon: ShieldCheck, color: "text-green-600 bg-green-100" },
  { icon: Sprout, color: "text-lime-600 bg-lime-100" },
  { icon: BusFront, color: "text-yellow-600 bg-yellow-100" },
  { icon: HeartPulse, color: "text-rose-500 bg-rose-100" },
];
export const features = featureLooks.map((look, i) => ({ ...look, title: content.home.features[i] }));

const facilityLooks = {
  School: { icon: School, color: "text-brand-purple bg-brand-lilac" },
  Trees: { icon: Trees, color: "text-green-600 bg-green-100" },
  ShieldCheck: { icon: ShieldCheck, color: "text-emerald-600 bg-emerald-100" },
  BusFront: { icon: BusFront, color: "text-yellow-600 bg-yellow-100" },
  HeartPulse: { icon: HeartPulse, color: "text-rose-500 bg-rose-100" },
  Palette: { icon: Palette, color: "text-pink-500 bg-pink-100" },
  BookOpen: { icon: BookOpen, color: "text-sky-600 bg-sky-100" },
  Sun: { icon: Sun, color: "text-orange-500 bg-orange-100" },
};
export const facilities = content.facilities.items.map((f) => ({ ...f, ...facilityLooks[f.icon as keyof typeof facilityLooks] }));

export const reasons = content.home.reasons;

export type GalleryItem =
  | { kind: "photo"; src: string; alt: string; tag: string; w: number; h: number }
  | { kind: "art"; title: string; text: string; tag: string; icon: typeof Camera; color: string };

const cardLooks = {
  Palette: { icon: Palette, color: "from-pink-500 via-rose-400 to-orange-300" },
  BookOpen: { icon: BookOpen, color: "from-brand-purple via-violet-500 to-fuchsia-400" },
  Music: { icon: Music, color: "from-amber-400 via-yellow-300 to-lime-300" },
  Trees: { icon: Trees, color: "from-emerald-500 via-green-400 to-teal-300" },
  PartyPopper: { icon: PartyPopper, color: "from-sky-500 via-cyan-400 to-emerald-300" },
};

// Photos and colourful activity cards take turns.
export const galleryItems: GalleryItem[] = [];
const { photos, cards } = content.gallery;
for (let i = 0; i < Math.max(photos.length, cards.length); i++) {
  if (photos[i]) galleryItems.push({ kind: "photo", ...photos[i] });
  if (cards[i]) galleryItems.push({ kind: "art", ...cards[i], ...cardLooks[cards[i].icon as keyof typeof cardLooks] });
}

export const galleryIcon = Camera;
