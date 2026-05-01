import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTab, TabId } from "@/components/TabContext";

const links: { id: TabId; label: string }[] = [
  { id: "inicio", label: "Início" },
  { id: "produtos", label: "Produtos" },
  { id: "trajetoria", label: "Minha Trajetória" },
];

export const SiteNav = () => {
  const { active, setActive } = useTab();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  // Refs to each desktop tab to compute the indicator position
  const navRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  const recalc = () => {
    const el = tabRefs.current[active];
    const wrap = navRef.current;
    if (!el || !wrap) return;
    const a = el.getBoundingClientRect();
    const b = wrap.getBoundingClientRect();
    setIndicator({ left: a.left - b.left + a.width / 2, width: a.width });
  };

  useLayoutEffect(() => { recalc(); }, [active]);
  useEffect(() => {
    const r = () => recalc();
    window.addEventListener("resize", r);
    const t = setTimeout(r, 50);
    return () => { window.removeEventListener("resize", r); clearTimeout(t); };
  }, []);

  // Close mobile menu on outside click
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

  const select = (id: TabId) => {
    setActive(id);
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 pointer-events-none">
      {/* Desktop / md+ : separated transparent pill buttons + external sliding dot */}
      <div ref={navRef} className="pointer-events-auto hidden md:block w-full pt-6 pb-5">
        <nav aria-label="Principal" className="relative flex w-full items-center justify-center gap-3 lg:gap-4">
          {links.map((l) => {
            const isActive = active === l.id;
            return (
              <button
                key={l.id}
                ref={(el) => (tabRefs.current[l.id] = el)}
                onClick={() => select(l.id)}
                data-interactive
                className={`group relative rounded-full border px-5 py-2 text-[11px] uppercase tracking-[0.3em] backdrop-blur-xl transition-all duration-300
                  ${isActive
                    ? "border-white/40 bg-white/[0.06] text-white"
                    : "border-white/10 bg-white/[0.02] text-white/55 hover:border-white/30 hover:bg-white/[0.05] hover:text-white"
                  }`}
                style={{
                  boxShadow: isActive
                    ? "0 0 0 1px hsl(var(--neon)/0.25), 0 0 18px hsl(var(--neon)/0.25)"
                    : "0 0 0 1px hsl(var(--neon)/0.04)",
                }}
              >
                <span style={isActive ? { textShadow: "0 0 10px hsl(var(--neon)/0.55)" } : undefined}>
                  {l.label}
                </span>
              </button>
            );
          })}

          {/* External sliding indicator dot — sits BELOW the active tab */}
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-3 h-1.5 w-1.5 rounded-full bg-white"
            style={{
              left: indicator.left,
              transform: "translateX(-50%)",
              transition: "left 500ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease",
              opacity: indicator.width ? 1 : 0,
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
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              boxShadow: open ? "0 0 0 6px hsl(var(--neon)/0.05), 0 0 0 14px hsl(var(--neon)/0.03)" : "none",
              transition: "box-shadow 600ms ease",
            }}
          />
          <span
            className="relative block h-1.5 w-1.5 rounded-full bg-white transition-all duration-500"
            style={{
              boxShadow: "0 0 10px hsl(var(--neon)), 0 0 22px hsl(var(--neon)/0.6)",
              transform: open ? "scale(1.6)" : "scale(1)",
              opacity: open ? 0.95 : 1,
            }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-full border border-white/40"
            style={{
              opacity: open ? 0 : 0,
              animation: open ? "ring-expand 700ms ease-out" : undefined,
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
              minWidth: "220px",
            }}
          >
            <ul className="flex flex-col">
              {links.map((l, i) => {
                const isActive = active === l.id;
                return (
                  <li key={l.id}>
                    <button
                      onClick={() => select(l.id)}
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
                        {l.label}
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
