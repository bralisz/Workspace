import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Home, FolderKanban, Mail, User, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useT } from "@/lib/i18n";

const nav = [
  { to: "/", labelKey: "nav.home", icon: Home },
  { to: "/projects", labelKey: "nav.projects", icon: FolderKanban },
  { to: "/sites", labelKey: "nav.sites", icon: Globe },
  { to: "/contact", labelKey: "nav.contact", icon: Mail },
  { to: "/profile", labelKey: "nav.profile", icon: User },
] as const;

export function Sidebar() {
  const t = useT();
  const [collapsed, setCollapsed] = useState(false);
  const [closed, setClosed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <>
      {/* Desktop miguel.exe window */}
      <AnimatePresence initial={false} mode="wait">
        {!collapsed && !closed ? (
          <motion.aside
            key="open"
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 240 }}
            className="fixed top-4 right-4 z-40 w-[178px] hidden lg:flex flex-col rounded-md overflow-hidden glass-panel"
          >
            <div className="luna-titlebar h-6 flex items-center justify-between px-1.5 text-[10px] font-medium shrink-0">
              <span className="tracking-wide">miguel.exe</span>
              <div className="flex gap-0.5">
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  title="Minimizar"
                  aria-label="Minimizar"
                  className="win-btn !w-3.5 !h-3.5 text-[8px]"
                >
                  −
                </button>
                <button
                  type="button"
                  title="Maximizar"
                  aria-label="Maximizar"
                  className="win-btn !w-3.5 !h-3.5 text-[8px]"
                >
                  □
                </button>
                <button
                  type="button"
                  onClick={() => setClosed(true)}
                  title="Fechar"
                  aria-label="Fechar"
                  className="win-btn win-btn-close !w-3.5 !h-3.5 text-[8px]"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="px-3 py-3 flex flex-col text-sm">
              <div className="pb-2.5 border-b border-white/5">
                <p className="mono-caption normal-case tracking-normal text-[9px] text-white/65 leading-snug">
                  {t("sidebar.tagline")}
                </p>
              </div>

              <nav className="mt-2.5">
                <ul className="space-y-px">
                  {nav.map(({ to, labelKey, icon: Icon }) => {
                    const active = pathname === to;
                    return (
                      <li key={to}>
                        <Link
                          to={to}
                          className={`w-full flex items-center gap-2 px-1.5 py-1 rounded border transition-colors ${
                            active
                              ? "bg-[color:var(--luna)]/15 border-[color:var(--luna)]/30 text-white"
                              : "border-transparent hover:bg-white/5 hover:border-white/10 text-white/70 hover:text-white"
                          }`}
                        >
                          <Icon size={10} className={active ? "text-[color:var(--luna)]" : "opacity-55"} />
                          <span className="text-[10px] tracking-wider">{t(labelKey)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

            </div>
          </motion.aside>
        ) : (
          <motion.button
            key="closed"
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 60, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 240 }}
            onClick={() => { setCollapsed(false); setClosed(false); }}
            className="fixed top-4 right-4 z-40 w-9 hidden lg:flex flex-col items-center py-1.5 rounded-md glass-panel hover:border-[color:var(--luna)]/30 transition-colors"
            title="Restaurar"
          >
            <div className="luna-titlebar w-full h-7 rounded-t-[3px] flex items-center justify-center text-[10px]">◨</div>
            <div className="flex flex-col gap-1 mt-3 w-full px-1.5">
              {nav.map(({ to, icon: Icon, labelKey }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full aspect-square flex items-center justify-center rounded hover:bg-white/10 text-white/70 hover:text-[color:var(--luna)] transition-colors"
                  title={t(labelKey)}
                >
                  <Icon size={14} />
                </Link>
              ))}
            </div>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile floating glass dock */}
      <motion.nav
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 22, stiffness: 220, delay: 0.2 }}
        className="mobile-dock lg:hidden fixed z-50 left-1/2 -translate-x-1/2 bottom-4 flex items-center gap-1 px-2 py-2 rounded-full"
        aria-label="Navegação"
      >
        {[nav[1], nav[2], nav[0], nav[3], nav[4]].map(({ to, icon: Icon, labelKey }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              aria-label={t(labelKey)}
              title={t(labelKey)}
              className={`mobile-dock-btn ${active ? "is-active" : ""}`}
            >
              <Icon size={18} strokeWidth={1.8} />
            </Link>
          );
        })}
      </motion.nav>
    </>
  );
}
