import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { Button, Card, Field, inputCls } from "../components/ui";

function strength(p: string): string | null {
  if (p.length < 10) return "Use pelo menos 10 caracteres.";
  if (!/[a-zA-Z]/.test(p) || !/[0-9]/.test(p)) return "Misture letras e números.";
  return null;
}

export default function ChangePassword({ voluntary }: { voluntary?: boolean }) {
  const { me, reloadMe, signOut } = useAuth();
  const navigate = useNavigate();
  const [p1, setP1] = useState("");
  const [p2, setP2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const s = strength(p1);
    if (s) return setErr(s);
    if (p1 !== p2) return setErr("As senhas não são iguais.");
    setBusy(true);
    setErr(null);
    const { error } = await supabase.auth.updateUser({ password: p1 });
    if (error) {
      setBusy(false);
      return setErr(error.message);
    }
    // O aviso de "trocar senha" é limpo no banco por um trigger quando a senha muda.
    await reloadMe();
    setBusy(false);
    setOk(true);
    if (voluntary) navigate("/");
  }

  const form = (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Nova senha" hint="Mínimo de 10 caracteres, com letras e números.">
        <input type="password" autoComplete="new-password" required className={inputCls} value={p1} onChange={(e) => setP1(e.target.value)} />
      </Field>
      <Field label="Repita a nova senha">
        <input type="password" autoComplete="new-password" required className={inputCls} value={p2} onChange={(e) => setP2(e.target.value)} />
      </Field>
      {err && <p className="text-sm text-red-600">{err}</p>}
      {ok && <p className="text-sm text-green-700">Senha alterada!</p>}
      <Button type="submit" className="w-full" disabled={busy}>Salvar nova senha</Button>
    </form>
  );

  if (voluntary) {
    return (
      <Card className="mx-auto max-w-md p-6">
        <h1 className="mb-4 text-xl font-bold">Trocar senha</h1>
        {form}
      </Card>
    );
  }
  return (
    <div className="flex min-h-full items-center justify-center bg-slate-100 p-4">
      <Card className="w-full max-w-sm p-7">
        <h1 className="mb-1 text-xl font-extrabold">Oi, {me?.name}! 👋</h1>
        <p className="mb-5 text-sm text-slate-500">Antes de começar, crie sua senha pessoal (a temporária deixa de valer).</p>
        {form}
        <button onClick={() => void signOut()} className="mt-4 w-full text-center text-xs text-slate-400 hover:text-slate-600">Sair</button>
      </Card>
    </div>
  );
}
