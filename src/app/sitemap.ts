import type { MetadataRoute } from "next";

import { url } from "@/lib/seo";

export const dynamic = "force-static";

const pages: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/admissions/", priority: 0.9 },
  { path: "/programs/", priority: 0.9 },
  { path: "/contact/", priority: 0.8 },
  { path: "/about/", priority: 0.7 },
  { path: "/facilities/", priority: 0.7 },
  { path: "/gallery/", priority: 0.6 },
  { path: "/privacy-policy/", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return pages.map((p) => ({ url: url(p.path), lastModified: now, changeFrequency: "monthly", priority: p.priority }));
}
