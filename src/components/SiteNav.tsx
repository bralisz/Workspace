import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTab, TabId } from "@/components/TabContext";
import { useSiteSettings } from "@/hooks/useSiteData";

type TabDef = { id: TabId; label: string; order: number; align: "left" | "center" | "right" };

const FALLBACK: TabDef[] = [
  { id: "produtos", label: "Produtos", order: 0, align: "left" },
  { id: "inicio", label: "Início", order: 1, align: "center" },
  { id: "trajetoria", label: "Minha Trajetória", order: 2, align: "right" },
];

const buildTabs = (s: any): TabDef[] => {
  if (!s) return FALLBACK;
  const all = [
    { id: "produtos" as TabId, label: s.tab_produtos_label || "Produtos", order: s.tab_produtos_order ?? 0, visible: s.tab_produtos_visible !== false, align: "left" as const },
    { id: "inicio" as TabId, label: s.tab_inicio_label || "Início", order: s.tab_inicio_order ?? 1, visible: s.tab_inicio_visible !== false, align: "center" as const },
    { id: "trajetoria" as TabId, label: s.tab_trajetoria_label || "Minha Trajetória", order: s.tab_trajetoria_order ?? 2, visible: s.tab_trajetoria_visible !== false, align: "right" as const },
  ];
  return all.filter(t => t.visible).sort((a, b) => a.order - b.order);
};

