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
      { title: "Miguel — Arquivo pessoal" },
      { name: "description", content: "Site pessoal do Miguel — projetos criativos, música, jogos e vida cotidiana. Um sistema operacional reconstruído a partir do ano 2000." },
      { name: "author", content: "Miguel" },
      { property: "og:title", content: "Miguel — Arquivo pessoal" },
      { property: "og:description", content: "Site pessoal do Miguel — projetos criativos, música, jogos e vida cotidiana. Um sistema operacional reconstruído a partir do ano 2000." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Miguel — Arquivo pessoal" },
      { name: "twitter:description", content: "Site pessoal do Miguel — projetos criativos, música, jogos e vida cotidiana. Um sistema operacional reconstruído a partir do ano 2000." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/168feae3-64d6-4e5e-9344-7b80c0118692/id-preview-f272cd71--b9042647-1dc8-47d9-9e1c-48aa4667c4d3.lovable.app-1783040004304.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/168feae3-64d6-4e5e-9344-7b80c0118692/id-preview-f272cd71--b9042647-1dc8-47d9-9e1c-48aa4667c4d3.lovable.app-1783040004304.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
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
      <SmoothScroll />
      <Effects />
      <LanguageToggle />
      <Sidebar />
      <MusicPlayerWidget />
      <main className="relative z-10 lg:pr-[200px] lg:pl-0">
        <Outlet />
      </main>
    </div>
  );
}
