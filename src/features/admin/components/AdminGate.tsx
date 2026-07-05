import { useEffect, useState, type ReactNode } from "react";
import { adminApi, getAdminPassword, setAdminPassword } from "../api";
import { Lock, KeyRound } from "lucide-react";

export function AdminGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [token, setToken] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const existing = getAdminPassword();
    if (!existing) { setReady(true); return; }
    adminApi.verify(existing)
      .then(() => setUnlocked(true))
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await adminApi.verify(token);
      setAdminPassword(token, remember);
      setUnlocked(true);
    } catch {
      setError("Token inválido.");
    } finally { setLoading(false); }
  }

  if (!ready) return null;
  if (unlocked) return <>{children}</>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-neutral-100 p-6 relative overflow-hidden">
      {/* soft ambient glow */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-blue-500/10 blur-[120px]" />
        <div className="absolute -bottom-24 -right-24 w-[420px] h-[420px] rounded-full bg-fuchsia-500/10 blur-[120px]" />
      </div>

      <form
        onSubmit={submit}
        className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-8 space-y-6 shadow-[0_20px_60px_-12px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-white/[0.06] border border-white/10 p-2">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-medium">Painel Miguel</h1>
            <p className="text-[11px] text-neutral-500">Acesso restrito por token</p>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[11px] text-neutral-400 flex items-center gap-1.5">
            <KeyRound className="w-3 h-3" /> Token de acesso
          </label>
          <input
            type="password"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            autoFocus
            placeholder="Cole seu token"
            className="w-full rounded-md bg-black/40 border border-white/10 px-3 py-2.5 text-sm outline-none focus:border-white/30 placeholder:text-neutral-600"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>

        <label className="flex items-center gap-2 text-xs text-neutral-400 select-none cursor-pointer">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="w-3.5 h-3.5 accent-blue-500"
          />
          Lembrar de mim neste dispositivo
        </label>

        <button
          type="submit"
          disabled={loading || !token}
          className="w-full rounded-md bg-white text-neutral-900 py-2.5 text-sm font-medium disabled:opacity-50 hover:bg-neutral-200 transition"
        >
          {loading ? "Verificando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}
