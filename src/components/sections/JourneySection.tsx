import { useSiteSettings, useJourney } from "@/hooks/useSiteData";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { AccentLine } from "@/components/AccentLine";

export const JourneySection = () => {
  const { data: settings } = useSiteSettings();
  const { data: journey } = useJourney();
  const scrollerRef = useRef<HTMLDivElement>(null);

  return (
    <section id="trajetoria" className="relative px-4 py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-14 text-center animate-fade-in-up">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Minha Trajetória</p>
          <AccentLine className="mt-4" />
          <h2 className="mt-4 neon-text text-3xl font-light md:text-5xl">Cada passo da jornada</h2>
          <p className="mt-4 text-white/60">{settings?.journey_intro}</p>
        </div>

        <div className="relative">
          {/* Animated neon line */}
          <svg
            className="pointer-events-none absolute left-0 right-0 top-1/2 -z-10 h-6 w-full -translate-y-1/2"
            preserveAspectRatio="none"
            viewBox="0 0 1000 20"
          >
            <defs>
              <linearGradient id="lineGrad" x1="0" x2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.7)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </linearGradient>
            </defs>
            <line
              x1="0" y1="10" x2="1000" y2="10"
              stroke="url(#lineGrad)"
              strokeWidth="1.5"
              strokeDasharray="4 8"
              style={{ animation: "dash-flow 6s linear infinite", filter: "drop-shadow(0 0 6px rgba(255,255,255,0.6))" }}
            />
          </svg>

          <div
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 [scrollbar-width:thin]"
          >
            {journey?.map((j, i) => (
              <article
                key={j.id}
                className="neon-border group relative w-[85vw] flex-shrink-0 snap-center p-6 md:w-[380px] animate-fade-in-up"
                style={{ animationDelay: `${i * 120}ms` }}
                data-interactive
              >
                <div className="absolute -top-2 left-6 rounded-full border border-white/30 bg-background px-3 py-0.5 text-[10px] uppercase tracking-[0.3em] text-white/70">
                  {j.period}
                </div>

                {j.image_url && (
                  <div className="mb-4 overflow-hidden rounded-xl border border-white/10">
                    <img src={j.image_url} alt={j.title} className="h-40 w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                )}

                <h3 className="text-lg font-medium text-white">{j.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{j.description}</p>

                {j.link_url && (
                  <a
                    href={j.link_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-neon-mini mt-5"
                  >
                    {j.link_label || "Ver mais"}
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
