import { createFileRoute } from "@tanstack/react-router";
import { Globe } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Skeleton } from "@/components/ui/skeleton";
import { usePublicSites } from "@/features/sites/hooks";
import { respImg, respIcon } from "@/lib/img";
import { useT } from "@/lib/i18n";

export const Route = createFileRoute("/sites")({
  head: () => {
    const url = "https://bralis.site/sites";
    return {
      meta: [
        { title: "Sites — Miguel Rodrigues" },
        { name: "description", content: "A curated library of websites I've designed and developed." },
        { property: "og:title", content: "Sites — Miguel Rodrigues" },
        { property: "og:description", content: "A curated library of websites I've designed and developed." },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  component: SitesPage,
});

function SitesPage() {
  const t = useT();
  const { data, isLoading } = usePublicSites();
  const sites = data ?? [];

  return (
    <PageShell>
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-10 sm:py-14">
        <header className="mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            {t("nav.sites")}
          </h1>
          <p className="mt-2 text-sm text-white/60 max-w-2xl">
            Sites que desenvolvi. Clique em uma capa para abrir.
          </p>
        </header>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <SiteCardSkeleton key={i} />
            ))}
          </div>
        ) : sites.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-16 text-center">
            <Globe className="mx-auto mb-3 h-6 w-6 text-white/40" />
            <p className="text-sm text-white/60">Nenhum site publicado ainda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {sites.map((s) => (
              <SiteCard
                key={s.id}
                name={s.name}
                url={s.url}
                icon={s.icon_url}
                cover={s.cover_url}
              />
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}

function SiteCard({
  name,
  url,
  icon,
  cover,
}: {
  name: string;
  url: string;
  icon: string | null;
  cover: string | null;
}) {
  return (
    <article className="group site-card flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.06] hover:shadow-[0_18px_40px_-18px_rgba(150,120,255,0.35)]">
      <header className="mb-3 flex items-center gap-3 min-w-0">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full overflow-hidden border border-white/10 bg-white/[0.05]">
          {icon ? (
            <img
              src={icon}
              srcSet={respIcon(icon)}
              sizes="48px"
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <Globe className="h-5 w-5 text-white/50" />
          )}
        </div>
        <h2 className="truncate text-sm font-medium text-white/90">{name}</h2>
      </header>

      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Abrir ${name} em nova aba`}
        className="relative block flex-1 overflow-hidden rounded-xl border border-white/10 bg-black/40"
        style={{ aspectRatio: "3 / 4" }}
      >
        {cover ? (
          <img
            src={cover}
            srcSet={respImg(cover)}
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 20vw"
            alt={name}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-white/5 to-white/[0.02]">
            <span className="text-xs text-white/40">{name}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
      </a>
    </article>
  );
}

function SiteCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.04] p-3">
      <div className="mb-3 flex items-center gap-3">
        <Skeleton className="h-12 w-12 rounded-full" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="w-full rounded-xl" style={{ aspectRatio: "3 / 4" }} />
    </div>
  );
}
