import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const AdminLogin = () => {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow, noarchive";
    document.head.appendChild(meta);
    const prevTitle = document.title;
    document.title = "—";
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) nav("/miguel/painel", { replace: true });
    });
    return () => { document.head.removeChild(meta); document.title = prevTitle; };
  }, [nav]);

  // placeholder to keep next block
  }, [nav]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error(error.message);
    nav("/miguel/painel", { replace: true });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="neon-border w-full max-w-sm p-8">
        <h1 className="neon-text mb-1 text-2xl font-light">Admin</h1>
        <p className="mb-6 text-sm text-white/50">Acesso restrito</p>
        <label className="block text-xs uppercase tracking-widest text-white/60">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-white/60"
        />
        <label className="mt-4 block text-xs uppercase tracking-widest text-white/60">Senha</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-white/60"
        />
        <button type="submit" disabled={loading} className="btn-neon mt-6 w-full justify-center">
          {loading ? "Entrando..." : "Entrar"}
        </button>
        <p className="mt-4 text-center text-[11px] text-white/40">
          Crie o usuário admin no Backend e adicione a role "admin" na tabela user_roles.
        </p>
      </form>
    </div>
  );
};

export default AdminLogin;
