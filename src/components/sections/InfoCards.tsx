import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import * as LucideIcons from "lucide-react";
import { Sparkles } from "lucide-react";

const useInfoCards = () =>
  useQuery({
    queryKey: ["info_cards"],
    queryFn: async () => {
      const { data, error } = await supabase.from("info_cards" as any).select("*").order("position");
      if (error) throw error;
      return (data ?? []) as unknown as { id: string; title: string; description: string; icon: string; position: number }[];
    },
  });

const Icon = ({ name }: { name: string }) => {
  const Cmp = (LucideIcons as any)[name] ?? Sparkles;
  return <Cmp className="h-5 w-5 text-white" strokeWidth={1.5} />;
};

export const InfoCards = () => {
  const { data } = useInfoCards();
  if (!data?.length) return null;

  return (
    <section className="relative px-4 pb-10">
      <div className="mx-auto grid w-full max-w-5xl gap-5 sm:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {data.map((c, i) => (
          <article
            key={c.id}
            className="group relative animate-fade-in-up rounded-2xl border border-white/12 bg-black/55 p-6 backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-white/40"
            style={{
              animationDelay: `${i * 90}ms`,
              boxShadow: "0 0 0 1px hsl(var(--neon)/0.05), 0 0 24px hsl(var(--neon)/0.05)",
            }}
            data-interactive
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow =
                "0 0 0 1px hsl(var(--neon)/0.35), 0 0 30px hsl(var(--neon)/0.2)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow =
                "0 0 0 1px hsl(var(--neon)/0.05), 0 0 24px hsl(var(--neon)/0.05)";
            }}
          >
            <div className="flex flex-col items-center text-center">
              <div
                className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/25 bg-black/70 transition-all duration-300 group-hover:border-white/70"
                style={{ boxShadow: "0 0 14px hsl(var(--neon)/0.12)" }}
              >
                <Icon name={c.icon} />
              </div>
              <h3 className="text-base font-medium tracking-wide text-white">{c.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">{c.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
