"use client";

import { useCallback, useEffect, useMemo, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

import { ArtCard } from "@/components/site/art-card";
import { galleryItems, type GalleryItem } from "@/lib/content";
import { useSwipe } from "@/lib/use-swipe";
import { asset, cn, srcSet } from "@/lib/utils";

const keyOf = (it: GalleryItem) => (it.kind === "photo" ? it.src : it.title);

function Tile({ item, index, onOpen }: { item: GalleryItem; index: number; onOpen: () => void }) {
  // Gentle 3D tilt that follows a mouse. Not used for touch, where it would fight with scrolling.
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg)`;
  };
  const reset = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "";
  };
  const tall = item.kind === "art" ? index % 3 === 1 : item.h > item.w;

  return (
    <button
      type="button"
      onPointerMove={move}
      onPointerLeave={reset}
      onClick={onOpen}
      style={{ animationDelay: `${(index % 6) * 0.04}s`, animationFillMode: "backwards" }}
      className="card-in group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-2xl border-4 border-white bg-brand-lilac text-left shadow-md transition-[transform,scale] duration-200 ease-out active:scale-95 hover:shadow-xl hover:shadow-brand-purple/20 sm:mb-5"
      aria-label={item.kind === "photo" ? `Open photo: ${item.alt}` : `Open ${item.title}`}
    >
      {item.kind === "photo" ? (
        <>
          <img
            src={asset(item.src.replace("-1600.webp", "-800.webp"))}
            srcSet={srcSet(item.src)}
            sizes="(min-width: 1024px) 33vw, 50vw"
            alt={item.alt}
            width={item.w}
            height={item.h}
            loading="lazy"
            decoding="async"
            className={cn("w-full object-cover transition-[scale] duration-500 group-hover:scale-105", tall ? "aspect-[3/4]" : "aspect-[4/3]")}
          />
          <span className="absolute inset-0 bg-gradient-to-t from-brand-ink/60 via-transparent to-transparent" />
          <span className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-brand-purple sm:bottom-3 sm:left-3">{item.tag}</span>
          <Expand className="absolute right-2 top-2 size-8 rounded-full bg-white/90 p-1.5 text-brand-purple sm:opacity-0 sm:transition sm:group-hover:opacity-100" />
        </>
      ) : (
        <ArtCard item={item} className={tall ? "aspect-[3/4]" : "aspect-[4/5] min-[380px]:aspect-square"} />
      )}
    </button>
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

  const swipe = useSwipe((d) => step(-d));

  const isOpen = open !== null;
  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, step]);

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
              "relative shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition-[scale] active:scale-95",
              tag === t ? "text-white" : "bg-white text-brand-ink/75 shadow-sm hover:text-brand-purple",
            )}
          >
            {tag === t && (
              <span className="fade-only absolute inset-0 rounded-full bg-gradient-to-r from-brand-purple to-brand-pink" />
            )}
            <span className="relative">{t}</span>
          </button>
        ))}
      </div>

      <div className="mt-8 columns-2 gap-3 sm:gap-5 lg:columns-3">
          {shown.map((it, i) => (
            <Tile key={`${tag}-${keyOf(it)}`} item={it} index={i} onOpen={() => setOpen(i)} />
          ))}
      </div>
      <p className="mt-6 text-center text-sm text-brand-ink/60">Tap any picture to open it. More school photos are coming soon.</p>

        {current && open !== null && (
          <div
            className="fade-only fixed inset-0 z-[70] flex h-dvh flex-col bg-brand-ink/95"
            role="dialog"
            aria-modal="true"
            aria-label={current.kind === "photo" ? current.alt : current.title}
          >
            <div className="flex items-center justify-between px-4 py-3 text-white">
              <span className="text-sm font-bold">
                {open + 1} / {shown.length}
              </span>
              <button autoFocus onClick={() => setOpen(null)} className="grid size-11 place-items-center rounded-full bg-white text-brand-ink active:scale-90" aria-label="Close">
                <X className="size-5" />
              </button>
            </div>

            <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4" onClick={() => setOpen(null)}>
              <div
                  key={keyOf(current)}
                  {...swipe}
                  onClick={(e) => e.stopPropagation()}
                  className={cn(dir > 0 ? "slide-next" : "slide-prev", "w-full max-w-3xl select-none cursor-grab touch-pan-y active:cursor-grabbing")}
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
                </div>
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
                  {it.kind === "photo" ? <img src={asset(it.src.replace("-1600.webp", "-480.webp"))} alt="" className="size-full object-cover" /> : <span className={cn("block size-full bg-gradient-to-br", it.color)} />}
                </button>
              ))}
            </div>
            <p className="pb-4 text-center text-xs text-white/60 sm:hidden">Swipe left or right</p>
          </div>
        )}
    </section>
  );
}
