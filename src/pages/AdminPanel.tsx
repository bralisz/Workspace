import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useSiteSettings, useProducts, useJourney } from "@/hooks/useSiteData";
import { useQuery } from "@tanstack/react-query";
import { Plus, Trash2, LogOut, Save, ArrowUp, ArrowDown } from "lucide-react";
import { ImageUpload } from "@/components/admin/ImageUpload";

const Field = ({ label, ...rest }: any) => (
  <label className="block">
    <span className="text-[11px] uppercase tracking-widest text-white/60">{label}</span>
    <input
      {...rest}
      className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-white/60"
    />
  </label>
);
const Area = ({ label, ...rest }: any) => (
  <label className="block">
    <span className="text-[11px] uppercase tracking-widest text-white/60">{label}</span>
    <textarea
      {...rest}
      className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-white/60"
      rows={3}
    />
  </label>
);

const AdminPanel = () => {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [authChecked, setAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const { data: settings } = useSiteSettings();
  const { data: products } = useProducts();
  const { data: journey } = useJourney();
  const { data: sitesData } = useQuery({
    queryKey: ["sites"],
    queryFn: async () => {
      const { data, error } = await supabase.from("sites" as any).select("*").order("position");
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });
  const { data: infoData } = useQuery({
    queryKey: ["info_cards"],
    queryFn: async () => {
      const { data, error } = await supabase.from("info_cards" as any).select("*").order("position");
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });

  const [s, setS] = useState<any>(null);
  const [pList, setPList] = useState<any[]>([]);
  const [jList, setJList] = useState<any[]>([]);
  const [siteList, setSiteList] = useState<any[]>([]);
  const [infoList, setInfoList] = useState<any[]>([]);

  useEffect(() => { setS(settings); }, [settings]);
  useEffect(() => { setPList(products ?? []); }, [products]);
  useEffect(() => { setJList(journey ?? []); }, [journey]);
  useEffect(() => { setSiteList(sitesData ?? []); }, [sitesData]);
  useEffect(() => { setInfoList(infoData ?? []); }, [infoData]);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) { nav("/miguel", { replace: true }); return; }
      supabase.rpc("has_role", { _user_id: session.user.id, _role: "admin" }).then(({ data }) => {
        setIsAdmin(!!data); setAuthChecked(true);
      });
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) { nav("/miguel", { replace: true }); return; }
      supabase.rpc("has_role", { _user_id: data.session.user.id, _role: "admin" }).then(({ data: r }) => {
        setIsAdmin(!!r); setAuthChecked(true);
      });
    });
    return () => sub.subscription.unsubscribe();
  }, [nav]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["site_settings"] });
    qc.invalidateQueries({ queryKey: ["products"] });
    qc.invalidateQueries({ queryKey: ["journey"] });
    qc.invalidateQueries({ queryKey: ["sites"] });
    qc.invalidateQueries({ queryKey: ["info_cards"] });
  };

  const saveSettings = async () => {
    if (!s?.id) return;
    const { error } = await supabase.from("site_settings").update({
      name: s.name, role: s.role, bio: s.bio, avatar_url: s.avatar_url,
      hero_button_text: s.hero_button_text, hero_button_link: s.hero_button_link,
      hero_subtitle: s.hero_subtitle,
      products_intro: s.products_intro, products_cta_link: s.products_cta_link,
      sites_intro: s.sites_intro,
      journey_intro: s.journey_intro,
      journey_cta_title: s.journey_cta_title, journey_cta_text: s.journey_cta_text,
      journey_cta_button: s.journey_cta_button, journey_cta_action: s.journey_cta_action,
      journey_cta_link: s.journey_cta_link,
      social_instagram: s.social_instagram, social_youtube: s.social_youtube,
      social_twitter: s.social_twitter, social_tiktok: s.social_tiktok,
      social_github: s.social_github, social_linkedin: s.social_linkedin,
      social_discord: s.social_discord, social_whatsapp: s.social_whatsapp,
      social_email: s.social_email, social_website: s.social_website,
      particles_enabled: s.particles_enabled, particles_intensity: s.particles_intensity,
      tab_inicio_label: s.tab_inicio_label, tab_inicio_visible: s.tab_inicio_visible, tab_inicio_order: s.tab_inicio_order,
      tab_produtos_label: s.tab_produtos_label, tab_produtos_visible: s.tab_produtos_visible, tab_produtos_order: s.tab_produtos_order,
      tab_sites_label: s.tab_sites_label, tab_sites_visible: s.tab_sites_visible, tab_sites_order: s.tab_sites_order,
      tab_trajetoria_label: s.tab_trajetoria_label, tab_trajetoria_visible: s.tab_trajetoria_visible, tab_trajetoria_order: s.tab_trajetoria_order,
      updated_at: new Date().toISOString(),
    } as any).eq("id", s.id);
    if (error) return toast.error(error.message);
    toast.success("Configurações salvas"); refresh();
  };

  // Sites CRUD
  const saveSite = async (it: any) => {
    const { id, ...rest } = it;
    const { error } = id?.startsWith("new-")
      ? await supabase.from("sites" as any).insert({ ...rest })
      : await supabase.from("sites" as any).update(rest).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Site salvo"); refresh();
  };
  const delSite = async (id: string) => {
    if (id.startsWith("new-")) { setSiteList(siteList.filter(x => x.id !== id)); return; }
    const { error } = await supabase.from("sites" as any).delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removido"); refresh();
  };
  const addSite = () => setSiteList([...siteList, { id: `new-${Date.now()}`, title: "Novo site", description: "", banner_url: "", url: "", position: siteList.length }]);

  // Info cards CRUD
  const saveInfo = async (it: any) => {
    const { id, ...rest } = it;
    const { error } = id?.startsWith("new-")
      ? await supabase.from("info_cards" as any).insert({ ...rest })
      : await supabase.from("info_cards" as any).update(rest).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Card salvo"); refresh();
  };
  const delInfo = async (id: string) => {
    if (id.startsWith("new-")) { setInfoList(infoList.filter(x => x.id !== id)); return; }
    const { error } = await supabase.from("info_cards" as any).delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removido"); refresh();
  };
  const addInfo = () => setInfoList([...infoList, { id: `new-${Date.now()}`, title: "Novo card", description: "", icon: "Sparkles", position: infoList.length }]);

  const saveProduct = async (p: any) => {
    const { id, ...rest } = p;
    const { error } = id?.startsWith("new-")
      ? await supabase.from("products").insert({ ...rest })
      : await supabase.from("products").update(rest).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Produto salvo"); refresh();
  };
  const delProduct = async (id: string) => {
    if (id.startsWith("new-")) { setPList(pList.filter(x => x.id !== id)); return; }
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removido"); refresh();
  };
  const addProduct = () => setPList([...pList, { id: `new-${Date.now()}`, title: "Novo produto", description: "", banner_url: "", position: pList.length }]);

  const saveJourney = async (j: any) => {
    const { id, ...rest } = j;
    const { error } = id?.startsWith("new-")
      ? await supabase.from("journey").insert({ ...rest })
      : await supabase.from("journey").update(rest).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Etapa salva"); refresh();
  };
  const delJourney = async (id: string) => {
    if (id.startsWith("new-")) { setJList(jList.filter(x => x.id !== id)); return; }
    const { error } = await supabase.from("journey").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Removido"); refresh();
  };
  const addJourney = () => setJList([...jList, { id: `new-${Date.now()}`, title: "Nova fase", period: "", description: "", image_url: "", avatar_url: "", link_url: "", link_label: "", position: jList.length }]);

  // Reorder helpers — persist new positions for everything in the list
  const reorderList = async (
    list: any[],
    setter: (l: any[]) => void,
    table: "products" | "journey" | "sites" | "info_cards",
    index: number,
    dir: -1 | 1,
  ) => {
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    [next[index], next[target]] = [next[target], next[index]];
    // assign sequential positions
    const updated = next.map((item, i) => ({ ...item, position: i }));
    setter(updated);
    // persist only existing rows
    const toPersist = updated.filter((it) => !String(it.id).startsWith("new-"));
    await Promise.all(
      toPersist.map((it) =>
        supabase.from(table as any).update({ position: it.position }).eq("id", it.id),
      ),
    );
    refresh();
  };

  const logout = async () => { await supabase.auth.signOut(); nav("/miguel"); };

  if (!authChecked) return <div className="p-10 text-white/60">Carregando...</div>;
  if (!isAdmin) return (
    <div className="p-10 text-center">
      <p className="text-white/70">Sua conta não tem permissão de admin.</p>
      <button onClick={logout} className="btn-neon mt-4">Sair</button>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="neon-text text-3xl font-light">Painel Admin</h1>
          <p className="text-sm text-white/50">Edite todo o conteúdo do site</p>
        </div>
        <button onClick={logout} className="btn-neon-mini"><LogOut className="h-3 w-3" /> Sair</button>
      </div>

      {/* Settings */}
      {s && (
        <section className="neon-border mb-8 p-6">
          <h2 className="mb-4 text-lg font-medium text-white">Página Inicial</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nome" value={s.name || ""} onChange={(e: any) => setS({ ...s, name: e.target.value })} />
            <Field label="Cargo / Descrição curta" value={s.role || ""} onChange={(e: any) => setS({ ...s, role: e.target.value })} />
            <Field label="Texto do botão" value={s.hero_button_text || ""} onChange={(e: any) => setS({ ...s, hero_button_text: e.target.value })} />
            <Field label="Link do botão (vazio = ir para Trajetória)" value={s.hero_button_link || ""} onChange={(e: any) => setS({ ...s, hero_button_link: e.target.value })} />
            <Field label="Texto abaixo do botão (ex: Sites)" value={s.hero_subtitle || ""} onChange={(e: any) => setS({ ...s, hero_subtitle: e.target.value })} />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-[160px_1fr] md:items-start">
            <ImageUpload
              label="Foto de Perfil"
              aspect="square"
              value={s.avatar_url || ""}
              onChange={(url) => setS({ ...s, avatar_url: url })}
            />
            <Area label="Bio / Apresentação" value={s.bio || ""} onChange={(e: any) => setS({ ...s, bio: e.target.value })} />
          </div>

          <div className="neon-divider my-6" />
          <h3 className="mb-3 text-sm font-medium text-white/80">Fechamento da Trajetória (CTA)</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Título" value={s.journey_cta_title || ""} onChange={(e: any) => setS({ ...s, journey_cta_title: e.target.value })} />
            <Field label="Texto do botão" value={s.journey_cta_button || ""} onChange={(e: any) => setS({ ...s, journey_cta_button: e.target.value })} />
            <label className="block">
              <span className="text-[11px] uppercase tracking-widest text-white/60">Ação do botão</span>
              <select
                value={s.journey_cta_action || "top"}
                onChange={(e) => setS({ ...s, journey_cta_action: e.target.value })}
                className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-white/60"
              >
                <option value="top">Voltar para o topo (Início)</option>
                <option value="link">Abrir link externo</option>
              </select>
            </label>
            <Field label="Link externo (se ação = link)" value={s.journey_cta_link || ""} onChange={(e: any) => setS({ ...s, journey_cta_link: e.target.value })} />
          </div>
          <div className="mt-4">
            <Area label="Frase / chamada" value={s.journey_cta_text || ""} onChange={(e: any) => setS({ ...s, journey_cta_text: e.target.value })} />
          </div>

          <div className="neon-divider my-6" />
          <h3 className="mb-3 text-sm font-medium text-white/80">Redes Sociais (deixe em branco para ocultar)</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Instagram (URL)" value={s.social_instagram || ""} onChange={(e: any) => setS({ ...s, social_instagram: e.target.value })} />
            <Field label="YouTube (URL)" value={s.social_youtube || ""} onChange={(e: any) => setS({ ...s, social_youtube: e.target.value })} />
            <Field label="X / Twitter (URL)" value={s.social_twitter || ""} onChange={(e: any) => setS({ ...s, social_twitter: e.target.value })} />
            <Field label="TikTok (URL)" value={s.social_tiktok || ""} onChange={(e: any) => setS({ ...s, social_tiktok: e.target.value })} />
            <Field label="GitHub (URL)" value={s.social_github || ""} onChange={(e: any) => setS({ ...s, social_github: e.target.value })} />
            <Field label="LinkedIn (URL)" value={s.social_linkedin || ""} onChange={(e: any) => setS({ ...s, social_linkedin: e.target.value })} />
            <Field label="Discord (URL)" value={s.social_discord || ""} onChange={(e: any) => setS({ ...s, social_discord: e.target.value })} />
            <Field label="WhatsApp (número c/ DDI, ex: 5511999999999)" value={s.social_whatsapp || ""} onChange={(e: any) => setS({ ...s, social_whatsapp: e.target.value })} />
            <Field label="Email" value={s.social_email || ""} onChange={(e: any) => setS({ ...s, social_email: e.target.value })} />
            <Field label="Site / Outro link" value={s.social_website || ""} onChange={(e: any) => setS({ ...s, social_website: e.target.value })} />
          </div>

          <div className="neon-divider my-6" />
          <h3 className="mb-3 text-sm font-medium text-white/80">Seção Produtos</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Texto introdutório" value={s.products_intro || ""} onChange={(e: any) => setS({ ...s, products_intro: e.target.value })} />
            <Field label="Link do botão final (Acessar Página Completa)" value={s.products_cta_link || ""} onChange={(e: any) => setS({ ...s, products_cta_link: e.target.value })} />
          </div>

          <div className="neon-divider my-6" />
          <h3 className="mb-3 text-sm font-medium text-white/80">Seção Trajetória</h3>
          <Field label="Texto introdutório" value={s.journey_intro || ""} onChange={(e: any) => setS({ ...s, journey_intro: e.target.value })} />

          <div className="neon-divider my-6" />
          <h3 className="mb-3 text-sm font-medium text-white/80">Seção Sites</h3>
          <Field label="Texto introdutório" value={s.sites_intro || ""} onChange={(e: any) => setS({ ...s, sites_intro: e.target.value })} />

          <div className="neon-divider my-6" />
          <h3 className="mb-3 text-sm font-medium text-white/80">Tabs do menu (renomear, ordenar, ocultar)</h3>
          <div className="space-y-3">
            {(["produtos","sites","inicio","trajetoria"] as const).map((k) => (
              <div key={k} className="grid gap-2 rounded-lg border border-white/10 bg-black/30 p-3 md:grid-cols-[1fr_90px_120px]">
                <Field label={`Nome (${k})`} value={s[`tab_${k}_label`] || ""} onChange={(e: any) => setS({ ...s, [`tab_${k}_label`]: e.target.value })} />
                <Field label="Ordem" type="number" value={s[`tab_${k}_order`] ?? 0} onChange={(e: any) => setS({ ...s, [`tab_${k}_order`]: Number(e.target.value) })} />
                <label className="flex items-end gap-2 pb-2">
                  <input type="checkbox" checked={s[`tab_${k}_visible`] !== false} onChange={(e) => setS({ ...s, [`tab_${k}_visible`]: e.target.checked })} />
                  <span className="text-xs text-white/70">Visível</span>
                </label>
              </div>
            ))}
          </div>
          <div className="neon-divider my-6" />
          <h3 className="mb-3 text-sm font-medium text-white/80">Partículas</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={!!s.particles_enabled} onChange={(e) => setS({ ...s, particles_enabled: e.target.checked })} />
              <span className="text-sm text-white/80">Ativar partículas interativas</span>
            </label>
            <label className="block">
              <span className="text-[11px] uppercase tracking-widest text-white/60">Intensidade ({s.particles_intensity ?? 60})</span>
              <input type="range" min={10} max={100} value={s.particles_intensity ?? 60}
                onChange={(e) => setS({ ...s, particles_intensity: Number(e.target.value) })}
                className="mt-2 w-full" />
            </label>
          </div>

          <button onClick={saveSettings} className="btn-neon mt-6"><Save className="h-4 w-4" /> Salvar configurações</button>
        </section>
      )}

      {/* Products */}
      <section className="neon-border mb-8 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium text-white">Produtos (Banner 1400×300)</h2>
          <button onClick={addProduct} className="btn-neon-mini"><Plus className="h-3 w-3" /> Novo</button>
        </div>
        <div className="space-y-6">
          {pList.map((p, idx) => (
            <div key={p.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-white/50">#{idx + 1}</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => reorderList(pList, setPList, "products", idx, -1)}
                    disabled={idx === 0}
                    className="rounded-md border border-white/15 p-1 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30"
                    aria-label="Mover para cima"
                  ><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button
                    onClick={() => reorderList(pList, setPList, "products", idx, 1)}
                    disabled={idx === pList.length - 1}
                    className="rounded-md border border-white/15 p-1 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30"
                    aria-label="Mover para baixo"
                  ><ArrowDown className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Título" value={p.title || ""} onChange={(e: any) => { const c=[...pList]; c[idx]={...p,title:e.target.value}; setPList(c); }} />
              </div>
              <div className="mt-3">
                <ImageUpload
                  label="Banner (1400×300)"
                  hint="Recomendado 1400×300 — aceita GIF"
                  aspect="banner"
                  value={p.banner_url || ""}
                  onChange={(url) => { const c=[...pList]; c[idx]={...p,banner_url:url}; setPList(c); }}
                />
              </div>
              <div className="mt-3"><Area label="Descrição" value={p.description || ""} onChange={(e: any) => { const c=[...pList]; c[idx]={...p,description:e.target.value}; setPList(c); }} /></div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => saveProduct(p)} className="btn-neon-mini"><Save className="h-3 w-3" /> Salvar</button>
                <button onClick={() => delProduct(p.id)} className="btn-neon-mini"><Trash2 className="h-3 w-3" /> Remover</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Journey */}
      <section className="neon-border mb-8 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium text-white">Trajetória</h2>
          <button onClick={addJourney} className="btn-neon-mini"><Plus className="h-3 w-3" /> Nova etapa</button>
        </div>
        <div className="space-y-6">
          {jList.map((j, idx) => (
            <div key={j.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-white/50">#{idx + 1}</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => reorderList(jList, setJList, "journey", idx, -1)}
                    disabled={idx === 0}
                    className="rounded-md border border-white/15 p-1 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30"
                    aria-label="Mover para cima"
                  ><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button
                    onClick={() => reorderList(jList, setJList, "journey", idx, 1)}
                    disabled={idx === jList.length - 1}
                    className="rounded-md border border-white/15 p-1 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30"
                    aria-label="Mover para baixo"
                  ><ArrowDown className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Título" value={j.title || ""} onChange={(e: any) => { const c=[...jList]; c[idx]={...j,title:e.target.value}; setJList(c); }} />
                <Field label="Período / Ano" value={j.period || ""} onChange={(e: any) => { const c=[...jList]; c[idx]={...j,period:e.target.value}; setJList(c); }} />
                <Field label="Link externo (opcional)" value={j.link_url || ""} onChange={(e: any) => { const c=[...jList]; c[idx]={...j,link_url:e.target.value}; setJList(c); }} />
                <Field label="Texto do mini botão" value={j.link_label || ""} onChange={(e: any) => { const c=[...jList]; c[idx]={...j,link_label:e.target.value}; setJList(c); }} />
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-[1fr_160px]">
                <ImageUpload
                  label="Banner do card (opcional)"
                  hint="Horizontal — aceita GIF"
                  aspect="banner"
                  value={j.image_url || ""}
                  onChange={(url) => { const c=[...jList]; c[idx]={...j,image_url:url}; setJList(c); }}
                />
                <ImageUpload
                  label="Foto de Perfil (opcional)"
                  aspect="square"
                  value={j.avatar_url || ""}
                  onChange={(url) => { const c=[...jList]; c[idx]={...j,avatar_url:url}; setJList(c); }}
                />
              </div>
              <div className="mt-3"><Area label="Descrição" value={j.description || ""} onChange={(e: any) => { const c=[...jList]; c[idx]={...j,description:e.target.value}; setJList(c); }} /></div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => saveJourney(j)} className="btn-neon-mini"><Save className="h-3 w-3" /> Salvar</button>
                <button onClick={() => delJourney(j.id)} className="btn-neon-mini"><Trash2 className="h-3 w-3" /> Remover</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Info Cards (Início) */}
      <section className="neon-border mb-8 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium text-white">Cards de Informação (Início)</h2>
          <button onClick={addInfo} className="btn-neon-mini"><Plus className="h-3 w-3" /> Novo</button>
        </div>
        <p className="mb-4 text-xs text-white/50">Use nomes de ícones do Lucide (ex: Sparkles, Users, Rocket, Heart, Zap, Globe, Code, Palette).</p>
        <div className="space-y-6">
          {infoList.map((c, idx) => (
            <div key={c.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-white/50">#{idx + 1}</span>
                <div className="flex gap-1">
                  <button onClick={() => reorderList(infoList, setInfoList, "info_cards", idx, -1)} disabled={idx === 0}
                    className="rounded-md border border-white/15 p-1 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30" aria-label="Cima">
                    <ArrowUp className="h-3.5 w-3.5" /></button>
                  <button onClick={() => reorderList(infoList, setInfoList, "info_cards", idx, 1)} disabled={idx === infoList.length - 1}
                    className="rounded-md border border-white/15 p-1 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30" aria-label="Baixo">
                    <ArrowDown className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Título" value={c.title || ""} onChange={(e: any) => { const a=[...infoList]; a[idx]={...c,title:e.target.value}; setInfoList(a); }} />
                <Field label="Ícone (lucide)" value={c.icon || ""} onChange={(e: any) => { const a=[...infoList]; a[idx]={...c,icon:e.target.value}; setInfoList(a); }} />
              </div>
              <div className="mt-3"><Area label="Descrição" value={c.description || ""} onChange={(e: any) => { const a=[...infoList]; a[idx]={...c,description:e.target.value}; setInfoList(a); }} /></div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => saveInfo(c)} className="btn-neon-mini"><Save className="h-3 w-3" /> Salvar</button>
                <button onClick={() => delInfo(c.id)} className="btn-neon-mini"><Trash2 className="h-3 w-3" /> Remover</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sites */}
      <section className="neon-border mb-8 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-medium text-white">Sites</h2>
          <button onClick={addSite} className="btn-neon-mini"><Plus className="h-3 w-3" /> Novo</button>
        </div>
        <div className="space-y-6">
          {siteList.map((it, idx) => (
            <div key={it.id} className="rounded-xl border border-white/10 bg-black/30 p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-widest text-white/50">#{idx + 1}</span>
                <div className="flex gap-1">
                  <button onClick={() => reorderList(siteList, setSiteList, "sites", idx, -1)} disabled={idx === 0}
                    className="rounded-md border border-white/15 p-1 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30" aria-label="Cima">
                    <ArrowUp className="h-3.5 w-3.5" /></button>
                  <button onClick={() => reorderList(siteList, setSiteList, "sites", idx, 1)} disabled={idx === siteList.length - 1}
                    className="rounded-md border border-white/15 p-1 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30" aria-label="Baixo">
                    <ArrowDown className="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Field label="Título" value={it.title || ""} onChange={(e: any) => { const a=[...siteList]; a[idx]={...it,title:e.target.value}; setSiteList(a); }} />
                <Field label="URL do site" value={it.url || ""} onChange={(e: any) => { const a=[...siteList]; a[idx]={...it,url:e.target.value}; setSiteList(a); }} />
              </div>
              <div className="mt-3">
                <ImageUpload label="Banner (opcional)" hint="Recomendado 1400×300" aspect="banner"
                  value={it.banner_url || ""} onChange={(url) => { const a=[...siteList]; a[idx]={...it,banner_url:url}; setSiteList(a); }} />
              </div>
              <div className="mt-3"><Area label="Descrição" value={it.description || ""} onChange={(e: any) => { const a=[...siteList]; a[idx]={...it,description:e.target.value}; setSiteList(a); }} /></div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => saveSite(it)} className="btn-neon-mini"><Save className="h-3 w-3" /> Salvar</button>
                <button onClick={() => delSite(it.id)} className="btn-neon-mini"><Trash2 className="h-3 w-3" /> Remover</button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminPanel;
