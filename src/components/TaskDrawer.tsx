import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, CheckCircle2, Mail, Trash2, X } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useAuth } from "../lib/auth";
import { useData } from "../lib/data";
import type { Priority, Task, TaskUpdate, UpdateKind } from "../lib/types";
import { PRIORITY, UPDATE_KIND, cx, dueLabel, fromNow, isOverdue } from "../lib/utils";
import { Avatar, Button, Field, MemberSelect, StatusPill, inputCls } from "./ui";
import { HelpersPicker } from "./TaskForm";

export default function TaskDrawer({ taskId, onClose }: { taskId: string; onClose: () => void }) {
  const { tasks, members, memberById, roleOf, goals, refresh } = useData();
  const { me } = useAuth();
  const task = tasks.find((t) => t.id === taskId);
  const [draft, setDraft] = useState<Task | null>(null);
  const [updates, setUpdates] = useState<TaskUpdate[]>([]);
  const [kind, setKind] = useState<Exclude<UpdateKind, "sistema">>("atualizacao");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (task) setDraft(task);
  }, [task]);

  async function loadUpdates() {
    const { data } = await supabase.from("task_updates").select("*").eq("task_id", taskId).order("created_at", { ascending: false });
    setUpdates((data as TaskUpdate[]) ?? []);
  }
  useEffect(() => {
    void loadUpdates();
    const ch = supabase
      .channel(`task-${taskId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "task_updates", filter: `task_id=eq.${taskId}` }, () => void loadUpdates())
      .subscribe();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      void supabase.removeChannel(ch);
      window.removeEventListener("keydown", esc);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskId]);

  if (!task || !draft) {
    return (
      <Shell onClose={onClose}>
        <p className="p-6 text-slate-500">Tarefa não encontrada (talvez tenha sido excluída).</p>
      </Shell>
    );
  }

  const owner = memberById.get(task.owner_id);
  const role = roleOf(task.owner_id);
  const dirty =
    draft.title !== task.title ||
    draft.description !== task.description ||
    draft.owner_id !== task.owner_id ||
    draft.due_date !== task.due_date ||
    draft.start_date !== task.start_date ||
    draft.priority !== task.priority ||
    draft.goal_id !== task.goal_id ||
    draft.helpers.join() !== task.helpers.join();

  async function patch(fields: Partial<Task>) {
    setErr(null);
    const { error } = await supabase.from("tasks").update(fields).eq("id", taskId);
    if (error) setErr(error.message);
    await Promise.all([refresh("tasks"), refresh("task_updates"), loadUpdates()]);
  }

  async function save() {
    if (!draft) return;
    if (draft.start_date && draft.due_date && draft.start_date > draft.due_date) {
      setErr("A data de início precisa ser antes do prazo.");
      return;
    }
    setBusy(true);
    await patch({
      title: draft.title.trim(),
      description: draft.description,
      owner_id: draft.owner_id,
      helpers: draft.helpers.filter((h) => h !== draft.owner_id),
      due_date: draft.due_date || null,
      start_date: draft.start_date || null,
      priority: draft.priority,
      goal_id: draft.goal_id || null,
    });
    setBusy(false);
  }

  async function remove() {
    if (!confirm(`Excluir a tarefa "${task!.title}"? Isso apaga também as atualizações.`)) return;
    const { error } = await supabase.from("tasks").delete().eq("id", taskId);
    if (error) setErr(error.message);
    else {
      onClose();
      void refresh("tasks");
    }
  }

  async function postUpdate() {
    if (!body.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("task_updates").insert({ task_id: taskId, kind, body: body.trim() });
    setBusy(false);
    if (error) setErr(error.message);
    else {
      setBody("");
      void loadUpdates();
      void refresh("task_updates");
    }
  }

  async function resolve(u: TaskUpdate) {
    await supabase.from("task_updates").update({ resolved: !u.resolved }).eq("id", u.id);
    void loadUpdates();
    void refresh("task_updates");
  }

  async function delUpdate(u: TaskUpdate) {
    if (!confirm("Apagar esta atualização?")) return;
    await supabase.from("task_updates").delete().eq("id", u.id);
    void loadUpdates();
    void refresh("task_updates");
  }

  return (
    <Shell onClose={onClose}>
      <div className="space-y-5 p-5">
        <div>
          <input
            aria-label="Título"
            maxLength={200}
            className="w-full rounded-lg border border-transparent px-1 text-xl font-bold hover:border-slate-200 focus:border-green-600 focus:outline-none"
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <StatusPill status={task.status} onChange={(s) => void patch({ status: s })} />
            <span className={cx("inline-flex items-center gap-1 text-sm", isOverdue(task) ? "font-semibold text-red-600" : "text-slate-600")}>
              <CalendarDays size={15} /> {dueLabel(task.due_date)}
            </span>
            <span className={cx("text-sm", PRIORITY[task.priority].cls)}>• prioridade {PRIORITY[task.priority].label.toLowerCase()}</span>
          </div>
        </div>

        {/* Quem está cuidando */}
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
          <Avatar member={owner} size={44} />
          <div className="min-w-0 flex-1">
            <div className="text-xs uppercase tracking-wide text-slate-500">Responsável</div>
            <Link to={`/board/${owner?.id}`} className="font-semibold hover:underline" onClick={onClose}>
              {owner?.name}
            </Link>
            <div className="truncate text-sm text-slate-500">{role?.title_pt}</div>
          </div>
          {owner?.email && owner.id !== me?.id && (
            <a href={`mailto:${owner.email}?subject=${encodeURIComponent("[BRASA] " + task.title)}`} className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-sm font-medium text-green-800 ring-1 ring-slate-200 hover:bg-green-50">
              <Mail size={15} /> Falar com {owner.name.split(" ")[0]}
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="Responsável">
            <MemberSelect members={members.filter((m) => m.active || m.id === draft.owner_id)} value={draft.owner_id} onChange={(v) => setDraft({ ...draft, owner_id: v })} />
          </Field>
          <Field label="Prazo">
            <input type="date" className={inputCls} value={draft.due_date ?? ""} onChange={(e) => setDraft({ ...draft, due_date: e.target.value || null })} />
          </Field>
          <Field label="Início">
            <input type="date" className={inputCls} value={draft.start_date ?? ""} onChange={(e) => setDraft({ ...draft, start_date: e.target.value || null })} />
          </Field>
          <Field label="Prioridade">
            <select className={inputCls} value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })}>
              {(Object.keys(PRIORITY) as Priority[]).map((k) => (
                <option key={k} value={k}>{PRIORITY[k].label}</option>
              ))}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Meta">
              <select className={inputCls} value={draft.goal_id ?? ""} onChange={(e) => setDraft({ ...draft, goal_id: e.target.value || null })}>
                <option value="">— nenhuma —</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            </Field>
          </div>
        </div>
        <Field label="Quem ajuda">
          <HelpersPicker value={draft.helpers} onChange={(h) => setDraft({ ...draft, helpers: h })} exclude={draft.owner_id} />
        </Field>
        <Field label="Detalhes">
          <textarea rows={3} maxLength={5000} className={inputCls} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        </Field>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => void remove()}>
            <Trash2 size={15} /> Excluir
          </Button>
          <div className="flex gap-2">
            {dirty && <Button variant="ghost" onClick={() => setDraft(task)}>Desfazer</Button>}
            <Button disabled={!dirty || busy || !draft.title.trim()} onClick={() => void save()}>Salvar alterações</Button>
          </div>
        </div>

        {/* Atualizações */}
        <div className="border-t border-slate-100 pt-4">
          <h3 className="mb-2 font-bold">Atualizações</h3>
          <div className="mb-2 flex gap-1">
            {(["atualizacao", "observacao", "dificuldade"] as const).map((k) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={cx(
                  "rounded-full px-3 py-1 text-sm font-medium",
                  kind === k ? (k === "dificuldade" ? "bg-red-600 text-white" : "bg-green-700 text-white") : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                )}
              >
                {UPDATE_KIND[k].emoji} {UPDATE_KIND[k].label}
              </button>
            ))}
          </div>
          <textarea
            rows={2}
            maxLength={4000}
            className={inputCls}
            placeholder={kind === "dificuldade" ? "O que está travando? Quem pode ajudar?" : "Como está o andamento?"}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void postUpdate();
            }}
          />
          <div className="mt-2 flex justify-end">
            <Button size="sm" disabled={!body.trim() || busy} onClick={() => void postUpdate()}>Publicar</Button>
          </div>
          <ul className="mt-3 space-y-2">
            {updates.map((u) => {
              const a = u.author_id ? memberById.get(u.author_id) : undefined;
              if (u.kind === "sistema") {
                return (
                  <li key={u.id} className="flex items-center gap-2 px-1 text-xs text-slate-500">
                    <span>⚙️</span>
                    <span>
                      {a?.name ?? "Sistema"} · {u.body} · {fromNow(u.created_at)}
                    </span>
                  </li>
                );
              }
              return (
                <li key={u.id} className={cx("rounded-xl border p-3", UPDATE_KIND[u.kind].cls, u.resolved && "opacity-60")}>
                  <div className="mb-1 flex items-center gap-2 text-sm">
                    <Avatar member={a} size={22} />
                    <span className="font-semibold">{a?.name ?? "—"}</span>
                    <span className="text-slate-500">
                      {UPDATE_KIND[u.kind].emoji} {UPDATE_KIND[u.kind].label} · {fromNow(u.created_at)}
                    </span>
                    {u.kind === "dificuldade" && (
                      <button onClick={() => void resolve(u)} className={cx("ml-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", u.resolved ? "bg-green-100 text-green-800" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-green-50")}>
                        <CheckCircle2 size={13} /> {u.resolved ? "Resolvida" : "Marcar resolvida"}
                      </button>
                    )}
                    {(u.author_id === me?.id || me?.is_admin) && (
                      <button onClick={() => void delUpdate(u)} className={cx("rounded p-0.5 text-slate-400 hover:text-red-600", u.kind !== "dificuldade" && "ml-auto")} aria-label="Apagar">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm text-slate-700">{u.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Shell>
  );
}

function Shell({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/30" onMouseDown={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Detalhes da tarefa"
        className="h-full w-full max-w-xl overflow-y-auto bg-white shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex justify-end border-b border-slate-100 bg-white/90 px-3 py-2 backdrop-blur">
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        {children}
      </aside>
    </div>
  );
}
