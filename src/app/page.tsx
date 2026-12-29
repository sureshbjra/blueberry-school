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
  description: "Blueberry School (BlueBerry Kids School) in Ammandivilai, near Nagercoil and Colachel: a safe, happy play school with Playgroup, Pre-KG, LKG and UKG for ages 2 to 6. Admissions open for 2027-2028.",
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
