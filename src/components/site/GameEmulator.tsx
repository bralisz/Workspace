import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Game = {
  id: string;
  title: string;
  description: string;
  year: string;
  cover: string;
};

const GAMES: Game[] = [
  {
    id: "cod-bo-ambience",
    title: "Call of Duty Black Ops\nLobby Ambience",
    description:
      "White noise for people raised on Xbox Live. Fall asleep to a Call of Duty lobby that never starts.",
    year: "Jul 2026",
    cover: "https://picsum.photos/seed/blackops/480/640",
  },
  {
    id: "mw2-nostalgia",
    title: "Modern Warfare 2\nNostalgia Trip",
    description:
      "The killcams, the intervention, the tactical nukes. A quiet trip through 2009's loudest lobby.",
    year: "May 2026",
    cover: "https://picsum.photos/seed/mw2/480/640",
  },
  {
    id: "halo-lan",
    title: "Halo 3\nLAN Party Simulator",
    description:
      "Four CRTs, one router, zero regrets. Split-screen forever, snack budget optional.",
    year: "Mar 2026",
    cover: "https://picsum.photos/seed/halo3/480/640",
  },
  {
    id: "gtaiv-drive",
    title: "GTA IV\nRainy Night Drive",
    description:
      "Cruise Liberty City in the rain with Vladivostok FM on. Nowhere to be, no missions to fail.",
    year: "Feb 2026",
    cover: "https://picsum.photos/seed/gta4/480/640",
  },
  {
    id: "skate3-park",
    title: "Skate 3\nEmpty Park Loop",
    description:
      "Just you, the flat, and the sound of trucks on concrete. Bail included at no extra cost.",
    year: "Jan 2026",
    cover: "https://picsum.photos/seed/skate3/480/640",
  },
  {
    id: "tony-hawk",
    title: "Tony Hawk's\nPro Skater 2",
    description:
      "Two minutes on the clock, every level. You already know the soundtrack.",
    year: "Dec 2025",
    cover: "https://picsum.photos/seed/thps2/480/640",
  },
];

