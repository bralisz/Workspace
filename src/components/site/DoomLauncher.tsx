import { useState } from "react";
import { Gamepad2, X } from "lucide-react";
import { createPortal } from "react-dom";

export function DoomLauncher() {
  const [open, setOpen] = useState(false);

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
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl aspect-[4/3] rounded-lg overflow-hidden glass-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="luna-titlebar h-7 flex items-center justify-between px-2 text-[11px] font-medium">
              <span className="tracking-wide">doom.exe</span>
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
            <iframe
              src="https://archive.org/embed/DoomsharewareEpisode"
              title="DOOM"
              className="w-full h-[calc(100%-1.75rem)] bg-black"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
