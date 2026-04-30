import { useEffect, useState } from "react";

const links = [
  { id: "inicio", label: "Início" },
  { id: "produtos", label: "Produtos" },
  { id: "trajetoria", label: "Minha Trajetória" },
];

export const SiteNav = () => {
  const [active, setActive] = useState("inicio");

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    links.forEach((l) => {
      const el = document.getElementById(l.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center pt-5">
      <nav className="glass-card flex items-center gap-1 px-3 py-2">
        {links.map((l) => (
          <a
            key={l.id}
            href={`#${l.id}`}
            className={`nav-link ${active === l.id ? "active" : ""}`}
          >
            {l.label}
          </a>
        ))}
      </nav>
    </header>
  );
};
