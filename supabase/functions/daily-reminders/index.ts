// Edge Function: lembretes diários por email (chamada pelo pg_cron com segredo interno).
// Envio via Resend: configure o secret RESEND_API_KEY (e opcionalmente REMINDER_FROM)
// no painel do Supabase. Sem a chave, a função roda em modo "dry run" e não envia nada.
import { createClient } from "npm:@supabase/supabase-js@2";

const APP_URL = "https://brasa-csu-board.netlify.app";
const TZ = "America/Denver";

function ymd(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function br(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}
function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

Deno.serve(async (req) => {
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );

  const secret = req.headers.get("x-internal-secret") ?? "";
  const { data: ok } = secret
    ? await admin.rpc("check_internal_secret", { s: secret })
    : { data: false };
  if (ok !== true) return json({ error: "Não autorizado" }, 401);

  const today = ymd(new Date());
  const soon = addDays(today, 2);

  const [{ data: members }, { data: tasks }, { data: events }] = await Promise.all([
    admin.from("members").select("id, name, email").eq("active", true).not("email", "is", null),
    admin.from("tasks").select("id, title, due_date, status, owner_id").neq("status", "concluida")
      .not("due_date", "is", null).lte("due_date", soon),
    admin.from("events").select("title, starts_at, all_day, location")
      .gte("starts_at", `${today}T00:00:00-07:00`).lt("starts_at", `${addDays(today, 1)}T06:00:00-07:00`),
  ]);

  const todaysEvents = (events ?? []).filter((e) => ymd(new Date(e.starts_at)) === today);
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("REMINDER_FROM") ?? "BRASA CSU <onboarding@resend.dev>";
  const results: { member: string; tasks: number; sent: boolean; error?: string }[] = [];

  for (const m of members ?? []) {
    const mine = (tasks ?? []).filter((t) => t.owner_id === m.id);
    if (mine.length === 0 && todaysEvents.length === 0) continue;
    const overdue = mine.filter((t) => t.due_date! < today);
    const upcoming = mine.filter((t) => t.due_date! >= today);

    const li = (t: { id: string; title: string; due_date: string | null }) =>
      `<li><a href="${APP_URL}/tarefas?t=${encodeURIComponent(t.id)}">${esc(t.title)}</a> — prazo ${br(t.due_date!)}</li>`;
    let html = `<div style="font-family:system-ui,sans-serif;max-width:560px">`;
    html += `<h2 style="color:#15803d">Bom dia, ${esc(m.name)}! ☀️</h2>`;
    if (overdue.length) html += `<h3 style="color:#dc2626">Atrasadas (${overdue.length})</h3><ul>${overdue.map(li).join("")}</ul>`;
    if (upcoming.length) html += `<h3 style="color:#ca8a04">Vencendo em até 2 dias (${upcoming.length})</h3><ul>${upcoming.map(li).join("")}</ul>`;
    if (todaysEvents.length) {
      html += `<h3 style="color:#1d4ed8">Hoje no calendário</h3><ul>${todaysEvents.map((e) =>
        `<li>${esc(e.title)}${e.location ? " — " + esc(e.location) : ""}</li>`).join("")}</ul>`;
    }
    html += `<p><a href="${APP_URL}" style="background:#15803d;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Abrir o BRASA Board</a></p></div>`;

    if (!apiKey) {
      results.push({ member: m.name, tasks: mine.length, sent: false, error: "dry_run (sem RESEND_API_KEY)" });
      continue;
    }
    const subject = overdue.length
      ? `⚠️ ${overdue.length} tarefa(s) atrasada(s) — BRASA CSU`
      : `📅 Seus prazos de hoje — BRASA CSU`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [m.email], subject, html }),
    });
    results.push({ member: m.name, tasks: mine.length, sent: res.ok, error: res.ok ? undefined : `HTTP ${res.status}` });
  }

  return json({ date: today, dry_run: !apiKey, results });
});
