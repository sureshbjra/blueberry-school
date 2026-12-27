"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Menu, Phone, Send, X } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { nav, site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-purple/10 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((item, i) =>
            item.children ? (
              <div key={item.label} className="group relative">
                <a
                  href={item.href}
                  className="flex items-center gap-1 rounded-full px-3 py-2 text-[15px] font-semibold text-brand-ink transition-colors hover:text-brand-purple"
                >
                  {item.label}
                  <ChevronDown className="size-4 transition-transform group-hover:rotate-180" />
                </a>
                <div className="invisible absolute left-0 top-full w-44 translate-y-2 rounded-xl border border-brand-purple/10 bg-white p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {item.children.map((c) => (
                    <a
                      key={c.label}
                      href={c.href}
                      className="block rounded-lg px-3 py-2 text-sm font-medium text-brand-ink hover:bg-brand-lilac hover:text-brand-purple"
                    >
                      {c.label}
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <a
                key={item.label}
                href={item.href}
                className={cn(
                  "rounded-full px-3 py-2 text-[15px] font-semibold transition-colors",
                  i === 0 ? "bg-brand-purple text-white shadow-md" : "text-brand-ink hover:text-brand-purple"
                )}
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        <div className="hidden items-center gap-3 xl:flex">
          <a
            href={site.phoneHref}
            className="flex items-center gap-2 rounded-full border-2 border-brand-purple/40 px-4 py-2 font-bold text-brand-ink transition-colors hover:border-brand-purple"
          >
            <Phone className="size-4 fill-brand-purple text-brand-purple" />
            {site.phone}
          </a>
          <EnquireButton />
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-full p-2 text-brand-purple lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-7" /> : <Menu className="size-7" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-brand-purple/10 bg-white lg:hidden"
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {nav.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 font-semibold text-brand-ink hover:bg-brand-lilac hover:text-brand-purple"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <a
                  href={site.phoneHref}
                  className="flex items-center justify-center gap-2 rounded-full border-2 border-brand-purple/40 px-4 py-3 font-bold text-brand-ink"
                >
                  <Phone className="size-4 fill-brand-purple text-brand-purple" />
                  {site.phone}
                </a>
                <EnquireButton onClick={() => setOpen(false)} />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function EnquireButton({ onClick }: { onClick?: () => void }) {
  return (
    <motion.a
      href="#admissions"
      onClick={onClick}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      className="flex items-center justify-center gap-2 rounded-full bg-brand-purple px-5 py-3 font-bold text-white shadow-lg shadow-brand-purple/30"
    >
      <Send className="size-4 fill-white" />
      Enquire Now
    </motion.a>
  );
}
