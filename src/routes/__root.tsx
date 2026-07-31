import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "@/lib/i18n";
import { Sidebar } from "@/components/site/Sidebar";
import { Effects } from "@/components/site/Effects";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { LanguageToggle } from "@/components/site/LanguageToggle";
import { MusicPlayerWidget } from "@/components/site/MusicPlayerWidget";
import { AccentTheme } from "@/components/site/AccentTheme";
import { CursorConfigStyle } from "@/components/site/CursorConfigStyle";
import { MouseLight } from "@/components/site/MouseLight";
import { LoadingScreen } from "@/components/site/LoadingScreen";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A página que você procura não existe ou foi movida.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Voltar para o início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Esta página não carregou
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Algo deu errado. Tente atualizar ou voltar para o início.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Tentar novamente
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Início
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Miguel Rodrigues | @Bralis" },
      { name: "description", content: "Um espaço onde organizo meus projetos, interesses e o que venho criando na internet." },
      { name: "author", content: "Miguel" },
      { name: "google-site-verification", content: "9u5jJLzgz_Nrw95U7vl1P60l_p8KCw0eHEZKH_N5uOU" },
      { property: "og:title", content: "Miguel Rodrigues | @Bralis" },
      { property: "og:description", content: "Um espaço onde organizo meus projetos, interesses e o que venho criando na internet." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Miguel Rodrigues | @Bralis" },
      { name: "twitter:description", content: "Um espaço onde organizo meus projetos, interesses e o que venho criando na internet." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/1rh1ZOuIQEhYfWwwMo8ajBqOLea2/social-images/social-1785207364804-Captura_de_tela_2026-07-27_235543.webp" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/1rh1ZOuIQEhYfWwwMo8ajBqOLea2/social-images/social-1785207364804-Captura_de_tela_2026-07-27_235543.webp" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" },
      { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
      {
        rel: "preload",
        as: "image",
        href: "/__l5e/assets-v1/8074f31d-a146-4003-a1cb-ff54d61a63c9/mario-loading.gif",
        fetchpriority: "high",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: "Miguel Rodrigues | @Bralis",
              url: "https://bralis.site",
            },
            {
              "@type": "Person",
              name: "Miguel Rodrigues",
              alternateName: "@Bralis",
              url: "https://bralis.site",
              sameAs: ["https://bralis.site/profile"],
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <AccentTheme />
        <CursorConfigStyle />
        <SiteLayout />
        <Toaster />
      </I18nProvider>
    </QueryClientProvider>
  );
}

function SiteLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdmin = pathname.startsWith("/miguel");

  if (isAdmin) {
    return <Outlet />;
  }

  return (
    <div className="relative min-h-screen bg-[#090909] text-white overflow-x-hidden">
      <div className="ambient-bg" aria-hidden />
      <MouseLight />
      <SmoothScroll />
      <Effects />
      <LanguageToggle />
      <Sidebar />
      <MusicPlayerWidget />
      <main className="relative z-10 lg:pr-[200px] lg:pl-0">
        <Outlet />
      </main>
      <LoadingScreen />
    </div>
  );
}
