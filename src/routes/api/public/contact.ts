import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z.string().trim().max(60).optional().or(z.literal("")),
  topic: z.string().trim().max(120).optional().or(z.literal("")),
  subject: z.enum(["commercial", "collab", "contractual", "website", "hire", "other"]),
  message: z.string().trim().min(1).max(5000),
  locale: z.enum(["pt", "en"]).optional(),
});

const subjectLabels: Record<string, string> = {
  commercial: "Comercial",
  collab: "Colaboração",
  contractual: "Contratual",
  website: "Website",
  hire: "Me contratar",
  other: "Outro",
};

export const Route = createFileRoute("/api/public/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ error: "Invalid JSON" }, { status: 400 });
        }

        const parsed = schema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Invalid payload" }, { status: 422 });
        }
        const data = parsed.data;
        const userAgent = request.headers.get("user-agent") ?? null;

        // 1) Persist every submission so nothing is lost — even before email delivery
        //    is configured. Uses the service-role client on the server only.
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const insert = await supabaseAdmin.from("contact_submissions").insert({
          name: data.name,
          email: data.email,
          company: data.company || null,
          phone: data.phone || null,
          topic: data.topic || null,
          subject: subjectLabels[data.subject] ?? data.subject,
          message: data.message,
          locale: data.locale ?? null,
          user_agent: userAgent,
        });
        if (insert.error) {
          console.error("[contact] insert failed", insert.error);
          return Response.json({ error: "Storage failed" }, { status: 500 });
        }

        // 2) Best-effort email delivery via Lovable Emails (activates once the
        //    email domain + transactional template are configured).
        try {
          const origin = new URL(request.url).origin;
          const supabaseSession = await supabaseAdmin.auth.getSession();
          const token = supabaseSession.data.session?.access_token;
          if (token) {
            await fetch(`${origin}/lovable/email/transactional/send`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                templateName: "contact-notification",
                recipientEmail: "bralisofc@gmail.com",
                idempotencyKey: `contact-${crypto.randomUUID()}`,
                templateData: {
                  name: data.name,
                  email: data.email,
                  company: data.company,
                  phone: data.phone,
                  topic: data.topic,
                  subject: subjectLabels[data.subject] ?? data.subject,
                  message: data.message,
                },
              }),
            });
          }
        } catch (err) {
          // Silent — the submission is already stored; email is best-effort.
          console.warn("[contact] email dispatch skipped", err);
        }

        return Response.json({ ok: true });
      },
    },
  },
});
