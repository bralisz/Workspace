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
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const isTablet = window.matchMedia("(max-width: 1024px)").matches;
    // hardware hints
    const cores = (navigator as any).hardwareConcurrency || 4;
    const memory = (navigator as any).deviceMemory || 4;
    const lowEnd = cores <= 4 || memory <= 2;
    let factor = 1;
    if (isMobile) factor = lowEnd ? 0.18 : 0.32;
    else if (isTablet) factor = lowEnd ? 0.45 : 0.65;
    else if (lowEnd) factor = 0.7;
    const maxParticles = Math.round((intensity / 100) * 180 * factor) + (isMobile ? 8 : 20);
    const trailChance = isMobile ? 0.25 : 0.6;
    const glowEnabled = !isMobile || !lowEnd;

    const resize = () => {
      canvas.width = window.innerWidth * window.devicePixelRatio;
      canvas.height = window.innerHeight * window.devicePixelRatio;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const spawn = (x: number, y: number, count: number, burst = false) => {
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
        if (particles.current.length > maxParticles) particles.current.shift();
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
      // Spawn trail
      if (Math.random() < trailChance) spawn(e.clientX + (Math.random() - 0.5) * 6, e.clientY + (Math.random() - 0.5) * 6, 1);
    };
    const onClick = (e: MouseEvent) => spawn(e.clientX, e.clientY, isMobile ? 8 : 18, true);

    window.addEventListener("mousemove", onMove);
    window.addEventListener("click", onClick);

    const tick = () => {
      const w = window.innerWidth, h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const sinceMove = performance.now() - mouse.current.lastMove;
      const damp = sinceMove > 200 ? 0.94 : 0.985;

      for (let i = particles.current.length - 1; i >= 0; i--) {
        const p = particles.current[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= damp;
        p.vy *= damp;

        // gentle attraction toward mouse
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
        }
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // ambient spawn
      if (particles.current.length < maxParticles * 0.5 && Math.random() < 0.3) {
        spawn(Math.random() * w, Math.random() * h, 1);
      }

      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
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
