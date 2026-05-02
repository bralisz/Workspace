import { useState, createContext, useContext, ReactNode } from "react";

export type TabId = "inicio" | "produtos" | "sites" | "trajetoria";

interface TabCtx {
  active: TabId;
  setActive: (t: TabId) => void;
}

const Ctx = createContext<TabCtx | null>(null);

export const TabProvider = ({ children }: { children: ReactNode }) => {
  const [active, setActive] = useState<TabId>("inicio");
  return <Ctx.Provider value={{ active, setActive }}>{children}</Ctx.Provider>;
};

export const useTab = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useTab must be used within TabProvider");
  return c;
};
