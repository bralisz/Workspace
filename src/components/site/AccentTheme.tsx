import { useEffect } from "react";

// Refined premium palette — slightly desaturated, dark-friendly, glass-compatible.
// One accent is picked per session and applied globally via CSS variables so
// every glass surface, glow, gradient, active state, and the custom scrollbar
// inherit the color of the day.
const PALETTE = [
  // Original refined dark tones
  { name: "indigo",       hex: "#7C88FF" },
  { name: "purple",       hex: "#B48AFF" },
  { name: "deep-purple",  hex: "#7A5CE0" },
  { name: "violet",       hex: "#8B6BE8" },
  { name: "blue",         hex: "#6EA8FF" },
  { name: "midnight",     hex: "#5A7CD6" },
  { name: "electric",     hex: "#6CBEEF" },
  { name: "cyan",         hex: "#63D0E5" },
  { name: "deep-cyan",    hex: "#4CA8C4" },
  { name: "turquoise",    hex: "#5AD1B4" },
  { name: "emerald-dark", hex: "#4FB58A" },
  { name: "green",        hex: "#7BD68E" },
  { name: "neon-soft",    hex: "#8FE3A0" },
  { name: "amber",        hex: "#E8B26A" },
  { name: "dark-amber",   hex: "#C8944E" },
  { name: "orange",       hex: "#E88F5A" },
  { name: "red",          hex: "#E36F72" },
  { name: "burgundy",     hex: "#B85E68" },
  { name: "pink",         hex: "#E884B7" },
  { name: "rose-dark",    hex: "#C56D97" },
  { name: "slate-blue",   hex: "#8AA0C4" },
  // Vibrant OS-theme palettes (miguel.exe system themes)
  { name: "os-purple",     hex: "#9B6DFF" },
  { name: "os-purple-2",   hex: "#6E3CFF" },
  { name: "os-blue",       hex: "#53A9FF" },
  { name: "os-blue-2",     hex: "#0E4FFF" },
  { name: "os-emerald",    hex: "#42D392" },
  { name: "os-emerald-2",  hex: "#1F9D68" },
  { name: "os-orange",     hex: "#FF9A3C" },
  { name: "os-orange-2",   hex: "#FF6B00" },
  { name: "os-red",        hex: "#FF5A5F" },
  { name: "os-red-2",      hex: "#C1272D" },
  { name: "os-cyan",       hex: "#6DEFFF" },
  { name: "os-cyan-2",     hex: "#00BCD4" },
  { name: "os-pink",       hex: "#FF80BF" },
  { name: "os-pink-2",     hex: "#D63384" },
  { name: "os-lime",       hex: "#A8FF60" },
  { name: "os-lime-2",     hex: "#62C931" },
];

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function pick() {
  if (typeof window === "undefined") return PALETTE[4];
  const cached = sessionStorage.getItem("__accent");
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as { name: string; hex: string };
      // If the cached entry is no longer in the palette, re-pick.
      if (PALETTE.some((p) => p.name === parsed.name)) return parsed;
    } catch {}
  }
  const c = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  sessionStorage.setItem("__accent", JSON.stringify(c));
  return c;
}

export function AccentTheme() {
  useEffect(() => {
    const c = pick();
    const { r, g, b } = hexToRgb(c.hex);
    const root = document.documentElement;
    root.style.setProperty("--luna", c.hex);
    root.style.setProperty("--luna-rgb", `${r}, ${g}, ${b}`);
    root.style.setProperty("--accent", c.hex);
    root.style.setProperty("--ring", c.hex);
    root.dataset.accent = c.name;

    // Auto-hide scrollbar based on scroll / pointer activity.
    let timeout: number | undefined;
    const wake = () => {
      root.classList.add("is-scrolling");
      if (timeout) window.clearTimeout(timeout);
      timeout = window.setTimeout(() => {
        root.classList.remove("is-scrolling");
      }, 1400);
    };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("wheel", wake, { passive: true });
    window.addEventListener("mousemove", wake, { passive: true });
    window.addEventListener("touchmove", wake, { passive: true });
    window.addEventListener("keydown", wake);

    return () => {
      if (timeout) window.clearTimeout(timeout);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("wheel", wake);
      window.removeEventListener("mousemove", wake);
      window.removeEventListener("touchmove", wake);
      window.removeEventListener("keydown", wake);
    };
  }, []);
  return null;
}
