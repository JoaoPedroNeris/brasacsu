import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import { useData } from "../lib/data";
import { useUi } from "../lib/ui-state";
import type { Goal } from "../lib/types";
import { dueLabel, fmtDate } from "../lib/utils";
import TaskCard from "../components/TaskCard";
import { Avatar, Button, Card, Empty, Field, MemberSelect, Modal, ProgressBar, inputCls } from "../components/ui";

export default function Goals() {
  const { goals, progress, tasks, memberById, roleById } = useData();
  const { openNewTask } = useUi();
  const [editing, setEditing] = useState<Partial<Goal> | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h1 className="text-2xl font-extrabold">Metas</h1>
          <p className="text-slate-500">O progresso é calculado pelas tarefas ligadas a cada meta.</p>
        </div>
        <Button onClick={() => setEditing({})}>
          <Plus size={16} /> Nova meta
        </Button>
      </div>
      {goals.length === 0 && <Empty>Nenhuma meta ainda.</Empty>}
      <div className="grid gap-4 md:grid-cols-2">
        {goals.map((g) => {
          const p = progress[g.id] ?? { total: 0, done: 0 };
          const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
          const owner = g.owner_id ? memberById.get(g.owner_id) : undefined;
          const linked = tasks.filter((t) => t.goal_id === g.id);
          return (
            <Card key={g.id} className="p-5">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">{g.role_id ? roleById.get(g.role_id)?.title_pt : "Geral"}</div>
                  <h3 className="text-lg font-bold">{g.title}</h3>
                  {g.description && <p className="mt-1 text-sm text-slate-600">{g.description}</p>}
                </div>
                <button onClick={() => setEditing(g)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100" aria-label="Editar meta">
                  <Pencil size={16} />
                </button>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <ProgressBar value={pct} color={owner?.color} />
                <span className="text-sm font-bold">{pct}%</span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                {owner && (
                  <span className="inline-flex items-center gap-1.5">
                    <Avatar member={owner} size={20} /> {owner.name}
                  </span>
                )}
                {g.target_date && <span>🎯 {fmtDate(g.target_date, "dd/MM/yyyy")} ({dueLabel(g.target_date)})</span>}
                <span>{p.done}/{p.total} tarefas</span>
              </div>
              <div className="mt-3 flex gap-3 text-sm">
                <button className="font-medium text-green-700 hover:underline" onClick={() => setExpanded(expanded === g.id ? null : g.id)}>
                  {expanded === g.id ? "Esconder tarefas" : "Ver tarefas"}
                </button>
                <button className="font-medium text-green-700 hover:underline" onClick={() => openNewTask({ goal_id: g.id, owner_id: g.owner_id ?? undefined })}>
                  + tarefa nesta meta
                </button>
              </div>
              {expanded === g.id && (
                <div className="mt-3 grid gap-2">
                  {linked.length ? linked.map((t) => <TaskCard key={t.id} task={t} />) : <p className="text-sm text-slate-500">Nenhuma tarefa ligada.</p>}
                </div>
              )}
            </Card>
          );
        })}
      </div>
      <GoalForm goal={editing} onClose={() => setEditing(null)} />
    </div>
  );
}

function GoalForm({ goal, onClose }: { goal: Partial<Goal> | null; onClose: () => void }) {
  const { members, roles, refresh } = useData();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [owner, setOwner] = useState("");
  const [role, setRole] = useState("");
  const [target, setTarget] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [lastId, setLastId] = useState<string | undefined | null>(null);

  if (goal && lastId !== (goal.id ?? "new")) {
    setLastId(goal.id ?? "new");
    setTitle(goal.title ?? "");
    setDescription(goal.description ?? "");
    setOwner(goal.owner_id ?? "");
    setRole(goal.role_id ?? "");
    setTarget(goal.target_date ?? "");
    setErr(null);
  }
  if (!goal && lastId !== null) setLastId(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const row = { title: title.trim(), description: description.trim(), owner_id: owner || null, role_id: role || null, target_date: target || null };
    const { error } = goal?.id ? await supabase.from("goals").update(row).eq("id", goal.id) : await supabase.from("goals").insert(row);
    if (error) setErr(error.message);
    else {
      void refresh("goals");
      void refresh("tasks");
      onClose();
    }
  }
  async function remove() {
    if (!goal?.id || !confirm("Excluir esta meta? As tarefas continuam existindo.")) return;
    const { error } = await supabase.from("goals").delete().eq("id", goal.id);
    if (error) setErr(error.message);
    else {
      void refresh("goals");
      void refresh("tasks");
      onClose();
    }
  }

  return (
    <Modal open={!!goal} onClose={onClose} title={goal?.id ? "Editar meta" : "Nova meta"}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Meta">
          <input required maxLength={200} className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: 3 parcerias ativas" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Responsável">
            <MemberSelect members={members} value={owner} onChange={setOwner} allowAll="— ninguém —" />
          </Field>
          <Field label="Área">
            <select className={inputCls} value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="">Geral</option>
              {roles.map((r) => <option key={r.id} value={r.id}>{r.title_pt}</option>)}
            </select>
          </Field>
          <Field label="Data alvo">
            <input type="date" className={inputCls} value={target} onChange={(e) => setTarget(e.target.value)} />
          </Field>
        </div>
        <Field label="Descrição">
          <textarea rows={3} maxLength={5000} className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        {err && <p className="text-sm text-red-600">{err}</p>}
        <div className="flex items-center justify-between">
          {goal?.id ? (
            <Button type="button" variant="ghost" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => void remove()}>
              <Trash2 size={15} /> Excluir
            </Button>
          ) : <span />}
          <Button type="submit" disabled={!title.trim()}>Salvar</Button>
        </div>
      </form>
    </Modal>
  );
}
