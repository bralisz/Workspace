import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { HomeHero, AboutBlocks } from "@/components/site/HomeContent";
import { pt } from "@/content";

export const Route = createFileRoute("/")({
  head: () => {
    const m = pt.meta.home;
    return {
      meta: [
        { title: m.title },
        { name: "description", content: m.description },
        { property: "og:title", content: m.ogTitle ?? m.title },
        { property: "og:description", content: m.ogDescription ?? m.description },
        { property: "og:url", content: "https://bralis.site/" },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: "https://bralis.site/" }],
    };
  },
  component: Index,
});

function Index() {
  return (
    <PageShell>
      <HomeHero />
      <AboutBlocks />
    </PageShell>
  );
}
