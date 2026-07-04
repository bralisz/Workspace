import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { HomeHero, AboutBlocks } from "@/components/site/HomeContent";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Miguel — Arquivo pessoal" },
      {
        name: "description",
        content:
          "Site pessoal do Miguel — projetos criativos, música, jogos e vida cotidiana. Um sistema operacional reconstruído a partir do ano 2000.",
      },
      { property: "og:title", content: "Miguel — Arquivo pessoal" },
      {
        property: "og:description",
        content: "Arquivo pessoal, projetos criativos, música, jogos e vida diária.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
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
