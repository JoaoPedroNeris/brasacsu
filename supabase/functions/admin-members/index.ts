// Edge Function: gerenciamento de contas do board (somente admins).
// Segredos usados (SUPABASE_SERVICE_ROLE_KEY) vêm do ambiente da função — nunca do navegador.
import { createClient } from "npm:@supabase/supabase-js@2";

const ALLOWED_ORIGINS = [
  "https://brasa-csu-board.netlify.app",
  "http://localhost:5173",
];

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = origin && ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function tempPassword(length = 14): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const headers = { ...corsHeaders(origin), "Content-Type": "application/json" };
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers });

  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ error: "JSON inválido" }, 400);
  }
  const action = String(body.action ?? "");
  const memberId = String(body.member_id ?? "");
  if (!UUID_RE.test(memberId)) return json({ error: "member_id inválido" }, 400);

  // --- Autorização --------------------------------------------------------
  const internal = req.headers.get("x-internal-secret");
  let isInternal = false;
  if (internal) {
    const { data } = await admin.rpc("check_internal_secret", { s: internal });
    isInternal = data === true;
    if (!isInternal) return json({ error: "Não autorizado" }, 401);
  }

  if (!isInternal) {
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Não autorizado" }, 401);
    const { data: userData, error: userErr } = await admin.auth.getUser(token);
    if (userErr || !userData?.user) return json({ error: "Não autorizado" }, 401);
    const { data: me } = await admin
      .from("members")
      .select("id")
      .eq("user_id", userData.user.id)
      .eq("is_admin", true)
      .eq("active", true)
      .maybeSingle();
    if (!me) return json({ error: "Apenas admins podem fazer isso" }, 403);
  } else if (action !== "bootstrap") {
    return json({ error: "Ação não permitida" }, 403);
  }

  const { data: member } = await admin
    .from("members")
    .select("id, name, email, user_id, is_admin")
    .eq("id", memberId)
    .maybeSingle();
  if (!member) return json({ error: "Membro não encontrado" }, 404);

  try {
    switch (action) {
      // Primeira conta de admin (chamada só pelo banco, com o segredo interno).
      case "bootstrap":
      case "create_account": {
        if (action === "bootstrap" && !member.is_admin) return json({ error: "Bootstrap só para admins" }, 400);
        if (member.user_id) return json({ error: "Este membro já tem conta" }, 409);
        const email = String(body.email ?? member.email ?? "").trim().toLowerCase();
        if (!EMAIL_RE.test(email) || email.length > 254) return json({ error: "Email inválido" }, 400);
        const password = tempPassword();
        // Libera este email por alguns minutos no trigger que bloqueia cadastro público.
        const { error: allowErr } = await admin.rpc("allow_signup", { e: email });
        if (allowErr) return json({ error: "Falha ao liberar cadastro" }, 500);
        const { data: created, error } = await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: { name: member.name },
        });
        if (error || !created.user) return json({ error: error?.message ?? "Falha ao criar conta" }, 400);
        const { error: upErr } = await admin
          .from("members")
          .update({ user_id: created.user.id, email, must_change_password: true })
          .eq("id", member.id);
        if (upErr) {
          await admin.auth.admin.deleteUser(created.user.id);
          return json({ error: upErr.message }, 400);
        }
        return json({ ok: true, email, temp_password: password });
      }

      case "reset_password": {
        if (!member.user_id) return json({ error: "Este membro ainda não tem conta" }, 400);
        const password = tempPassword();
        const { error } = await admin.auth.admin.updateUserById(member.user_id, { password });
        if (error) return json({ error: error.message }, 400);
        await admin.from("members").update({ must_change_password: true }).eq("id", member.id);
        return json({ ok: true, email: member.email, temp_password: password });
      }

      case "update_email": {
        const email = String(body.email ?? "").trim().toLowerCase();
        if (!EMAIL_RE.test(email) || email.length > 254) return json({ error: "Email inválido" }, 400);
        if (member.user_id) {
          const { error } = await admin.auth.admin.updateUserById(member.user_id, { email, email_confirm: true });
          if (error) return json({ error: error.message }, 400);
        }
        const { error: upErr } = await admin.from("members").update({ email }).eq("id", member.id);
        if (upErr) return json({ error: upErr.message }, 400);
        return json({ ok: true });
      }

      case "remove_account": {
        if (!member.user_id) return json({ error: "Este membro não tem conta" }, 400);
        const { error } = await admin.auth.admin.deleteUser(member.user_id);
        if (error) return json({ error: error.message }, 400);
        await admin.from("members").update({ user_id: null, must_change_password: false }).eq("id", member.id);
        return json({ ok: true });
      }

      default:
        return json({ error: "Ação desconhecida" }, 400);
    }
  } catch (e) {
    console.error(e);
    return json({ error: "Erro interno" }, 500);
  }
});
