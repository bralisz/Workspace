import { useEffect, useRef, useState } from "react";
import { Gamepad2, X, Maximize2 } from "lucide-react";
import { createPortal } from "react-dom";
import doomZip from "@/assets/doom.zip.asset.json";

declare global {
  interface Window {
    Dos?: (canvas: HTMLCanvasElement, options?: unknown) => {
      ready: (cb: (fs: { extract: (url: string) => Promise<void> }, main: (args: string[]) => Promise<unknown>) => void) => void;
    };
  }
}

const JSDOS_SRC = "https://js-dos.com/6.22/current/js-dos.js";

function loadJsDos(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.Dos) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${JSDOS_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("failed to load js-dos")));
      return;
    }
    const s = document.createElement("script");
    s.src = JSDOS_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("failed to load js-dos"));
    document.head.appendChild(s);
  });
}

export function DoomLauncher() {
  const [open, setOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const bootedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      bootedRef.current = false;
      return;
    }
    if (bootedRef.current) return;
    bootedRef.current = true;
    setStatus("loading");

    let cancelled = false;
    (async () => {
      try {
        await loadJsDos();
        if (cancelled || !canvasRef.current || !window.Dos) return;
        window.Dos(canvasRef.current, {
          wdosboxUrl: "https://js-dos.com/6.22/current/wdosbox.js",
          onload: () => {},
        }).ready((fs, main) => {
          fs.extract(doomZip.url).then(() => {
            setStatus("ready");
            main(["-c", "DOOM.EXE"]).then(() => {
              // Lock pointer so mouse look/fire works cleanly
              canvasRef.current?.requestPointerLock?.();
            });
          }).catch(() => setStatus("error"));
        });
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open]);

  const openGame = () => {
    setOpen(true);
    // Fullscreen must be requested from the click gesture
    requestAnimationFrame(() => {
      containerRef.current?.requestFullscreen?.().catch(() => {});
    });
  };


  const requestFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Play DOOM"
        aria-label="Play DOOM"
        className="fixed z-40 bottom-4 left-4 w-10 h-10 rounded-full flex items-center justify-center glass-panel text-white/70 hover:text-[color:var(--luna)] hover:border-[color:var(--luna)]/40 transition-colors"
      >
        <Gamepad2 size={18} strokeWidth={1.8} />
      </button>

      {open && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-[100] bg-black flex flex-col">
          <div className="luna-titlebar h-7 flex items-center justify-between px-2 text-[11px] font-medium shrink-0">
            <span className="tracking-wide">doom.exe — DOS</span>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={requestFullscreen}
                className="win-btn !w-4 !h-4 text-[9px] flex items-center justify-center"
                aria-label="Tela cheia"
                title="Tela cheia"
              >
                <Maximize2 size={9} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="win-btn win-btn-close !w-4 !h-4 text-[9px] flex items-center justify-center"
                aria-label="Fechar"
                title="Fechar"
              >
                <X size={10} />
              </button>
            </div>
          </div>

          <div
            ref={containerRef}
            className="flex-1 relative bg-black flex items-center justify-center overflow-hidden"
          >
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-full"
              style={{ imageRendering: "pixelated" }}
            />
            {status === "loading" && (
              <div className="absolute inset-0 flex items-center justify-center bg-black text-green-400 font-mono text-xs md:text-sm p-6 pointer-events-none">
                <pre className="whitespace-pre-wrap leading-relaxed">
{`C:\\DOOM> loading DOSBox...
C:\\DOOM> mounting DOOM.WAD (10.4 MB)
C:\\DOOM> initializing sound blaster...
C:\\DOOM> _`}
                </pre>
              </div>
            )}
            {status === "error" && (
              <div className="absolute inset-0 flex items-center justify-center text-red-400 font-mono text-sm">
                Falha ao carregar DOOM. Recarregue a página.
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
