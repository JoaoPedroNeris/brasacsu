import { useMemo, useState } from "react";
import { LayoutGrid, List } from "lucide-react";
import { useData } from "../lib/data";
import { useUi } from "../lib/ui-state";
import type { Task, TaskStatus } from "../lib/types";
import { PRIORITY, STATUS, cx, dueLabel, isOverdue, plusDays } from "../lib/utils";
import KanbanBoard from "../components/KanbanBoard";
import { Avatar, Empty, MemberSelect, StatusPill, inputCls } from "../components/ui";
import { supabase } from "../lib/supabase";

type Quick = "todas" | "30dias" | "atrasadas" | "dificuldade";

export default function Tasks() {
  const { tasks, members, roles, memberById, roleOf, updates, refresh } = useData();
  const { openTask } = useUi();
  const [view, setView] = useState<"kanban" | "lista">(() => (localStorage.getItem("tasks-view") as "kanban" | "lista") ?? "kanban");
  const [member, setMember] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState<"" | TaskStatus>("");
  const [quick, setQuick] = useState<Quick>("30dias");
  const [q, setQ] = useState("");

  const blocked = useMemo(
    () => new Set(updates.filter((u) => u.kind === "dificuldade" && !u.resolved).map((u) => u.task_id)),
    [updates],
  );

  const filtered = useMemo(() => {
    const in30 = plusDays(30);
    const s = q.trim().toLowerCase();
    return tasks.filter((t) => {
      if (member && t.owner_id !== member && !t.helpers.includes(member)) return false;
      if (role && roleOf(t.owner_id)?.id !== role) return false;
      if (status && t.status !== status) return false;
      if (quick === "30dias" && t.due_date && t.due_date > in30) return false;
      if (quick === "atrasadas" && !isOverdue(t)) return false;
      if (quick === "dificuldade" && !blocked.has(t.id)) return false;
      if (s && !t.title.toLowerCase().includes(s) && !t.description.toLowerCase().includes(s)) return false;
      return true;
    });
  }, [tasks, member, role, status, quick, q, blocked, roleOf]);

  function setV(v: "kanban" | "lista") {
    setView(v);
    localStorage.setItem("tasks-view", v);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-extrabold">Tarefas</h1>
        <div className="flex rounded-xl bg-slate-100 p-1">
          <button onClick={() => setV("kanban")} className={cx("flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium", view === "kanban" ? "bg-white shadow" : "text-slate-500")}>
            <LayoutGrid size={15} /> Kanban
          </button>
          <button onClick={() => setV("lista")} className={cx("flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium", view === "lista" ? "bg-white shadow" : "text-slate-500")}>
            <List size={15} /> Lista
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ["30dias", "Próximos 30 dias"],
          ["atrasadas", "Atrasadas"],
          ["dificuldade", "Com dificuldade"],
          ["todas", "Todas"],
        ] as [Quick, string][]).map(([k, l]) => (
          <button key={k} onClick={() => setQuick(k)} className={cx("rounded-full px-3 py-1.5 text-sm font-medium ring-1", quick === k ? "bg-green-700 text-white ring-green-700" : "bg-white text-slate-600 ring-slate-300 hover:bg-slate-50")}>
            {l}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        <MemberSelect members={members} value={member} onChange={setMember} allowAll="Todos os membros" />
        <select className={inputCls} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Todas as áreas</option>
          {roles.map((r) => <option key={r.id} value={r.id}>{r.title_pt}</option>)}
        </select>
        <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as TaskStatus | "")}>
          <option value="">Todos os status</option>
          {(Object.keys(STATUS) as TaskStatus[]).map((k) => <option key={k} value={k}>{STATUS[k].label}</option>)}
        </select>
        <input className={inputCls} placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {filtered.length === 0 && <Empty>Nenhuma tarefa com esses filtros.</Empty>}

      {view === "kanban" ? (
        <KanbanBoard tasks={filtered} ownerForNew={member || undefined} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Tarefa</th>
                <th className="px-4 py-3">Responsável</th>
                <th className="px-4 py-3">Prazo</th>
                <th className="px-4 py-3">Prioridade</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {sortTasks(filtered).map((t) => {
                const m = memberById.get(t.owner_id);
                return (
                  <tr key={t.id} onClick={() => openTask(t.id)} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-medium">
                      {t.title}
                      {blocked.has(t.id) && <span className="ml-2 rounded-full bg-red-100 px-2 text-xs text-red-700">🚧 dificuldade</span>}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center gap-2">
                        <Avatar member={m} size={24} /> {m?.name}
                      </span>
                    </td>
                    <td className={cx("px-4 py-2.5", isOverdue(t) ? "font-semibold text-red-600" : "text-slate-600")}>{dueLabel(t.due_date)}</td>
                    <td className={cx("px-4 py-2.5", PRIORITY[t.priority].cls)}>{PRIORITY[t.priority].label}</td>
                    <td className="px-4 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <StatusPill size="sm" status={t.status} onChange={(s) => void supabase.from("tasks").update({ status: s }).eq("id", t.id).then(() => refresh("tasks"))} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function sortTasks(ts: Task[]): Task[] {
  const order: Record<TaskStatus, number> = { em_andamento: 0, pendente: 1, concluida: 2 };
  return [...ts].sort((a, b) => order[a.status] - order[b.status] || (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999"));
}
