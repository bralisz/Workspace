import { respImg, respIcon } from "@/lib/img";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Music2 } from "lucide-react";
import { motion } from "framer-motion";
import { useT, useContent } from "@/lib/i18n";
import { usePublicTracks, type MusicTrack } from "@/features/music/usePublicTracks";
import trackAsset from "@/assets/track.mp3.asset.json";
import coverAsset from "@/assets/album-cover.png.asset.json";

const FALLBACK_TRACK: MusicTrack = {
  id: "fallback",
  title: "Untitled",
  artist: "Miguel",
  cover_url: coverAsset.url,
  track_url: trackAsset.url,
  external_link: null,
  display_order: 0,
  is_active: true,
};

function fmt(s: number) {
  if (!isFinite(s) || s < 0) return "0:00";
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return `${m}:${sec}`;
}

export function MusicPlayerWidget() {
  // Player is desktop-only (`hidden lg:flex`) — skip mounting entirely on
  // small viewports so weak phones don't pay for audio + RAF + queries.
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  if (!enabled) return null;
  return <MusicPlayerInner />;
}

function MusicPlayerInner() {
  const t = useT();
  const content = useContent();
  const caption = content.globals.player.caption;
  const query = usePublicTracks();
  const tracks = useMemo<MusicTrack[]>(() => {
    const list = query.data ?? [];
    return list.length > 0 ? list : [FALLBACK_TRACK];
  }, [query.data]);

  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dragPct, setDragPct] = useState<number | null>(null);
  const [swapping, setSwapping] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const wantPlayRef = useRef(false);

  useEffect(() => {
    if (index >= tracks.length) setIndex(0);
  }, [tracks.length, index]);

  const track = tracks[Math.min(index, tracks.length - 1)] ?? FALLBACK_TRACK;

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onTime = () => setCurrent(a.currentTime);
    const onMeta = () => setDuration(a.duration || 0);
    const onEnd = () => {
      setIndex((i) => (i + 1) % tracks.length);
      wantPlayRef.current = true;
    };
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("ended", onEnd);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("ended", onEnd);
    };
  }, [tracks.length]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    setCurrent(0);
    setDuration(0);
    setSwapping(true);
    const swapTimer = setTimeout(() => setSwapping(false), 420);
    if (wantPlayRef.current) {
      const p = setTimeout(() => {
        a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
        wantPlayRef.current = false;
      }, 140);
      return () => { clearTimeout(p); clearTimeout(swapTimer); };
    }
    return () => clearTimeout(swapTimer);
  }, [track.id]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) {
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      a.pause();
      setPlaying(false);
    }
  }, []);

  const prev = useCallback(() => {
    if (tracks.length <= 1) {
      const a = audioRef.current;
      if (a) { a.currentTime = 0; setCurrent(0); }
      return;
    }
    wantPlayRef.current = playing;
    setIndex((i) => (i - 1 + tracks.length) % tracks.length);
  }, [tracks.length, playing]);

  const next = useCallback(() => {
    if (tracks.length <= 1) {
      const a = audioRef.current;
      if (a) { a.currentTime = 0; setCurrent(0); }
      return;
    }
    wantPlayRef.current = playing;
    setIndex((i) => (i + 1) % tracks.length);
  }, [tracks.length, playing]);

  const pctFromEvent = (clientX: number): number => {
    const el = progressRef.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
  };
  const commitSeek = (pct: number) => {
    const a = audioRef.current;
    if (!a || !a.duration || !isFinite(a.duration)) return;
    a.currentTime = pct * a.duration;
    setCurrent(a.currentTime);
  };
  const onProgressPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDragging(true);
    const p = pctFromEvent(e.clientX);
    setDragPct(p);
    commitSeek(p);
  };
  const onProgressPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const p = pctFromEvent(e.clientX);
    setDragPct(p);
    commitSeek(p);
  };
  const onProgressPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    setDragging(false);
    setDragPct(null);
  };

  const progress = dragPct != null
    ? dragPct * 100
    : (duration ? (current / duration) * 100 : 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="fixed z-40 bottom-4 right-4 hidden lg:flex flex-col items-end gap-1.5 select-none pointer-events-none"
    >
      <audio ref={audioRef} src={track.track_url} preload="metadata" />

      {/* Row 1: cover + player side by side */}
      <div className="flex flex-row items-end gap-2">
        <CoverArt3D
          src={track.cover_url}
          alt={track.title}
          href={track.external_link || undefined}
          swapping={swapping}
        />

        <div className="pointer-events-auto" style={{ width: 168 }}>
          <div className="music-mini rounded-lg px-2.5 py-2 flex flex-col gap-1.5 w-full">
            {/* transport */}
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={prev}
                className="mini-btn w-6 h-6"
                title={t("player.prev") || "Anterior"}
                aria-label="Anterior"
              >
                <SkipBack size={10} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={toggle}
                className="mini-btn mini-btn-primary w-7 h-7"
                title={playing ? t("player.pause") : t("player.play")}
                aria-label={playing ? "Pausar" : "Tocar"}
              >
                {playing
                  ? <Pause size={11} fill="currentColor" />
                  : <Play size={11} fill="currentColor" className="ml-[1px]" />}
              </button>
              <button
                type="button"
                onClick={next}
                className="mini-btn w-6 h-6"
                title={t("player.next") || "Próxima"}
                aria-label="Próxima"
              >
                <SkipForward size={10} fill="currentColor" />
              </button>
            </div>

            {/* progress */}
            <div
              ref={progressRef}
              className="mini-progress"
              data-dragging={dragging ? "true" : "false"}
              onPointerDown={onProgressPointerDown}
              onPointerMove={onProgressPointerMove}
              onPointerUp={onProgressPointerUp}
              onPointerCancel={onProgressPointerUp}
              role="slider"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              aria-label="Progresso"
            >
              <div className="mini-progress-fill" style={{ width: `${progress}%` }} />
              <div className="mini-progress-thumb" style={{ left: `${progress}%` }} />
            </div>

            {/* time */}
            <div className="flex justify-between font-mono text-[9px] text-white/65 tabular-nums leading-none">
              <span>{fmt(dragPct != null ? dragPct * duration : current)}</span>
              <span>{fmt(duration)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: caption spans the width of cover + player */}
      {caption && (
        <p
          className="pointer-events-auto text-[9.5px] leading-snug text-white/65 text-right"
          style={{ width: 72 + 8 + 168 }}
        >
          {caption}
        </p>
      )}
    </motion.div>
  );
}

