import { useEffect, useRef } from "react";

interface Props {
  enabled?: boolean;
  intensity?: number; // 0-100
}

interface P {
  x: number; y: number; vx: number; vy: number; life: number; max: number; size: number; boost: number;
}

export const Particles = ({ enabled = true, intensity = 60 }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -9999, y: -9999, lastMove: 0, near: 0, intense: 0 });
  const particles = useRef<P[]>([]);
  const raf = useRef<number>();

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const isTablet = window.matchMedia("(max-width: 1024px)").matches;

    // hardware hints
    const cores = (navigator as any).hardwareConcurrency || 4;
    const memory = (navigator as any).deviceMemory || 4;
    const lowEnd = cores <= 4 || memory <= 2;
    const veryLowEnd = cores <= 2 || memory <= 1;

    // base capability factor
    let factor = 1;
    if (isMobile) factor = veryLowEnd ? 0.12 : lowEnd ? 0.2 : 0.32;
    else if (isTablet) factor = lowEnd ? 0.4 : 0.6;
    else if (lowEnd) factor = 0.65;
    if (reduceMotion) factor *= 0.4;

    // dynamic quality (auto-adjusts during runtime based on measured FPS)
    const quality = { value: 1 }; // 0.4 .. 1
    const getMaxParticles = () =>
      Math.round((intensity / 100) * 180 * factor * quality.value) + (isMobile ? 6 : 18);
    const getTrailChance = () => (isMobile ? 0.18 : 0.55) * quality.value;
    const getGlowEnabled = () => quality.value > 0.6 && (!isMobile || !lowEnd);

    // target FPS — cap based on device
    const targetFPS = reduceMotion ? 24 : isMobile ? (lowEnd ? 30 : 45) : isTablet ? 50 : 60;
    const frameBudget = 1000 / targetFPS;

    // capped DPR for perf
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const spawn = (x: number, y: number, count: number, burst = false) => {
      const cap = getMaxParticles();
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = burst ? 2 + Math.random() * 4 : Math.random() * 0.6;
        particles.current.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          max: burst ? 60 + Math.random() * 30 : 120 + Math.random() * 120,
          size: Math.random() * 1.6 + 0.4,
          boost: burst ? 1.5 : 0,
        });
        if (particles.current.length > cap) particles.current.shift();
      }
    };

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      mouse.current.lastMove = performance.now();
      const target = e.target as HTMLElement | null;
      const isInteractive = !!target?.closest('a, button, [data-interactive], .neon-border, .glass-card, input, textarea');
      mouse.current.near = isInteractive ? 1 : 0;
      const isJourney = !!target?.closest('#trajetoria');
      mouse.current.intense = isJourney ? 1 : 0;
      if (Math.random() < getTrailChance()) {
        spawn(e.clientX + (Math.random() - 0.5) * 6, e.clientY + (Math.random() - 0.5) * 6, 1);
      }
    };
    const onClick = (e: MouseEvent) =>
      spawn(e.clientX, e.clientY, isMobile ? (lowEnd ? 4 : 8) : 18, true);

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("click", onClick);

    // Pause when tab hidden
    let paused = false;
    const onVisibility = () => { paused = document.hidden; };
    document.addEventListener("visibilitychange", onVisibility);

    // adaptive quality sampling + low-FPS fallback
    let lastFrame = performance.now();
    let acc = 0, samples = 0, slow = 0;

    // Fallback mode: triggered when FPS stays critically low for a few seconds
    const FALLBACK_FPS = reduceMotion ? 14 : isMobile ? 22 : 30;
    const RECOVER_FPS = FALLBACK_FPS + 12;
    const FALLBACK_HOLD_MS = 2500;
    const RECOVER_HOLD_MS = 6000;
    let lowSince = 0;
    let highSince = 0;
    const fallback = { active: false, deep: false, frameSkip: 0 };

    const enterFallback = (deep: boolean) => {
      fallback.active = true;
      fallback.deep = deep;
      quality.value = deep ? 0.15 : 0.35;
      const cap = getMaxParticles();
      if (particles.current.length > cap) particles.current.length = cap;
    };
    const exitFallback = () => {
      fallback.active = false;
      fallback.deep = false;
      quality.value = 0.7;
    };

    const tick = (now: number) => {
      raf.current = requestAnimationFrame(tick);
      if (paused) { lastFrame = now; return; }

      const delta = now - lastFrame;
      if (delta < frameBudget - 1) return; // throttle
      lastFrame = now;

      // In deep fallback render only every other frame
      if (fallback.deep) {
        fallback.frameSkip = (fallback.frameSkip + 1) % 2;
        if (fallback.frameSkip === 0) return;
      }

      acc += delta; samples++;
      const instantFPS = 1000 / Math.max(delta, 1);

      // sustained low-FPS detection
      if (instantFPS < FALLBACK_FPS) {
        if (!lowSince) lowSince = now;
        highSince = 0;
        if (!fallback.active && now - lowSince > FALLBACK_HOLD_MS) {
          enterFallback(false);
        } else if (fallback.active && !fallback.deep && now - lowSince > FALLBACK_HOLD_MS * 2) {
          enterFallback(true);
        }
      } else if (instantFPS > RECOVER_FPS) {
        lowSince = 0;
        if (fallback.active) {
          if (!highSince) highSince = now;
          if (now - highSince > RECOVER_HOLD_MS) exitFallback();
        } else {
          highSince = 0;
        }
      }

      if (samples >= 30) {
        const avg = acc / samples;
        if (!fallback.active) {
          if (avg > frameBudget * 1.6) {
            slow++;
            if (slow >= 2 && quality.value > 0.4) {
              quality.value = Math.max(0.4, quality.value - 0.15);
              const cap = getMaxParticles();
              if (particles.current.length > cap) particles.current.length = cap;
            }
          } else if (avg < frameBudget * 1.1) {
            slow = 0;
            if (quality.value < 1) quality.value = Math.min(1, quality.value + 0.05);
          }
        }
        acc = 0; samples = 0;
      }

      const w = window.innerWidth, h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const sinceMove = now - mouse.current.lastMove;
      const damp = sinceMove > 200 ? 0.94 : 0.985;
      const glowEnabled = getGlowEnabled();

      for (let i = particles.current.length - 1; i >= 0; i--) {
        const p = particles.current[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= damp;
        p.vy *= damp;

        const dx = mouse.current.x - p.x;
        const dy = mouse.current.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 180) {
          const f = (1 - dist / 180) * 0.04;
          p.vx += (dx / dist) * f;
          p.vy += (dy / dist) * f;
        }

        const t = p.life / p.max;
        if (t >= 1) { particles.current.splice(i, 1); continue; }

        const alpha = (1 - t) * (0.6 + p.boost * 0.4);
        const glow = mouse.current.near && dist < 220 ? 1.5 : 1;
        const intensityBoost = mouse.current.intense ? 1.3 : 1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * glow * intensityBoost, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        if (glowEnabled) {
          ctx.shadowColor = "rgba(255,255,255,0.9)";
          ctx.shadowBlur = 10 * glow * intensityBoost;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      const cap = getMaxParticles();
      if (particles.current.length < cap * 0.5 && Math.random() < 0.3) {
        spawn(Math.random() * w, Math.random() * h, 1);
      }
    };
    raf.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [enabled, intensity]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[1]"
      aria-hidden
    />
  );
};
