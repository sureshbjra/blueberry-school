"use client";

import { useEffect, useRef, useState } from "react";

import { useVisible } from "@/lib/use-visible";
import { asset, cn, srcSet } from "@/lib/utils";

const heroPhotos = [
  { src: "/images/school/classroom-teacher-1600.webp", alt: "A teacher working with children at a classroom table" },
  { src: "/images/school/playground-seesaw-1600.webp", alt: "Children playing on the see-saw in the school playground" },
  { src: "/images/school/school-entrance-1600.webp", alt: "Children walking hand in hand outside the school building" },
  { src: "/images/school/chess-1600.webp", alt: "Children playing chess in the classroom" },
];

// The 4 school photos take turns in the banner, changing every 2 seconds.
// Only the first photo loads with the page; the others follow once it is ready, and a photo
// is never shown before it has finished loading. It pauses under a mouse or finger.
export function HeroPhotos() {
  const root = useRef<HTMLDivElement>(null);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [rest, setRest] = useState(false);
  const visible = useVisible(root);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const later = () => { t = setTimeout(() => setRest(true), 1200); };
    if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("load", later);
    };
  }, []);

  useEffect(() => {
    if (paused || !visible || !rest) return;
    const timer = setInterval(() => {
      setIndex((i) => {
        const next = (i + 1) % heroPhotos.length;
        const img = imgs.current[next];
        return img?.complete && img.naturalWidth ? next : i;
      });
    }, 2000);
    return () => clearInterval(timer);
  }, [paused, visible, rest]);

  return (
    <div
      ref={root}
      className="absolute inset-0"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onPointerDown={() => setPaused(true)}
      onPointerUp={(e) => e.pointerType !== "mouse" && setPaused(false)}
      onPointerCancel={() => setPaused(false)}
    >
      {heroPhotos.map((p, i) =>
        i === 0 || rest ? (
          <img
            key={p.src}
            ref={(el) => { imgs.current[i] = el; }}
            src={asset(p.src.replace("-1600.webp", "-800.webp"))}
            srcSet={srcSet(p.src)}
            sizes="(min-width: 1024px) 78vw, 100vw"
            alt={p.alt}
            aria-hidden={i !== index}
            fetchPriority={i === 0 ? "high" : "low"}
            decoding="async"
            className={cn(
              "absolute inset-0 size-full object-cover object-center transition-[opacity,scale] duration-700 ease-out",
              i === index ? "scale-100 opacity-100" : "scale-[1.05] opacity-0",
            )}
          />
        ) : null,
      )}
      <div className="absolute bottom-14 right-2 z-10 flex sm:bottom-24 lg:bottom-4 lg:right-4">
        {heroPhotos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            aria-label={`Show photo ${i + 1}`}
            aria-current={i === index}
            onClick={() => { setRest(true); setIndex(i); }}
            className="grid h-8 min-w-6 place-items-center px-1"
          >
            <span className={cn("block h-2.5 rounded-full shadow transition-colors", i === index ? "w-7 bg-brand-yellow" : "w-2.5 bg-white/85")} />
          </button>
        ))}
      </div>
    </div>
  );
}
