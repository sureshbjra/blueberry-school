"use client";

import { useCallback, useEffect, useMemo, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

import { ArtCard } from "@/components/site/art-card";
import { galleryItems, type GalleryItem } from "@/lib/content";
import { asset, cn, srcSet } from "@/lib/utils";

const keyOf = (it: GalleryItem) => (it.kind === "photo" ? it.src : it.title);

function Tile({ item, index, onOpen }: { item: GalleryItem; index: number; onOpen: () => void }) {
  // Gentle 3D tilt that follows the finger or mouse.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 18 });
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };
  const tall = item.kind === "art" ? index % 3 === 1 : item.h > item.w;

  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 30, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ type: "spring", stiffness: 260, damping: 24, delay: (index % 6) * 0.05 }}
      whileTap={{ scale: 0.95 }}
      onPointerMove={move}
      onPointerLeave={reset}
      onPointerUp={reset}
      onClick={onOpen}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 700 }}
      className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl border-4 border-white bg-brand-lilac text-left shadow-md transition-shadow hover:shadow-xl hover:shadow-brand-purple/20 sm:mb-5"
      aria-label={item.kind === "photo" ? `Open photo: ${item.alt}` : `Open ${item.title}`}
    >
      {item.kind === "photo" ? (
        <>
          <img
            src={asset(item.src)}
            srcSet={srcSet(item.src)}
            sizes="(min-width: 1024px) 33vw, 50vw"
            alt={item.alt}
            width={item.w}
            height={item.h}
            loading="lazy"
            className={cn("w-full object-cover transition duration-700 group-hover:scale-110", tall ? "aspect-[3/4]" : "aspect-[4/3]")}
          />
          <span className="absolute inset-0 bg-gradient-to-t from-brand-ink/60 via-transparent to-transparent" />
          <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-brand-purple sm:bottom-3 sm:left-3">{item.tag}</span>
          <Expand className="absolute right-2 top-2 size-8 rounded-full bg-white/90 p-1.5 text-brand-purple sm:opacity-0 sm:transition sm:group-hover:opacity-100" />
        </>
      ) : (
        <ArtCard item={item} className={tall ? "aspect-[3/4]" : "aspect-square"} />
      )}
    </motion.button>
  );
}

export function GalleryGrid() {
  const tags = useMemo(() => ["All", ...Array.from(new Set(galleryItems.map((p) => p.tag)))], []);
  const [tag, setTag] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const [dir, setDir] = useState(1);
  const shown = tag === "All" ? galleryItems : galleryItems.filter((p) => p.tag === tag);

  const step = useCallback(
    (d: number) => {
      setDir(d);
      setOpen((i) => (i === null ? i : (i + d + shown.length) % shown.length));
    },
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

  const current = open !== null ? shown[open] : null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0" role="tablist" aria-label="Filter gallery">
        {tags.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tag === t}
            onClick={() => setTag(t)}
            className={cn(
              "relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition active:scale-95",
              tag === t ? "text-white" : "bg-white text-brand-ink/75 shadow-sm hover:text-brand-purple",
            )}
          >
            {tag === t && (
              <motion.span layoutId="gallery-tab" className="absolute inset-0 rounded-full bg-gradient-to-r from-brand-purple to-brand-pink" transition={{ type: "spring", bounce: 0.25, duration: 0.5 }} />
            )}
            <span className="relative">{t}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 columns-2 gap-3 sm:gap-5 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {shown.map((it, i) => (
            <Tile key={keyOf(it)} item={it} index={i} onOpen={() => setOpen(i)} />
          ))}
        </AnimatePresence>
      </div>
      <p className="mt-6 text-center text-sm text-brand-ink/60">Tap any picture to open it. More school photos are coming soon.</p>

      <AnimatePresence>
        {current && open !== null && (
          <motion.div
            className="fixed inset-0 z-[70] flex flex-col bg-brand-ink/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={current.kind === "photo" ? current.alt : current.title}
          >
            <div className="flex items-center justify-between px-4 py-3 text-white">
              <span className="text-sm font-bold">
                {open + 1} / {shown.length}
              </span>
              <button onClick={() => setOpen(null)} className="grid size-11 place-items-center rounded-full bg-white text-brand-ink active:scale-90" aria-label="Close">
                <X className="size-5" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4" onClick={() => setOpen(null)}>
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.div
                  key={keyOf(current)}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ x: d * 300, opacity: 0, scale: 0.9, rotate: d * 4 }),
                    center: { x: 0, opacity: 1, scale: 1, rotate: 0 },
                    exit: (d: number) => ({ x: d * -300, opacity: 0, scale: 0.9, rotate: d * -4 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: "spring", stiffness: 260, damping: 28 }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.7}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60 || info.velocity.x < -400) step(1);
                    else if (info.offset.x > 60 || info.velocity.x > 400) step(-1);
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-3xl cursor-grab touch-pan-y active:cursor-grabbing"
                >
                  {current.kind === "photo" ? (
                    <img
                      src={asset(current.src)}
                      srcSet={srcSet(current.src)}
                      sizes="(min-width: 768px) 768px, 100vw"
                      alt={current.alt}
                      draggable={false}
                      className="mx-auto max-h-[65vh] w-full rounded-2xl object-contain"
                      style={{ maxWidth: Math.max(current.w, 340) }}
                    />
                  ) : (
                    <ArtCard item={current} big className="mx-auto aspect-square max-h-[65vh] max-w-md rounded-3xl" />
                  )}
                  <p className="mt-4 text-center font-bold text-white">{current.kind === "photo" ? current.alt : current.title}</p>
                </motion.div>
              </AnimatePresence>
              <button onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-purple sm:grid" aria-label="Previous">
                <ChevronLeft className="size-6" />
              </button>
              <button onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-2 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-brand-purple sm:grid" aria-label="Next">
                <ChevronRight className="size-6" />
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto px-4 py-4 [scrollbar-width:none]">
              {shown.map((it, i) => (
                <button
                  key={keyOf(it)}
                  onClick={() => {
                    setDir(i > open ? 1 : -1);
                    setOpen(i);
                  }}
                  className={cn("size-14 shrink-0 overflow-hidden rounded-xl border-2 transition", i === open ? "scale-110 border-brand-yellow" : "border-transparent opacity-60")}
                  aria-label={`Show ${it.kind === "photo" ? it.alt : it.title}`}
                >
                  {it.kind === "photo" ? <img src={asset(it.src.replace("-1600.webp", "-800.webp"))} alt="" className="size-full object-cover" /> : <span className={cn("block size-full bg-gradient-to-br", it.color)} />}
                </button>
              ))}
            </div>
            <p className="pb-4 text-center text-xs text-white/60 sm:hidden">Swipe left or right</p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
