"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

import { galleryPhotos } from "@/lib/content";
import { asset, cn } from "@/lib/utils";

export function GalleryGrid() {
  const tags = useMemo(() => ["All", ...Array.from(new Set(galleryPhotos.map((p) => p.tag)))], []);
  const [tag, setTag] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const shown = tag === "All" ? galleryPhotos : galleryPhotos.filter((p) => p.tag === tag);

  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + shown.length) % shown.length)),
    [shown.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, step]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Filter photos">
        {tags.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tag === t}
            onClick={() => setTag(t)}
            className={cn(
              "relative rounded-full px-4 py-2 text-sm font-bold transition",
              tag === t ? "text-white" : "bg-white text-brand-ink/75 shadow-sm hover:text-brand-purple",
            )}
          >
            {tag === t && (
              <motion.span layoutId="gallery-tab" className="absolute inset-0 rounded-full bg-brand-purple" transition={{ type: "spring", bounce: 0.25, duration: 0.5 }} />
            )}
            <span className="relative">{t}</span>
          </button>
        ))}
      </div>

      <motion.div layout className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.button
              layout
              key={p.src}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setOpen(i)}
              className="group relative aspect-square overflow-hidden rounded-2xl border-4 border-white bg-brand-lilac shadow-md"
              aria-label={`Open photo: ${p.alt}`}
            >
              <img src={asset(p.src)} alt={p.alt} loading="lazy" className="size-full object-cover transition duration-500 group-hover:scale-110" />
              <span className="absolute inset-0 bg-gradient-to-t from-brand-ink/70 via-transparent to-transparent opacity-90 transition group-hover:opacity-100" />
              <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-brand-purple sm:bottom-3 sm:left-3">{p.tag}</span>
              <Expand className="absolute right-2 top-2 size-8 rounded-full bg-white/90 p-1.5 text-brand-purple opacity-0 transition group-hover:opacity-100 sm:right-3 sm:top-3" />
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      <p className="mt-6 text-center text-sm text-brand-ink/60">More photos of our classrooms and events coming soon.</p>

      <AnimatePresence>
        {open !== null && shown[open] && (
          <motion.div
            className="fixed inset-0 z-[70] grid place-items-center bg-brand-ink/90 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={shown[open].alt}
          >
            <motion.img
              key={shown[open].src}
              src={asset(shown[open].src)}
              alt={shown[open].alt}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) step(1);
                if (info.offset.x > 60) step(-1);
              }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[80vh] w-full max-w-4xl rounded-2xl object-contain"
            />
            <p className="absolute bottom-6 left-0 right-0 text-center font-bold text-white">{shown[open].alt}</p>
            <button onClick={() => setOpen(null)} className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white text-brand-ink" aria-label="Close">
              <X className="size-5" />
            </button>
            {shown.length > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-purple" aria-label="Previous photo">
                  <ChevronLeft className="size-6" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-purple" aria-label="Next photo">
                  <ChevronRight className="size-6" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
