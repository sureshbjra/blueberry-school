import type { GalleryItem } from "@/lib/content";
import { cn } from "@/lib/utils";

type Art = Extract<GalleryItem, { kind: "art" }>;

const bubbles = [
  { s: 56, x: "8%", y: "12%", d: 0 },
  { s: 28, x: "78%", y: "18%", d: 0.6 },
  { s: 40, x: "70%", y: "72%", d: 1.2 },
  { s: 18, x: "18%", y: "78%", d: 0.3 },
];

// overflow-clip (not hidden) lets a card grow taller than its shape when the text needs it on small phones.
export function ArtCard({ item, big = false, still = false, className }: { item: Art; big?: boolean; still?: boolean; className?: string }) {
  const Icon = item.icon;
  const light = item.color.includes("amber");
  return (
    <span className={cn("relative isolate flex size-full flex-col items-center justify-center overflow-clip bg-gradient-to-br p-3 text-center", light ? "text-brand-ink" : "text-white", item.color, className)}>
      {bubbles.map((b, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={cn("absolute -z-10 rounded-full bg-white/25", !still && "float")}
          style={{ width: b.s, height: b.s, left: b.x, top: b.y, animationDelay: `${b.d}s` }}
        />
      ))}
      <span className={cn("grid shrink-0 place-items-center rounded-3xl bg-white/90 shadow-lg", !still && "wobble", big ? "size-28" : "size-12 min-[380px]:size-16 sm:size-20")}>
        <Icon className={cn("text-brand-purple", big ? "size-14" : "size-6 min-[380px]:size-8 sm:size-10")} strokeWidth={2.2} />
      </span>
      <span className={cn("mt-2 font-display min-[380px]:mt-3 font-bold leading-tight [text-shadow:0_1px_3px_rgb(31_21_80/0.35)]", big ? "text-4xl" : "text-base min-[380px]:text-lg sm:text-2xl", light && "[text-shadow:none]")}>{item.title}</span>
      <span className={cn("mt-1 font-semibold [text-shadow:0_1px_3px_rgb(31_21_80/0.45)]", light && "[text-shadow:none]", big ? "text-lg" : "text-[13px] leading-snug sm:text-sm")}>{item.text}</span>
    </span>
  );
}
