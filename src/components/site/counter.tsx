"use client";

import { useEffect, useRef } from "react";

// Counts up once when it comes into view. The real number is in the page from the start,
// so it is always right even without JavaScript.
export function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / 1400);
        const text = `${Math.round(to * (1 - (1 - t) ** 3))}${suffix}`;
        if (el.textContent !== text) el.textContent = text;
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
      el.textContent = `${to}${suffix}`;
    };
  }, [to, suffix]);
  return <span ref={ref} className="tabular-nums">{`${to}${suffix}`}</span>;
}
