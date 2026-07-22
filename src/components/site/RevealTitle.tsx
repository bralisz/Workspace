import { useEffect, useMemo, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

interface RevealTitleProps {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  delay?: number;
  style?: CSSProperties;
}


// Common visually-similar typo neighbours, with graphemes chosen so it looks
// like a real slip rather than a bug. Never mutates whitespace.
const TYPO_MAP: Record<string, string> = {
  a: "s", s: "a", d: "f", f: "d", g: "h", h: "g", j: "k", k: "j", l: "k",
  q: "w", w: "q", e: "r", r: "t", t: "y", y: "u", u: "i", i: "o", o: "p", p: "o",
  z: "x", x: "z", c: "v", v: "c", b: "n", n: "m", m: "n",
  á: "s", à: "s", â: "s", ã: "s", ä: "s",
  é: "r", ê: "r", è: "r",
  í: "o", î: "o",
  ó: "p", ô: "p", õ: "p",
  ú: "i", û: "i", ü: "i",
  ç: "x",
};

function pickTypoIndex(text: string): { index: number; wrong: string } | null {
  // Prefer a mid-word letter after the 2nd character; skip whitespace + first/last.
  const candidates: number[] = [];
  for (let i = 2; i < text.length - 1; i++) {
    const ch = text[i];
    if (/\s/.test(ch)) continue;
    if (TYPO_MAP[ch.toLowerCase()]) candidates.push(i);
  }
  if (candidates.length === 0) return null;
  const idx = candidates[Math.floor(candidates.length / 2)];
  const orig = text[idx];
  const wrong = TYPO_MAP[orig.toLowerCase()];
  return { index: idx, wrong: orig === orig.toUpperCase() ? wrong.toUpperCase() : wrong };
}

// Slightly-variable keystroke delay so it feels human.
function keystrokeDelay(ch: string): number {
  if (/\s/.test(ch)) return 90 + Math.random() * 80;
  const base = 55 + Math.random() * 65;
  // Occasional micro-pause on some letters
  if (Math.random() < 0.08) return base + 90 + Math.random() * 120;
  return base;
}

/**
 * Typewriter title reveal with one natural typo + backspace + correction.
 * Plays only the first time the element enters the viewport, then stays put.
 */
export function RevealTitle({
  as: Tag = "h2",
  className,
  children,
  delay = 0,
  style,
}: RevealTitleProps) {

  const ref = useRef<HTMLElement>(null);
  const text = useMemo(() => {
    if (typeof children === "string" || typeof children === "number") return String(children);
    return "";
  }, [children]);

  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !text) return;

    // Weak devices / reduced motion / touch: skip the typewriter and just show
    // the final string. Avoids 60+ setState calls and long RAF/timer chains.
    const reduced =
      typeof window !== "undefined" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        window.matchMedia("(pointer: coarse)").matches ||
        (navigator as Navigator & { deviceMemory?: number }).deviceMemory !== undefined &&
          ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) <= 4);
    if (reduced) {
      setDisplayed(text);
      setDone(true);
      return;
    }

    // Reset if the source text changes (e.g. i18n switch).
    startedRef.current = false;
    setDisplayed("");
    setDone(false);

    let cancelled = false;
    let timers: ReturnType<typeof setTimeout>[] = [];
    const wait = (ms: number) => new Promise<void>((res) => {
      const t = setTimeout(res, ms);
      timers.push(t);
    });

    const typo = pickTypoIndex(text);
    let current = "";

    const run = async () => {
      if (cancelled) return;
      await wait(delay * 1000);
      for (let i = 0; i < text.length; i++) {
        if (cancelled) return;

        if (typo && i === typo.index) {
          // Type the wrong letter, brief pause, backspace, then the correct one.
          current += typo.wrong;
          setDisplayed(current);
          await wait(140 + Math.random() * 120);
          current = current.slice(0, -1);
          setDisplayed(current);
          await wait(90 + Math.random() * 90);
        }

        const ch = text[i];
        current += ch;
        setDisplayed(current);
        await wait(keystrokeDelay(ch));
      }
      if (!cancelled) setDone(true);
    };

    const start = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      run();
    };

    const rect = el.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.95 && rect.bottom > 0;
    if (inView) {
      start();
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              start();
              io.disconnect();
              break;
            }
          }
        },
        { threshold: 0.15 },
      );
      io.observe(el);
      return () => {
        cancelled = true;
        timers.forEach(clearTimeout);
        io.disconnect();
      };
    }

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [text, delay]);

  const Component = Tag as ElementType;

  // Non-string children: render as-is (no typewriter transform).
  if (!text) {
    return (
      <Component ref={ref as never} className={className} style={style}>
        {children}
      </Component>
    );
  }

  return (
    <Component
      ref={ref as never}
      className={className}
      aria-label={text}
      style={{ whiteSpace: "pre-wrap", ...(style ?? {}) }}
    >
      <span aria-hidden="true">{displayed}</span>
      <span
        aria-hidden="true"
        className="rt-caret"
        data-done={done ? "true" : "false"}
      >
        |
      </span>
    </Component>
  );
}

