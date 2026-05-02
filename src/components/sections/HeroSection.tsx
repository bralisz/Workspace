import { useSiteSettings } from "@/hooks/useSiteData";
import { ArrowRight } from "lucide-react";
import { AccentLine } from "@/components/AccentLine";
import { useTab } from "@/components/TabContext";
import { SocialLinks } from "@/components/SocialLinks";

export const HeroSection = () => {
  const { data } = useSiteSettings();
  const { setActive } = useTab();
  const initials = (data?.name ?? "?").split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();

  return (
    <section id="inicio" className="relative flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-10">
      <div className="neon-border animate-glow-pulse animate-fade-in-up relative w-full max-w-3xl overflow-hidden p-10 md:p-14">
        <div className="absolute inset-x-0 top-0 h-px timeline-line" />
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-8">
            <div className="absolute -inset-2 rounded-full bg-white/10 blur-xl" />
            <div className="relative h-28 w-28 overflow-hidden rounded-full border border-white/30 bg-secondary"
                 style={{ boxShadow: "0 0 30px hsl(0 0% 100% / 0.25)" }}>
              {data?.avatar_url ? (
                <img src={data.avatar_url} alt={data.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-3xl font-light tracking-wider text-white/80">
                  {initials}
                </div>
              )}
            </div>
          </div>

          <h1 className="neon-text text-4xl font-light tracking-tight md:text-6xl">
            {data?.name ?? "Seu Nome"}
          </h1>
          <AccentLine className="mt-5" />
          <p className="mt-5 text-sm uppercase tracking-[0.3em] text-white/60">
            {data?.role ?? "Criador Digital"}
          </p>

          <SocialLinks className="mt-6" size="sm" />

          <div className="neon-divider my-8 w-24" />
          <p className="max-w-xl text-base leading-relaxed text-white/75 md:text-lg">
            {data?.bio}
          </p>
          <button
            onClick={() => {
              const link = data?.hero_button_link;
              if (link && link.startsWith("http")) {
                window.open(link, "_blank");
              } else {
                setActive("trajetoria");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="btn-neon mt-10 group"
          >
            {data?.hero_button_text || "Conhecer meu trabalho"}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
          {(data as any)?.hero_subtitle && (
            <p className="mt-5 text-xs uppercase tracking-[0.4em] text-white/45">
              {(data as any).hero_subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
