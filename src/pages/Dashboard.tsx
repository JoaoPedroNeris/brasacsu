import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, CalendarDays, ChevronDown, ChevronUp, Flag, MessageSquareWarning } from "lucide-react";
import { useAuth } from "../lib/auth";
import { useData } from "../lib/data";
import { useUi } from "../lib/ui-state";
import { EVENT_KIND, fmtDateTime, fromNow, plusDays, todayStr } from "../lib/utils";
import TaskCard from "../components/TaskCard";
import { Avatar, Card, Empty, ProgressBar } from "../components/ui";

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default function Dashboard() {
  const { me } = useAuth();
  const { tasks, events, goals, progress, updates, roleOf, memberById } = useData();
  const { openTask } = useUi();
  const [showRole, setShowRole] = useState(false);
  const role = roleOf(me?.id);
  const today = todayStr();
  const in7 = plusDays(7);
  const in30 = plusDays(30);

  const mine = useMemo(
    () => tasks.filter((t) => t.owner_id === me?.id || t.helpers.includes(me?.id ?? "")),
    [tasks, me],
  );
  const open = mine.filter((t) => t.status !== "concluida");
  const overdue = open.filter((t) => t.due_date && t.due_date < today);
  const thisWeek = open.filter((t) => t.due_date && t.due_date >= today && t.due_date <= in7);
  const later = open.filter((t) => !t.due_date || (t.due_date > in7 && t.due_date <= in30));
  const scope30 = mine.filter((t) => !t.due_date || t.due_date <= in30);
  const doneRecently = scope30.filter((t) => t.status === "concluida").length;
  const total30 = scope30.length;

  const myBlockers = updates.filter((u) => u.kind === "dificuldade" && !u.resolved && mine.some((t) => t.id === u.task_id));
  const upcoming = events.filter((e) => e.starts_at.slice(0, 10) >= today).slice(0, 5);
  const myGoals = goals.filter((g) => g.owner_id === me?.id || (g.role_id && g.role_id === me?.role_id));

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="overflow-hidden rounded-3xl bg-gradient-to-r from-green-700 via-green-600 to-blue-700 p-6 text-white shadow">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar member={me} size={56} />
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold">
              {greeting()}, {me?.name.split(" ")[0]}!
            </h1>
            <p className="text-green-50">{role?.title_pt}</p>
          </div>
          <div className="flex gap-3 text-center">
            <Stat n={overdue.length} label="atrasadas" warn={overdue.length > 0} />
            <Stat n={thisWeek.length} label="esta semana" />
            <Stat n={open.length} label="abertas" />
          </div>
        </div>
        {role && (
          <div className="mt-4">
            <button onClick={() => setShowRole(!showRole)} className="inline-flex items-center gap-1 text-sm font-medium text-yellow-200 hover:text-yellow-100">
              Minhas atribuições {showRole ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {showRole && (
              <div className="mt-3 grid gap-4 rounded-2xl bg-white/10 p-4 text-sm md:grid-cols-2">
                <div>
                  <div className="mb-1 font-semibold text-yellow-200">Foco principal</div>
                  <p className="mb-3">{role.focus}</p>
                  <div className="mb-1 font-semibold text-yellow-200">Responsabilidades</div>
                  <ul className="list-disc space-y-0.5 pl-5">
                    {role.responsibilities.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                </div>
                <div>
                  <div className="mb-1 font-semibold text-yellow-200">Planejamento do semestre</div>
                  <ul className="list-disc space-y-0.5 pl-5">
                    {role.planning.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Tarefas */}
        <div className="space-y-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Minhas tarefas · próximos 30 dias</h2>
            <span className="text-sm text-slate-500">{doneRecently}/{total30} concluídas</span>
          </div>
          <ProgressBar value={total30 ? (doneRecently / total30) * 100 : 0} />
          {open.length === 0 && <Empty>Nenhuma tarefa aberta. 🎉 Use “Nova tarefa” para adicionar.</Empty>}
          <Group title="Atrasadas" tone="red" tasks={overdue} />
          <Group title="Esta semana" tone="amber" tasks={thisWeek} />
          <Group title="Próximas semanas / sem prazo" tone="slate" tasks={later} />
        </div>

        {/* Coluna lateral */}
        <div className="space-y-5">
          {myBlockers.length > 0 && (
            <Card className="border-red-200 p-4">
              <h3 className="mb-2 flex items-center gap-2 font-bold text-red-700">
                <MessageSquareWarning size={18} /> Minhas dificuldades abertas
              </h3>
              <ul className="space-y-2 text-sm">
                {myBlockers.map((u) => (
                  <li key={u.id}>
                    <button onClick={() => openTask(u.task_id)} className="text-left hover:underline">
                      <span className="font-medium">{tasks.find((t) => t.id === u.task_id)?.title}</span>
                      <span className="block text-slate-500">“{u.body.slice(0, 90)}” · {fromNow(u.created_at)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-4">
            <h3 className="mb-3 flex items-center gap-2 font-bold">
              <CalendarDays size={18} /> Próximos eventos
            </h3>
            {upcoming.length === 0 ? (
              <p className="text-sm text-slate-500">Nada marcado.</p>
            ) : (
              <ul className="space-y-2.5">
                {upcoming.map((e) => (
                  <li key={e.id} className="flex gap-3">
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: EVENT_KIND[e.kind].color }} />
                    <div className="text-sm">
                      <div className="font-medium">{e.title}</div>
                      <div className="text-slate-500">
                        {fmtDateTime(e.starts_at)}
                        {e.location && ` · ${e.location}`}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/calendario" className="mt-3 inline-block text-sm font-medium text-green-700 hover:underline">Ver calendário →</Link>
          </Card>

          <Card className="p-4">
            <h3 className="mb-3 flex items-center gap-2 font-bold">
              <Flag size={18} /> Minhas metas
            </h3>
            {myGoals.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhuma meta ligada a você.</p>
            ) : (
              <ul className="space-y-3">
                {myGoals.map((g) => {
                  const p = progress[g.id] ?? { total: 0, done: 0 };
                  const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
                  return (
                    <li key={g.id}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span className="font-medium">{g.title}</span>
                        <span className="text-slate-500">{pct}%</span>
                      </div>
                      <ProgressBar value={pct} color={memberById.get(g.owner_id ?? "")?.color} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function Stat({ n, label, warn }: { n: number; label: string; warn?: boolean }) {
  return (
    <div className={`min-w-20 rounded-2xl px-3 py-2 ${warn ? "bg-red-500/90" : "bg-white/15"}`}>
      <div className="flex items-center justify-center gap-1 text-2xl font-extrabold">
        {warn && <AlertTriangle size={18} />}
        {n}
      </div>
      <div className="text-xs">{label}</div>
    </div>
  );
}

function Group({ title, tone, tasks }: { title: string; tone: "red" | "amber" | "slate"; tasks: import("../lib/types").Task[] }) {
  if (!tasks.length) return null;
  const color = { red: "text-red-600", amber: "text-amber-600", slate: "text-slate-500" }[tone];
  return (
    <section>
      <h3 className={`mb-2 text-sm font-semibold uppercase tracking-wide ${color}`}>
        {title} ({tasks.length})
      </h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {tasks.map((t) => <TaskCard key={t.id} task={t} showOwner={false} />)}
      </div>
    </section>
  );
}
