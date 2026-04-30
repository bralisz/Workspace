import { useTab, TabId } from "@/components/TabContext";

const links: { id: TabId; label: string }[] = [
  { id: "inicio", label: "Início" },
  { id: "produtos", label: "Produtos" },
  { id: "trajetoria", label: "Minha Trajetória" },
];

export const SiteNav = () => {
  const { active, setActive } = useTab();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center pt-6">
      <nav className="glass-card flex items-center justify-center gap-2 px-6 py-3 sm:gap-4 sm:px-8 sm:py-3.5 md:gap-6 md:px-10">
        {links.map((l) => (
          <button
            key={l.id}
            onClick={() => setActive(l.id)}
            className={`nav-link whitespace-nowrap ${active === l.id ? "active" : ""}`}
          >
            {l.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
