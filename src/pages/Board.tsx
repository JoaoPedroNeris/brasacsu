import { Link } from "react-router-dom";
import { AlertTriangle, MessageSquareWarning } from "lucide-react";
import { useData } from "../lib/data";
import { fromNow, isOverdue } from "../lib/utils";
import { Avatar, Card, ProgressBar } from "../components/ui";

export default function Board() {
  const { members, tasks, updates, roleOf } = useData();
  const active = members.filter((m) => m.active);

  const totals = {
    open: tasks.filter((t) => t.status !== "concluida").length,
    overdue: tasks.filter(isOverdue).length,
    done: tasks.filter((t) => t.status === "concluida").length,
    blockers: updates.filter((u) => u.kind === "dificuldade" && !u.resolved).length,
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Board 2026–2027</h1>
        <p className="text-slate-500">Quem está cuidando do quê — clique num membro para ver as tarefas e atualizações.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label="Tarefas abertas" value={totals.open} />
        <Kpi label="Atrasadas" value={totals.overdue} tone={totals.overdue ? "red" : undefined} />
        <Kpi label="Concluídas" value={totals.done} tone="green" />
        <Kpi label="Dificuldades abertas" value={totals.blockers} tone={totals.blockers ? "amber" : undefined} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {active.map((m) => {
          const mine = tasks.filter((t) => t.owner_id === m.id);
          const pend = mine.filter((t) => t.status === "pendente").length;
          const prog = mine.filter((t) => t.status === "em_andamento").length;
          const done = mine.filter((t) => t.status === "concluida").length;
          const late = mine.filter(isOverdue).length;
          const ids = new Set(mine.map((t) => t.id));
          const myUpdates = updates.filter((u) => ids.has(u.task_id) && u.kind !== "sistema");
          const last = myUpdates[0];
          const blockers = myUpdates.filter((u) => u.kind === "dificuldade" && !u.resolved).length;
          const pct = mine.length ? Math.round((done / mine.length) * 100) : 0;
          const current = tasks.filter((t) => t.owner_id === m.id && t.status === "em_andamento").slice(0, 2);
          return (
            <Link key={m.id} to={`/board/${m.id}`} className="block">
              <Card className="h-full p-5 transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-center gap-3">
                  <Avatar member={m} size={48} />
                  <div className="min-w-0">
                    <div className="text-lg font-bold">{m.name}</div>
                    <div className="truncate text-sm text-slate-500">{roleOf(m.id)?.title_pt}</div>
                  </div>
                </div>
                <div className="mt-4 flex gap-2 text-center text-xs">
                  <Count n={pend} label="pendentes" cls="bg-slate-100 text-slate-700" />
                  <Count n={prog} label="em andamento" cls="bg-amber-50 text-amber-800" />
                  <Count n={done} label="concluídas" cls="bg-green-50 text-green-800" />
                </div>
                <div className="mt-3">
                  <ProgressBar value={pct} color={m.color} />
                </div>
                {current.length > 0 && (
                  <div className="mt-3 space-y-1 text-sm">
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Fazendo agora</div>
                    {current.map((t) => (
                      <div key={t.id} className="truncate">◐ {t.title}</div>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {late > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 font-medium text-red-700">
                      <AlertTriangle size={12} /> {late} atrasada{late > 1 ? "s" : ""}
                    </span>
                  )}
                  {blockers > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                      <MessageSquareWarning size={12} /> {blockers} dificuldade{blockers > 1 ? "s" : ""}
                    </span>
                  )}
                  <span className="text-slate-400">{last ? `última atualização ${fromNow(last.created_at)}` : "sem atualizações ainda"}</span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: number; tone?: "red" | "green" | "amber" }) {
  const c = tone === "red" ? "text-red-600" : tone === "green" ? "text-green-700" : tone === "amber" ? "text-amber-600" : "text-slate-800";
  return (
    <Card className="p-4">
      <div className={`text-3xl font-extrabold ${c}`}>{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </Card>
  );
}

function Count({ n, label, cls }: { n: number; label: string; cls: string }) {
  return (
    <div className={`flex-1 rounded-xl py-2 ${cls}`}>
      <div className="text-lg font-bold">{n}</div>
      {label}
    </div>
  );
}
