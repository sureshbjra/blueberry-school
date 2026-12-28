"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Menu, Phone, Send, X } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { isActive, nav, site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);
  const [progOpen, setProgOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile menu whenever the page changes, and lock scrolling while it is open.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-purple/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 sm:py-3">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            const cls = cn(
              "flex items-center gap-1 rounded-full px-3 py-2 text-[15px] font-semibold transition-colors",
              active ? "bg-brand-purple text-white shadow-md" : "text-brand-ink hover:text-brand-purple"
            );
            return item.children ? (
              <div key={item.label} className="group relative">
                <Link href={item.href} className={cls}>
                  {item.label}
                  <ChevronDown className="size-4 transition-transform group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute left-0 top-full w-52 translate-y-2 pt-2 opacity-0 transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="rounded-xl border border-brand-purple/10 bg-white p-2 shadow-xl">
                    {item.children.map((c) => (
                      <Link
                        key={c.label}
                        href={c.href}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-brand-ink hover:bg-brand-lilac hover:text-brand-purple"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link key={item.label} href={item.href} className={cls}>
                {item.label}
              </Link>
            );
          })}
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

        <div className="flex items-center gap-1 lg:hidden">
          <a
            href={site.phoneHref}
            aria-label={`Call ${site.phone}`}
            className="grid size-11 place-items-center rounded-full bg-brand-lilac text-brand-purple"
          >
            <Phone className="size-5 fill-brand-purple" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 place-items-center rounded-full text-brand-purple"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="size-7" /> : <Menu className="size-7" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full h-[calc(100dvh-100%)] overflow-y-auto border-t border-brand-purple/10 bg-white lg:hidden"
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {nav.map((item) => {
                const active = isActive(pathname, item.href);
                const cls = cn(
                  "flex items-center justify-between rounded-xl px-4 py-3.5 text-lg font-semibold",
                  active ? "bg-brand-purple text-white" : "text-brand-ink hover:bg-brand-lilac"
                );
                if (!item.children)
                  return (
                    <motion.div key={item.label} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * nav.indexOf(item) }}>
                      <Link href={item.href} onClick={() => setOpen(false)} className={cls}>
                        {item.label}
                      </Link>
                    </motion.div>
                  );
                return (
                  <div key={item.label}>
                    <div className="flex items-center gap-1">
                      <Link href={item.href} onClick={() => setOpen(false)} className={cn(cls, "flex-1")}>
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        onClick={() => setProgOpen((v) => !v)}
                        aria-label="Show programs"
                        aria-expanded={progOpen}
                        className="grid size-12 place-items-center rounded-xl text-brand-purple hover:bg-brand-lilac"
                      >
                        <ChevronDown className={cn("size-5 transition-transform", progOpen && "rotate-180")} />
                      </button>
                    </div>
                    {progOpen && (
                      <div className="ml-4 mt-1 flex flex-col border-l-2 border-brand-lilac pl-3">
                        {item.children.map((c) => (
                          <Link
                            key={c.label}
                            href={c.href}
                            onClick={() => setOpen(false)}
                            className="rounded-lg px-3 py-2.5 font-medium text-brand-ink hover:bg-brand-lilac"
                          >
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="mt-4 flex flex-col gap-3" onClick={() => setOpen(false)}>
                <a
                  href={site.phoneHref}
                  className="flex items-center justify-center gap-2 rounded-full border-2 border-brand-purple/40 px-4 py-3 font-bold text-brand-ink"
                >
                  <Phone className="size-4 fill-brand-purple text-brand-purple" />
                  {site.phone}
                </a>
                <EnquireButton />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function EnquireButton() {
  return (
    <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
      <Link
        href="/admissions/#enquire"
        className="flex items-center justify-center gap-2 rounded-full bg-brand-purple px-5 py-3 font-bold text-white shadow-lg shadow-brand-purple/30"
      >
        <Send className="size-4 fill-white" />
        Enquire Now
      </Link>
    </motion.div>
  );
}
