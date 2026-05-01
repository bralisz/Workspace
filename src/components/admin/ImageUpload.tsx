import { useRef, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Upload, X, ImageIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
  hint?: string;
  aspect?: "banner" | "square" | "free";
}

export const ImageUpload = ({ label, value, onChange, hint, aspect = "free" }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);

  const upload = useCallback(async (file: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Arquivo muito grande (máx 10MB)");
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Apenas imagens são permitidas");
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from("site-uploads").upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("site-uploads").getPublicUrl(path);
      onChange(data.publicUrl);
      toast.success("Imagem enviada");
    } catch (e: any) {
      toast.error(e.message || "Falha no upload");
    } finally {
      setUploading(false);
    }
  }, [onChange]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const f = e.dataTransfer.files?.[0];
    if (f) upload(f);
  };

  const aspectClass =
    aspect === "banner" ? "aspect-[14/3]" : aspect === "square" ? "aspect-square max-w-[140px]" : "min-h-[120px]";

  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-widest text-white/60">{label}</span>
        {hint && <span className="text-[10px] text-white/40">{hint}</span>}
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`group relative cursor-pointer overflow-hidden rounded-xl border ${
          drag ? "border-white/60 bg-white/[0.06]" : "border-white/15 bg-white/[0.02] hover:border-white/30"
        } transition-all duration-300 ${aspectClass}`}
        style={{ boxShadow: drag ? "0 0 24px hsl(var(--neon)/0.25)" : undefined }}
      >
        {value ? (
          <>
            <img src={value} alt={label} className="h-full w-full object-cover" />
            <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-black/70 via-transparent to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
              <span className="text-[10px] uppercase tracking-widest text-white/80">Trocar imagem</span>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onChange(""); }}
                className="rounded-full border border-white/30 bg-black/60 p-1.5 text-white hover:border-white"
                aria-label="Remover"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin text-white/70" />
            ) : (
              <>
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/[0.03]">
                  <Upload className="h-4 w-4 text-white/70" />
                </div>
                <p className="text-xs text-white/70">
                  Arraste uma imagem ou <span className="text-white underline-offset-2">clique para enviar</span>
                </p>
                <p className="text-[10px] text-white/40">PNG, JPG, GIF, WEBP — até 10MB</p>
              </>
            )}
          </div>
        )}

        {uploading && value && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
            <Loader2 className="h-6 w-6 animate-spin text-white" />
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.currentTarget.value = ""; }}
        />
      </div>

      <div className="mt-2 flex items-center gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="ou cole uma URL aqui..."
          className="flex-1 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-1.5 text-xs text-white/80 outline-none focus:border-white/40"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="rounded-lg border border-white/15 px-2 py-1.5 text-[11px] text-white/70 hover:border-white/40 hover:text-white"
          >
            Limpar
          </button>
        )}
      </div>
    </div>
  );
};
