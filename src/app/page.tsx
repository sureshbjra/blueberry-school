import type { Metadata } from "next";

import { pageMeta } from "@/lib/seo";
import { AdmissionCta } from "@/components/site/cta";
import { Features } from "@/components/site/features";
import { Hero } from "@/components/site/hero";
import { ProgramsAndWhy } from "@/components/site/programs";
import { Slider } from "@/components/site/slider";
import { Stats } from "@/components/site/stats";

export const metadata: Metadata = pageMeta({
  title: "Blueberry Kids School, Ammandivilai | Play School & Preschool",
  description: "Looking for a safe, happy play school near Ammandivilai, Colachel or Thuckalay? Blueberry Kids School offers Playgroup, Pre-KG, LKG and UKG for ages 2 to 6, with play-based learning and caring teachers. Admissions open for 2027-2028.",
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
