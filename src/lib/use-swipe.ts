"use client";

import { useRef, type PointerEvent } from "react";

// Drag a card sideways with a finger or mouse. The element is moved directly, without
// re-rendering, so it follows the finger exactly. Up and down still scrolls the page.
export function useSwipe(onSwipe: (dir: 1 | -1) => void, tilt = 0) {
  const s = useRef({ x: 0, y: 0, t: 0, down: false, active: false, busy: false });
  const pose = (dx: number) => `translate3d(${dx}px,0,0) rotate(${dx * tilt}deg)`;

  const end = (e: PointerEvent<HTMLElement>, cancelled: boolean) => {
    const st = s.current;
    if (!st.down) return;
    st.down = false;
    if (!st.active) return;
    st.active = false;
    const el = e.currentTarget;
    const dx = e.clientX - st.x;
    const fast = Math.abs(dx) / Math.max(1, e.timeStamp - st.t) > 0.5;
    const from = el.style.transform;
    if (!cancelled && (Math.abs(dx) > 70 || (fast && Math.abs(dx) > 25))) {
      const dir = dx > 0 ? 1 : -1;
      st.busy = true;
      const a = el.animate([{ transform: from, opacity: 1 }, { transform: pose(dir * 420), opacity: 0 }], { duration: 200, easing: "ease-out", fill: "forwards" });
      a.onfinish = () => {
        st.busy = false;
        el.style.transform = "";
        onSwipe(dir);
        // The next card is on screen by now, so clearing this never flashes the old one.
        requestAnimationFrame(() => requestAnimationFrame(() => a.cancel()));
      };
    } else {
      el.style.transform = "";
      el.animate([{ transform: from }, { transform: "none" }], { duration: 250, easing: "cubic-bezier(0.22,1,0.36,1)" });
    }
  };

  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (s.current.busy || !e.isPrimary || e.button !== 0) return;
      s.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, down: true, active: false, busy: false };
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const st = s.current;
      if (!st.down || !e.isPrimary) return;
      const dx = e.clientX - st.x;
      if (!st.active) {
        if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - st.y)) return;
        st.active = true;
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      e.currentTarget.style.transform = pose(dx);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => end(e, false),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => end(e, true),
  };
}
