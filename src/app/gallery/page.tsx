import type { Metadata } from "next";

import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

import { AdmissionCta } from "@/components/site/cta";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { SwipeStack } from "@/components/site/swipe-stack";

export const metadata: Metadata = pageMeta({
  title: "Photo Gallery",
  description: "Photos of everyday life at Blueberry Kids School: classrooms, play time, games and fun with friends.",
  path: "/gallery/", image: { url: "/images/school/chess-1600.webp", alt: "Children playing chess at Blueberry Kids School" },
});

export default function GalleryPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd("Gallery", "/gallery/")} />
      <PageHero title="Photo" highlight="Gallery" text="A peek into happy days at Blueberry: learning, playing and growing together." image="/images/school/chess-1600.webp" />
      <SwipeStack />
      <GalleryGrid />
      <AdmissionCta />
    </>
  );
}
