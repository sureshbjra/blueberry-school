import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Blueberry",
    description: "Play school and preschool: Playgroup, Pre-KG, LKG and UKG.",
    start_url: `${base}/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#faf8ff",
    theme_color: "#5b2bb5",
    icons: [
      { src: `${base}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { src: `${base}/icon-512.png`, sizes: "512x512", type: "image/png" },
      { src: `${base}/icon-maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
