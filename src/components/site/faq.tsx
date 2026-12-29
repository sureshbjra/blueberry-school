"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { cn } from "@/lib/utils";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={it.q} className={cn("overflow-hidden rounded-2xl border bg-white transition-colors", isOpen ? "border-brand-purple/40 shadow-md" : "border-brand-purple/10")}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              aria-controls={`faq-${i}`}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-lg font-bold text-brand-ink"
            >
              {it.q}
              <span className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-[rotate] duration-300", isOpen ? "rotate-45 bg-brand-purple text-white" : "bg-brand-lilac text-brand-purple")}>
                <Plus className="size-4" />
              </span>
            </button>
            <div id={`faq-${i}`} className={cn("grid transition-[grid-template-rows,opacity,visibility] duration-300 ease-out", isOpen ? "grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0")}>
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-brand-ink/80">{it.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
