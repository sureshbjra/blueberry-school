import { AdmissionCta } from "@/components/site/cta";
import { Features } from "@/components/site/features";
import { Hero } from "@/components/site/hero";
import { ProgramsAndWhy } from "@/components/site/programs";
import { Slider } from "@/components/site/slider";
import { Stats } from "@/components/site/stats";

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
