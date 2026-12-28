import { Reveal } from "@/components/site/reveal";
import { features } from "@/lib/content";

export function Features() {
  return (
    <section className="relative z-10 mx-auto -mt-12 max-w-7xl px-4 sm:px-6">
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 rounded-3xl border border-brand-purple/10 bg-white p-4 shadow-xl shadow-brand-purple/10 sm:grid-cols-3 sm:p-6 lg:grid-cols-6 lg:gap-0 lg:divide-x lg:divide-brand-purple/10 lg:p-5">
        {features.map((f, i) => (
          <Reveal key={f.title} delay={i * 0.06} className="flex items-center gap-2.5 lg:px-4">
            <span className={`grid size-11 shrink-0 place-items-center rounded-2xl sm:size-12 ${f.color}`}>
              <f.icon className="size-5 sm:size-6" strokeWidth={2.4} />
            </span>
            <span className="text-[13px] font-bold leading-snug text-brand-ink sm:text-sm">{f.title}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
