import { Particles } from "@/components/Particles";
import { SiteNav } from "@/components/SiteNav";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProductsSection } from "@/components/sections/ProductsSection";
import { JourneySection } from "@/components/sections/JourneySection";
import { useSiteSettings } from "@/hooks/useSiteData";

const Index = () => {
  const { data } = useSiteSettings();
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Particles enabled={data?.particles_enabled ?? true} intensity={data?.particles_intensity ?? 60} />
      <SiteNav />
      <main className="relative z-10">
        <HeroSection />
        <ProductsSection />
        <JourneySection />
        <footer className="border-t border-white/10 py-10 text-center text-xs text-white/40">
          © {new Date().getFullYear()} {data?.name ?? "Portfolio"} · Todos os direitos reservados
        </footer>
      </main>
    </div>
  );
};

export default Index;
