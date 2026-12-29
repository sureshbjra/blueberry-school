import type { Metadata } from "next";

import { content } from "@/lib/saved";

import { pageMeta } from "@/lib/seo";
import { AdmissionCta } from "@/components/site/cta";
import { Features } from "@/components/site/features";
import { Hero } from "@/components/site/hero";
import { ProgramsAndWhy } from "@/components/site/programs";
import { Slider } from "@/components/site/slider";
import { Stats } from "@/components/site/stats";

export const metadata: Metadata = pageMeta({
  ...content.seo.home,
  path: "/", absolute: true,
});

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <ProgramsAndWhy />
      <Slider />
      <AdmissionCta />
      <Stats />
    </>
  );
}
