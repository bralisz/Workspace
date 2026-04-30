import { useSiteSettings, useProducts } from "@/hooks/useSiteData";
import { ExternalLink } from "lucide-react";
import { AccentLine } from "@/components/AccentLine";

export const ProductsSection = () => {
  const { data: settings } = useSiteSettings();
  const { data: products } = useProducts();

  return (
    <section id="produtos" className="relative px-4 py-32">
      <div className="mx-auto max-w-5xl">
        <div className="mb-14 text-center animate-fade-in-up">
          <p className="text-xs uppercase tracking-[0.4em] text-white/50">Produtos</p>
          <AccentLine className="mt-4" />
          <h2 className="mt-4 neon-text text-3xl font-light md:text-5xl">O que estou construindo</h2>
          <p className="mt-4 text-white/60">{settings?.products_intro}</p>
        </div>

        <div className="space-y-8">
          {products?.map((p, i) => (
            <article
              key={p.id}
              className="neon-border group overflow-hidden animate-fade-in-up"
              style={{ animationDelay: `${i * 100}ms` }}
              data-interactive
            >
              <div
                className="relative w-full overflow-hidden bg-secondary"
                style={{ aspectRatio: "1400 / 300" }}
              >
                {p.banner_url ? (
                  <img
                    src={p.banner_url}
                    alt={p.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-white/30 text-sm uppercase tracking-widest">
                    Banner 1400 × 300
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
              </div>
              <div className="p-6 md:p-8">
                <h3 className="text-xl font-medium text-white md:text-2xl">{p.title}</h3>
                <p className="mt-2 text-white/65">{p.description}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 flex justify-center">
          <a
            href={settings?.products_cta_link || "#"}
            target="_blank"
            rel="noreferrer"
            className="btn-neon px-10 py-4 text-base"
          >
            Acessar Página Completa
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
