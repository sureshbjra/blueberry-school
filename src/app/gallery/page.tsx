import type { Metadata } from "next";

import { AdmissionCta } from "@/components/site/cta";
import { GalleryGrid } from "@/components/site/gallery-grid";
import { PageHero } from "@/components/site/page-hero";
import { Slider } from "@/components/site/slider";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos of everyday life at Blueberry Kids School: classrooms, play time, friends and fun.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero title="Photo" highlight="Gallery" text="A peek into happy days at Blueberry: learning, playing and growing together." />
      <div className="pt-12 sm:pt-16">
        <Slider title={false} />
      </div>
      <GalleryGrid />
      <AdmissionCta />
    </>
  );
}
