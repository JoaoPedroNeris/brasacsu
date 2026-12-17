import { useState, type FormEvent } from "react";
import { supabase } from "../lib/supabase";
import { Button, Field, inputCls } from "../components/ui";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    // Mensagem genérica: não revela se o email existe.
    if (error) setErr(error.status === 429 ? "Muitas tentativas. Espere um pouco e tente de novo." : "Email ou senha incorretos.");
  }

  return (
    <div className="flex min-h-full items-center justify-center bg-gradient-to-br from-green-700 via-green-600 to-blue-700 p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <img src="/logo.png" alt="BRASA CSU" width={96} height={96} className="mb-3 h-24 w-24 drop-shadow" />
          <div className="text-lg font-extrabold">BRASA CSU</div>
          <div className="text-xs text-slate-500">Board 2026–2027</div>
        </div>
        <h1 className="mb-1 text-center text-2xl font-extrabold">Bem-vindo(a)!</h1>
        <p className="mb-6 text-center text-sm text-slate-500">Entre com o email e a senha que o admin te passou.</p>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email">
            <input type="email" autoComplete="email" required className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Senha">
            <input type="password" autoComplete="current-password" required className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <Button type="submit" className="w-full" disabled={busy}>{busy ? "Entrando…" : "Entrar"}</Button>
        </form>
        <p className="mt-6 text-center text-xs text-slate-400">Esqueceu a senha? Peça para um admin resetar.</p>
      </div>
    </div>
  );
}
