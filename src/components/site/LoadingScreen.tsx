import { useEffect, useState } from "react";
import marioAsset from "@/assets/mario-loading.gif.asset.json";

/**
 * Full-screen loading overlay shown on first paint.
 * Fades out once the window `load` event fires (or after a max timeout).
 */
export function LoadingScreen() {
  const [phase, setPhase] = useState<"visible" | "leaving" | "gone">("visible");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const minShow = 5000;
    const start = performance.now();

    const finish = () => {
      const elapsed = performance.now() - start;
      const wait = Math.max(0, minShow - elapsed);
      window.setTimeout(() => {
        setPhase("leaving");
        window.setTimeout(() => setPhase("gone"), 600);
      }, wait);
    };

    if (document.readyState === "complete") {
      finish();
    } else {
      window.addEventListener("load", finish, { once: true });
      // Safety net in case `load` never fires
      const safety = window.setTimeout(finish, 7000);
      return () => {
        window.removeEventListener("load", finish);
        window.clearTimeout(safety);
      };
    }
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black"
      style={{
        opacity: phase === "leaving" ? 0 : 1,
        transition: "opacity 600ms ease",
        pointerEvents: phase === "leaving" ? "none" : "auto",
      }}
    >
      <div
        className="relative"
        style={{
          animation: "loader-in 700ms cubic-bezier(0.16, 1, 0.3, 1) both",
        }}
      >
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at center, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0.12) 30%, transparent 65%)",
            filter: "blur(30px)",
            transform: "scale(2.2)",
          }}
        />
        <img
          src={marioAsset.url}
          alt=""
          width={120}
          height={120}
          loading="eager"
          decoding="sync"
          fetchPriority="high"
          className="relative"
          style={{ imageRendering: "pixelated" }}
        />
      </div>
    </div>
  );
}
