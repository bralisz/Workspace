import { Particles } from "@/components/Particles";
import { SiteNav } from "@/components/SiteNav";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProductsSection } from "@/components/sections/ProductsSection";
import { JourneySection } from "@/components/sections/JourneySection";
import { useSiteSettings } from "@/hooks/useSiteData";
import { TabProvider, useTab } from "@/components/TabContext";

const TabContent = () => {
  const { active } = useTab();
  return (
    <main key={active} className="relative z-10 pt-28 animate-fade-in-up">
      {active === "inicio" && <HeroSection />}
      {active === "produtos" && <ProductsSection />}
      {active === "trajetoria" && <JourneySection />}
    </main>
  );
};

const Index = () => {
  const { data } = useSiteSettings();
  return (
    <TabProvider>
      <div className="relative min-h-screen overflow-x-hidden">
        <Particles enabled={data?.particles_enabled ?? true} intensity={data?.particles_intensity ?? 60} />
        <SiteNav />
        <TabContent />
        <footer className="relative z-10 border-t border-white/10 py-8 text-center text-xs text-white/40">
          © {new Date().getFullYear()} Miguel Moreira. Todos os direitos reservados.
        </footer>
      </div>
    </TabProvider>
  );
};

export default Index;
