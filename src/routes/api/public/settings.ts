import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/settings")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const key = url.searchParams.get("key");
        if (!key) {
          return Response.json({ error: "key required" }, { status: 400 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin
          .from("app_settings")
          .select("value")
          .eq("key", key)
          .maybeSingle();
        if (error) {
          return Response.json({ error: error.message }, { status: 500 });
        }
        return new Response(JSON.stringify({ data: data?.value ?? null }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=30, s-maxage=30",
          },
        });
      },
    },
  },
});
