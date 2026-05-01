import { useSiteSettings, useJourney } from "@/hooks/useSiteData";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AccentLine } from "@/components/AccentLine";
import { JourneyCTA } from "@/components/sections/JourneyCTA";

const TimelineCard = ({ item, side, index }: { item: any; side: "left" | "right"; index: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const isLeft = side === "left";

  return (
    <div
      ref={ref}
      className={`relative flex w-full items-center md:my-16 my-10 ${isLeft ? "md:justify-start" : "md:justify-end"}`}
    >
      {/* Connector line */}
      <div
        className={`pointer-events-none absolute top-1/2 hidden h-px md:block ${
          isLeft ? "right-1/2 mr-4" : "left-1/2 ml-4"
        }`}
        style={{
          width: visible ? "calc(50% - 2.5rem - 380px)" : 0,
          maxWidth: "120px",
          background: "linear-gradient(90deg, hsl(var(--neon)/0.7), hsl(var(--neon)/0))",
          boxShadow: "0 0 8px hsl(var(--neon)/0.6)",
          transition: "width 700ms cubic-bezier(0.22,1,0.36,1) 200ms",
          [isLeft ? "right" : "left" as any]: "50%",
        }}
      />

      {/* Node dot on the central line */}
      <div
        className="absolute left-8 md:left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
      >
        <div
          className={`h-3 w-3 rounded-full border border-white bg-background transition-all duration-700 ${
            visible ? "opacity-100 scale-100" : "opacity-0 scale-50"
          }`}
          style={{ boxShadow: "0 0 14px hsl(var(--neon)/0.9), 0 0 28px hsl(var(--neon)/0.4)" }}
        />
      </div>

      {/* Card */}
      <article
        data-interactive
        className={`neon-border group relative ml-16 w-[calc(100%-4rem)] overflow-hidden p-0 md:ml-0 md:w-[380px]
          ${isLeft ? "md:mr-[calc(50%+2.5rem)]" : "md:ml-[calc(50%+2.5rem)]"}
          transition-all duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)]
          ${visible ? "opacity-100 translate-x-0 translate-y-0" : `opacity-0 translate-y-4 ${isLeft ? "md:-translate-x-6" : "md:translate-x-6"}`}
        `}
      >
        {/* Banner — only when provided */}
        {item.image_url && (
          <div className="relative w-full overflow-hidden bg-secondary" style={{ aspectRatio: "16 / 7" }}>
            <img
              src={item.image_url}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card/95 via-card/30 to-transparent" />
            {item.period && (
              <div className="absolute right-3 top-3 rounded-full border border-white/30 bg-black/55 px-3 py-0.5 text-[10px] uppercase tracking-[0.3em] text-white/85 backdrop-blur">
                {item.period}
              </div>
            )}
          </div>
        )}

        {/* Period chip when no banner */}
        {!item.image_url && item.period && (
          <div className="px-5 pt-5">
            <span className="inline-block rounded-full border border-white/30 bg-black/30 px-3 py-0.5 text-[10px] uppercase tracking-[0.3em] text-white/75">
              {item.period}
            </span>
          </div>
        )}

        {/* Avatar — only when provided. Overlaps banner if banner exists. */}
        {item.avatar_url && (
          <div className={`relative flex justify-center px-5 ${item.image_url ? "-mt-9" : "mt-5"}`}>
            <div
              className="relative h-[72px] w-[72px] overflow-hidden rounded-full border-2 border-white bg-secondary"
              style={{ boxShadow: "0 0 0 4px hsl(var(--background)), 0 0 18px hsl(var(--neon)/0.55), 0 0 36px hsl(var(--neon)/0.25)" }}
            >
              <img src={item.avatar_url} alt={item.title} className="h-full w-full object-cover" />
            </div>
          </div>
        )}

        <div className={`px-5 pb-6 text-center md:px-6 ${item.avatar_url ? "pt-3" : item.image_url ? "pt-5" : "pt-2"}`}>
          <h3 className="text-lg font-medium text-white">{item.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/65">{item.description}</p>

          {item.link_url && (
            <a
              href={item.link_url}
              target="_blank"
              rel="noreferrer"
              className="btn-neon-mini mt-4 inline-flex"
            >
              {item.link_label || "Ver mais"}
              <ArrowUpRight className="h-3 w-3" />
            </a>
          )}
        </div>
      </article>
    </div>
  );
};

export const JourneySection = () => {
  const { data: settings } = useSiteSettings();
  const { data: journey } = useJourney();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height + vh * 0.4;
      const scrolled = vh * 0.6 - rect.top;
      const p = Math.max(0, Math.min(1, scrolled / total));
      setProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [journey]);

  return (
    <section id="trajetoria" className="relative px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-20 text-center animate-fade-in-up">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Minha Trajetória</p>
          <AccentLine className="mt-4" />
          <h2 className="mt-4 neon-text text-3xl font-light md:text-5xl">Cada passo da jornada</h2>
          <p className="mx-auto mt-4 max-w-xl text-white/60">{settings?.journey_intro}</p>
        </div>

        <div ref={wrapRef} className="relative">
          {/* Central vertical track (faint base) */}
          <div
            className="pointer-events-none absolute left-8 top-0 bottom-0 w-px md:left-1/2 md:-translate-x-1/2"
            style={{ background: "linear-gradient(180deg, transparent, hsl(var(--neon)/0.12), transparent)" }}
          />
          {/* Animated growing line */}
          <div
            className="pointer-events-none absolute left-8 top-0 w-px md:left-1/2 md:-translate-x-1/2 transition-[height] duration-300 ease-out"
            style={{
              height: `${progress * 100}%`,
              background: "linear-gradient(180deg, hsl(var(--neon)/0.9), hsl(var(--neon)/0.3))",
              boxShadow: "0 0 10px hsl(var(--neon)/0.7), 0 0 24px hsl(var(--neon)/0.35)",
            }}
          />
          {/* Glowing leading dot */}
          <div
            className="pointer-events-none absolute left-8 -translate-x-1/2 -translate-y-1/2 md:left-1/2"
            style={{
              top: `${progress * 100}%`,
              opacity: progress > 0.01 && progress < 0.99 ? 1 : 0,
              transition: "opacity 300ms",
            }}
          >
            <div
              className="h-2 w-2 rounded-full bg-white animate-glow-pulse"
              style={{ boxShadow: "0 0 16px hsl(var(--neon)), 0 0 32px hsl(var(--neon)/0.6)" }}
            />
          </div>

          {/* Cards */}
          <div className="relative">
            {journey?.map((item, i) => (
              <TimelineCard key={item.id} item={item} side={i % 2 === 0 ? "left" : "right"} index={i} />
            ))}
          </div>
        </div>

        <JourneyCTA />
      </div>
    </section>
  );
};
