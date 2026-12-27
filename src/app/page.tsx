import { Features } from "@/components/site/features";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { Hero } from "@/components/site/hero";
import { ProgramsAndWhy } from "@/components/site/programs";
import { Slider } from "@/components/site/slider";
import { Stats } from "@/components/site/stats";

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-[#faf8ff]">
        <Hero />
        <Features />
        <ProgramsAndWhy />
        <Slider />
        <Stats />
      </main>
      <Footer />
    </>
  );
}
