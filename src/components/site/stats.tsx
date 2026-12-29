import { GraduationCap, HeartHandshake, Phone, Trophy, Users } from "lucide-react";

import { Counter } from "@/components/site/counter";
import { site } from "@/lib/site";

// Figures from the design image. Replace with the school's real numbers.
const stats = [
  { icon: HeartHandshake, value: 10, suffix: "+", label: "Years of Care" },
  { icon: GraduationCap, value: 500, suffix: "+", label: "Happy Learners" },
  { icon: Users, value: 25, suffix: "+", label: "Expert Teachers" },
  { icon: Trophy, value: 100, suffix: "%", label: "Parent Satisfaction" },
];

export function Stats() {
  return (
    <section className="relative">
      <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="-mb-px block h-12 w-full sm:h-16" aria-hidden="true">
        <path d="M0 50C240 0 480 0 720 30s480 50 720 0v50H0z" fill="#5b2bb5" />
      </svg>
      <div className="bg-gradient-to-r from-brand-purple to-brand-purple-light">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:justify-between">
          <div className="grid w-full grid-cols-2 gap-6 md:grid-cols-4 lg:w-auto lg:gap-10">
            {stats.map((s) => (
              <div key={s.label} className="flex items-center gap-3 text-white">
                <s.icon className="size-8 shrink-0 text-white/90 sm:size-9" />
                <div>
                  <div className="font-display text-2xl font-bold leading-none sm:text-3xl">
                    <Counter to={s.value} suffix={s.suffix} />
                  </div>
                  <div className="mt-1 text-sm font-medium text-white/85">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
          <a
            href={site.phoneHref}
            className="pulse-ring flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-brand-yellow px-5 py-3.5 font-display text-lg font-bold text-brand-ink sm:w-auto sm:gap-3 sm:px-7 sm:py-4 sm:text-xl"
          >
            <Phone className="size-6 fill-brand-purple text-brand-purple" />
            Call Now <span className="text-brand-ink">{site.phone}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