export function GameEmulatorButton() {
  const [phase, setPhase] = useState<"idle" | "loading" | "open">("idle");

  useEffect(() => {
    if (phase !== "loading") return;
    const t = setTimeout(() => setPhase("open"), 2600);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase === "idle") return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  return (
    <>
      <button
        type="button"
        aria-label="Open game emulator"
        title="Emulator"
        onClick={() => setPhase("loading")}
        className="fixed bottom-5 left-5 z-[80] w-12 h-12 rounded-xl flex items-center justify-center text-white transition-transform hover:scale-110 active:scale-95"
        style={{
          background:
            "linear-gradient(180deg, rgba(35,38,52,0.9), rgba(15,16,22,0.9))",
          border: "1px solid rgba(255,255,255,0.16)",
          boxShadow:
            "0 12px 30px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.14)",
          backdropFilter: "blur(12px)",
        }}
      >
        <JoystickIcon />
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {phase === "loading" && <LoadingScreen key="loading" />}
            {phase === "open" && (
              <EmulatorScreen key="open" onClose={() => setPhase("idle")} />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

function JoystickIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="12" x2="10" y2="12" />
      <line x1="8" y1="10" x2="8" y2="14" />
      <circle cx="15" cy="10" r="1" />
      <circle cx="17" cy="13" r="1" />
      <path d="M2 12a5 5 0 0 1 5-5h10a5 5 0 0 1 0 10H7a5 5 0 0 1-5-5Z" />
    </svg>
  );
}

/* ---------------- Loading screen (MW homepage v2 style) ---------------- */

function LoadingScreen() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const dur = 2400;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setPct(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="flex flex-col items-center gap-6 select-none">
        <div className="flex items-end gap-3">
          <div className="text-[11px] tracking-[0.35em] text-white/70 font-mono uppercase mb-1">
            Miguel
          </div>
          <div
            className="text-white leading-none"
            style={{
              fontFamily: "'Bebas Neue', 'Impact', sans-serif",
              fontSize: "84px",
              letterSpacing: "0.02em",
              textShadow:
                "2px 2px 0 rgba(0,0,0,0.9), -1px -1px 0 rgba(255,255,255,0.1)",
              WebkitTextStroke: "1px rgba(255,255,255,0.85)",
              color: "transparent",
            }}
          >
            MW
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <div
            className="text-white"
            style={{
              fontFamily: "'Bebas Neue', 'Impact', sans-serif",
              fontSize: "42px",
              letterSpacing: "0.04em",
            }}
          >
            Homepage
          </div>
          <div
            style={{
              fontFamily: "'Bebas Neue', 'Impact', sans-serif",
              fontSize: "42px",
              color: "#f57c1f",
              letterSpacing: "0.04em",
            }}
          >
            v2
          </div>
        </div>

        <div
          className="mt-6 w-[320px] h-3 relative overflow-hidden"
          style={{
            border: "1px solid rgba(255,255,255,0.5)",
            background: "rgba(0,0,0,0.6)",
          }}
        >
          <div
            className="h-full transition-[width] duration-100"
            style={{
              width: `${pct}%`,
              background:
                "repeating-linear-gradient(90deg, #1e4fd6 0 6px, #2a63ee 6px 10px)",
              boxShadow: "0 0 8px rgba(60,110,255,0.6)",
            }}
          />
        </div>
      </div>

      <div className="absolute bottom-4 left-4 text-[10px] font-mono text-white/60">
        Copyright © immikewing
      </div>
    </motion.div>
  );
}

/* ---------------- Emulator screen (rotating room + coverflow) ---------------- */

function EmulatorScreen({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const total = GAMES.length;

  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Background rotates as index changes — each cover = 20deg pan
  const bgRotate = useMemo(() => index * 20, [index]);

  const current = GAMES[index];

  return (
    <motion.div
      className="fixed inset-0 z-[200] overflow-hidden bg-black text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Rotating 3D-ish background */}
      <div
        className="absolute inset-0"
        style={{ perspective: "1200px" }}
      >
        <motion.div
          className="absolute inset-0"
          animate={{ rotateY: -bgRotate }}
          transition={{ type: "spring", stiffness: 60, damping: 18 }}
          style={{
            transformStyle: "preserve-3d",
            background:
              "radial-gradient(ellipse at 50% 65%, rgba(60,70,90,0.55) 0%, rgba(10,12,18,0.95) 60%), " +
              "linear-gradient(180deg, #0b0d13 0%, #1a1d26 50%, #0a0b10 100%)",
          }}
        >
          {/* Fake room: walls */}
          <div
            className="absolute inset-0 opacity-70"
            style={{
              background:
                "repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 2px, transparent 2px 80px), " +
                "repeating-linear-gradient(0deg, rgba(255,255,255,0.02) 0 1px, transparent 1px 60px)",
            }}
          />
          {/* Floor */}
          <div
            className="absolute left-0 right-0 bottom-0 h-1/2"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.65) 100%)",
              transform: "translateZ(0)",
            }}
          />
          {/* Ambient posters spread on the wall */}
          {[...Array(8)].map((_, i) => {
            const left = 6 + i * 12;
            const top = 12 + (i % 3) * 8;
            return (
              <div
                key={i}
                className="absolute rounded-sm opacity-30"
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  width: "80px",
                  height: "110px",
                  background: `linear-gradient(135deg, hsl(${i * 40}, 40%, 40%), hsl(${i * 40 + 30}, 30%, 20%))`,
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              />
            );
          })}
        </motion.div>
      </div>

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.75) 100%)",
        }}
      />

      {/* Top bar: Back + MW logo */}
      <div className="absolute top-4 left-4 z-10">
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-white/90 hover:text-white text-sm"
        >
          <span className="w-5 h-5 rounded-full border border-red-500 flex items-center justify-center text-red-500 text-[10px]">
            ◯
          </span>
          Back
        </button>
      </div>
      <div className="absolute top-4 right-4 z-10 text-right leading-none select-none">
        <div
          style={{
            fontFamily: "'Bebas Neue', 'Impact', sans-serif",
            fontSize: "34px",
            color: "#fff",
            letterSpacing: "0.02em",
            WebkitTextStroke: "1px rgba(0,0,0,0.6)",
          }}
        >
          MIKE
        </div>
        <div
          style={{
            fontFamily: "'Bebas Neue', 'Impact', sans-serif",
            fontSize: "34px",
            color: "#fff",
            letterSpacing: "0.02em",
            marginTop: "-6px",
          }}
        >
          WING
        </div>
        <div
          className="inline-block mt-1 px-2 text-[10px] font-bold tracking-widest"
          style={{ background: "#f5c518", color: "#111" }}
        >
          COLLECTION
        </div>
      </div>

      {/* Coverflow */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="relative"
          style={{ perspective: "1400px", width: "min(900px, 90vw)", height: "60vh" }}
        >
          {GAMES.map((g, i) => {
            const offset = i - index;
            const abs = Math.abs(offset);
            const visible = abs <= 2;
            return (
              <motion.button
                key={g.id}
                type="button"
                onClick={() => setIndex(i)}
                className="absolute top-1/2 left-1/2 rounded-md overflow-hidden focus:outline-none"
                initial={false}
                animate={{
                  x: `calc(-50% + ${offset * 180}px)`,
                  y: "-50%",
                  scale: offset === 0 ? 1 : 0.72,
                  rotateY: offset === 0 ? 0 : offset > 0 ? -35 : 35,
                  opacity: visible ? (offset === 0 ? 1 : 0.55) : 0,
                  zIndex: 100 - abs,
                }}
                transition={{ type: "spring", stiffness: 140, damping: 22 }}
                style={{
                  width: "260px",
                  height: "340px",
                  transformStyle: "preserve-3d",
                  boxShadow:
                    offset === 0
                      ? "0 40px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.1)"
                      : "0 20px 40px rgba(0,0,0,0.5)",
                }}
              >
                <img
                  src={g.cover}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
                {offset !== 0 && (
                  <div className="absolute inset-0 bg-black/40" />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Arrows */}
      <button
        onClick={prev}
        aria-label="Previous"
        className="absolute left-6 top-1/2 -translate-y-1/2 z-10 text-white/80 hover:text-white transition-transform hover:-translate-x-0.5"
      >
        <ChevronLeft size={64} strokeWidth={1.5} />
      </button>
      <button
        onClick={next}
        aria-label="Next"
        className="absolute right-6 top-1/2 -translate-y-1/2 z-10 text-white/80 hover:text-white transition-transform hover:translate-x-0.5"
      >
        <ChevronRight size={64} strokeWidth={1.5} />
      </button>

      {/* Caption */}
      <div className="absolute left-0 right-0 bottom-8 text-center px-6 z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
          >
            <h3
              className="text-white font-semibold text-2xl md:text-3xl whitespace-pre-line leading-tight"
              style={{ textShadow: "0 2px 12px rgba(0,0,0,0.9)" }}
            >
              {current.title}
            </h3>
            <p className="mt-3 text-white/75 text-sm md:text-base max-w-xl mx-auto">
              {current.description}
            </p>
            <p className="mt-2 text-white/45 text-xs font-mono">{current.year}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
