import { Award, BusFront, HeartPulse, ShieldCheck, Sprout, Users } from "lucide-react";

import { Reveal } from "@/components/site/reveal";

const features = [
  { icon: Award, title: "Recognized & Trusted", color: "text-amber-500 bg-amber-100" },
  { icon: Users, title: "Experienced & Caring Teachers", color: "text-brand-purple bg-brand-lilac" },
  { icon: ShieldCheck, title: "Safe & Secure Campus (CCTV)", color: "text-green-600 bg-green-100" },
  { icon: Sprout, title: "Play-based Learning", color: "text-lime-600 bg-lime-100" },
  { icon: BusFront, title: "Safe Transport", color: "text-yellow-600 bg-yellow-100" },
  { icon: HeartPulse, title: "Health & Hygiene", color: "text-rose-500 bg-rose-100" },
];

export function Features() {
  return (
    <section id="facilities" className="relative z-10 mx-auto -mt-14 max-w-7xl px-4 sm:px-6">
      <div className="grid grid-cols-2 gap-2 rounded-3xl border border-brand-purple/10 bg-white p-4 shadow-xl shadow-brand-purple/10 sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-brand-purple/10 lg:p-5">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.08} className="flex items-center gap-3 px-2 py-2 lg:px-4">
            <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${f.color}`}>
              <f.icon className="size-6" strokeWidth={2.4} />
            </span>
            <span className="text-sm font-bold leading-snug text-brand-ink">{f.title}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
