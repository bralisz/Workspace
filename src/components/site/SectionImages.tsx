import { motion } from "framer-motion";
import { useSectionImages } from "@/features/site/useSectionImages";
import type { SectionImages } from "@/features/site/useSectionImages";
import { respImg } from "@/lib/img";

type Slot = keyof SectionImages;

function useImg(slot: Slot): { url: string | null; isLoading: boolean } {
  const { data, isLoading } = useSectionImages();
  return { url: (data?.[slot] as string | null | undefined) ?? null, isLoading };
}


/* ---------- Windows 2000 style hero window ---------- */
export function HeroImageWindow({ title = "welcome.bmp" }: { title?: string }) {
  const { url, isLoading } = useImg("hero");
  if (isLoading) {
    return (
      <div
        className="rounded-[3px] overflow-hidden animate-pulse"
        style={{
          background: "#c0c0c0",
          border: "1px solid #000",
          boxShadow: "inset 1px 1px 0 #fff, inset -1px -1px 0 #808080, 0 30px 80px rgba(0,0,0,0.55)",
        }}
      >
        <div className="h-6" style={{ background: "linear-gradient(90deg, #0a246a 0%, #a6caf0 100%)" }} />
        <div className="p-[3px] bg-[#c0c0c0]">
          <div className="bg-white/10" style={{ aspectRatio: "4 / 3" }} />
        </div>
      </div>
    );
  }
  if (!url) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
      className="pointer-events-none select-none"
      style={{ willChange: "transform" }}
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-[3px] overflow-hidden"
        style={{
          background: "#c0c0c0",
          border: "1px solid #000",
          boxShadow:
            "inset 1px 1px 0 #fff, inset -1px -1px 0 #808080, 0 30px 80px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04), 0 0 60px 0 color-mix(in oklab, var(--luna) 22%, transparent)",
        }}
      >
        {/* Classic Windows 2000 titlebar */}
        <div
          className="h-6 flex items-center justify-between px-1.5 text-[11px] font-medium text-white select-none"
          style={{
            background: "linear-gradient(90deg, #0a246a 0%, #a6caf0 100%)",
            fontFamily: "'Tahoma','Segoe UI',sans-serif",
          }}
        >
          <span className="truncate pl-1">{title}</span>
          <div className="flex gap-[2px]">
            <Win2kBtn>_</Win2kBtn>
            <Win2kBtn>□</Win2kBtn>
            <Win2kBtn>×</Win2kBtn>
          </div>
        </div>
        {/* Image body */}
        <div className="p-[3px] bg-[#c0c0c0]">
          <div
            className="overflow-hidden"
            style={{
              boxShadow: "inset 1px 1px 0 #808080, inset -1px -1px 0 #fff",
            }}
          >
            <img
              {...respImg(url, "(max-width: 768px) 100vw, 640px")}
              alt=""
              className="block w-full h-full object-cover"
              style={{ aspectRatio: "4 / 3" }}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Win2kBtn({ children }: { children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center justify-center text-black text-[10px] leading-none"
      style={{
        width: 16,
        height: 14,
        fontFamily: "'Tahoma',sans-serif",
        background: "#c0c0c0",
        border: "1px solid #000",
        boxShadow: "inset 1px 1px 0 #fff, inset -1px -1px 0 #808080",
      }}
    >
      {children}
    </span>
  );
}

/* ---------- Banner (panoramic) ---------- */
export function BannerImage({ slot }: { slot: Slot }) {
  const { url, isLoading } = useImg(slot);
  if (isLoading) {
    return (
      <div
        className="w-full overflow-hidden rounded-xl bg-white/5 animate-pulse"
        style={{
          aspectRatio: "16 / 6",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      />
    );
  }
  if (!url) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
      className="w-full overflow-hidden rounded-xl"
      style={{
        aspectRatio: "16 / 6",
        border: "1px solid rgba(255,255,255,0.08)",
        boxShadow:
          "0 30px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06), 0 0 40px 0 color-mix(in oklab, var(--luna) 14%, transparent)",
      }}
    >
      <motion.img
        {...respImg(url, "100vw")}
        alt=""
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover"
        animate={{ scale: [1, 1.02, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
}

/* ---------- Off-screen image (section 3) ---------- */
export function OffscreenImage() {
  const { url } = useImg("section_03");
  if (!url) return null;
  return (
    <div
      className="hidden md:block absolute right-[-8%] top-1/2 -translate-y-1/2 w-[46vw] max-w-[640px] pointer-events-none select-none"
      aria-hidden
    >
      <motion.div
        initial={{ opacity: 0, x: 40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-15%" }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden rounded-2xl"
        style={{
          aspectRatio: "4 / 5",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow:
            "0 40px 120px rgba(0,0,0,0.65), 0 0 60px 0 color-mix(in oklab, var(--luna) 16%, transparent)",
        }}
      >
        <motion.img
          {...respImg(url, "(max-width: 768px) 100vw, 640px")}
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </div>
  );
}

/* ---------- Section 5 cluster ---------- */
export function ClusterImages() {
  const { url: a } = useImg("section_05_a");
  const { url: b } = useImg("section_05_b");
  const { url: c } = useImg("section_05_c");
  if (!a && !b && !c) return null;

  const wrapStyle = (glow = 12) => ({
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 ${glow * 3}px 0 color-mix(in oklab, var(--luna) ${glow}%, transparent)`,
  });

  return (
    <div className="hidden md:block absolute inset-0 pointer-events-none" aria-hidden>
      {c && (
        <motion.div
          className="absolute left-[-4%] top-[38%] w-[26vw] max-w-[360px] overflow-hidden rounded-2xl"
          style={{ aspectRatio: "4 / 5", ...wrapStyle(14) }}
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.img {...respImg(c, "360px")} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover"
            animate={{ y: [0, -8, 0] }} transition={{ duration: 21, repeat: Infinity, ease: "easeInOut" }} />
        </motion.div>
      )}
      {a && (
        <motion.div
          className="absolute right-[4%] top-[6%] w-[18vw] max-w-[240px] overflow-hidden rounded-xl"
          style={{ aspectRatio: "1 / 1", ...wrapStyle(10) }}
          initial={{ opacity: 0, y: -12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          <motion.img {...respImg(a, "240px")} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover"
            animate={{ y: [0, 6, 0] }} transition={{ duration: 17, repeat: Infinity, ease: "easeInOut" }} />
        </motion.div>
      )}
      {b && (
        <motion.div
          className="absolute right-[-2%] bottom-[8%] w-[22vw] max-w-[300px] overflow-hidden rounded-xl"
          style={{ aspectRatio: "4 / 3", ...wrapStyle(12) }}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        >
          <motion.img {...respImg(b, "300px")} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover"
            animate={{ y: [0, -6, 0] }} transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }} />
        </motion.div>
      )}
    </div>
  );
}