export const SiteNav = () => {
  const { active, setActive } = useTab();
  const { data: settings } = useSiteSettings();
  const tabs = buildTabs(settings);

  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const navRef = useRef<HTMLDivElement>(null);
  const navInnerRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; opacity: number }>({ left: 0, opacity: 0 });

  const recalc = () => {
    const el = tabRefs.current[active];
    const wrap = navInnerRef.current;
    if (!el || !wrap) { setIndicator(i => ({ ...i, opacity: 0 })); return; }
    const a = el.getBoundingClientRect();
    const b = wrap.getBoundingClientRect();
    setIndicator({ left: a.left - b.left + a.width / 2, opacity: 1 });
  };

  useLayoutEffect(() => { recalc(); }, [active, tabs.length, settings]);
  useEffect(() => {
    const r = () => recalc();
    window.addEventListener("resize", r);
    const timers = [setTimeout(r, 60), setTimeout(r, 300), setTimeout(r, 600)];
    const ro = new ResizeObserver(r);
    if (navRef.current) ro.observe(navRef.current);
    Object.values(tabRefs.current).forEach(el => el && ro.observe(el));
    document.fonts?.ready?.then(r).catch(() => {});
    return () => {
      window.removeEventListener("resize", r);
      timers.forEach(clearTimeout);
      ro.disconnect();
    };
  }, [tabs.length]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || btnRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // If currently active tab gets hidden, switch to first visible
  useEffect(() => {
    if (tabs.length && !tabs.find(t => t.id === active)) {
      setActive(tabs[0].id);
    }
  }, [tabs, active, setActive]);

  const select = (id: TabId) => {
    setActive(id);
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => recalc());
    setTimeout(recalc, 200);
  };

  const renderTab = (t: TabDef) => {
    const isActive = active === t.id;
    return (
      <button
        key={t.id}
        ref={(el) => (tabRefs.current[t.id] = el)}
        onClick={() => select(t.id)}
        data-interactive
        className={`group relative rounded-full border backdrop-blur-xl transition-all duration-500
          ${isActive
            ? "border-white/45 bg-white/[0.08] text-white px-6 py-2.5 text-[12px] font-medium scale-[1.05]"
            : "border-white/10 bg-white/[0.02] text-white/45 px-5 py-2 text-[11px] font-light hover:border-white/30 hover:text-white/80"}
          uppercase tracking-[0.3em]`}
        style={{
          boxShadow: isActive
            ? "0 0 0 1px hsl(var(--neon)/0.35), 0 0 24px hsl(var(--neon)/0.3)"
            : "0 0 0 1px hsl(var(--neon)/0.04)",
        }}
      >
        <span style={isActive ? { textShadow: "0 0 12px hsl(var(--neon)/0.7)" } : undefined}>
          {t.label}
        </span>
      </button>
    );
  };

  const left = tabs.filter(t => t.align === "left");
  const center = tabs.filter(t => t.align === "center");
  const right = tabs.filter(t => t.align === "right");

  return (
    <header className="fixed inset-x-0 top-0 z-50 pointer-events-none">
      {/* Desktop / md+ : left / center / right distribution + external sliding dot */}
      <div ref={navRef} className="pointer-events-auto hidden md:block w-full pt-6 pb-5 px-6">
        <nav ref={navInnerRef} aria-label="Principal" className="relative grid w-full grid-cols-3 items-center">
          <div className="flex items-center justify-start gap-3">{left.map(renderTab)}</div>
          <div className="flex items-center justify-center gap-3">{center.map(renderTab)}</div>
          <div className="flex items-center justify-end gap-3">{right.map(renderTab)}</div>

          {/* Sliding indicator dot — moves to center of active tab */}
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-3 h-1.5 w-1.5 rounded-full bg-white"
            style={{
              left: 0,
              transform: `translateX(${indicator.left}px) translateX(-50%)`,
              opacity: indicator.opacity,
              transition: "transform 550ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease",
              boxShadow: "0 0 10px hsl(var(--neon)), 0 0 22px hsl(var(--neon)/0.55)",
            }}
          />
        </nav>
      </div>

      {/* Mobile : single neon dot trigger */}
      <div className="pointer-events-auto md:hidden flex justify-center pt-5">
        <button
          ref={btnRef}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-black/40 backdrop-blur-xl transition-all duration-300 active:scale-95"
          style={{ boxShadow: open ? "0 0 24px hsl(var(--neon)/0.5)" : "0 0 12px hsl(var(--neon)/0.15)" }}
          data-interactive
        >
          <span
            className="relative block h-1.5 w-1.5 rounded-full bg-white transition-all duration-500"
            style={{
              boxShadow: "0 0 10px hsl(var(--neon)), 0 0 22px hsl(var(--neon)/0.6)",
              transform: open ? "scale(1.6)" : "scale(1)",
            }}
          />
        </button>

        <div
          ref={panelRef}
          className="absolute left-1/2 top-[68px] -translate-x-1/2"
          style={{ pointerEvents: open ? "auto" : "none" }}
        >
          <div
            className="rounded-2xl border border-white/12 bg-black/55 backdrop-blur-2xl px-3 py-3 transition-all duration-400"
            style={{
              opacity: open ? 1 : 0,
              transform: open ? "translateY(0) scale(1)" : "translateY(-10px) scale(0.92)",
              boxShadow: "0 0 0 1px hsl(var(--neon)/0.1), 0 0 30px hsl(var(--neon)/0.18), 0 20px 60px -10px rgba(0,0,0,0.6)",
              minWidth: "240px",
            }}
          >
            <ul className="flex flex-col">
              {tabs.map((t, i) => {
                const isActive = active === t.id;
                return (
                  <li key={t.id}>
                    <button
                      onClick={() => select(t.id)}
                      className="group relative w-full rounded-xl px-4 py-3 text-left text-sm tracking-[0.2em] uppercase text-white/70 transition-all duration-300 hover:bg-white/5 hover:text-white"
                      style={{
                        opacity: open ? 1 : 0,
                        transform: open ? "translateY(0)" : "translateY(-6px)",
                        transition: `opacity 400ms ease ${open ? i * 70 + 80 : 0}ms, transform 400ms ease ${open ? i * 70 + 80 : 0}ms, background-color .3s, color .3s`,
                      }}
                      data-interactive
                    >
                      <span
                        className="mr-3 inline-block h-1.5 w-1.5 rounded-full align-middle transition-all duration-300"
                        style={{
                          backgroundColor: isActive ? "white" : "hsl(0 0% 100% / 0.25)",
                          boxShadow: isActive ? "0 0 10px hsl(var(--neon)), 0 0 20px hsl(var(--neon)/0.5)" : "none",
                        }}
                      />
                      <span style={isActive ? { textShadow: "0 0 10px hsl(var(--neon)/0.55)" } : undefined}>
                        {t.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </header>
  );
};
