import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { HomeHero, AboutBlocks } from "@/components/site/HomeContent";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Miguel — Personal archive" },
      {
        name: "description",
        content:
          "Miguel's personal site — creative projects, music, games and daily life. An operating system rebuilt from the year 2000.",
      },
      { property: "og:title", content: "Miguel — Personal archive" },
      {
        property: "og:description",
        content: "Personal archive, creative projects, music, games and daily life.",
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