function CoverArt3D({
  src, alt, href, swapping,
}: {
  src: string | null;
  alt: string;
  href?: string;
  swapping: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner) return;

    // Skip the mousemove + RAF loop entirely on touch devices and when the
    // user prefers reduced motion. Big CPU/GPU savings on weak hardware.
    if (typeof window !== "undefined") {
      const reduced =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(pointer: coarse)").matches;
      if (reduced) return;
    }

    let raf = 0;
    let mx = 0, my = 0;      // target -1..1
    let cx = 0, cy = 0;      // current -1..1
    let vx = 0, vy = 0;      // smoothed velocity (for reactive pop)
    let idle = 0;
    let hovering = false;
    let lastT = performance.now();

    const onMove = (e: MouseEvent) => {
      const r = wrap.getBoundingClientRect();
      const cxp = r.left + r.width / 2;
      const cyp = r.top + r.height / 2;
      // Distance-weighted influence: strong when near, gentle when far.
      const dx = (e.clientX - cxp) / 220;
      const dy = (e.clientY - cyp) / 220;
      const dist = Math.hypot(dx, dy);
      const falloff = 1 / (1 + dist * 0.55);
      const nmx = Math.max(-1.4, Math.min(1.4, dx * falloff));
      const nmy = Math.max(-1.4, Math.min(1.4, dy * falloff));
      // Exponentially smoothed velocity for buttery reactive scale
      vx = vx * 0.75 + (nmx - mx) * 0.25;
      vy = vy * 0.75 + (nmy - my) * 0.25;
      mx = nmx; my = nmy;
      const nearX = (e.clientX - r.left) / r.width;
      const nearY = (e.clientY - r.top) / r.height;
      hovering = nearX >= -0.4 && nearX <= 1.4 && nearY >= -0.4 && nearY <= 1.4;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const loop = () => {
      const now = performance.now();
      const dt = Math.min(3, (now - lastT) / 16.67); // frames since last tick, capped
      lastT = now;

      // Subtle organic drift so the card feels alive when idle
      idle += 0.005 * dt;
      const idleX = Math.sin(idle) * 0.22;
      const idleY = Math.cos(idle * 0.8) * 0.18;
      const tx = mx + idleX * (hovering ? 0.25 : 0.6);
      const ty = my + idleY * (hovering ? 0.25 : 0.6);

      // Snappier follow when hovering, softer when idle
      const k = hovering ? 0.14 : 0.08;
      cx += (tx - cx) * k * dt;
      cy += (ty - cy) * k * dt;

      const ry = cx * 28;   // rotate Y
      const rx = -cy * 22;  // rotate X
      const speed = Math.min(1, Math.hypot(vx, vy) * 5);
      const tz = (hovering ? 16 : 4) + speed * 14;
      const scale = 1 + (hovering ? 0.045 : 0) + speed * 0.04;
      // Parallax highlight point follows tilt
      const hx = 50 + cx * 22;
      const hy = 50 + cy * 22;
      inner.style.transform =
        `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(${tz.toFixed(1)}px) scale(${scale.toFixed(3)})`;
      inner.style.setProperty("--hx", `${hx.toFixed(1)}%`);
      inner.style.setProperty("--hy", `${hy.toFixed(1)}%`);
      // Natural velocity decay
      vx *= 0.9; vy *= 0.9;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        lastT = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("visibilitychange", onVis);
      cancelAnimationFrame(raf);
    };
  }, []);

  const card = (
    <div
      ref={wrapRef}
      className="pointer-events-auto shrink-0 self-end"
      style={{ perspective: "800px", width: 72, height: 72 }}
      aria-label={alt}
    >
      <div
        ref={innerRef}
        className="mp-cover-swap relative w-full h-full rounded-md overflow-hidden"
        data-swapping={swapping ? "true" : "false"}
        style={{
          transformStyle: "preserve-3d",
          willChange: "transform",
          boxShadow:
            "0 26px 44px -14px rgba(0,0,0,0.9), 0 12px 20px -6px rgba(0,0,0,0.65), 0 0 0 1px rgba(255,255,255,0.07)",
        }}
      >
        {src ? (
          <img
            {...respIcon(src, 160)}
            alt={alt}
            draggable={false}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 bg-white/10 animate-pulse flex items-center justify-center text-white/65">
            <Music2 size={22} />
          </div>
        )}
        {/* Diagonal light stripe — passes across every 10s */}
        <div className="mp-shine absolute inset-0 pointer-events-none" aria-hidden />
        {/* Parallax highlight — follows the tilt */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity"
          style={{
            background:
              "radial-gradient(circle at var(--hx,50%) var(--hy,50%), rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.08) 30%, transparent 60%)",
            mixBlendMode: "screen",
          }}
        />
        <div className="absolute inset-0 rounded-md ring-1 ring-inset ring-white/10 pointer-events-none" />
      </div>
    </div>
  );

  // Always wrap in a stable <a> to keep the same tree structure regardless of href
  return (
    <a
      href={href ?? undefined}
      target={href ? "_blank" : undefined}
      rel={href ? "noreferrer" : undefined}
      onClick={(e) => { if (!href) e.preventDefault(); }}
      className="contents"
      aria-disabled={!href}
    >
      {card}
    </a>
  );
}
