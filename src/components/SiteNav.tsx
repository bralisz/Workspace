import { useTab, TabId } from "@/components/TabContext";

const links: { id: TabId; label: string }[] = [
  { id: "inicio", label: "Início" },
  { id: "produtos", label: "Produtos" },
  { id: "trajetoria", label: "Minha Trajetória" },
];

export const SiteNav = () => {
  const { active, setActive } = useTab();

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center pt-5">
      <nav className="glass-card flex items-center gap-1 px-3 py-2">
        {links.map((l) => (
          <button
            key={l.id}
            onClick={() => setActive(l.id)}
            className={`nav-link ${active === l.id ? "active" : ""}`}
          >
            {l.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
