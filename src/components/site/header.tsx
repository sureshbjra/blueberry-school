"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ChevronDown, Menu, Phone, Send } from "lucide-react";

import { Logo } from "@/components/site/logo";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { isActive, nav, site } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Header() {
  const [open, setOpen] = useState(false);
  const [progOpen, setProgOpen] = useState(false);
  const pathname = usePathname();

  // Close the mobile menu whenever the page changes. The Sheet locks the page behind it.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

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
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              className="grid size-11 place-items-center rounded-full bg-brand-purple text-white shadow-md shadow-brand-purple/30 transition active:scale-95"
              aria-label="Open menu"
            >
              <Menu className="size-6" />
            </SheetTrigger>
            <SheetContent className="overflow-hidden">
              <div className="relative bg-gradient-to-br from-brand-purple to-brand-purple-light px-6 pb-8 pt-6 text-white">
                <div className="absolute -right-8 -top-8 size-32 rounded-full bg-white/10" />
                <div className="absolute -bottom-10 right-10 size-20 rounded-full bg-brand-pink/30" />
                <SheetTitle className="relative text-2xl text-white">Blueberry Kids School</SheetTitle>
                <SheetDescription className="relative mt-1 text-white/80">Learn, Play and Grow</SheetDescription>
              </div>
              <nav aria-label="Mobile" className="-mt-4 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-[1.75rem] bg-white px-4 pb-6 pt-5">
                <div className="flex flex-col gap-1.5">
                  {nav.map((item, i) => {
                    const active = isActive(pathname, item.href);
                    const cls = cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3.5 text-[17px] font-semibold transition-colors",
                      active ? "bg-brand-purple text-white shadow-md shadow-brand-purple/25" : "text-brand-ink hover:bg-brand-lilac"
                    );
                    return (
                      <motion.div
                        key={item.label}
                        initial={{ opacity: 0, x: 24 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.08 + 0.04 * i, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {item.children ? (
                          <>
                            <div className="flex items-center gap-1.5">
                              <SheetClose asChild>
                                <Link href={item.href} className={cn(cls, "flex-1")}>
                                  {item.label}
                                </Link>
                              </SheetClose>
                              <button
                                type="button"
                                onClick={() => setProgOpen((v) => !v)}
                                aria-label="Show programs"
                                aria-expanded={progOpen}
                                className="grid size-[52px] place-items-center rounded-2xl bg-brand-lilac text-brand-purple"
                              >
                                <ChevronDown className={cn("size-5 transition-transform", progOpen && "rotate-180")} />
                              </button>
                            </div>
                            <motion.div
                              initial={false}
                              animate={{ height: progOpen ? "auto" : 0, opacity: progOpen ? 1 : 0 }}
                              className="overflow-hidden"
                            >
                              <div className="ml-4 mt-1.5 flex flex-col gap-0.5 border-l-2 border-brand-pink/40 pl-3">
                                {item.children.map((c) => (
                                  <SheetClose asChild key={c.label}>
                                    <Link href={c.href} className="rounded-xl px-3 py-2.5 font-medium text-brand-ink hover:bg-brand-lilac hover:text-brand-purple">
                                      {c.label}
                                    </Link>
                                  </SheetClose>
                                ))}
                              </div>
                            </motion.div>
                          </>
                        ) : (
                          <SheetClose asChild>
                            <Link href={item.href} className={cls}>
                              {item.label}
                            </Link>
                          </SheetClose>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </nav>
              <div className="flex flex-col gap-3 border-t border-brand-purple/10 bg-[#faf8ff] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
                <a
                  href={site.phoneHref}
                  className="flex items-center justify-center gap-2 rounded-full border-2 border-brand-purple/30 bg-white px-4 py-3 font-bold text-brand-ink"
                >
                  <Phone className="size-4 fill-brand-purple text-brand-purple" />
                  {site.phone}
                </a>
                <SheetClose asChild>
                  <div>
                    <EnquireButton />
                  </div>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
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
