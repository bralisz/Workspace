import { useEffect, useRef, useState } from "react";

/**
 * Ambient white light that follows the cursor with smoothed lerp.
 * Sits behind all content (z-index 0). Disabled/static on touch devices
 * or when the user prefers reduced motion.
 */
export function MouseLight() {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"follow" | "static" | "off">("off");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (reduced) return setMode("static");
    if (touch) return setMode("static");
    setMode("follow");
  }, []);

  useEffect(() => {
    if (mode !== "follow") return;
    const el = ref.current;
    if (!el) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 3;
    let x = tx, y = ty;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const loop = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.transform = `translate3d(${x - 500}px, ${y - 500}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onVis = () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(loop);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(raf);
    };
  }, [mode]);

  if (mode === "off") return null;

  if (mode === "static") {
    return (
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(60vmax 60vmax at 50% 20%, rgba(220,235,255,0.03), transparent 60%)",
        }}
      />
    );
  }

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-0"
      style={{
        width: 1000,
        height: 1000,
        willChange: "transform",
        background:
          "radial-gradient(circle at center, rgba(230,240,255,0.08) 0%, rgba(220,235,255,0.045) 20%, rgba(200,220,255,0.02) 40%, transparent 65%)",
        filter: "blur(60px)",
        mixBlendMode: "screen",
      }}
    />
  );
}
