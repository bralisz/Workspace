import { useEffect } from "react";

/** Adds .scrolling on <html> while user is scrolling, removes after idle. */
export const useScrollbarAutoHide = (idleMs = 900) => {
  useEffect(() => {
    let t: number | undefined;
    const html = document.documentElement;
    const onScroll = () => {
      html.classList.add("scrolling");
      window.clearTimeout(t);
      t = window.setTimeout(() => html.classList.remove("scrolling"), idleMs);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("wheel", onScroll, { passive: true });
    document.addEventListener("touchmove", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("wheel", onScroll);
      document.removeEventListener("touchmove", onScroll);
      window.clearTimeout(t);
    };
  }, [idleMs]);
};
