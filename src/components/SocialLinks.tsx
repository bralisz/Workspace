import { Instagram, Youtube, Twitter, Github, Linkedin, MessageCircle, Globe, Mail, Music2 } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteData";

const iconMap: Record<string, any> = {
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
  tiktok: Music2,
  github: Github,
  linkedin: Linkedin,
  discord: MessageCircle,
  whatsapp: MessageCircle,
  email: Mail,
  website: Globe,
};

const href = (key: string, val: string) => {
  if (!val) return "";
  if (key === "email") return val.startsWith("mailto:") ? val : `mailto:${val}`;
  if (key === "whatsapp") {
    const d = val.replace(/\D/g, "");
    return d ? `https://wa.me/${d}` : val;
  }
  if (/^https?:\/\//.test(val)) return val;
  return `https://${val}`;
};

export const SocialLinks = ({ size = "md", className = "" }: { size?: "sm" | "md"; className?: string }) => {
  const { data } = useSiteSettings();
  if (!data) return null;
  const items: { key: string; val: string }[] = [
    { key: "instagram", val: data.social_instagram || "" },
    { key: "youtube", val: data.social_youtube || "" },
    { key: "twitter", val: data.social_twitter || "" },
    { key: "tiktok", val: data.social_tiktok || "" },
    { key: "github", val: data.social_github || "" },
    { key: "linkedin", val: data.social_linkedin || "" },
    { key: "discord", val: data.social_discord || "" },
    { key: "whatsapp", val: data.social_whatsapp || "" },
    { key: "email", val: data.social_email || "" },
    { key: "website", val: data.social_website || "" },
  ].filter((i) => i.val.trim().length > 0);

  if (items.length === 0) return null;

  const dim = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const ic = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2.5 ${className}`}>
      {items.map(({ key, val }) => {
        const Icon = iconMap[key] || Globe;
        return (
          <a
            key={key}
            href={href(key, val)}
            target="_blank"
            rel="noreferrer"
            aria-label={key}
            data-interactive
            className={`group relative flex ${dim} items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-white/70 backdrop-blur transition-all duration-300 hover:border-white hover:text-white hover:scale-110`}
            style={{ boxShadow: "0 0 0 1px hsl(var(--neon)/0.06)" }}
          >
            <Icon className={ic} />
            <span
              className="pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{ boxShadow: "0 0 18px hsl(var(--neon)/0.7)" }}
            />
          </a>
        );
      })}
    </div>
  );
};
