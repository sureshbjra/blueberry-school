"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronDown, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";

import { programs } from "@/lib/content";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// The calendar is only downloaded when someone opens it.
const Calendar = dynamic(() => import("@/components/ui/calendar").then((m) => m.Calendar), {
  ssr: false,
  loading: () => <div className="grid h-80 w-72 place-items-center font-bold text-brand-purple">Opening calendar…</div>,
});

// Rough guide only: age on 1 June of the coming school year, using the age bands shown on the site.
const bands = [
  { id: "playgroup", min: 2, max: 3 },
  { id: "pre-kg", min: 3, max: 4 },
  { id: "lkg", min: 4, max: 5 },
  { id: "ukg", min: 5, max: 6 },
];

function schoolYearStart() {
  const now = new Date();
  const y = now.getMonth() >= 5 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(y, 5, 1);
}

export function ClassFinder() {
  const [birth, setBirth] = useState<Date | undefined>();
  const [pickerOpen, setPickerOpen] = useState(false);
  const thisYear = new Date().getFullYear();
  const result = useMemo(() => {
    if (!birth) return null;
    const start = schoolYearStart();
    const years = (start.getTime() - birth.getTime()) / (365.25 * 24 * 3600 * 1000);
    const band = bands.find((b) => years >= b.min && years < b.max);
    return { years: Math.floor(years * 10) / 10, start, program: programs.find((p) => p.id === band?.id) };
  }, [birth]);

  return (
    <div className="rounded-3xl bg-gradient-to-br from-brand-purple to-brand-purple-light p-6 text-white shadow-xl sm:p-8">
      <div className="flex items-center gap-2 font-display text-2xl font-bold">
        <Sparkles className="size-6 text-brand-yellow" /> Which class is right?
      </div>
      <p className="mt-2 text-white/85">Enter your child&apos;s date of birth to see the suggested class.</p>
      <p className="mt-5 text-sm font-bold" id="dob-label">
        Child&apos;s date of birth
      </p>
      <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
        <PopoverTrigger
          aria-labelledby="dob-label"
          className="mt-1.5 flex w-full items-center gap-3 rounded-2xl bg-white px-4 py-3 text-left text-brand-ink outline-none ring-brand-yellow transition focus-visible:ring-4"
        >
          <CalendarDays className="size-5 text-brand-purple" />
          <span className={cn("flex-1", !birth && "text-brand-ink/45")}>
            {birth ? birth.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Pick a date"}
          </span>
          <ChevronDown className={cn("size-5 text-brand-purple transition-transform", pickerOpen && "rotate-180")} />
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto">
          <Calendar
            mode="single"
            selected={birth}
            onSelect={(d) => {
              setBirth(d);
              if (d) setPickerOpen(false);
            }}
            defaultMonth={birth ?? new Date(thisYear - 3, 0)}
            startMonth={new Date(thisYear - 9, 0)}
            endMonth={new Date()}
            disabled={{ after: new Date() }}
          />
        </PopoverContent>
      </Popover>
        {result && (
          <div key={result.program?.id ?? "none"} className="fade-up mt-5 rounded-2xl bg-white p-5 text-brand-ink">
            {result.program ? (
              <>
                <p className="text-sm text-brand-ink/70">
                  Age about {result.years} years on {result.start.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-brand-purple">{result.program.name}</p>
                <p className="text-sm text-brand-ink/70">For age {result.program.age}</p>
                <Link href={`/programs/#${result.program.id}`} className="mt-3 inline-block font-bold text-brand-pink underline-offset-4 hover:underline">
                  See what {result.program.name} children learn
                </Link>
              </>
            ) : (
              <p className="text-brand-ink/80">Our classes are for children aged 2 to 6. Please call us and we&apos;ll guide you.</p>
            )}
            <p className="mt-3 text-xs text-brand-ink/60">This is a rough guide. The school will confirm the class at admission.</p>
          </div>
        )}
    </div>
  );
}
