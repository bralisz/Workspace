import { createFileRoute } from "@tanstack/react-router";
import { createHash, timingSafeEqual } from "node:crypto";

const BUCKET = "site-uploads";

function checkPassword(input: unknown): boolean {
  if (typeof input !== "string" || !input) return false;
  const candidates = [process.env.ADMIN_TOKEN, process.env.ADMIN_PASSWORD].filter(
    (v): v is string => typeof v === "string" && v.length > 0,
  );
  if (candidates.length === 0) return false;
  const a = createHash("sha256").update(input, "utf8").digest();
  for (const expected of candidates) {
    const b = createHash("sha256").update(expected, "utf8").digest();
    if (a.length === b.length && timingSafeEqual(a, b)) return true;
  }
  return false;
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60) || "item";
}

async function handle(action: string, payload: any) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  switch (action) {
    case "verify":
      return { ok: true };

    // ------- Categories -------
    case "categories.list": {
      const { data, error } = await supabaseAdmin
        .from("categories")
        .select("*")
        .order("display_order", { ascending: true });
      if (error) throw error;
      return { data };
    }
    case "categories.upsert": {
      const { id, name, name_pt, name_en, slug, is_active, display_order } = payload ?? {};
      if (!name || typeof name !== "string") throw new Error("name required");
      const row: any = {
        name,
        name_pt: name_pt || null,
        name_en: name_en || null,
        slug: slug || slugify(name),
        is_active: is_active ?? true,
      };
      if (typeof display_order === "number") row.display_order = display_order;
      if (id) {
        const { data, error } = await supabaseAdmin
          .from("categories").update(row).eq("id", id).select().single();
        if (error) throw error;
        return { data };
      } else {
        // put at end
        const { data: max } = await supabaseAdmin
          .from("categories").select("display_order")
          .order("display_order", { ascending: false }).limit(1).maybeSingle();
        row.display_order = (max?.display_order ?? 0) + 1;
        const { data, error } = await supabaseAdmin
          .from("categories").insert(row).select().single();
        if (error) throw error;
        return { data };
      }
    }
    case "categories.delete": {
      const { error } = await supabaseAdmin
        .from("categories").delete().eq("id", payload.id);
      if (error) throw error;
      return { ok: true };
    }
    case "categories.reorder": {
      const ids: string[] = payload.ids;
      for (let i = 0; i < ids.length; i++) {
        await supabaseAdmin.from("categories")
          .update({ display_order: i + 1 }).eq("id", ids[i]);
      }
      return { ok: true };
    }

    // ------- Projects -------
    case "projects.list": {
      const { data, error } = await supabaseAdmin
        .from("projects").select("*")
        .order("display_order", { ascending: true });
      if (error) throw error;
      return { data };
    }
    case "projects.upsert": {
      const { id, ...rest } = payload ?? {};
      if (!rest.name) throw new Error("name required");
      // Normalize empty strings to null on optional columns
      const cleaned: any = { ...rest };
      for (const k of ["description","name_pt","name_en","description_pt","description_en","banner_url","icon_url","start_date","end_date","category_id","external_url","company","role","notes"]) {
        if (cleaned[k] === "" || cleaned[k] === undefined) cleaned[k] = null;
      }
      if (!Array.isArray(cleaned.technologies)) cleaned.technologies = [];
      if (!Array.isArray(cleaned.tools)) cleaned.tools = [];
      if (!Array.isArray(cleaned.related_links)) cleaned.related_links = [];
      if (!cleaned.status) cleaned.status = "current";
      if (id) {
        const { data, error } = await supabaseAdmin
          .from("projects").update(cleaned).eq("id", id).select().single();
        if (error) throw error;
        return { data };
      } else {
        const { data: max } = await supabaseAdmin
          .from("projects").select("display_order")
          .order("display_order", { ascending: false }).limit(1).maybeSingle();
        cleaned.display_order = (max?.display_order ?? 0) + 1;
        const { data, error } = await supabaseAdmin
          .from("projects").insert(cleaned).select().single();
        if (error) throw error;
        return { data };
      }
    }
    case "projects.delete": {
      const { error } = await supabaseAdmin
        .from("projects").delete().eq("id", payload.id);
      if (error) throw error;
      return { ok: true };
    }
    case "projects.duplicate": {
      const { data: src, error: e1 } = await supabaseAdmin
        .from("projects").select("*").eq("id", payload.id).single();
      if (e1) throw e1;
      const { id: _id, created_at: _c, updated_at: _u, ...rest } = src as any;
      rest.name = `${rest.name} (cópia)`;
      const { data: max } = await supabaseAdmin
        .from("projects").select("display_order")
        .order("display_order", { ascending: false }).limit(1).maybeSingle();
      rest.display_order = (max?.display_order ?? 0) + 1;
      const { data, error } = await supabaseAdmin
        .from("projects").insert(rest).select().single();
      if (error) throw error;
      return { data };
    }
    case "projects.reorder": {
      const ids: string[] = payload.ids;
      for (let i = 0; i < ids.length; i++) {
        await supabaseAdmin.from("projects")
          .update({ display_order: i + 1 }).eq("id", ids[i]);
      }
      return { ok: true };
    }

    // ------- Uploads -------
    case "uploads.list": {
      const { data, error } = await supabaseAdmin.storage.from(BUCKET).list("", {
        limit: 200, sortBy: { column: "created_at", order: "desc" },
      });
      if (error) throw error;
      const items = (data ?? [])
        .filter((f) => f.name && !f.name.endsWith("/"))
        .map((f) => {
          const { data: pub } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(f.name);
          return {
            name: f.name,
            path: f.name,
            url: pub.publicUrl,
            size: (f as any).metadata?.size ?? null,
            created_at: (f as any).created_at ?? null,
          };
        });
      return { data: items };
    }
    case "uploads.create": {
      const { name, contentType, base64 } = payload;
      const buffer = Buffer.from(base64, "base64");
      const ext = name.includes(".") ? name.split(".").pop() : "bin";
      const path = `${Date.now()}-${slugify(name.replace(/\.[^.]+$/, ""))}.${ext}`;
      const { error } = await supabaseAdmin.storage.from(BUCKET).upload(path, buffer, {
        contentType, upsert: false,
      });
      if (error) throw error;
      const { data: pub } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(path);
      return { data: { path, url: pub.publicUrl, name: path } };
    }
    case "uploads.delete": {
      const { error } = await supabaseAdmin.storage.from(BUCKET).remove([payload.path]);
      if (error) throw error;
      return { ok: true };
    }

    // ------- Music -------
    case "music.list": {
      const { data, error } = await supabaseAdmin
        .from("music_tracks").select("*")
        .order("display_order", { ascending: true });
      if (error) throw error;
      return { data };
    }
    case "music.upsert": {
      const { id, title, artist, cover_url, track_url, external_link, is_active, display_order } = payload ?? {};
      if (!title || typeof title !== "string") throw new Error("title required");
      if (!track_url || typeof track_url !== "string") throw new Error("track_url required");
      const row: any = {
        title,
        artist: artist || null,
        cover_url: cover_url || null,
        track_url,
        external_link: external_link || null,
        is_active: is_active ?? true,
      };
      if (typeof display_order === "number") row.display_order = display_order;
      if (id) {
        const { data, error } = await supabaseAdmin
          .from("music_tracks").update(row).eq("id", id).select().single();
        if (error) throw error;
        return { data };
      } else {
        const { data: max } = await supabaseAdmin
          .from("music_tracks").select("display_order")
          .order("display_order", { ascending: false }).limit(1).maybeSingle();
        row.display_order = (max?.display_order ?? 0) + 1;
        const { data, error } = await supabaseAdmin
          .from("music_tracks").insert(row).select().single();
        if (error) throw error;
        return { data };
      }
    }
    case "music.delete": {
      const { error } = await supabaseAdmin
        .from("music_tracks").delete().eq("id", payload.id);
      if (error) throw error;
      return { ok: true };
    }
    case "music.reorder": {
      const ids: string[] = payload.ids;
      for (let i = 0; i < ids.length; i++) {
        await supabaseAdmin.from("music_tracks")
          .update({ display_order: i + 1 }).eq("id", ids[i]);
      }
      return { ok: true };
    }

    // ------- Social profiles -------
    case "social.list": {
      const { data, error } = await supabaseAdmin
        .from("social_profiles").select("*")
        .order("display_order", { ascending: true });
      if (error) throw error;
      return { data };
    }
    case "social.upsert": {
      const { id, platform, username, bio, banner_url, icon_url, button_label, external_url, color, is_active, display_order } = payload ?? {};
      if (!platform || typeof platform !== "string") throw new Error("platform required");
      if (!external_url || typeof external_url !== "string") throw new Error("external_url required");
      const row: any = {
        platform,
        username: username || null,
        bio: bio || null,
        banner_url: banner_url || null,
        icon_url: icon_url || null,
        button_label: button_label || null,
        external_url,
        color: color || "#6EA8FF",
        is_active: is_active ?? true,
      };
      if (typeof display_order === "number") row.display_order = display_order;
      if (id) {
        const { data, error } = await supabaseAdmin
          .from("social_profiles").update(row).eq("id", id).select().single();
        if (error) throw error;
        return { data };
      } else {
        const { data: max } = await supabaseAdmin
          .from("social_profiles").select("display_order")
          .order("display_order", { ascending: false }).limit(1).maybeSingle();
        row.display_order = (max?.display_order ?? 0) + 1;
        const { data, error } = await supabaseAdmin
          .from("social_profiles").insert(row).select().single();
        if (error) throw error;
        return { data };
      }
    }
    case "social.delete": {
      const { error } = await supabaseAdmin
        .from("social_profiles").delete().eq("id", payload.id);
      if (error) throw error;
      return { ok: true };
    }
    case "social.duplicate": {
      const { data: src, error: e1 } = await supabaseAdmin
        .from("social_profiles").select("*").eq("id", payload.id).single();
      if (e1) throw e1;
      const { id: _id, created_at: _c, updated_at: _u, ...rest } = src as any;
      rest.platform = `${rest.platform} (cópia)`;
      const { data: max } = await supabaseAdmin
        .from("social_profiles").select("display_order")
        .order("display_order", { ascending: false }).limit(1).maybeSingle();
      rest.display_order = (max?.display_order ?? 0) + 1;
      const { data, error } = await supabaseAdmin
        .from("social_profiles").insert(rest).select().single();
      if (error) throw error;
      return { data };
    }
    case "social.reorder": {
      const ids: string[] = payload.ids;
      for (let i = 0; i < ids.length; i++) {
        await supabaseAdmin.from("social_profiles")
          .update({ display_order: i + 1 }).eq("id", ids[i]);
      }
      return { ok: true };
    }

    // ------- Contact messages -------
    case "messages.list": {
      const { data, error } = await supabaseAdmin
        .from("contact_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return { data };
    }
    case "messages.update": {
      const { id, status } = payload ?? {};
      if (!id) throw new Error("id required");
      if (!["unread", "read", "replied"].includes(status)) throw new Error("invalid status");
      const { data, error } = await supabaseAdmin
        .from("contact_submissions")
        .update({ status })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return { data };
    }
    case "messages.delete": {
      const { error } = await supabaseAdmin
        .from("contact_submissions").delete().eq("id", payload.id);
      if (error) throw error;
      return { ok: true };
    }
    case "messages.unreadCount": {
      const { count, error } = await supabaseAdmin
        .from("contact_submissions")
        .select("*", { count: "exact", head: true })
        .eq("status", "unread");
      if (error) throw error;
      return { count: count ?? 0 };
    }

    // ------- Sites -------
    case "sites.list": {
      const { data, error } = await supabaseAdmin
        .from("sites").select("*")
        .order("display_order", { ascending: true });
      if (error) throw error;
      return { data };
    }
    case "sites.upsert": {
      const { id, name, url, icon_url, cover_url, description, is_active, display_order } = payload ?? {};
      if (!name || typeof name !== "string") throw new Error("name required");
      if (!url || typeof url !== "string") throw new Error("url required");
      const row: any = {
        name,
        url,
        icon_url: icon_url || null,
        cover_url: cover_url || null,
        description: description || null,
        is_active: is_active ?? true,
      };
      if (typeof display_order === "number") row.display_order = display_order;
      if (id) {
        const { data, error } = await supabaseAdmin
          .from("sites").update(row).eq("id", id).select().single();
        if (error) throw error;
        return { data };
      } else {
        const { data: max } = await supabaseAdmin
          .from("sites").select("display_order")
          .order("display_order", { ascending: false }).limit(1).maybeSingle();
        row.display_order = (max?.display_order ?? 0) + 1;
        const { data, error } = await supabaseAdmin
          .from("sites").insert(row).select().single();
        if (error) throw error;
        return { data };
      }
    }
    case "sites.delete": {
      const { error } = await supabaseAdmin
        .from("sites").delete().eq("id", payload.id);
      if (error) throw error;
      return { ok: true };
    }
    case "sites.reorder": {
      const ids: string[] = payload.ids;
      for (let i = 0; i < ids.length; i++) {
        await supabaseAdmin.from("sites")
          .update({ display_order: i + 1 }).eq("id", ids[i]);
      }
      return { ok: true };
    }


    // ------- App settings (generic key/value in app_settings) -------
    case "settings.get": {
      const { key } = payload ?? {};
      if (!key) throw new Error("key required");
      const { data, error } = await supabaseAdmin
        .from("app_settings").select("value").eq("key", key).maybeSingle();
      if (error) throw error;
      return { data: data?.value ?? null };
    }
    case "settings.set": {
      const { key, value } = payload ?? {};
      if (!key) throw new Error("key required");
      const { error } = await supabaseAdmin
        .from("app_settings")
        .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
      if (error) throw error;
      return { ok: true };
    }

    default:
      throw new Error(`Unknown action: ${action}`);
  }
}


export const Route = createFileRoute("/api/public/admin")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: any;
        try { body = await request.json(); } catch {
          return Response.json({ error: "Invalid JSON" }, { status: 400 });
        }
        if (!checkPassword(body?.password)) {
          return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        try {
          const result = await handle(body.action, body.payload);
          return Response.json(result);
        } catch (err: any) {
          console.error("[admin]", body?.action, err);
          return Response.json({ error: err?.message ?? "Server error" }, { status: 500 });
        }
      },
    },
  },
});
