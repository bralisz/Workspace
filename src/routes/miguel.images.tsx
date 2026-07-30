import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { adminApi } from "@/features/admin/api";
import { useUploadFile } from "@/features/admin/hooks";
import { SECTION_IMAGE_SLOTS, type SectionImages } from "@/features/site/useSectionImages";
import { Upload as UploadIcon, Save, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/miguel/images")({
  component: ImagesAdminPage,
});

function ImagesAdminPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "section_images"],
    queryFn: () => adminApi.getSetting<SectionImages>("section_images"),
  });
  const [form, setForm] = useState<SectionImages>({});
  const upload = useUploadFile();

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const save = useMutation({
    mutationFn: (value: SectionImages) => adminApi.setSetting("section_images", value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "section_images"] });
      qc.invalidateQueries({ queryKey: ["public", "section_images"] });
      toast.success("Imagens atualizadas.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });

  const setSlot = (k: keyof SectionImages, v: string | null) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function handleUpload(k: keyof SectionImages, file: File) {
    try {
      const up = await upload.mutateAsync(file);
      setSlot(k, up.url);
    } catch {}
  }

  return (
    <AdminShell
      title="Imagens das seções"
      actions={
        <button
          onClick={() => save.mutate(form)}
          disabled={save.isPending}
          className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-sm font-medium flex items-center gap-2"
        >
          <Save className="w-3.5 h-3.5" /> {save.isPending ? "Salvando..." : "Salvar"}
        </button>
      }
    >
      <WallpaperCard />

      {isLoading ? (
        <div className="text-sm text-neutral-500">Carregando...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {SECTION_IMAGE_SLOTS.map((slot) => {
            const value = (form[slot.key] as string | null | undefined) ?? "";
            return (
              <div key={slot.key} className="rounded-xl border border-neutral-900 bg-neutral-900/40 p-5">
                <div className="text-sm font-medium">{slot.label}</div>
                <div className="text-xs text-neutral-500 mt-0.5 mb-3">{slot.hint}</div>

                {value ? (
                  <div className="relative mb-3 rounded-lg overflow-hidden border border-neutral-800 bg-neutral-950">
                    <img src={value} alt="" className="w-full h-40 object-cover" />
                    <button
                      onClick={() => setSlot(slot.key, null)}
                      className="absolute top-2 right-2 p-1 rounded-md bg-black/60 text-white/80 hover:text-white"
                      aria-label="Remover"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="mb-3 h-40 rounded-lg border border-dashed border-neutral-800 flex items-center justify-center text-xs text-neutral-600">
                    Nenhuma imagem
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <label className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs flex items-center gap-2 cursor-pointer hover:bg-neutral-900">
                    <UploadIcon className="w-3.5 h-3.5" />
                    {upload.isPending ? "Enviando..." : "Enviar imagem"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(slot.key, file);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                  <input
                    value={value}
                    onChange={(e) => setSlot(slot.key, e.target.value || null)}
                    placeholder="ou cole uma URL"
                    className="flex-1 min-w-[200px] bg-neutral-950 border border-neutral-800 rounded-md px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AdminShell>
  );
}

function WallpaperCard() {
  const qc = useQueryClient();
  const upload = useUploadFile();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "profile_wallpaper"],
    queryFn: () => adminApi.getSetting<string>("profile_wallpaper"),
  });
  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    if (typeof data === "string") setUrl(data);
  }, [data]);

  const save = useMutation({
    mutationFn: (value: string) => adminApi.setSetting("profile_wallpaper", value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "profile_wallpaper"] });
      qc.invalidateQueries({ queryKey: ["public", "profile_wallpaper"] });
      toast.success("Wallpaper atualizado.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });

  return (
    <div className="mb-6 rounded-xl border border-neutral-900 bg-neutral-900/40 p-5">
      <div className="text-sm font-medium">Wallpaper da página Perfil</div>
      <div className="text-xs text-neutral-500 mt-0.5 mb-3">
        Imagem de fundo da área de trabalho em /profile. Deixe vazio para usar o padrão.
      </div>

      {isLoading ? (
        <div className="text-xs text-neutral-500">Carregando...</div>
      ) : (
        <>
          {url ? (
            <div className="relative mb-3 rounded-lg overflow-hidden border border-neutral-800 bg-neutral-950">
              <img src={url} alt="" className="w-full h-48 object-cover" />
              <button
                onClick={() => setUrl("")}
                className="absolute top-2 right-2 p-1 rounded-md bg-black/60 text-white/80 hover:text-white"
                aria-label="Remover"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="mb-3 h-48 rounded-lg border border-dashed border-neutral-800 flex items-center justify-center text-xs text-neutral-600">
              Usando wallpaper padrão
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <label className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs flex items-center gap-2 cursor-pointer hover:bg-neutral-900">
              <UploadIcon className="w-3.5 h-3.5" />
              {upload.isPending ? "Enviando..." : "Enviar imagem"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.currentTarget.value = "";
                  if (!file) return;
                  try {
                    const up = await upload.mutateAsync(file);
                    setUrl(up.url);
                  } catch {}
                }}
              />
            </label>
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="ou cole uma URL"
              className="flex-1 min-w-[200px] bg-neutral-950 border border-neutral-800 rounded-md px-3 py-1.5 text-xs"
            />
            <button
              onClick={() => save.mutate(url)}
              disabled={save.isPending}
              className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-xs font-medium flex items-center gap-2"
            >
              <Save className="w-3.5 h-3.5" /> {save.isPending ? "Salvando..." : "Salvar wallpaper"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
