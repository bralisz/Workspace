import { useEffect, useState, type ReactNode } from "react";
import { adminApi, getAdminPassword, setAdminPassword } from "../api";
import { Lock } from "lucide-react";

export function AdminGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [pw, setPw] = useState("");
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
      await adminApi.verify(pw);
      setAdminPassword(pw);
      setUnlocked(true);
    } catch {
      setError("Senha incorreta.");
    } finally { setLoading(false); }
  }

  if (!ready) return null;
  if (unlocked) return <>{children}</>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-950 text-neutral-100 p-6">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl border border-neutral-800 bg-neutral-900/60 backdrop-blur p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-neutral-800 p-2"><Lock className="w-4 h-4" /></div>
          <div>
            <h1 className="text-lg font-medium">Painel Miguel</h1>
            <p className="text-xs text-neutral-500">Acesso restrito</p>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs text-neutral-400">Senha</label>
          <input
            type="password" value={pw} onChange={(e) => setPw(e.target.value)}
            autoFocus
            className="w-full rounded-md bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-600"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
        <button
          type="submit" disabled={loading || !pw}
          className="w-full rounded-md bg-white text-neutral-900 py-2 text-sm font-medium disabled:opacity-50 hover:bg-neutral-200 transition"
        >
          {loading ? "Verificando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}
