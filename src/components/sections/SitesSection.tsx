import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/hooks/useSiteData";
import { ExternalLink } from "lucide-react";
import { AccentLine } from "@/components/AccentLine";

const useSites = () =>
  useQuery({
    queryKey: ["sites"],
    queryFn: async () => {
      const { data, error } = await supabase.from("sites" as any).select("*").order("position");
      if (error) throw error;
      return (data ?? []) as unknown as {
        id: string; title: string; description: string; banner_url: string; url: string; position: number;
      }[];
    },
  });

export const SitesSection = () => {
  const { data: settings } = useSiteSettings();
  const { data: sites } = useSites();

  return (
    <section id="sites" className="relative px-4 py-32">
      <div className="mx-auto max-w-5xl">
        <div className="mb-14 text-center animate-fade-in-up">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Sites</p>
          <AccentLine className="mt-4" />
          <h2 className="mt-4 neon-text text-3xl font-light md:text-5xl">Sites que desenvolvi</h2>
          <p className="mt-4 text-white/60">{(settings as any)?.sites_intro}</p>
        </div>

        <div className="space-y-8">
          {sites?.map((s, i) => (
            <article
              key={s.id}
              className="neon-border group overflow-hidden animate-fade-in-up"
              style={{ animationDelay: `${i * 100}ms` }}
              data-interactive
            >
              <div className="relative w-full overflow-hidden bg-secondary" style={{ aspectRatio: "1400 / 300" }}>
                {s.banner_url ? (
                  <img src={s.banner_url} alt={s.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/30 text-sm uppercase tracking-widest">
                    Sem banner
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
              </div>
              <div className="p-6 md:p-8">
                <h3 className="text-xl font-medium text-white md:text-2xl">{s.title}</h3>
                <p className="mt-2 text-white/65">{s.description}</p>
                {s.url && (
                  <a href={s.url} target="_blank" rel="noreferrer" className="btn-neon-mini mt-4 inline-flex">
                    Acessar <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </article>
          ))}
          {!sites?.length && (
            <p className="text-center text-white/40">Nenhum site cadastrado ainda.</p>
          )}
        </div>
      </div>
    </section>
  );
};
