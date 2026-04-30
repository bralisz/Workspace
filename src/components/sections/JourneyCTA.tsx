import { useSiteSettings } from "@/hooks/useSiteData";
import { useTab } from "@/components/TabContext";
import { Sparkles, Instagram, Youtube, Twitter, Github, Linkedin, MessageCircle, Globe, Mail, Music2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const burst = (x: number, y: number) => {
  // dispatch synthetic clicks at offset positions to leverage particle click burst
  const evt = new MouseEvent("click", { clientX: x, clientY: y, bubbles: true });
  window.dispatchEvent(evt);
};

const socialIcon = (key: string) => {
  switch (key) {
    case "instagram": return Instagram;
    case "youtube": return Youtube;
    case "twitter": return Twitter;
    case "tiktok": return Music2;
    case "github": return Github;
    case "linkedin": return Linkedin;
    case "discord": return MessageCircle;
    case "whatsapp": return MessageCircle;
    case "email": return Mail;
    case "website": return Globe;
    default: return Globe;
  }
};

const socialHref = (key: string, value: string) => {
  if (!value) return "";
  if (key === "email") return value.startsWith("mailto:") ? value : `mailto:${value}`;
  if (key === "whatsapp") {
    const digits = value.replace(/\D/g, "");
    return digits ? `https://wa.me/${digits}` : value;
  }
  if (/^https?:\/\//.test(value)) return value;
  return `https://${value}`;
};

export const JourneyCTA = () => {
  const { data } = useSiteSettings();
  const { setActive } = useTab();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const onCta = (e: React.MouseEvent) => {
    // particle burst around the click
    const cx = e.clientX, cy = e.clientY;
    [0, 30, -30, 60, -60].forEach((dx, i) => setTimeout(() => burst(cx + dx, cy + (i % 2 ? -10 : 10)), i * 40));

    if (data?.journey_cta_action === "link" && data?.journey_cta_link) {
      window.open(data.journey_cta_link, "_blank");
    } else {
      setActive("inicio");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const socials: { key: string; val: string }[] = [
    { key: "instagram", val: data?.social_instagram || "" },
    { key: "youtube", val: data?.social_youtube || "" },
    { key: "twitter", val: data?.social_twitter || "" },
    { key: "tiktok", val: data?.social_tiktok || "" },
    { key: "github", val: data?.social_github || "" },
    { key: "linkedin", val: data?.social_linkedin || "" },
    { key: "discord", val: data?.social_discord || "" },
    { key: "whatsapp", val: data?.social_whatsapp || "" },
    { key: "email", val: data?.social_email || "" },
    { key: "website", val: data?.social_website || "" },
  ].filter((s) => s.val.trim().length > 0);

  return (
    <div ref={ref} className="relative mt-32 px-4">
      <div className="mx-auto max-w-2xl text-center">
        <div
          className="neon-divider mx-auto mb-12 w-40 transition-all duration-1000"
          style={{ opacity: visible ? 1 : 0, transform: visible ? "scaleX(1)" : "scaleX(0.3)" }}
        />

        <h3
          className="neon-text text-3xl font-light tracking-tight md:text-5xl transition-all duration-700"
          style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)" }}
        >
          {data?.journey_cta_title || "Minha jornada continua…"}
        </h3>

        <p
          className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-white/70 md:text-lg transition-all duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(16px)",
            transitionDelay: "150ms",
          }}
        >
          {data?.journey_cta_text || "Se você chegou até aqui, talvez seja hora da gente construir algo juntos."}
        </p>

        <div
          className="mt-10 flex justify-center transition-all duration-700"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0) scale(1)" : "translateY(16px) scale(0.96)",
            transitionDelay: "300ms",
          }}
        >
          <button
            onClick={onCta}
            className="btn-neon group relative overflow-hidden px-10 py-4 text-base hover:scale-[1.04] active:scale-[0.98] transition-transform"
            data-interactive
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <Sparkles className="h-4 w-4" />
            {data?.journey_cta_button || "Bora trabalhar junto"}
          </button>
        </div>

        {socials.length > 0 && (
          <div
            className="mt-12 flex flex-wrap justify-center gap-3 transition-all duration-700"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(16px)",
              transitionDelay: "450ms",
            }}
          >
            {socials.map(({ key, val }) => {
              const Icon = socialIcon(key);
              return (
                <a
                  key={key}
                  href={socialHref(key, val)}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={key}
                  data-interactive
                  className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/70 backdrop-blur transition-all duration-300 hover:border-white hover:text-white hover:scale-110"
                  style={{ boxShadow: "0 0 0 1px hsl(var(--neon)/0.1)" }}
                >
                  <Icon className="h-4 w-4" />
                  <span className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                        style={{ boxShadow: "0 0 18px hsl(var(--neon)/0.7)" }} />
                </a>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
