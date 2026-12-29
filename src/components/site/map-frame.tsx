"use client";

import { useEffect, useRef, useState } from "react";

// Google Maps is heavy, so it only starts loading when the visitor is getting close to it.
export function MapFrame({ src, title, className }: { src: string; title: string; className?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "500px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <iframe ref={ref} src={near ? src : undefined} title={title} className={className} allowFullScreen referrerPolicy="no-referrer-when-downgrade" />;
}
