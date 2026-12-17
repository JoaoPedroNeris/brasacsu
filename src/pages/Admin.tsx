import { useState } from "react";
import { Copy, KeyRound, Plus, UserPlus, UserX } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { useData } from "../lib/data";
import type { Member } from "../lib/types";
import { Avatar, Button, Card, Modal, inputCls } from "../components/ui";

interface Creds {
  name: string;
  email: string;
  temp_password: string;
}

async function callAdmin(body: Record<string, unknown>): Promise<{ ok?: boolean; error?: string; email?: string; temp_password?: string }> {
  const { data, error } = await supabase.functions.invoke("admin-members", { body });
  if (error) {
    try {
      const ctx = (error as { context?: Response }).context;
      const j = ctx ? await ctx.json() : null;
      return { error: j?.error ?? error.message };
    } catch {
      return { error: error.message };
    }
  }
  return data;
}

export default function Admin() {
  const { members, roles, refresh } = useData();
  const { me } = useAuth();
  const [creds, setCreds] = useState<Creds | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function update(m: Member, fields: Partial<Member>) {
    const { error } = await supabase.from("members").update(fields).eq("id", m.id);
    setMsg(error ? `Erro: ${error.message}` : null);
    void refresh("members");
  }

  async function setEmail(m: Member, email: string) {
    if (email === (m.email ?? "")) return;
    const r = await callAdmin({ action: "update_email", member_id: m.id, email });
    setMsg(r.error ? `Erro: ${r.error}` : `Email de ${m.name} atualizado.`);
    void refresh("members");
  }

  async function account(m: Member, action: "create_account" | "reset_password" | "remove_account") {
    if (action === "remove_account" && !confirm(`Remover o acesso de ${m.name}? As tarefas continuam.`)) return;
    if (action === "create_account" && !m.email) return setMsg("Cadastre o email antes de criar a conta.");
    setBusy(m.id);
    const r = await callAdmin({ action, member_id: m.id, email: m.email });
    setBusy(null);
    if (r.error) return setMsg(`Erro: ${r.error}`);
    if (r.temp_password) setCreds({ name: m.name, email: r.email ?? m.email ?? "", temp_password: r.temp_password });
    else setMsg("Feito.");
    void refresh("members");
  }

  async function addMember() {
    const { error } = await supabase.from("members").insert({ name: "Novo membro", color: "#64748b" });
    setMsg(error ? `Erro: ${error.message}` : null);
    void refresh("members");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-2xl font-extrabold">Admin · Membros e acessos</h1>
          <p className="text-slate-500">Cadastre o email de cada pessoa e clique em “Criar acesso”. A senha temporária aparece uma única vez — envie por mensagem privada.</p>
        </div>
        <Button onClick={() => void addMember()}>
          <Plus size={16} /> Adicionar membro
        </Button>
      </div>
      {msg && <div className="rounded-xl bg-slate-100 px-4 py-2 text-sm">{msg}</div>}

      <div className="space-y-3">
        {members.map((m) => (
          <Card key={m.id} className={`p-4 ${m.active ? "" : "opacity-60"}`}>
            <div className="grid items-center gap-3 md:grid-cols-[auto_1fr_1.4fr_1.4fr_auto]">
              <label className="relative cursor-pointer" title="Mudar cor">
                <Avatar member={m} size={40} />
                <input type="color" className="absolute inset-0 cursor-pointer opacity-0" defaultValue={m.color} onBlur={(e) => e.target.value !== m.color && void update(m, { color: e.target.value })} />
              </label>
              <input aria-label="Nome" maxLength={80} className={inputCls} defaultValue={m.name} onBlur={(e) => e.target.value.trim() && e.target.value !== m.name && void update(m, { name: e.target.value.trim() })} />
              <select aria-label="Cargo" className={inputCls} value={m.role_id ?? ""} onChange={(e) => void update(m, { role_id: e.target.value || null })}>
                <option value="">— sem cargo —</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.title_pt}</option>)}
              </select>
              <input aria-label="Email" type="email" placeholder="email@exemplo.com" className={inputCls} defaultValue={m.email ?? ""} onBlur={(e) => void setEmail(m, e.target.value.trim().toLowerCase())} />
              <div className="flex flex-wrap items-center gap-1.5">
                {m.user_id ? (
                  <>
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">com acesso</span>
                    <Button size="sm" variant="outline" disabled={busy === m.id} onClick={() => void account(m, "reset_password")} title="Gerar nova senha temporária">
                      <KeyRound size={14} /> Resetar senha
                    </Button>
                    {m.id !== me?.id && (
                      <Button size="sm" variant="ghost" className="text-red-600" disabled={busy === m.id} onClick={() => void account(m, "remove_account")} title="Remover acesso">
                        <UserX size={14} />
                      </Button>
                    )}
                  </>
                ) : (
                  <Button size="sm" disabled={busy === m.id || !m.email} onClick={() => void account(m, "create_account")}>
                    <UserPlus size={14} /> Criar acesso
                  </Button>
                )}
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-4 pl-1 text-sm text-slate-600">
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={m.is_admin} disabled={m.id === me?.id} onChange={(e) => void update(m, { is_admin: e.target.checked })} /> Admin
              </label>
              <label className="flex items-center gap-1.5">
                <input type="checkbox" checked={m.active} disabled={m.id === me?.id} onChange={(e) => void update(m, { active: e.target.checked })} /> Ativo no board
              </label>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={!!creds} onClose={() => setCreds(null)} title="Acesso criado">
        {creds && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Envie estes dados para <b>{creds.name}</b> por mensagem privada. A senha só aparece agora; no primeiro login a pessoa vai criar a própria senha.
            </p>
            <div className="space-y-2 rounded-xl bg-slate-50 p-4 font-mono text-sm">
              <div>Site: {window.location.origin}</div>
              <div>Email: {creds.email}</div>
              <div>Senha temporária: {creds.temp_password}</div>
            </div>
            <Button
              className="w-full"
              onClick={() =>
                void navigator.clipboard.writeText(
                  `Oi ${creds.name}! Seu acesso ao BRASA Board:\n${window.location.origin}\nEmail: ${creds.email}\nSenha temporária: ${creds.temp_password}\n(no primeiro login você cria sua senha)`,
                )
              }
            >
              <Copy size={16} /> Copiar mensagem
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
