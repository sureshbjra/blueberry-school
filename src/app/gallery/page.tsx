import type { Metadata } from "next";

import { JsonLd } from "@/components/site/json-ld";
import { breadcrumbJsonLd, pageMeta } from "@/lib/seo";

import { AdmissionCta } from "@/components/site/cta";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { SwipeStack } from "@/components/site/swipe-stack";

export const metadata: Metadata = pageMeta({
  title: "School Photo Gallery, Ammandivilai",
  description: "Photos of everyday life at Blueberry School (BlueBerry Kids School), Ammandivilai: classrooms, play time, games and fun with friends.",
  path: "/gallery/",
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
